import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  company: text("company").notNull(),
  phone: text("phone"),
  role: text("role").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  verificationStatus: text("verification_status").notNull().default('unsubmitted'),
  tradeLicenseUrl: text("trade_license_url"),
  tinBinUrl: text("tin_bin_url"),
  nidUrl: text("nid_url"),
  businessProofUrl: text("business_proof_url"),
  businessAddress: text("business_address"),
  companyLogoUrl: text("company_logo_url"),
  verificationSubmittedAt: timestamp("verification_submitted_at"),
  verificationReviewedAt: timestamp("verification_reviewed_at"),
  trustScore: integer("trust_score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  namebn: text("namebn").notNull(),
  icon: text("icon").notNull(),
});

export const rfqs = pgTable("rfqs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  categoryId: varchar("category_id").notNull().references(() => categories.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  quantity: text("quantity").notNull(),
  budget: text("budget"),
  deliveryDate: text("delivery_date").notNull(),
  quotationDeadline: text("quotation_deadline").notNull(),
  deliveryLocation: text("delivery_location"),
  paymentTerms: text("payment_terms"),
  imageUrl: text("image_url"),
  status: text("status").notNull().default('open'),
  awardedSellerId: varchar("awarded_seller_id").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const quotations = pgTable("quotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").notNull().references(() => rfqs.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  price: text("price").notNull(),
  deliveryTime: text("delivery_time").notNull(),
  note: text("note"),
  status: text("status").notNull().default('pending'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const suppliers = pgTable("suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  description: text("description"),
  categoryId: varchar("category_id").notNull().references(() => categories.id),
  location: text("location").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  products: text("products").notNull(),
  rating: real("rating").default(0),
  completedOrders: integer("completed_orders").default(0),
  specialization: text("specialization"),
  yearsInBusiness: integer("years_in_business"),
  logoUrl: text("logo_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const invites = pgTable("invites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inviteCode: text("invite_code").notNull().unique(),
  initiatorId: varchar("initiator_id").notNull().references(() => users.id),
  initiatorType: text("initiator_type").notNull(),
  receiverId: varchar("receiver_id").references(() => users.id),
  receiverEmail: text("receiver_email"),
  receiverPhone: text("receiver_phone"),
  receiverName: text("receiver_name").notNull(),
  dealTitle: text("deal_title").notNull(),
  amount: text("amount").notNull(),
  deliveryDate: text("delivery_date").notNull(),
  paymentCondition: text("payment_condition").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default('pending'),
  linkToken: text("link_token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  expiresAt: timestamp("expires_at"),
});

export const contracts = pgTable("contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inviteId: varchar("invite_id").notNull().references(() => invites.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  dealTitle: text("deal_title").notNull(),
  amount: text("amount").notNull(),
  paymentCondition: text("payment_condition").notNull(),
  deliveryDate: text("delivery_date").notNull(),
  terms: text("terms").notNull(),
  termsbn: text("termsbn").notNull(),
  buyerSignedAt: timestamp("buyer_signed_at"),
  sellerSignedAt: timestamp("seller_signed_at"),
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const dealConfirmations = pgTable("deal_confirmations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inviteId: varchar("invite_id").notNull().references(() => invites.id),
  contractId: varchar("contract_id").notNull().references(() => contracts.id),
  buyerConfirmed: boolean("buyer_confirmed").notNull().default(false),
  sellerConfirmed: boolean("seller_confirmed").notNull().default(false),
  buyerConfirmedAt: timestamp("buyer_confirmed_at"),
  sellerConfirmedAt: timestamp("seller_confirmed_at"),
  deliveryProofUrl: text("delivery_proof_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const escrowTransactions = pgTable("escrow_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").references(() => rfqs.id),
  inviteId: varchar("invite_id").references(() => invites.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  amount: text("amount").notNull(),
  status: text("status").notNull().default('held'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  releasedAt: timestamp("released_at"),
});

export const sampleRequests = pgTable("sample_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").notNull().references(() => rfqs.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").references(() => users.id),
  requestType: text("request_type").notNull(),
  quantity: text("quantity"),
  deliveryAddress: text("delivery_address").notNull(),
  courierPreference: text("courier_preference"),
  notes: text("notes"),
  status: text("status").notNull().default('pending'),
  dispatchedAt: timestamp("dispatched_at"),
  receivedAt: timestamp("received_at"),
  trackingNumber: text("tracking_number"),
  courierSlipUrl: text("courier_slip_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sampleEscrows = pgTable("sample_escrows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sampleRequestId: varchar("sample_request_id").notNull().references(() => sampleRequests.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").references(() => users.id),
  sampleCost: text("sample_cost").notNull(),
  courierCost: text("courier_cost").notNull(),
  serviceFee: text("service_fee").notNull().default('50'),
  totalAmount: text("total_amount").notNull(),
  status: text("status").notNull().default('pending'),
  releasedAt: timestamp("released_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  isVerified: z.boolean().optional(),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertRfqSchema = createInsertSchema(rfqs).omit({
  id: true,
  createdAt: true,
  status: true,
  awardedSellerId: true,
});

export const insertQuotationSchema = createInsertSchema(quotations).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
});

export const insertEscrowTransactionSchema = createInsertSchema(escrowTransactions).omit({
  id: true,
  createdAt: true,
  status: true,
  releasedAt: true,
});

export const insertInviteSchema = createInsertSchema(invites).omit({
  id: true,
  createdAt: true,
  status: true,
  acceptedAt: true,
  receiverId: true,
  inviteCode: true,
  linkToken: true,
});

export const insertContractSchema = createInsertSchema(contracts).omit({
  id: true,
  createdAt: true,
  buyerSignedAt: true,
  sellerSignedAt: true,
  pdfUrl: true,
});

export const insertDealConfirmationSchema = createInsertSchema(dealConfirmations).omit({
  id: true,
  createdAt: true,
  buyerConfirmedAt: true,
  sellerConfirmedAt: true,
});

export const insertSampleRequestSchema = createInsertSchema(sampleRequests).omit({
  id: true,
  createdAt: true,
  status: true,
  dispatchedAt: true,
  receivedAt: true,
  trackingNumber: true,
  courierSlipUrl: true,
});

export const insertSampleEscrowSchema = createInsertSchema(sampleEscrows).omit({
  id: true,
  createdAt: true,
  status: true,
  releasedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Rfq = typeof rfqs.$inferSelect;
export type InsertRfq = z.infer<typeof insertRfqSchema>;
export type Quotation = typeof quotations.$inferSelect;
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type EscrowTransaction = typeof escrowTransactions.$inferSelect;
export type InsertEscrowTransaction = z.infer<typeof insertEscrowTransactionSchema>;
export type Invite = typeof invites.$inferSelect;
export type InsertInvite = z.infer<typeof insertInviteSchema>;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type DealConfirmation = typeof dealConfirmations.$inferSelect;
export type InsertDealConfirmation = z.infer<typeof insertDealConfirmationSchema>;
export type SampleRequest = typeof sampleRequests.$inferSelect;
export type InsertSampleRequest = z.infer<typeof insertSampleRequestSchema>;
export type SampleEscrow = typeof sampleEscrows.$inferSelect;
export type InsertSampleEscrow = z.infer<typeof insertSampleEscrowSchema>;
