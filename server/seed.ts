import { storage } from "./storage";
import type { InsertUser, InsertCategory, InsertRfq, InsertQuotation } from "@shared/schema";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

async function seed() {
  console.log("🌱 Starting database seed...");
  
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
      name: "Trading & Distribution",
      namebn: "ব্যবসা ও বিতরণ",
      icon: "Store",
    },
    {
      name: "Media & Advertising",
      namebn: "মিডিয়া ও বিজ্ঞাপন",
      icon: "Megaphone",
    },
    {
      name: "Garments & Textiles",
      namebn: "পোশাক ও টেক্সটাইল",
      icon: "Shirt",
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

  // Create users (2 buyers, 3 sellers)
  const buyerData: InsertUser[] = [
    {
      email: "buyer@securely.com",
      password: hashedBuyerPass,
      name: "Rahman Industries",
      company: "Rahman Textiles Ltd",
      role: "buyer",
      isVerified: false,
    },
    {
      email: "buyer2@securely.com",
      password: hashedBuyerPass,
      name: "Nazia Ahmed",
      company: "Dhaka Construction Co",
      role: "buyer",
      isVerified: false,
    },
  ];

  const sellerData: InsertUser[] = [
    {
      email: "seller@securely.com",
      password: hashedBuyerPass,
      name: "Kamal Hossain",
      company: "Bengal Electronics",
      role: "seller",
      isVerified: true,
    },
    {
      email: "seller2@securely.com",
      password: hashedBuyerPass,
      name: "Fatima Supplies",
      company: "Fatima Trading House",
      role: "seller",
      isVerified: true,
    },
    {
      email: "seller3@securely.com",
      password: hashedBuyerPass,
      name: "Dhaka Materials",
      company: "Dhaka Building Materials",
      role: "seller",
      isVerified: false,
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

  // Create RFQs
  const rfqData: InsertRfq[] = [
    {
      buyerId: buyers[0].id,
      categoryId: categories[0].id,
      title: "Need 10 tons of premium cement",
      description:
        "Require high-quality cement for a construction project in Dhaka. Must meet BDS standards. Delivery needed at project site in Mirpur.",
      quantity: "10 tons",
      budget: "৳250,000",
      deliveryDate: "2025-02-15",
      quotationDeadline: "2025-01-20",
    },
    {
      buyerId: buyers[1].id,
      categoryId: categories[3].id,
      title: "Bulk order of cotton fabric",
      description:
        "Looking for 5000 yards of premium cotton fabric for our garments manufacturing unit. Color: White and Light Blue. GSM: 180-200.",
      quantity: "5000 yards",
      budget: "৳180,000",
      deliveryDate: "2025-02-10",
      quotationDeadline: "2025-01-18",
    },
    {
      buyerId: buyers[0].id,
      categoryId: categories[4].id,
      title: "Monthly logistics contract for Dhaka-Chittagong route",
      description:
        "Need reliable transport partner for monthly goods movement between Dhaka and Chittagong. Approximately 20 trips per month. Covered truck required.",
      quantity: "20 trips/month",
      budget: "৳150,000/month",
      deliveryDate: "2025-02-01",
      quotationDeadline: "2025-01-22",
    },
  ];

  const rfqs = await Promise.all(rfqData.map((r) => storage.createRfq(r)));
  console.log(`✅ Created ${rfqs.length} RFQs`);

  // Create quotations for the first RFQ
  const quotationData: InsertQuotation[] = [
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[0].id,
      price: "৳245,000",
      deliveryTime: "10 days",
      note: "We can provide premium grade cement from our Chittagong factory. Includes delivery and unloading at site.",
    },
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[1].id,
      price: "৳238,000",
      deliveryTime: "7 days",
      note: "Best quality cement. We have stock ready. Can deliver within a week.",
    },
    {
      rfqId: rfqs[0].id,
      sellerId: sellers[2].id,
      price: "৳252,000",
      deliveryTime: "14 days",
      note: "Imported cement from India. Higher quality but needs 2 weeks for delivery.",
    },
  ];

  // Quotations for second RFQ
  const quotationData2: InsertQuotation[] = [
    {
      rfqId: rfqs[1].id,
      sellerId: sellers[1].id,
      price: "৳175,000",
      deliveryTime: "12 days",
      note: "Premium cotton from Narayanganj mills. Can provide samples before order.",
    },
    {
      rfqId: rfqs[1].id,
      sellerId: sellers[0].id,
      price: "৳182,000",
      deliveryTime: "15 days",
      note: "Organic cotton fabric. Slightly higher price but excellent quality.",
    },
  ];

  const quotations = await Promise.all([
    ...quotationData.map((q) => storage.createQuotation(q)),
    ...quotationData2.map((q) => storage.createQuotation(q)),
  ]);
  console.log(`✅ Created ${quotations.length} quotations`);

  // Award one RFQ
  await storage.updateRfqStatus(rfqs[0].id, "awarded", sellers[1].id);
  await storage.updateQuotationStatus(quotations[1].id, "accepted");
  console.log("✅ Awarded one RFQ to demonstrate workflow");

  console.log("\n✨ Database seed completed successfully!");
  console.log("\n📝 Demo accounts:");
  console.log("Buyer: buyer@securely.com / pass123");
  console.log("Seller: seller@securely.com / pass123");
  console.log("Admin: admin@securely.com / admin123");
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
