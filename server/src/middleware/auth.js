import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: { message: "Missing or invalid token" } });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: { message: "Token expired or invalid" } });
  }
}

// Customer account tokens carry type: "user" (admin tokens do not)
export function requireUser(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: { message: "Missing or invalid token" } });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== "user") {
      return res.status(401).json({ success: false, error: { message: "Not a user token" } });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: { message: "Session expired, please login again" } });
  }
}

// Attaches req.user when a valid user token is present; never blocks (guest checkout)
export function optionalUser(req, _res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(header.split(" ")[1], JWT_SECRET);
      if (decoded.type === "user") req.user = decoded;
    } catch { /* guest */ }
  }
  next();
}