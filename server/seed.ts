import { storage } from "./storage";
import type { InsertUser, InsertCategory, InsertRfq, InsertQuotation, InsertSupplier } from "@shared/schema";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

async function seed() {
  console.log("🌱 Starting database seed...");
  
  // Clear existing data
  console.log("🗑️  Clearing existing data...");
  try {
    await storage.clearAllData();
    console.log("✅ Cleared all existing data");
  } catch (error) {
    console.log("⚠️  Note: Error clearing data (database might be empty)");
  }
  
  // Hash passwords for demo accounts
  const hashedBuyerPass = await bcrypt.hash("pass123", SALT_ROUNDS);
  const hashedAdminPass = await bcrypt.hash("admin123", SALT_ROUNDS);

  // Create categories
  const categoryData: InsertCategory[] = [
    {
      name: "Construction & Real Estate",
      namebn: "নির্মাণ ও রিয়েল এস্টেট",
      icon: "Building2",
    },
    {
      name: "Garments & Textiles",
      namebn: "পোশাক ও টেক্সটাইল",
      icon: "Shirt",
    },
    {
      name: "Media & Advertising",
      namebn: "মিডিয়া ও বিজ্ঞাপন",
      icon: "Megaphone",
    },
    {
      name: "Trading & Distribution",
      namebn: "ব্যবসা ও বিতরণ",
      icon: "Store",
    },
    {
      name: "Transport & Logistics",
      namebn: "পরিবহন ও লজিস্টিক্স",
      icon: "Truck",
    },
    {
      name: "Export / Import",
      namebn: "রপ্তানি / আমদানি",
      icon: "Ship",
    },
  ];

  const categories = await Promise.all(
    categoryData.map((cat) => storage.createCategory(cat))
  );
  console.log(`✅ Created ${categories.length} categories`);

  // Create users - matching the requirements
  const buyerData: InsertUser[] = [
    {
      email: "buyer@securely.com",
      password: hashedBuyerPass,
      name: "Rashid Ahmed",
      company: "Dhaka Construction Ltd",
      role: "buyer",
      isVerified: false,
    },
    {
      email: "buyer2@securely.com",
      password: hashedBuyerPass,
      name: "Nazia Khan",
      company: "Ocean Trade BD",
      role: "buyer",
      isVerified: false,
    },
  ];

  const sellerData: InsertUser[] = [
    {
      email: "seller@securely.com",
      password: hashedBuyerPass,
      name: "Kamal Hossain",
      company: "Bengal Logistics",
      role: "seller",
      isVerified: true,
    },
    {
      email: "seller2@securely.com",
      password: hashedBuyerPass,
      name: "Fatima Begum",
      company: "Tex & Stitch Suppliers",
      role: "seller",
      isVerified: false,
    },
    {
      email: "seller3@securely.com",
      password: hashedBuyerPass,
      name: "Abdullah Rahman",
      company: "Dhaka Building Materials",
      role: "seller",
      isVerified: true,
    },
  ];

  const adminData: InsertUser = {
    email: "admin@securely.com",
    password: hashedAdminPass,
    name: "Admin User",
    company: "Securely Platform",
    role: "admin",
    isVerified: true,
  };

  const buyers = await Promise.all(buyerData.map((b) => storage.createUser(b)));
  const sellers = await Promise.all(sellerData.map((s) => storage.createUser(s)));
  const admin = await storage.createUser(adminData);
  console.log(`✅ Created ${buyers.length} buyers, ${sellers.length} sellers, 1 admin`);

  // Create 6 verified suppliers for marketplace directory
  const supplierData: InsertSupplier[] = [
    {
      companyName: "Dhaka Cement Traders",
      description: "Leading supplier of construction materials across Bangladesh",
      categoryId: categories[0].id,
      location: "Dhaka",
      isVerified: true,
      products: "Cement, rod, tiles, construction materials",
      rating: 4.8,
      completedOrders: 450,
      specialization: "Construction materials, bulk supply",
      yearsInBusiness: 12,
    },
    {
      companyName: "Bangla Freight & Logistics",
      description: "Reliable logistics partner for domestic and export shipments",
      categoryId: categories[4].id,
      location: "Chattogram",
      isVerified: true,
      products: "Dhaka-CTG route, warehouse handling, freight forwarding",
      rating: 4.6,
      completedOrders: 320,
      specialization: "Freight forwarding, customs clearance",
      yearsInBusiness: 8,
    },
    {
      companyName: "Ocean Trade BD",
      description: "International trade specialist with LC facility",
      categoryId: categories[5].id,
      location: "Dhaka EPZ",
      isVerified: true,
      products: "Clinker, wheat, chemicals (LC available)",
      rating: 4.5,
      completedOrders: 180,
      specialization: "Import/export, LC arrangements",
      yearsInBusiness: 6,
    },
    {
      companyName: "Tex & Stitch Suppliers",
      description: "Quality garment accessories and trims supplier",
      categoryId: categories[1].id,
      location: "Narayanganj",
      isVerified: false,
      products: "Fabrics, trims, labels, garment accessories",
      rating: 4.2,
      completedOrders: 95,
      specialization: "Garment accessories, RMG supply",
      yearsInBusiness: 4,
    },
    {
      companyName: "City Media Hub",
      description: "Award-winning creative agency for TVC and digital campaigns",
      categoryId: categories[2].id,
      location: "Dhaka",
      isVerified: true,
      products: "TVC production, digital campaigns, post-production",
      rating: 4.9,
      completedOrders: 210,
      specialization: "Video production, creative services",
      yearsInBusiness: 10,
    },
    {
      companyName: "Greenline Distribution",
      description: "FMCG distribution network covering major cities",
      categoryId: categories[3].id,
      location: "Gazipur",
      isVerified: true,
      products: "FMCG, household items, corporate supply chain",
      rating: 4.7,
      completedOrders: 580,
      specialization: "FMCG distribution, retail supply",
      yearsInBusiness: 15,
    },
  ];

  const suppliersCreated = await Promise.all(
    supplierData.map((s) => storage.createSupplier(s))
  );
  console.log(`✅ Created ${suppliersCreated.length} suppliers`);

  // Create 30 RFQs (5 per category for a bustling marketplace)
  const rfqData: InsertRfq[] = [
    // Construction & Real Estate (3)
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Supply 10 tons of premium cement for Dhaka site",
      description: "Need high-quality OPC cement for ongoing construction project in Gulshan. Must meet BDS standards and include delivery.",
      quantity: "10 tons",
      budget: "BDT 1,80,000",
      deliveryDate: "2025-11-12",
      quotationDeadline: "2025-11-08",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Electrical fittings for 8-storey commercial building",
      description: "Require complete electrical fittings including switches, sockets, MCBs, and wiring for commercial building in Chattogram.",
      quantity: "As per BOQ",
      budget: "BDT 95,000",
      deliveryDate: "2025-11-10",
      quotationDeadline: "2025-11-06",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Ready-mix concrete for Gulshan project",
      description: "Need M25 grade ready-mix concrete for foundation work. Site location: Gulshan-2, Dhaka. Delivery at site required.",
      quantity: "50 cubic meters",
      budget: "BDT 4,50,000",
      deliveryDate: "2025-11-15",
      quotationDeadline: "2025-11-09",
    },
    // Garments & Textiles (3)
    {
      buyerId: buyers[1].id,
      categoryId: categories[1].id,
      title: "Knitted cotton fabric, 2,000 yards, for export order",
      description: "Premium quality single jersey knitted cotton fabric. GSM: 180-200. Colors: White, Navy, Black. For export to European market.",
      quantity: "2,000 yards",
      budget: "BDT 3,20,000",
      deliveryDate: "2025-11-09",
      quotationDeadline: "2025-11-05",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[1].id,
      title: "Heat transfer labels for 5,000 pcs",
      description: "Need customized heat transfer labels for garments. Size: 5cm x 3cm. Design will be provided. Urgent requirement.",
      quantity: "5,000 pieces",
      budget: "BDT 55,000",
      deliveryDate: "2025-11-07",
      quotationDeadline: "2025-11-03",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[1].id,
      title: "Packaging & poly for woven shirts",
      description: "Polybags and cardboard packaging for woven shirts export. Size: 40cm x 30cm polybags, standard cartons.",
      quantity: "10,000 polybags + 200 cartons",
      budget: "BDT 40,000",
      deliveryDate: "2025-11-11",
      quotationDeadline: "2025-11-06",
    },
    // Media & Advertising (3)
    {
      buyerId: buyers[0].id,
      categoryId: categories[2].id,
      title: "30-sec TVC production for local brand",
      description: "Complete TVC production including concept, shoot, and editing for FMCG brand launch. Broadcast quality required.",
      quantity: "1 TVC (30 seconds)",
      budget: "BDT 2,50,000",
      deliveryDate: "2025-11-18",
      quotationDeadline: "2025-11-10",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[2].id,
      title: "Post-production + color grading",
      description: "Professional color grading and post-production for corporate video content. Raw footage will be provided.",
      quantity: "2 videos (5 mins each)",
      budget: "BDT 80,000",
      deliveryDate: "2025-11-12",
      quotationDeadline: "2025-11-07",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[2].id,
      title: "Digital campaign content for 1 month",
      description: "Social media content creation (posts, stories, reels) for real estate project. 20 posts + 10 reels required.",
      quantity: "30 content pieces",
      budget: "BDT 1,20,000",
      deliveryDate: "2025-11-20",
      quotationDeadline: "2025-11-12",
    },
    // Trading & Distribution (3)
    {
      buyerId: buyers[1].id,
      categoryId: categories[3].id,
      title: "Food-grade plastic containers (5,000 pcs)",
      description: "Food-safe plastic containers with lids. Capacity: 500ml. Must have FDA approval. For retail distribution.",
      quantity: "5,000 pieces",
      budget: "BDT 2,10,000",
      deliveryDate: "2025-11-13",
      quotationDeadline: "2025-11-08",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[3].id,
      title: "Stationery supply for regional office (12 items)",
      description: "Bulk stationery procurement: A4 paper (100 reams), pens, staplers, files, and other office supplies. Delivery to Sylhet office.",
      quantity: "As per list",
      budget: "BDT 65,000",
      deliveryDate: "2025-11-06",
      quotationDeadline: "2025-11-03",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[3].id,
      title: "Auto spare parts import partner",
      description: "Looking for reliable importer/distributor of genuine auto spare parts. Focus on Japanese brands. Long-term partnership preferred.",
      quantity: "Bulk order",
      budget: "BDT 3,60,000",
      deliveryDate: "2025-11-25",
      quotationDeadline: "2025-11-15",
    },
    // Transport & Logistics (3)
    {
      buyerId: buyers[0].id,
      categoryId: categories[4].id,
      title: "Monthly logistics contract for Dhaka–Chattogram route",
      description: "Reliable transport partner for monthly cargo movement. Covered trucks required. Approximately 25 trips per month.",
      quantity: "25 trips/month",
      budget: "BDT 1,00,000",
      deliveryDate: "2025-11-08",
      quotationDeadline: "2025-11-04",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[4].id,
      title: "Reefer truck for perishable goods (daily)",
      description: "Temperature-controlled truck for daily delivery of frozen goods within Dhaka. Early morning delivery essential.",
      quantity: "Daily service",
      budget: "BDT 70,000",
      deliveryDate: "2025-11-09",
      quotationDeadline: "2025-11-05",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[4].id,
      title: "Warehouse space (Mirpur)",
      description: "Need 2,000 sq ft warehouse space in Mirpur area. Must have 24/7 security and loading facilities. 6-month contract minimum.",
      quantity: "2,000 sq ft",
      budget: "BDT 55,000",
      deliveryDate: "2025-11-15",
      quotationDeadline: "2025-11-10",
    },
    // Export / Import (3)
    {
      buyerId: buyers[1].id,
      categoryId: categories[5].id,
      title: "Clinker import — verified supplier only",
      description: "Import high-quality clinker for cement manufacturing. Need verified international supplier with LC payment facility.",
      quantity: "5,000 MT",
      budget: "USD 30,000",
      deliveryDate: "2025-11-30",
      quotationDeadline: "2025-11-20",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[5].id,
      title: "Wheat shipment trial order",
      description: "Looking for wheat import for trial order. Food-grade quality. If successful, will place larger orders. LC available.",
      quantity: "100 MT",
      budget: "USD 12,000",
      deliveryDate: "2025-11-28",
      quotationDeadline: "2025-11-18",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[5].id,
      title: "Chemicals for textile (Bangladesh buyer, LC possible)",
      description: "Import reactive dyes and chemicals for textile processing. Need reliable supplier with certification. LC payment accepted.",
      quantity: "As per specification",
      budget: "USD 8,500",
      deliveryDate: "2025-11-26",
      quotationDeadline: "2025-11-16",
    },
    // Additional Construction & Real Estate (2 more)
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Interior fit-out for Gulshan office (material + labour)",
      description: "Complete interior fit-out work including false ceiling, flooring, electrical, painting for 2,500 sq ft office space in Gulshan.",
      quantity: "2,500 sq ft",
      budget: "BDT 3,80,000",
      deliveryDate: "2025-11-18",
      quotationDeadline: "2025-11-10",
      deliveryLocation: "Gulshan, Dhaka",
      paymentTerms: "30 days",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Scaffolding rental for 30 days",
      description: "Need scaffolding rental for ongoing construction project. Height requirement: 40 feet. Setup and dismantling included.",
      quantity: "Full building coverage",
      budget: "BDT 75,000",
      deliveryDate: "2025-11-14",
      quotationDeadline: "2025-11-05",
      deliveryLocation: "Mirpur, Dhaka",
      paymentTerms: "On delivery",
    },
    // Additional Trading & Distribution (2 more)
    {
      buyerId: buyers[1].id,
      categoryId: categories[3].id,
      title: "Monthly supply of A4 paper (10,000 reams)",
      description: "Bulk A4 paper procurement for monthly supply. Brand: PaperOne or equivalent. Framework agreement for 12 months.",
      quantity: "10,000 reams/month",
      budget: "BDT 2,60,000",
      deliveryDate: "2025-11-20",
      quotationDeadline: "2025-11-12",
      deliveryLocation: "Gazipur",
      paymentTerms: "7 days",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[3].id,
      title: "Corporate cleaning products (framework agreement)",
      description: "Monthly supply of cleaning products for corporate offices: detergents, mops, sanitizers, tissues. Certified products preferred.",
      quantity: "As per list",
      budget: "BDT 90,000",
      deliveryDate: "2025-11-09",
      quotationDeadline: "2025-11-04",
      deliveryLocation: "Banani, Dhaka",
      paymentTerms: "On delivery",
    },
    // Additional Media & Advertising (2 more)
    {
      buyerId: buyers[0].id,
      categoryId: categories[2].id,
      title: "Corporate profile video (3-4 mins)",
      description: "Professional corporate profile video including script, shoot, editing. HD quality with voiceover (Bengali & English).",
      quantity: "1 video (3-4 minutes)",
      budget: "BDT 1,40,000",
      deliveryDate: "2025-11-15",
      quotationDeadline: "2025-11-08",
      deliveryLocation: "Dhaka",
      paymentTerms: "30 days",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[2].id,
      title: "Product photoshoot for 25 SKUs",
      description: "Professional product photography for e-commerce. White background, multiple angles, high resolution images for 25 products.",
      quantity: "25 products",
      budget: "BDT 65,000",
      deliveryDate: "2025-11-11",
      quotationDeadline: "2025-11-06",
      deliveryLocation: "Studio (seller location)",
      paymentTerms: "On delivery",
    },
    // Additional Garments & Textiles (2 more)
    {
      buyerId: buyers[1].id,
      categoryId: categories[1].id,
      title: "Sewing thread (Coats equivalent) 2,500 cones",
      description: "High-quality sewing thread for garment manufacturing. Colors: white, black, navy. Coats or equivalent brand.",
      quantity: "2,500 cones",
      budget: "BDT 1,05,000",
      deliveryDate: "2025-11-08",
      quotationDeadline: "2025-11-03",
      deliveryLocation: "Narayanganj",
      paymentTerms: "7 days",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[1].id,
      title: "Poly + carton for export order",
      description: "Polybags (40x30cm) and export cartons for woven shirt order. Food-safe poly required for European buyer.",
      quantity: "15,000 polybags + 300 cartons",
      budget: "BDT 50,000",
      deliveryDate: "2025-11-10",
      quotationDeadline: "2025-11-05",
      deliveryLocation: "Ashulia",
      paymentTerms: "On delivery",
    },
    // Additional Transport & Logistics (2 more)
    {
      buyerId: buyers[0].id,
      categoryId: categories[4].id,
      title: "3 ton delivery truck (inside Dhaka) - monthly contract",
      description: "Need dedicated 3-ton covered truck for daily deliveries within Dhaka city. Driver and fuel included. GPS tracking required.",
      quantity: "Monthly contract",
      budget: "BDT 85,000",
      deliveryDate: "2025-11-12",
      quotationDeadline: "2025-11-07",
      deliveryLocation: "Dhaka",
      paymentTerms: "7 days",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[4].id,
      title: "CTG port to warehouse delivery - garment cartons",
      description: "Transport 40ft container load from Chattogram port to Ashulia warehouse. Time-sensitive garment export cargo.",
      quantity: "1 container (40ft)",
      budget: "BDT 1,10,000",
      deliveryDate: "2025-11-16",
      quotationDeadline: "2025-11-09",
      deliveryLocation: "Chattogram to Ashulia",
      paymentTerms: "On delivery",
    },
    // Additional Export / Import (2 more)
    {
      buyerId: buyers[1].id,
      categoryId: categories[5].id,
      title: "Import of Brazilian sugar - 1 container - need trusted supplier",
      description: "Looking for reliable Brazilian sugar import. ICUMSA 45 grade. First trial order, regular orders if quality good. LC available.",
      quantity: "1 container (20MT approx)",
      budget: "USD 14,000",
      deliveryDate: "2025-11-25",
      quotationDeadline: "2025-11-17",
      deliveryLocation: "Chattogram Port",
      paymentTerms: "LC at sight",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[5].id,
      title: "Clinker - test shipment - must be verified seller",
      description: "Test shipment of clinker for cement plant. Verified international supplier only. Payment via LC. Quality certificate required.",
      quantity: "500 MT",
      budget: "USD 30,000",
      deliveryDate: "2025-11-30",
      quotationDeadline: "2025-11-20",
      deliveryLocation: "Chattogram Port",
      paymentTerms: "LC at sight",
    },
  ];

  const rfqs = await Promise.all(rfqData.map((r) => storage.createRfq(r)));
  console.log(`✅ Created ${rfqs.length} RFQs`);

  // Create realistic quotations for multiple RFQs
  const quotationData: InsertQuotation[] = [
    // Quotations for RFQ 0 (Cement)
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[2].id,
      price: "BDT 1,75,000",
      deliveryTime: "5 days",
      note: "Premium OPC cement from our Chattogram factory. Free delivery and unloading included.",
    },
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[0].id,
      price: "BDT 1,82,000",
      deliveryTime: "7 days",
      note: "High-grade cement meeting all BDS standards. Can provide quality certificates.",
    },
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[1].id,
      price: "BDT 1,78,500",
      deliveryTime: "4 days",
      note: "Fastest delivery guaranteed. Stock available in Dhaka warehouse.",
    },
    // Quotations for RFQ 1 (Electrical fittings)
    {
      rfqId: rfqs[1].id,
      sellerId: sellers[2].id,
      price: "BDT 92,000",
      deliveryTime: "6 days",
      note: "Complete electrical package with branded items. Installation support available.",
    },
    {
      rfqId: rfqs[1].id,
      sellerId: sellers[0].id,
      price: "BDT 89,500",
      deliveryTime: "8 days",
      note: "Best quality electrical fittings. Warranty included on all items.",
    },
    // Quotations for RFQ 3 (Cotton fabric)
    {
      rfqId: rfqs[3].id,
      sellerId: sellers[1].id,
      price: "BDT 3,15,000",
      deliveryTime: "10 days",
      note: "Export-quality knitted fabric from Narayanganj mills. Can provide samples.",
    },
    {
      rfqId: rfqs[3].id,
      sellerId: sellers[2].id,
      price: "BDT 3,22,000",
      deliveryTime: "8 days",
      note: "Premium cotton with European standard quality. Faster delivery.",
    },
    {
      rfqId: rfqs[3].id,
      sellerId: sellers[0].id,
      price: "BDT 3,18,500",
      deliveryTime: "12 days",
      note: "Organic cotton fabric option available. Best for export market.",
    },
    // Quotations for RFQ 6 (TVC Production)
    {
      rfqId: rfqs[6].id,
      sellerId: sellers[0].id,
      price: "BDT 2,45,000",
      deliveryTime: "15 days",
      note: "Professional TVC production with award-winning creative team. Portfolio available.",
    },
    {
      rfqId: rfqs[6].id,
      sellerId: sellers[1].id,
      price: "BDT 2,38,000",
      deliveryTime: "18 days",
      note: "Competitive pricing with experienced production crew. Multiple revisions included.",
    },
    // Quotations for RFQ 9 (Plastic containers)
    {
      rfqId: rfqs[9].id,
      sellerId: sellers[2].id,
      price: "BDT 2,05,000",
      deliveryTime: "10 days",
      note: "FDA-approved food-grade containers. Bulk discount applied.",
    },
    {
      rfqId: rfqs[9].id,
      sellerId: sellers[0].id,
      price: "BDT 2,08,500",
      deliveryTime: "7 days",
      note: "Premium quality containers with airtight lids. Faster delivery option.",
    },
    // Quotations for RFQ 12 (Logistics contract)
    {
      rfqId: rfqs[12].id,
      sellerId: sellers[0].id,
      price: "BDT 95,000",
      deliveryTime: "Immediate",
      note: "Experienced in Dhaka-Chattogram route. GPS-tracked fleet. Monthly contract.",
    },
    {
      rfqId: rfqs[12].id,
      sellerId: sellers[2].id,
      price: "BDT 98,500",
      deliveryTime: "Immediate",
      note: "Covered trucks with insurance. 24/7 customer support. Long-term rates negotiable.",
    },
    {
      rfqId: rfqs[12].id,
      sellerId: sellers[1].id,
      price: "BDT 92,000",
      deliveryTime: "From Nov 5",
      note: "Best rates for monthly contract. Reliable service with tracking system.",
    },
  ];

  const quotations = await Promise.all(
    quotationData.map((q) => storage.createQuotation(q))
  );
  console.log(`✅ Created ${quotations.length} quotations`);

  // Award one RFQ to demonstrate workflow (buyer@securely.com has 1 awarded deal)
  await storage.updateRfqStatus(rfqs[0].id, "awarded", sellers[2].id);
  await storage.updateQuotationStatus(quotations[0].id, "accepted");
  console.log("✅ Awarded 1 RFQ to demonstrate workflow");

  console.log("\n✨ Database seed completed successfully!");
  console.log("\n📝 Demo accounts:");
  console.log("Buyer (Dhaka Construction Ltd): buyer@securely.com / pass123");
  console.log("  - 2 active RFQs + 1 awarded deal");
  console.log("Buyer (Ocean Trade BD): buyer2@securely.com / pass123");
  console.log("  - Multiple RFQs in Export/Import category");
  console.log("Seller (Bengal Logistics - Verified): seller@securely.com / pass123");
  console.log("Seller (Tex & Stitch - NOT Verified): seller2@securely.com / pass123");
  console.log("Seller (Dhaka Building Materials - Verified): seller3@securely.com / pass123");
  console.log("Admin: admin@securely.com / admin123");
  console.log(`\n📊 Database contains: ${rfqs.length} RFQs, ${quotations.length} quotations`);
}

seed()
  .then(() => {
    console.log("✅ Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  });
