import crypto from "node:crypto";
import express from "express";
import rateLimit from "express-rate-limit";
import prisma from "../lib/prisma.js";
import { optionalUser } from "../middleware/auth.js";

const router = express.Router();
const INR = "INR";
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Too many payment attempts. Please try again later." } },
});

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return keyId && keySecret ? { keyId, keySecret } : null;
}

function isValidEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidPhone(value) {
  if (typeof value !== "string") return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
}

function amountInPaise(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) : NaN;
}

function safeHexEqual(receivedHex, expectedBuffer) {
  if (typeof receivedHex !== "string" || !/^[a-f\d]{64}$/i.test(receivedHex)) return false;
  const received = Buffer.from(receivedHex, "hex");
  return received.length === expectedBuffer.length && crypto.timingSafeEqual(received, expectedBuffer);
}

function paymentSignature(orderId, paymentId, secret) {
  return crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
}

function authorizationHeader(keyId, keySecret) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

async function razorpayRequest(path, credentials, { method = "GET", body } = {}) {
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: authorizationHeader(credentials.keyId, credentials.keySecret),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error("Razorpay API request failed");
    error.status = response.status;
    throw error;
  }
  return data;
}

function orderReference(id) {
  return `ORD-${id}`;
}

function buildProductOrder(items, products) {
  const productMap = new Map(products.map((product) => [product.id, product]));
  const orderItems = [];
  const quantitiesByProduct = new Map();
  let totalPaise = 0;

  for (const item of items) {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);
    const product = productMap.get(productId);
    if (!Number.isInteger(productId) || !product || product.status !== "active") {
      return { error: `Product with id ${item?.productId} is unavailable` };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { error: `Invalid quantity for "${product.name}"` };
    }
    if ((product.currency || INR).toUpperCase() !== INR) {
      return { error: `"${product.name}" is not priced in INR` };
    }

    const unitPricePaise = amountInPaise(product.price);
    if (!Number.isSafeInteger(unitPricePaise) || unitPricePaise < 0) {
      return { error: `Invalid price for "${product.name}"` };
    }
    const lineTotalPaise = unitPricePaise * quantity;
    totalPaise += lineTotalPaise;
    quantitiesByProduct.set(productId, (quantitiesByProduct.get(productId) || 0) + quantity);
    orderItems.push({
      productId,
      productName: product.name,
      colorName: typeof item.colorName === "string" ? item.colorName.trim().slice(0, 80) : null,
      sizeLabel: typeof item.sizeLabel === "string" ? item.sizeLabel.trim().slice(0, 20) : null,
      unitPrice: unitPricePaise / 100,
      quantity,
      lineTotal: lineTotalPaise / 100,
    });
  }

  if (!Number.isSafeInteger(totalPaise) || totalPaise < 100) {
    return { error: "The order total is below Razorpay's minimum amount" };
  }

  for (const [productId, quantity] of quantitiesByProduct) {
    const product = productMap.get(productId);
    if (product.inventoryMode === "tracked" && quantity > (product.stockQuantity ?? 0)) {
      return { error: `Insufficient stock for "${product.name}". Available: ${product.stockQuantity ?? 0}, requested: ${quantity}.`, status: 409 };
    }
  }

  return { orderItems, quantitiesByProduct, totalPaise };
}

async function markOrderCaptured(tx, razorpayOrderId, paymentId, amount, currency) {
  const order = await tx.order.findUnique({
    where: { razorpayOrderId },
    include: { items: true },
  });
  if (!order) return { status: "not_found" };
  if (["paid", "paid_stock_issue", "review_required"].includes(order.paymentStatus)) {
    return { status: order.paymentStatus, reference: orderReference(order.id) };
  }

  const expectedPaise = amountInPaise(order.price);
  if ((amount != null && Number(amount) !== expectedPaise) || (currency && currency !== INR)) {
    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "review_required", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) },
    });
    return { status: "review_required", reference: orderReference(order.id) };
  }

  const quantitiesByProduct = new Map();
  for (const item of order.items) {
    if (item.productId) {
      quantitiesByProduct.set(item.productId, (quantitiesByProduct.get(item.productId) || 0) + item.quantity);
    }
  }

  const products = await tx.product.findMany({ where: { id: { in: [...quantitiesByProduct.keys()] } } });
  const productMap = new Map(products.map((product) => [product.id, product]));
  for (const [productId, quantity] of quantitiesByProduct) {
    const product = productMap.get(productId);
    if (product?.inventoryMode === "tracked" && (product.stockQuantity ?? 0) < quantity) {
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "paid_stock_issue", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) },
      });
      return { status: "paid_stock_issue", reference: orderReference(order.id) };
    }
  }

  const claim = await tx.order.updateMany({
    where: { id: order.id, paymentStatus: { notIn: ["paid", "paid_stock_issue", "review_required"] } },
    data: { paymentStatus: "paid", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) },
  });
  if (claim.count === 0) return { status: "paid", reference: orderReference(order.id) };

  for (const [productId, quantity] of quantitiesByProduct) {
    const product = productMap.get(productId);
    if (product?.inventoryMode !== "tracked") continue;
    const updated = await tx.product.updateMany({
      where: { id: productId, inventoryMode: "tracked", stockQuantity: { gte: quantity } },
      data: { stockQuantity: { decrement: quantity } },
    });
    if (updated.count !== 1) {
      const error = new Error("Stock changed while processing a captured payment");
      error.code = "PAYMENT_STOCK_RACE";
      throw error;
    }
  }

  return { status: "paid", reference: orderReference(order.id) };
}

async function markStockIssue(razorpayOrderId, paymentId) {
  const order = await prisma.order.findUnique({
    where: { razorpayOrderId },
    select: { id: true, paymentStatus: true },
  });
  if (!order) return { status: "not_found" };
  const update = await prisma.order.updateMany({
    where: {
      id: order.id,
      paymentStatus: { notIn: ["paid", "paid_stock_issue", "review_required"] },
    },
    data: { paymentStatus: "paid_stock_issue", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) },
  });
  return {
    status: update.count ? "paid_stock_issue" : order.paymentStatus,
    reference: orderReference(order.id),
  };
}

router.post("/payments/checkout/order", paymentLimiter, optionalUser, async (req, res) => {
  const credentials = getRazorpayCredentials();
  if (!credentials) {
    return res.status(503).json({ success: false, error: { message: "Online payments are not configured yet." } });
  }

  try {
    const { firstName, lastName, email, contactNumber, address, message, items } = req.body || {};
    const errors = [];
    if (typeof firstName !== "string" || firstName.trim().length < 1) errors.push("First name is required");
    if (!isValidEmail(email)) errors.push("Valid email is required");
    if (!isValidPhone(contactNumber)) errors.push("Enter a valid phone number with 10 to 15 digits");
    if (typeof address !== "string" || address.trim().length < 5) errors.push("Address is required");
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) errors.push("Add between 1 and 50 items");
    if (errors.length) return res.status(400).json({ success: false, error: { message: errors.join("; ") } });

    const productIds = [...new Set(items.map((item) => Number(item?.productId)).filter(Number.isInteger))];
    const products = await prisma.product.findMany({ where: { id: { in: productIds }, status: "active" } });
    const calculated = buildProductOrder(items, products);
    if (calculated.error) {
      return res.status(calculated.status || 400).json({ success: false, error: { message: calculated.error } });
    }

    const order = await prisma.order.create({
      data: {
        firstName: firstName.trim(),
        lastName: typeof lastName === "string" ? lastName.trim().slice(0, 100) : "",
        email: email.trim().toLowerCase(),
        contactNumber: contactNumber.trim(),
        address: address.trim(),
        message: typeof message === "string" ? message.trim() : "",
        source: "cart_checkout",
        status: "pending",
        paymentStatus: "creating",
        price: calculated.totalPaise / 100,
        userId: req.user?.id || null,
        tailoringFor: [],
        interestedIn: [],
        colors: [],
        patterns: [],
        items: {
          create: calculated.orderItems.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            colorName: item.colorName,
            sizeLabel: item.sizeLabel,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
        },
      },
    });

    try {
      const razorpayOrder = await razorpayRequest("/orders", credentials, {
        method: "POST",
        body: {
          amount: calculated.totalPaise,
          currency: INR,
          receipt: orderReference(order.id),
          notes: { grover_order_id: String(order.id) },
        },
      });
      if (!razorpayOrder?.id || Number(razorpayOrder.amount) !== calculated.totalPaise || razorpayOrder.currency !== INR) {
        throw new Error("Razorpay returned an invalid order");
      }

      await prisma.order.update({
        where: { id: order.id },
        data: { razorpayOrderId: razorpayOrder.id, paymentStatus: "created" },
      });

      return res.status(201).json({
        success: true,
        data: {
          orderId: order.id,
          reference: orderReference(order.id),
          keyId: credentials.keyId,
          razorpayOrderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      });
    } catch (error) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "failed" } }).catch(() => {});
      console.error("Razorpay order creation failed with status:", error.status || "network/error");
      return res.status(502).json({ success: false, error: { message: "Could not start the payment. Please try again." } });
    }
  } catch (error) {
    console.error("POST /payments/checkout/order error:", error);
    return res.status(500).json({ success: false, error: { message: "Could not prepare the order." } });
  }
});

router.post("/payments/checkout/verify", paymentLimiter, optionalUser, async (req, res) => {
  const credentials = getRazorpayCredentials();
  if (!credentials) {
    return res.status(503).json({ success: false, error: { message: "Online payments are not configured yet." } });
  }

  try {
    const { razorpay_order_id: razorpayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};
    if (typeof razorpayOrderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
      return res.status(400).json({ success: false, error: { message: "Invalid payment response." } });
    }

    const order = await prisma.order.findUnique({ where: { razorpayOrderId } });
    if (!order || (order.userId && order.userId !== req.user?.id)) {
      return res.status(404).json({ success: false, error: { message: "Order not found." } });
    }

    const expectedSignature = paymentSignature(razorpayOrderId, paymentId, credentials.keySecret);
    if (!safeHexEqual(signature, expectedSignature)) {
      return res.status(400).json({ success: false, error: { message: "Payment signature could not be verified." } });
    }

    let payment;
    try {
      payment = await razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`, credentials);
    } catch (error) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "verification_pending", razorpayPaymentId: paymentId },
      });
      console.error("Razorpay payment status lookup failed with status:", error.status || "network/error");
      return res.status(200).json({ success: true, data: { reference: orderReference(order.id), paymentStatus: "verification_pending" } });
    }

    const expectedPaise = amountInPaise(order.price);
    if (payment?.order_id !== razorpayOrderId || Number(payment.amount) !== expectedPaise || payment.currency !== INR) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "review_required", razorpayPaymentId: paymentId },
      });
      return res.status(200).json({ success: true, data: { reference: orderReference(order.id), paymentStatus: "review_required" } });
    }

    if (payment.status === "captured") {
      let result;
      try {
        result = await prisma.$transaction((tx) => markOrderCaptured(tx, razorpayOrderId, paymentId, payment.amount, payment.currency));
      } catch (error) {
        if (error.code !== "PAYMENT_STOCK_RACE") throw error;
        result = await markStockIssue(razorpayOrderId, paymentId);
      }
      return res.status(200).json({ success: true, data: { reference: result.reference || orderReference(order.id), paymentStatus: result.status } });
    }

    if (payment.status === "authorized") {
      await prisma.order.updateMany({
        where: { id: order.id, paymentStatus: { notIn: ["paid", "paid_stock_issue", "review_required"] } },
        data: { paymentStatus: "authorized", razorpayPaymentId: paymentId },
      });
      return res.status(200).json({ success: true, data: { reference: orderReference(order.id), paymentStatus: "authorized" } });
    }

    await prisma.order.updateMany({
      where: { id: order.id, paymentStatus: { notIn: ["paid", "paid_stock_issue", "review_required"] } },
      data: { paymentStatus: "failed", razorpayPaymentId: paymentId },
    });
    return res.status(400).json({ success: false, error: { message: "Payment was not captured. Please retry." } });
  } catch (error) {
    console.error("POST /payments/checkout/verify error:", error);
    return res.status(500).json({ success: false, error: { message: "Could not verify the payment. Contact us with your order reference." } });
  }
});

router.post("/webhooks/razorpay", async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return res.status(503).json({ success: false, error: { message: "Webhook verification is not configured." } });
  }

  const rawBody = req.rawBody;
  const signature = req.get("x-razorpay-signature");
  const eventId = req.get("x-razorpay-event-id");
  if (!Buffer.isBuffer(rawBody) || !eventId || typeof signature !== "string") {
    return res.status(400).json({ success: false, error: { message: "Invalid webhook request." } });
  }

  const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest();
  if (!safeHexEqual(signature, expectedSignature)) {
    return res.status(400).json({ success: false, error: { message: "Invalid webhook signature." } });
  }

  const eventType = typeof req.body?.event === "string" ? req.body.event : "unknown";
  const paymentEntity = req.body?.payload?.payment?.entity || null;
  const orderEntity = req.body?.payload?.order?.entity || null;
  const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
  const paymentId = paymentEntity?.id || null;
  const isCapturedEvent = eventType === "payment.captured" || eventType === "order.paid";

  try {
    let result;
    try {
      result = await prisma.$transaction(async (tx) => {
        await tx.razorpayWebhookEvent.create({ data: { eventId, eventType } });
        if (!isCapturedEvent || !razorpayOrderId) return { status: "received" };
        return markOrderCaptured(
          tx,
          razorpayOrderId,
          paymentId,
          paymentEntity?.amount ?? orderEntity?.amount,
          paymentEntity?.currency ?? orderEntity?.currency,
        );
      });
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(200).json({ success: true, data: { received: true, duplicate: true } });
      }
      if (error.code !== "PAYMENT_STOCK_RACE") throw error;

      result = await prisma.$transaction(async (tx) => {
        await tx.razorpayWebhookEvent.create({ data: { eventId, eventType } });
        const order = await tx.order.findUnique({ where: { razorpayOrderId }, select: { id: true } });
        if (order) {
          await tx.order.updateMany({
            where: {
              id: order.id,
              paymentStatus: { notIn: ["paid", "paid_stock_issue", "review_required"] },
            },
            data: { paymentStatus: "paid_stock_issue", ...(paymentId ? { razorpayPaymentId: paymentId } : {}) },
          });
        }
        return { status: "paid_stock_issue" };
      });
    }

    return res.status(200).json({ success: true, data: { received: true, paymentStatus: result.status } });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(200).json({ success: true, data: { received: true, duplicate: true } });
    }
    console.error("Razorpay webhook processing failed:", error);
    return res.status(503).json({ success: false, error: { message: "Webhook processing failed." } });
  }
});

export default router;
