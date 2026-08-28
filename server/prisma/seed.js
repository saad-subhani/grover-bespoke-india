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

  // Create default testimonials (current site content)
  const sampleTestimonials = [
    { name: "Mr. Arthur Pendelton", location: "London", review: "The craftsmanship is unparalleled. I've never felt more confident in a suit. Grover's attention to detail is truly something special.", imageUrl: "/uploads/testimonial-arthur-pendelton.jpg", sortOrder: 0 },
    { name: "Mr. Karan Kathuria", location: "New Delhi", review: "Impeccable service from start to finish. The team at Grover Bespoke knows exactly how to craft a suit that fits both your body and personality.", imageUrl: "/uploads/testimonial-karan-kathuria.jpg", sortOrder: 1 },
    { name: "Mr. Sam Relph", location: "Turkey", review: "Amazing selection.. Amazing service.. Have been visiting Grover's for all my custom tailoring needs since the last 10 years and all I can say is that this is the best collection and tailoring services I've seen in my life.", imageUrl: "/uploads/testimonial-sam-relph.jpg", sortOrder: 2 },
    { name: "Mr. Francis Taylor", location: "New Delhi", review: "A masterpiece of tailoring. The fabric quality and the precision of the cut are beyond anything I've experienced before.", imageUrl: "/uploads/testimonial-francis-taylor.jpg", sortOrder: 3 },
  ];

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({ data: sampleTestimonials });
    console.log(`Created ${sampleTestimonials.length} sample testimonials`);
  }

  // Seed default blog posts
  const sampleBlogs = [
    {
      title: "Formal Shirt Styling Hacks Every Man Should Know to Look Professional",
      slug: "formal-shirt-styling-hacks-every-man-should-know-to-look-professional",
      excerpt: "Key Takeaways A well-fitted formal shirt instantly improves posture, confidence, and professional presence. Learn the essential styling rules every man needs.",
      content: "<p>Understanding how to style a formal shirt properly can completely transform your professional appearance. A well-fitted shirt not only looks better but also improves your posture and confidence throughout the day.</p><h2>Essential Styling Rules</h2><p>Start with the fit. The shoulder seams should align perfectly with your natural shoulder line. The cuffs should extend just past your wrist bone when your arms are relaxed. The collar should allow one finger to slide in comfortably when buttoned.</p><ul><li>Choose the right collar for your face shape</li><li>Ensure proper sleeve length</li><li>Tuck it in correctly for a clean line</li><li>Consider the fabric weight for the season</li></ul><p>These fundamentals apply whether you're wearing a crisp white poplin for the boardroom or a subtle patterned oxford for creative environments.</p>",
      imageUrl: "/uploads/blog-formal-shirt.jpg",
      status: "published",
      publishedDate: new Date("2026-03-24"),
    },
    {
      title: "Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season",
      slug: "smart-casual-winter-office-wear-for-men-look-stylish-professional-this-season",
      excerpt: "Smart casual winter office wear for men should balance professional style, warmth, and comfort. Discover the key pieces to build a versatile winter wardrobe.",
      content: "<p>Navigating smart casual dress codes in winter requires strategic layering and the right fabric choices. The goal is to maintain a polished appearance while staying warm through commuting and temperature fluctuations.</p><h2>Core Winter Pieces</h2><p>A well-structured merino wool sweater over a crisp shirt provides warmth without bulk. Pair it with tailored wool trousers and leather boots for a complete look.</p><ul><li>Merino or cashmere layers for warmth</li><li>Wool or flannel trousers</li><li>Leather boots or brogues</li><li>Structured overcoat for outdoor</li></ul><p>Color palette: charcoal, navy, camel, and deep burgundy work well for winter professional settings.</p>",
      imageUrl: "/uploads/blog-smart-casual.jpg",
      status: "published",
      publishedDate: new Date("2026-03-24"),
    },
    {
      title: "Polyester vs Cotton: What's the Real Difference?",
      slug: "polyester-vs-cotton-whats-the-real-difference",
      excerpt: "What is the difference between polyester and cotton? Cotton and Polyester are the two most common fabrics in clothing. Understanding their properties helps you choose the right garment for every occasion.",
      content: "<p>Choosing between polyester and cotton comes down to understanding how each fabric performs in different situations. Both have their place in a well-rounded wardrobe.</p><h2>Cotton: Natural Comfort</h2><p>Cotton is a natural fiber known for breathability and softness. It absorbs moisture, making it comfortable in warm weather, but can feel damp in humidity.</p><ul><li>Highly breathable and hypoallergenic</li><li>Soft against skin</li><li>Biodegradable and renewable</li><li>Can shrink and wrinkle</li></ul><h2>Polyester: Performance Engineered</h2><p>Polyester is a synthetic fiber designed for durability and wrinkle resistance. Modern blends offer improved breathability.</p><ul><li>Wrinkle-resistant and quick-drying</li><li>Retains shape and color well</li><li>Moisture-wicking properties</li><li>Less breathable than natural fibers</li></ul><p>Best of both worlds: cotton-poly blends combine comfort with easy care.</p>",
      imageUrl: "/uploads/blog-polyester-cotton.png",
      status: "published",
      publishedDate: new Date("2026-03-24"),
    },
  ];

  const existingBlogs = await prisma.blog.count();
  if (existingBlogs === 0) {
    await prisma.blog.createMany({ data: sampleBlogs });
    console.log(`Created ${sampleBlogs.length} sample blog posts`);
  }

  // Seed social link platforms (urls left empty -> hidden on site until filled)
  const socialPlatforms = [
    { platform: "instagram", url: null, sortOrder: 0 },
    { platform: "facebook", url: null, sortOrder: 1 },
    { platform: "youtube", url: null, sortOrder: 2 },
    { platform: "twitter", url: null, sortOrder: 3 },
    { platform: "linkedin", url: null, sortOrder: 4 },
    { platform: "pinterest", url: null, sortOrder: 5 },
    { platform: "whatsapp", url: null, sortOrder: 6 },
  ];

  let socialCount = 0;
  for (const link of socialPlatforms) {
    const existing = await prisma.socialLink.findUnique({ where: { platform: link.platform } });
    if (!existing) {
      await prisma.socialLink.create({ data: link });
      socialCount++;
    }
  }
  console.log(`Created ${socialCount} social link platforms`);

  // Seed sample videos (shown on the fabric "Understanding the Fabric" section)
  const existingVideos = await prisma.video.count();
  if (existingVideos === 0) {
    const createdVideos = await prisma.video.createMany({
      data: [
        { title: "Understanding Fabric Weaves", videoType: "self_hosted", videoUrl: "/uploads/video-fabric-weave.mp4", coverImage: "/collections/tailor.png", sortOrder: 0, isActive: true },
        { title: "Choosing the Right Fabric", videoType: "youtube", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", coverImage: "/collections/thumb2.png", sortOrder: 1, isActive: true },
        { title: "Seasonal Fabric Guide", videoType: "youtube", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", coverImage: "/collections/thumb3.png", sortOrder: 2, isActive: true },
      ],
    });
    console.log(`Created ${createdVideos.count} sample videos`);
  }

  // Seed sample founders (shown on the About us founder slider)
  const sampleFounders = [
    {
      title: "Founder's Message",
      name: "Paavni Grover",
      role: "Co-Founder, Grover Bespoke",
      message: "Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.",
      imageUrl: null,
      sortOrder: 0,
      isActive: true,
    },
    {
      title: "Chairman's Message",
      name: "Paavni Grover",
      role: "Chairman, Grover Bespoke",
      message: "Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.",
      imageUrl: null,
      sortOrder: 1,
      isActive: true,
    },
    {
      title: "CEO's Message",
      name: "Paavni Grover",
      role: "CEO, Grover Bespoke",
      message: "Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time.",
      imageUrl: null,
      sortOrder: 2,
      isActive: true,
    },
  ];

  const existingFounders = await prisma.founder.count();
  if (existingFounders === 0) {
    await prisma.founder.createMany({ data: sampleFounders });
    console.log(`Created ${sampleFounders.length} sample founders`);
  }

  // Seed fabric categories (shown on the Sample Swatches "Fabric Categories" section).
  // Preserves the current site content exactly (12 cards, ordered for the 4-column masonry).
  const sampleFabricCategories = [
    { title: "Wedding Wear", description: "Structured breathable fabrics for formal business wear", imageUrl: "/collections/wedding-fabric.png", sortOrder: 0 },
    { title: "Wedding & Occasion", description: "Rich textures and refined finishes for occasions", imageUrl: "/collections/wedding-fabric.png", sortOrder: 1 },
    { title: "Lightweight Fabrics", description: "Easy, comfortable fabrics for everyday warm weather", imageUrl: "/collections/wedding-fabric.png", sortOrder: 2 },
    { title: "Premium Fabrics", description: "Sourced materials known for quality, feel, durability", imageUrl: "/collections/wedding-fabric.png", sortOrder: 3 },
    { title: "Wedding Wear", description: "Structured breathable fabrics for formal business wear", imageUrl: "/collections/wedding-fabric.png", sortOrder: 4 },
    { title: "Wedding & Occasion", description: "Rich textures and refined finishes for occasions", imageUrl: "/collections/wedding-fabric.png", sortOrder: 5 },
    { title: "Lightweight Fabrics", description: "Easy, comfortable fabrics for everyday warm weather", imageUrl: "/collections/wedding-fabric.png", sortOrder: 6 },
    { title: "Premium Fabrics", description: "Sourced materials known for quality, feel, durability", imageUrl: "/collections/wedding-fabric.png", sortOrder: 7 },
    { title: "Wedding Wear", description: "Structured breathable fabrics for formal business wear", imageUrl: "/collections/wedding-fabric.png", sortOrder: 8 },
    { title: "Wedding & Occasion", description: "Rich textures and refined finishes for occasions", imageUrl: "/collections/wedding-fabric.png", sortOrder: 9 },
    { title: "Lightweight Fabrics", description: "Easy, comfortable fabrics for everyday warm weather", imageUrl: "/collections/wedding-fabric.png", sortOrder: 10 },
    { title: "Premium Fabrics", description: "Sourced materials known for quality, feel, durability", imageUrl: "/collections/wedding-fabric.png", sortOrder: 11 },
  ];

  const existingFabricCategories = await prisma.fabricCategory.count();
  if (existingFabricCategories === 0) {
    await prisma.fabricCategory.createMany({ data: sampleFabricCategories });
    console.log(`Created ${sampleFabricCategories.length} sample fabric categories`);
  }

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