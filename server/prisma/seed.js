import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin
  const passwordHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.admin.upsert({
    where: { email: "admin@grover.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@grover.com",
      passwordHash,
      role: "admin",
    },
  });
  console.log(`Admin created: ${admin.email}`);

  // Create categories
  const categories = [
    { name: "Business Wear", slug: "business-wear", gender: "male", imageUrl: null, parentId: null },
    { name: "Suits", slug: "suits", gender: "male", imageUrl: null, parentId: null },
    { name: "Tuxedos", slug: "tuxedos", gender: "male", imageUrl: null, parentId: null },
    { name: "Blazers", slug: "blazers", gender: "male", imageUrl: null, parentId: null },
    { name: "Shirts", slug: "shirts", gender: "male", imageUrl: null, parentId: null },
    { name: "Women's Wear", slug: "womens-wear", gender: "female", imageUrl: null, parentId: null },
    { name: "Women's Suits", slug: "womens-suits", gender: "female", imageUrl: null, parentId: null },
    { name: "Women's Formals", slug: "womens-formals", gender: "female", imageUrl: null, parentId: null },
  ];

  const createdCategories = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = created;
  }
  console.log(`Created ${categories.length} categories`);

  // Create a sample product
  const sampleProduct = await prisma.product.upsert({
    where: { sku: "26IMZ4068PFCK" },
    update: {},
    create: {
      sku: "26IMZ4068PFCK",
      name: "Grey solid slim fit formal two piece suit.",
      slug: "grey-solid-slim-fit-formal-two-piece-suit",
      gender: "male",
      categoryId: createdCategories["business-wear"]?.id || null,
      price: 11588,
      currency: "INR",
      description: "The sharp and tailored silhouette of a tuxedo is paired with a sophisticated notch lapel, front button closure, and practical flap pockets. Crafted with refined fabric and clean finishing, this piece is made for formal occasions, evening events, and polished business settings.",
      materials: "A refined suiting fabric with a smooth surface, structured drape, and comfortable hand feel. Designed to hold its shape through long wear while keeping a polished finish.",
      details: "Slim fit two-piece suit with structured shoulders, front closure, flap pockets, pressed trousers, and a clean formal profile.",
      packaging: "Packed with care to protect the garment during delivery and preserve its shape on arrival.",
      status: "active",
      inventoryMode: "unlimited",
      stockQuantity: null,
      colors: {
        create: [
          { name: "Khaki", code: "C6354", imageUrl: null, isDefault: false },
          { name: "Grey", code: "C7354", imageUrl: null, isDefault: true },
        ],
      },
      sizes: {
        create: [
          { sizeLabel: "44", isAvailable: true },
          { sizeLabel: "46", isAvailable: true },
          { sizeLabel: "48", isAvailable: true },
          { sizeLabel: "50", isAvailable: true },
          { sizeLabel: "52", isAvailable: true },
          { sizeLabel: "54", isAvailable: true },
          { sizeLabel: "56", isAvailable: false },
          { sizeLabel: "58", isAvailable: false },
          { sizeLabel: "60", isAvailable: false },
        ],
      },
    },
  });
  console.log(`Sample product created: ${sampleProduct.name}`);

  // Create sample orders from the existing JSON data
  const sampleOrders = [
    { firstName: "Ahmed", lastName: "Khan", email: "ahmed.khan@email.com", contactNumber: "+91 9876543210", address: "45 Connaught Place, New Delhi - 110001", tailoringFor: ["Men"], interestedIn: ["Suits", "Blazers"], colors: ["Black", "Blue"], patterns: ["Pinstrips", "Checks"], message: "Need a formal suit for a wedding in July.", status: "completed", price: 25000 },
    { firstName: "John", lastName: "Smith", email: "john.smith@email.com", contactNumber: "+44 7911123456", address: "12 Oxford Street, London, W1D 2LB", tailoringFor: ["Men"], interestedIn: ["Tuxedos"], colors: ["Black"], patterns: ["Solids (No Pattern)"], message: "Black tuxedo for a gala event.", status: "in_progress", price: 35000 },
    { firstName: "Priya", lastName: "Sharma", email: "priya.sharma@email.com", contactNumber: "+91 9988776655", address: "22 Hauz Khas Village, New Delhi - 110016", tailoringFor: ["Women"], interestedIn: ["Women's Formals", "Blazers"], colors: ["Grey", "Others"], patterns: ["Nailhead", "Self Striped"], message: "Corporate wardrobe refresh.", status: "pending", price: 18000 },
  ];

    for (const order of sampleOrders) {
    await prisma.order.create({
      data: {
        ...order,
        tailoringFor: order.tailoringFor,
        interestedIn: order.interestedIn,
        colors: order.colors,
        patterns: order.patterns,
      },
    });
  }
  console.log(`Created ${sampleOrders.length} sample orders`);

  // Create sample enquiries
  const sampleEnquiries = [
    { name: "James Anderson", email: "james.anderson@email.com", contactNumber: "+1 2125559876", budget: "2 Lac", appointmentMode: "walk-in", service: "Suits - Men", preferredDate: "2025-06-10", preferredTime: "10:00 AM", message: "First-time bespoke suit consultation.", status: "completed", acceptedTerms: true },
    { name: "Michael Brown", email: "michael.b@email.com", contactNumber: "+44 7700900123", budget: "3 Lac", appointmentMode: "online", service: "Suits - Men", preferredDate: "2025-06-10", preferredTime: "02:00 PM", message: "Wedding suit, interested in Italian fabric.", status: "scheduled", acceptedTerms: true },
    { name: "Sofia Rodriguez", email: "sofia.r@email.com", contactNumber: "+34 612345678", budget: "1 Lac", appointmentMode: "online", service: "Suits - Women", preferredDate: "2025-06-15", preferredTime: "03:00 PM", message: "Corporate blazer fitting.", status: "scheduled", acceptedTerms: true },
  ];

  for (const enquiry of sampleEnquiries) {
    await prisma.enquiry.create({ data: enquiry });
  }
  console.log(`Created ${sampleEnquiries.length} sample enquiries`);

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });