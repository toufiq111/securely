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
  type Invite,
  type InsertInvite,
  type Contract,
  type InsertContract,
  type DealConfirmation,
  type InsertDealConfirmation,
  type SampleRequest,
  type InsertSampleRequest,
  type SampleEscrow,
  type InsertSampleEscrow,
  users,
  categories,
  rfqs,
  quotations,
  suppliers,
  escrowTransactions,
  invites,
  contracts,
  dealConfirmations,
  sampleRequests,
  sampleEscrows,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

// Custom error classes for structured error handling
export class InviteAlreadyAcceptedError extends Error {
  constructor(message = "Invite has already been accepted") {
    super(message);
    this.name = "InviteAlreadyAcceptedError";
  }
}

export class InviteExpiredError extends Error {
  constructor(message = "Invite has expired") {
    super(message);
    this.name = "InviteExpiredError";
  }
}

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
  getEscrowByInvite(inviteId: string): Promise<EscrowTransaction | undefined>;
  updateEscrowStatus(id: string, status: string): Promise<EscrowTransaction | undefined>;
  updateUserTrustScore(id: string, trustScore: number): Promise<User | undefined>;

  createInvite(invite: InsertInvite): Promise<Invite>;
  getAllInvites(): Promise<Invite[]>;
  getInvite(id: string): Promise<Invite | undefined>;
  getInviteByToken(token: string): Promise<Invite | undefined>;
  getInviteByCode(code: string): Promise<Invite | undefined>;
  getInvitesByInitiator(initiatorId: string): Promise<Invite[]>;
  getInvitesByReceiver(receiverId: string): Promise<Invite[]>;
  updateInviteStatus(id: string, status: string, receiverId?: string): Promise<Invite | undefined>;
  acceptInviteTransactional(inviteId: string, receiverId: string, contractTerms: string, contractTermsBn: string): Promise<{ invite: Invite; contract: Contract; escrow: EscrowTransaction; confirmation: DealConfirmation }>;
  
  createContract(contract: InsertContract): Promise<Contract>;
  getContract(id: string): Promise<Contract | undefined>;
  getContractByInvite(inviteId: string): Promise<Contract | undefined>;
  updateContractSignature(id: string, party: 'buyer' | 'seller'): Promise<Contract | undefined>;
  
  createDealConfirmation(confirmation: InsertDealConfirmation): Promise<DealConfirmation>;
  getDealConfirmation(id: string): Promise<DealConfirmation | undefined>;
  getDealConfirmationByInvite(inviteId: string): Promise<DealConfirmation | undefined>;
  updateDealConfirmation(id: string, party: 'buyer' | 'seller', confirmed: boolean): Promise<DealConfirmation | undefined>;

  createSampleRequest(request: InsertSampleRequest): Promise<SampleRequest>;
  getAllSampleRequests(): Promise<SampleRequest[]>;
  getSampleRequest(id: string): Promise<SampleRequest | undefined>;
  getSampleRequestsByRfq(rfqId: string): Promise<SampleRequest[]>;
  getSampleRequestsByBuyer(buyerId: string): Promise<SampleRequest[]>;
  getSampleRequestsBySeller(sellerId: string): Promise<SampleRequest[]>;
  updateSampleRequestStatus(id: string, status: string): Promise<SampleRequest | undefined>;
  updateSampleRequestDispatch(id: string, trackingNumber: string, courierSlipUrl?: string): Promise<SampleRequest | undefined>;
  confirmSampleReceived(id: string): Promise<SampleRequest | undefined>;
  
  createSampleEscrow(escrow: InsertSampleEscrow): Promise<SampleEscrow>;
  getAllSampleEscrows(): Promise<SampleEscrow[]>;
  getSampleEscrow(id: string): Promise<SampleEscrow | undefined>;
  getSampleEscrowByRequest(sampleRequestId: string): Promise<SampleEscrow | undefined>;
  releaseSampleEscrow(id: string): Promise<SampleEscrow | undefined>;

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

  async getEscrowByInvite(inviteId: string): Promise<EscrowTransaction | undefined> {
    const result = await db.select().from(escrowTransactions).where(eq(escrowTransactions.inviteId, inviteId));
    return result[0];
  }

  async createInvite(invite: InsertInvite): Promise<Invite> {
    const inviteCode = `INV-${Math.floor(10000 + Math.random() * 90000)}`;
    const linkToken = crypto.randomUUID();
    
    const result = await db.insert(invites).values({
      ...invite,
      inviteCode,
      linkToken,
    }).returning();
    return result[0];
  }

  async getAllInvites(): Promise<Invite[]> {
    return await db.select().from(invites).orderBy(desc(invites.createdAt));
  }

  async getInvite(id: string): Promise<Invite | undefined> {
    const result = await db.select().from(invites).where(eq(invites.id, id));
    return result[0];
  }

  async getInviteByToken(token: string): Promise<Invite | undefined> {
    const result = await db.select().from(invites).where(eq(invites.linkToken, token));
    return result[0];
  }

  async getInviteByCode(code: string): Promise<Invite | undefined> {
    const result = await db.select().from(invites).where(eq(invites.inviteCode, code));
    return result[0];
  }

  async getInvitesByInitiator(initiatorId: string): Promise<Invite[]> {
    return await db.select().from(invites).where(eq(invites.initiatorId, initiatorId)).orderBy(desc(invites.createdAt));
  }

  async getInvitesByReceiver(receiverId: string): Promise<Invite[]> {
    return await db.select().from(invites).where(eq(invites.receiverId, receiverId)).orderBy(desc(invites.createdAt));
  }

  async updateInviteStatus(id: string, status: string, receiverId?: string): Promise<Invite | undefined> {
    const updates: any = { 
      status,
      acceptedAt: status === 'accepted' ? new Date() : undefined
    };
    if (receiverId) {
      updates.receiverId = receiverId;
    }
    const result = await db
      .update(invites)
      .set(updates)
      .where(eq(invites.id, id))
      .returning();
    return result[0];
  }

  async acceptInviteTransactional(
    inviteId: string, 
    receiverId: string, 
    contractTerms: string, 
    contractTermsBn: string
  ): Promise<{ invite: Invite; contract: Contract; escrow: EscrowTransaction; confirmation: DealConfirmation }> {
    return await db.transaction(async (tx) => {
      // 1. Get and validate the invite
      const inviteResult = await tx.select().from(invites).where(eq(invites.id, inviteId));
      const invite = inviteResult[0];
      
      if (!invite) {
        throw new Error("Invite not found");
      }
      
      // Prevent duplicate acceptance - throw custom error for proper HTTP status
      if (invite.status === 'accepted') {
        throw new InviteAlreadyAcceptedError();
      }
      
      // Check expiration - throw custom error for proper HTTP status (410)
      if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
        throw new InviteExpiredError();
      }
      
      // 2. Update invite status to accepted
      const updatedInviteResult = await tx
        .update(invites)
        .set({ 
          status: 'accepted', 
          receiverId, 
          acceptedAt: new Date() 
        })
        .where(eq(invites.id, inviteId))
        .returning();
      const updatedInvite = updatedInviteResult[0];
      
      // 3. Create contract
      const contractResult = await tx
        .insert(contracts)
        .values({
          inviteId: invite.id,
          buyerId: invite.initiatorType === 'buyer' ? invite.initiatorId : receiverId,
          sellerId: invite.initiatorType === 'seller' ? invite.initiatorId : receiverId,
          dealTitle: invite.dealTitle,
          amount: invite.amount,
          paymentCondition: invite.paymentCondition,
          deliveryDate: invite.deliveryDate,
          terms: contractTerms,
          termsbn: contractTermsBn,
        })
        .returning();
      const contract = contractResult[0];
      
      // 4. Create escrow transaction
      const escrowResult = await tx
        .insert(escrowTransactions)
        .values({
          inviteId: invite.id,
          buyerId: contract.buyerId,
          sellerId: contract.sellerId,
          amount: invite.amount,
        })
        .returning();
      const escrow = escrowResult[0];
      
      // 5. Create deal confirmation tracking
      const confirmationResult = await tx
        .insert(dealConfirmations)
        .values({
          inviteId: invite.id,
          contractId: contract.id,
        })
        .returning();
      const confirmation = confirmationResult[0];
      
      return { invite: updatedInvite, contract, escrow, confirmation };
    });
  }

  async createContract(contract: InsertContract): Promise<Contract> {
    const result = await db.insert(contracts).values(contract).returning();
    return result[0];
  }

  async getContract(id: string): Promise<Contract | undefined> {
    const result = await db.select().from(contracts).where(eq(contracts.id, id));
    return result[0];
  }

  async getContractByInvite(inviteId: string): Promise<Contract | undefined> {
    const result = await db.select().from(contracts).where(eq(contracts.inviteId, inviteId));
    return result[0];
  }

  async updateContractSignature(id: string, party: 'buyer' | 'seller'): Promise<Contract | undefined> {
    const updates = party === 'buyer' 
      ? { buyerSignedAt: new Date() }
      : { sellerSignedAt: new Date() };
    const result = await db
      .update(contracts)
      .set(updates)
      .where(eq(contracts.id, id))
      .returning();
    return result[0];
  }

  async createDealConfirmation(confirmation: InsertDealConfirmation): Promise<DealConfirmation> {
    const result = await db.insert(dealConfirmations).values(confirmation).returning();
    return result[0];
  }

  async getDealConfirmation(id: string): Promise<DealConfirmation | undefined> {
    const result = await db.select().from(dealConfirmations).where(eq(dealConfirmations.id, id));
    return result[0];
  }

  async getDealConfirmationByInvite(inviteId: string): Promise<DealConfirmation | undefined> {
    const result = await db.select().from(dealConfirmations).where(eq(dealConfirmations.inviteId, inviteId));
    return result[0];
  }

  async updateDealConfirmation(id: string, party: 'buyer' | 'seller', confirmed: boolean): Promise<DealConfirmation | undefined> {
    const updates = party === 'buyer' 
      ? { buyerConfirmed: confirmed, buyerConfirmedAt: confirmed ? new Date() : null }
      : { sellerConfirmed: confirmed, sellerConfirmedAt: confirmed ? new Date() : null };
    const result = await db
      .update(dealConfirmations)
      .set(updates)
      .where(eq(dealConfirmations.id, id))
      .returning();
    return result[0];
  }

  async createSampleRequest(request: InsertSampleRequest): Promise<SampleRequest> {
    const result = await db.insert(sampleRequests).values(request).returning();
    return result[0];
  }

  async getAllSampleRequests(): Promise<SampleRequest[]> {
    return await db.select().from(sampleRequests).orderBy(desc(sampleRequests.createdAt));
  }

  async getSampleRequest(id: string): Promise<SampleRequest | undefined> {
    const result = await db.select().from(sampleRequests).where(eq(sampleRequests.id, id));
    return result[0];
  }

  async getSampleRequestsByRfq(rfqId: string): Promise<SampleRequest[]> {
    return await db.select().from(sampleRequests).where(eq(sampleRequests.rfqId, rfqId)).orderBy(desc(sampleRequests.createdAt));
  }

  async getSampleRequestsByBuyer(buyerId: string): Promise<SampleRequest[]> {
    return await db.select().from(sampleRequests).where(eq(sampleRequests.buyerId, buyerId)).orderBy(desc(sampleRequests.createdAt));
  }

  async getSampleRequestsBySeller(sellerId: string): Promise<SampleRequest[]> {
    const result = await db.select().from(sampleRequests)
      .where(and(
        eq(sampleRequests.sellerId, sellerId)
      ))
      .orderBy(desc(sampleRequests.createdAt));
    return result;
  }

  async updateSampleRequestStatus(id: string, status: string): Promise<SampleRequest | undefined> {
    const result = await db
      .update(sampleRequests)
      .set({ status })
      .where(eq(sampleRequests.id, id))
      .returning();
    return result[0];
  }

  async updateSampleRequestDispatch(id: string, trackingNumber: string, courierSlipUrl?: string): Promise<SampleRequest | undefined> {
    const result = await db
      .update(sampleRequests)
      .set({ 
        status: 'dispatched',
        trackingNumber,
        courierSlipUrl,
        dispatchedAt: new Date()
      })
      .where(eq(sampleRequests.id, id))
      .returning();
    return result[0];
  }

  async confirmSampleReceived(id: string): Promise<SampleRequest | undefined> {
    const result = await db
      .update(sampleRequests)
      .set({ 
        status: 'received',
        receivedAt: new Date()
      })
      .where(eq(sampleRequests.id, id))
      .returning();
    return result[0];
  }

  async createSampleEscrow(escrow: InsertSampleEscrow): Promise<SampleEscrow> {
    const result = await db.insert(sampleEscrows).values(escrow).returning();
    return result[0];
  }

  async getAllSampleEscrows(): Promise<SampleEscrow[]> {
    return await db.select().from(sampleEscrows).orderBy(desc(sampleEscrows.createdAt));
  }

  async getSampleEscrow(id: string): Promise<SampleEscrow | undefined> {
    const result = await db.select().from(sampleEscrows).where(eq(sampleEscrows.id, id));
    return result[0];
  }

  async getSampleEscrowByRequest(sampleRequestId: string): Promise<SampleEscrow | undefined> {
    const result = await db.select().from(sampleEscrows).where(eq(sampleEscrows.sampleRequestId, sampleRequestId));
    return result[0];
  }

  async releaseSampleEscrow(id: string): Promise<SampleEscrow | undefined> {
    const result = await db
      .update(sampleEscrows)
      .set({ 
        status: 'released',
        releasedAt: new Date()
      })
      .where(eq(sampleEscrows.id, id))
      .returning();
    return result[0];
  }

  async clearAllData(): Promise<void> {
    // Delete in order to respect foreign key constraints
    await db.delete(sampleEscrows);
    await db.delete(sampleRequests);
    await db.delete(dealConfirmations);
    await db.delete(contracts);
    await db.delete(escrowTransactions);
    await db.delete(invites);
    await db.delete(quotations);
    await db.delete(rfqs);
    await db.delete(suppliers);
    await db.delete(users);
    await db.delete(categories);
  }
}

export const storage = new DbStorage();
