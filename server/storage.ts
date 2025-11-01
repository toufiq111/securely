import {
  type User,
  type InsertUser,
  type Category,
  type InsertCategory,
  type Rfq,
  type InsertRfq,
  type Quotation,
  type InsertQuotation,
  type Supplier,
  type InsertSupplier,
  type EscrowTransaction,
  type InsertEscrowTransaction,
  users,
  categories,
  rfqs,
  quotations,
  suppliers,
  escrowTransactions,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined>;
  updateUserProfile(id: string, profile: { name?: string; company?: string; phone?: string; email?: string; businessAddress?: string; companyLogoUrl?: string }): Promise<User | undefined>;
  submitVerification(id: string, documents: { tradeLicenseUrl: string; tinBinUrl?: string; nidUrl: string; businessProofUrl: string; businessAddress?: string; companyLogoUrl?: string }): Promise<User | undefined>;
  updateVerificationStatus(id: string, status: string, isVerified: boolean): Promise<User | undefined>;
  getPendingSellers(): Promise<User[]>;

  getAllCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  getAllRfqs(): Promise<Rfq[]>;
  getRfq(id: string): Promise<Rfq | undefined>;
  getRfqsByBuyer(buyerId: string): Promise<Rfq[]>;
  getRfqsByCategory(categoryId: string): Promise<Rfq[]>;
  createRfq(rfq: InsertRfq): Promise<Rfq>;
  updateRfqStatus(id: string, status: string, awardedSellerId?: string): Promise<Rfq | undefined>;

  getAllQuotations(): Promise<Quotation[]>;
  getQuotation(id: string): Promise<Quotation | undefined>;
  getQuotationsByRfq(rfqId: string): Promise<Quotation[]>;
  getQuotationsBySeller(sellerId: string): Promise<Quotation[]>;
  createQuotation(quotation: InsertQuotation): Promise<Quotation>;
  updateQuotationStatus(id: string, status: string): Promise<Quotation | undefined>;

  getAllSuppliers(): Promise<Supplier[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  getSuppliersByCategory(categoryId: string): Promise<Supplier[]>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined>;
  deleteSupplier(id: string): Promise<void>;

  createEscrowTransaction(transaction: InsertEscrowTransaction): Promise<EscrowTransaction>;
  getAllEscrowTransactions(): Promise<EscrowTransaction[]>;
  getEscrowTransaction(id: string): Promise<EscrowTransaction | undefined>;
  getEscrowByRfq(rfqId: string): Promise<EscrowTransaction | undefined>;
  updateEscrowStatus(id: string, status: string): Promise<EscrowTransaction | undefined>;
  updateUserTrustScore(id: string, trustScore: number): Promise<User | undefined>;

  clearAllData(): Promise<void>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ isVerified })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async submitVerification(id: string, documents: { tradeLicenseUrl: string; tinBinUrl?: string; nidUrl: string; businessProofUrl: string; businessAddress?: string; companyLogoUrl?: string }): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({
        tradeLicenseUrl: documents.tradeLicenseUrl,
        tinBinUrl: documents.tinBinUrl,
        nidUrl: documents.nidUrl,
        businessProofUrl: documents.businessProofUrl,
        businessAddress: documents.businessAddress,
        companyLogoUrl: documents.companyLogoUrl,
        verificationStatus: 'pending',
        verificationSubmittedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateVerificationStatus(id: string, status: string, isVerified: boolean): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({
        verificationStatus: status,
        isVerified,
        verificationReviewedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getPendingSellers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.role, 'seller'), eq(users.verificationStatus, 'pending')))
      .orderBy(desc(users.verificationSubmittedAt));
  }

  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id));
    return result[0];
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(insertCategory).returning();
    return result[0];
  }

  async getAllRfqs(): Promise<Rfq[]> {
    return await db.select().from(rfqs).orderBy(desc(rfqs.createdAt));
  }

  async getRfq(id: string): Promise<Rfq | undefined> {
    const result = await db.select().from(rfqs).where(eq(rfqs.id, id));
    return result[0];
  }

  async getRfqsByBuyer(buyerId: string): Promise<Rfq[]> {
    return await db
      .select()
      .from(rfqs)
      .where(eq(rfqs.buyerId, buyerId))
      .orderBy(desc(rfqs.createdAt));
  }

  async getRfqsByCategory(categoryId: string): Promise<Rfq[]> {
    return await db
      .select()
      .from(rfqs)
      .where(and(eq(rfqs.categoryId, categoryId), eq(rfqs.status, 'open')))
      .orderBy(desc(rfqs.createdAt));
  }

  async createRfq(insertRfq: InsertRfq): Promise<Rfq> {
    const result = await db.insert(rfqs).values(insertRfq).returning();
    return result[0];
  }

  async updateRfqStatus(
    id: string,
    status: string,
    awardedSellerId?: string
  ): Promise<Rfq | undefined> {
    const result = await db
      .update(rfqs)
      .set({ status, awardedSellerId })
      .where(eq(rfqs.id, id))
      .returning();
    return result[0];
  }

  async getAllQuotations(): Promise<Quotation[]> {
    return await db.select().from(quotations).orderBy(desc(quotations.createdAt));
  }

  async getQuotation(id: string): Promise<Quotation | undefined> {
    const result = await db.select().from(quotations).where(eq(quotations.id, id));
    return result[0];
  }

  async getQuotationsByRfq(rfqId: string): Promise<Quotation[]> {
    return await db
      .select()
      .from(quotations)
      .where(eq(quotations.rfqId, rfqId))
      .orderBy(desc(quotations.createdAt));
  }

  async getQuotationsBySeller(sellerId: string): Promise<Quotation[]> {
    return await db
      .select()
      .from(quotations)
      .where(eq(quotations.sellerId, sellerId))
      .orderBy(desc(quotations.createdAt));
  }

  async createQuotation(insertQuotation: InsertQuotation): Promise<Quotation> {
    const result = await db.insert(quotations).values(insertQuotation).returning();
    return result[0];
  }

  async updateQuotationStatus(id: string, status: string): Promise<Quotation | undefined> {
    const result = await db
      .update(quotations)
      .set({ status })
      .where(eq(quotations.id, id))
      .returning();
    return result[0];
  }

  async getAllSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers).orderBy(desc(suppliers.createdAt));
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    const result = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return result[0];
  }

  async getSuppliersByCategory(categoryId: string): Promise<Supplier[]> {
    return await db
      .select()
      .from(suppliers)
      .where(eq(suppliers.categoryId, categoryId))
      .orderBy(desc(suppliers.createdAt));
  }

  async createSupplier(insertSupplier: InsertSupplier): Promise<Supplier> {
    const result = await db.insert(suppliers).values(insertSupplier).returning();
    return result[0];
  }

  async updateSupplier(id: string, insertSupplier: Partial<InsertSupplier>): Promise<Supplier | undefined> {
    const result = await db
      .update(suppliers)
      .set(insertSupplier)
      .where(eq(suppliers.id, id))
      .returning();
    return result[0];
  }

  async deleteSupplier(id: string): Promise<void> {
    await db.delete(suppliers).where(eq(suppliers.id, id));
  }

  async createEscrowTransaction(transaction: InsertEscrowTransaction): Promise<EscrowTransaction> {
    const result = await db.insert(escrowTransactions).values(transaction).returning();
    return result[0];
  }

  async getAllEscrowTransactions(): Promise<EscrowTransaction[]> {
    return await db.select().from(escrowTransactions).orderBy(desc(escrowTransactions.createdAt));
  }

  async getEscrowTransaction(id: string): Promise<EscrowTransaction | undefined> {
    const result = await db.select().from(escrowTransactions).where(eq(escrowTransactions.id, id));
    return result[0];
  }

  async getEscrowByRfq(rfqId: string): Promise<EscrowTransaction | undefined> {
    const result = await db.select().from(escrowTransactions).where(eq(escrowTransactions.rfqId, rfqId));
    return result[0];
  }

  async updateEscrowStatus(id: string, status: string): Promise<EscrowTransaction | undefined> {
    const result = await db
      .update(escrowTransactions)
      .set({ 
        status,
        releasedAt: status === 'released' ? new Date() : undefined
      })
      .where(eq(escrowTransactions.id, id))
      .returning();
    return result[0];
  }

  async updateUserTrustScore(id: string, trustScore: number): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ trustScore })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserProfile(id: string, profile: { name?: string; company?: string; phone?: string; email?: string; businessAddress?: string; companyLogoUrl?: string }): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set(profile)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async clearAllData(): Promise<void> {
    // Delete in order to respect foreign key constraints
    await db.delete(escrowTransactions);
    await db.delete(quotations);
    await db.delete(rfqs);
    await db.delete(suppliers);
    await db.delete(users);
    await db.delete(categories);
  }
}

export const storage = new DbStorage();
