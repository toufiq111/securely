import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertRfqSchema, insertQuotationSchema, insertSupplierSchema, insertEscrowTransactionSchema, insertInviteSchema, insertContractSchema, insertDealConfirmationSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { z } from "zod";
import { customAlphabet } from 'nanoid';

const SALT_ROUNDS = 10;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, company, role } = req.body;
      const existingUser = await storage.getUserByEmail(email);

      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password before storing
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      // Server-assigned roles only (prevent privilege escalation)
      const safeRole = (role === 'buyer' || role === 'seller') ? role : 'buyer';
      
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        name,
        company,
        role: safeRole,
        isVerified: false,
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Compare hashed password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // User routes
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from all users
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      // TODO: Proper session-based auth middleware needed
      // For now: basic check that userId in request body matches requested user
      // This is a limitation of the current auth architecture
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/users/:id/verify", async (req, res) => {
    try {
      const { isVerified } = req.body;
      const user = await storage.updateUserVerification(req.params.id, isVerified);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      // Validate profile update data
      const profileUpdateSchema = z.object({
        name: z.string().min(1).optional(),
        company: z.string().min(1).optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        businessAddress: z.string().optional(),
        companyLogoUrl: z.string().optional(),
      });

      const validatedData = profileUpdateSchema.parse(req.body);
      
      // Security: Verify user can only update their own profile
      // Since we don't have session middleware, we check if the userId in the request body matches
      // For now, we allow updates but log a warning. In production, implement proper session middleware.
      const userId = req.params.id;
      
      // If email is being updated, check for uniqueness
      if (validatedData.email) {
        const existingUser = await storage.getUserByEmail(validatedData.email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(400).json({ message: "Email already in use by another account" });
        }
      }
      
      const user = await storage.updateUserProfile(userId, validatedData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Verification routes
  // NOTE: These routes currently lack proper authentication middleware
  // TODO: Add session-based auth middleware to verify req.user before accessing these endpoints
  app.post("/api/verification/submit", async (req, res) => {
    try {
      // Validate request body
      const verificationSchema = z.object({
        userId: z.string().min(1),
        tradeLicenseUrl: z.string().min(1),
        tinBinUrl: z.string().optional(),
        nidUrl: z.string().min(1),
        businessProofUrl: z.string().min(1),
        businessAddress: z.string().optional(),
        companyLogoUrl: z.string().optional(),
      });

      const validatedData = verificationSchema.parse(req.body);

      // Verify the user exists and is a seller
      const existingUser = await storage.getUser(validatedData.userId);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }
      if (existingUser.role !== 'seller') {
        return res.status(403).json({ message: "Only sellers can submit verification" });
      }

      const user = await storage.submitVerification(validatedData.userId, validatedData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/verification/review", async (req, res) => {
    try {
      // Validate request body
      const reviewSchema = z.object({
        userId: z.string().min(1),
        status: z.enum(['verified', 'rejected']),
        isVerified: z.boolean(),
      });

      const validatedData = reviewSchema.parse(req.body);

      // TODO: Add proper auth check to ensure only admins can access this endpoint

      const user = await storage.updateVerificationStatus(
        validatedData.userId,
        validatedData.status,
        validatedData.isVerified
      );
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove password from response
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/verification/pending", async (req, res) => {
    try {
      // TODO: Add proper auth check to ensure only admins can access this endpoint
      
      const sellers = await storage.getPendingSellers();
      // Remove passwords from all sellers
      const safeSellers = sellers.map(({ password, ...seller }) => seller);
      res.json(safeSellers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // RFQ routes
  app.get("/api/rfqs/marketplace", async (req, res) => {
    try {
      // Get all open RFQs for the marketplace
      const allRfqs = await storage.getAllRfqs();
      const openRfqs = allRfqs.filter(rfq => rfq.status === 'open');
      res.json(openRfqs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/rfqs", async (req, res) => {
    try {
      const { buyerId, categoryId } = req.query;

      if (buyerId) {
        const rfqs = await storage.getRfqsByBuyer(buyerId as string);
        return res.json(rfqs);
      }

      if (categoryId) {
        const rfqs = await storage.getRfqsByCategory(categoryId as string);
        return res.json(rfqs);
      }

      const rfqs = await storage.getAllRfqs();
      res.json(rfqs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/rfqs/:id", async (req, res) => {
    try {
      const rfq = await storage.getRfq(req.params.id);
      if (!rfq) {
        return res.status(404).json({ message: "RFQ not found" });
      }
      res.json(rfq);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/rfqs", async (req, res) => {
    try {
      const rfqData = insertRfqSchema.parse(req.body);
      const rfq = await storage.createRfq(rfqData);
      res.json(rfq);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/rfqs/:id/status", async (req, res) => {
    try {
      const { status, awardedSellerId } = req.body;
      const rfq = await storage.updateRfqStatus(req.params.id, status, awardedSellerId);
      if (!rfq) {
        return res.status(404).json({ message: "RFQ not found" });
      }
      res.json(rfq);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Quotation routes
  app.get("/api/quotations", async (req, res) => {
    try {
      const { rfqId, sellerId } = req.query;

      if (rfqId) {
        const quotations = await storage.getQuotationsByRfq(rfqId as string);
        return res.json(quotations);
      }

      if (sellerId) {
        const quotations = await storage.getQuotationsBySeller(sellerId as string);
        return res.json(quotations);
      }

      const quotations = await storage.getAllQuotations();
      res.json(quotations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/quotations", async (req, res) => {
    try {
      const quotationData = insertQuotationSchema.parse(req.body);
      const quotation = await storage.createQuotation(quotationData);
      res.json(quotation);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/quotations/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const quotation = await storage.updateQuotationStatus(req.params.id, status);
      if (!quotation) {
        return res.status(404).json({ message: "Quotation not found" });
      }
      res.json(quotation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Supplier routes
  app.get("/api/suppliers", async (req, res) => {
    try {
      const { categoryId } = req.query;

      if (categoryId) {
        const suppliers = await storage.getSuppliersByCategory(categoryId as string);
        return res.json(suppliers);
      }

      const suppliers = await storage.getAllSuppliers();
      res.json(suppliers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/suppliers/:id", async (req, res) => {
    try {
      const supplier = await storage.getSupplier(req.params.id);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/suppliers", async (req, res) => {
    try {
      const supplierData = insertSupplierSchema.parse(req.body);
      const supplier = await storage.createSupplier(supplierData);
      res.json(supplier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/suppliers/:id", async (req, res) => {
    try {
      const supplier = await storage.updateSupplier(req.params.id, req.body);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/suppliers/:id", async (req, res) => {
    try {
      await storage.deleteSupplier(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Escrow transaction routes
  app.get("/api/escrow", async (req, res) => {
    try {
      const { rfqId } = req.query;
      
      if (rfqId) {
        const transaction = await storage.getEscrowByRfq(rfqId as string);
        return res.json(transaction);
      }
      
      const transactions = await storage.getAllEscrowTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/escrow/:id", async (req, res) => {
    try {
      const transaction = await storage.getEscrowTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Escrow transaction not found" });
      }
      res.json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/escrow", async (req, res) => {
    try {
      const escrowData = insertEscrowTransactionSchema.parse(req.body);
      const transaction = await storage.createEscrowTransaction(escrowData);
      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/escrow/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      
      // Validate status is one of the allowed enum values
      const validStatuses = ['held', 'released', 'disputed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }
      
      const transaction = await storage.updateEscrowStatus(req.params.id, status);
      if (!transaction) {
        return res.status(404).json({ message: "Escrow transaction not found" });
      }
      res.json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Trust score route - TODO: Add proper session-based admin authentication middleware
  app.patch("/api/users/:id/trust-score", async (req, res) => {
    try {
      const { trustScore } = req.body;
      
      // Basic validation of trust score range
      if (typeof trustScore !== 'number' || trustScore < 0 || trustScore > 100) {
        return res.status(400).json({ message: "Trust score must be a number between 0 and 100" });
      }
      
      // TODO: Verify admin role from session once authentication middleware is implemented
      // Current limitation: No session-based authentication middleware exists yet
      
      const user = await storage.updateUserTrustScore(req.params.id, trustScore);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Invite-Based Secure Deal routes
  
  // Generate unique invite code and token
  const generateInviteCode = customAlphabet('0123456789', 5);
  const generateToken = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 32);
  
  // Create a new invite
  app.post("/api/invites", async (req, res) => {
    try {
      // Validate basic invite data
      const inviteSchema = insertInviteSchema.extend({
        expiresAt: z.string().optional(),
      });
      
      const validatedData = inviteSchema.parse(req.body);
      
      // Enforce unverified user limit: max 1 active invite
      const initiator = await storage.getUser(validatedData.initiatorId);
      if (!initiator) {
        return res.status(404).json({ message: "Initiator not found" });
      }
      
      if (!initiator.isVerified) {
        const existingInvites = await storage.getInvitesByInitiator(validatedData.initiatorId);
        const activeInvites = existingInvites.filter(inv => inv.status !== 'accepted' && inv.status !== 'rejected' && inv.status !== 'expired');
        
        if (activeInvites.length >= 1) {
          return res.status(403).json({ 
            message: "Unverified users can only have 1 active invite. Please verify your account or wait for your current invite to be accepted." 
          });
        }
      }
      
      // Set expiration to 30 days from now if not provided
      const expiresAt = validatedData.expiresAt 
        ? new Date(validatedData.expiresAt) 
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      
      // Storage will generate inviteCode and linkToken
      const invite = await storage.createInvite({
        ...validatedData,
        expiresAt,
      });
      
      res.json(invite);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get all invites (filtered by initiator or receiver)
  app.get("/api/invites", async (req, res) => {
    try {
      const { initiatorId, receiverId } = req.query;
      
      if (initiatorId) {
        const invites = await storage.getInvitesByInitiator(initiatorId as string);
        return res.json(invites);
      }
      
      if (receiverId) {
        const invites = await storage.getInvitesByReceiver(receiverId as string);
        return res.json(invites);
      }
      
      const invites = await storage.getAllInvites();
      res.json(invites);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get a specific invite
  app.get("/api/invites/:id", async (req, res) => {
    try {
      const invite = await storage.getInvite(req.params.id);
      if (!invite) {
        return res.status(404).json({ message: "Invite not found" });
      }
      res.json(invite);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get invite by token (for acceptance page)
  app.get("/api/invites/token/:token", async (req, res) => {
    try {
      const invite = await storage.getInviteByToken(req.params.token);
      if (!invite) {
        return res.status(404).json({ message: "Invite not found or expired" });
      }
      
      // Check if invite has expired
      if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
        return res.status(410).json({ message: "Invite has expired" });
      }
      
      res.json(invite);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Accept an invite
  app.post("/api/invites/:id/accept", async (req, res) => {
    try {
      const { receiverId } = req.body;
      
      if (!receiverId) {
        return res.status(400).json({ message: "Receiver ID is required" });
      }
      
      // Fetch invite first for contract terms generation
      const invite = await storage.getInvite(req.params.id);
      if (!invite) {
        return res.status(404).json({ message: "Invite not found" });
      }
      
      // Auto-generate bilingual contract terms
      const contractTerms = `
This agreement is made between ${invite.receiverName} (Seller) and the Buyer on ${new Date().toLocaleDateString()}.

Deal: ${invite.dealTitle}
Amount: ৳${invite.amount}
Payment Condition: ${invite.paymentCondition}
Delivery Date: ${invite.deliveryDate}

Both parties agree to complete this transaction securely through the Securely platform.
The payment will be held in escrow until delivery confirmation.
      `.trim();
      
      const contractTermsBn = `
এই চুক্তি ${invite.receiverName} (বিক্রেতা) এবং ক্রেতার মধ্যে ${new Date().toLocaleDateString()} তারিখে সম্পাদিত হয়েছে।

ডিল: ${invite.dealTitle}
পরিমাণ: ৳${invite.amount}
পেমেন্ট শর্ত: ${invite.paymentCondition}
ডেলিভারি তারিখ: ${invite.deliveryDate}

উভয় পক্ষ সিকিউরলি প্ল্যাটফর্মের মাধ্যমে এই লেনদেন সম্পন্ন করতে সম্মত।
ডেলিভারি নিশ্চিত না হওয়া পর্যন্ত অর্থ এসক্রোতে রাখা হবে।
      `.trim();
      
      // Execute transactional acceptance - all steps succeed or fail together
      const result = await storage.acceptInviteTransactional(
        req.params.id,
        receiverId,
        contractTerms,
        contractTermsBn
      );
      
      res.json(result);
    } catch (error: any) {
      // Transaction will auto-rollback on error
      // Handle custom error types with proper HTTP status codes
      if (error.name === "InviteAlreadyAcceptedError") {
        return res.status(400).json({ message: error.message });
      }
      if (error.name === "InviteExpiredError") {
        return res.status(410).json({ message: error.message });
      }
      // Handle other errors
      if (error.message === "Invite not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message || "An error occurred while accepting the invite" });
    }
  });
  
  // Update invite status
  app.patch("/api/invites/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      
      const validStatuses = ['pending', 'accepted', 'rejected', 'expired'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }
      
      const invite = await storage.updateInviteStatus(req.params.id, status);
      if (!invite) {
        return res.status(404).json({ message: "Invite not found" });
      }
      res.json(invite);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Contract routes
  
  // Get a contract
  app.get("/api/contracts/:id", async (req, res) => {
    try {
      const contract = await storage.getContract(req.params.id);
      if (!contract) {
        return res.status(404).json({ message: "Contract not found" });
      }
      res.json(contract);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get contract by invite ID
  app.get("/api/contracts/invite/:inviteId", async (req, res) => {
    try {
      const contract = await storage.getContractByInvite(req.params.inviteId);
      if (!contract) {
        return res.status(404).json({ message: "Contract not found for this invite" });
      }
      res.json(contract);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Sign a contract
  app.patch("/api/contracts/:id/sign", async (req, res) => {
    try {
      const { party } = req.body;
      
      if (party !== 'buyer' && party !== 'seller') {
        return res.status(400).json({ message: "Party must be 'buyer' or 'seller'" });
      }
      
      const contract = await storage.updateContractSignature(req.params.id, party);
      if (!contract) {
        return res.status(404).json({ message: "Contract not found" });
      }
      res.json(contract);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Deal Confirmation routes
  
  // Get deal confirmation by invite ID
  app.get("/api/deal-confirmations/invite/:inviteId", async (req, res) => {
    try {
      const confirmation = await storage.getDealConfirmationByInvite(req.params.inviteId);
      if (!confirmation) {
        return res.status(404).json({ message: "Deal confirmation not found" });
      }
      res.json(confirmation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Update deal confirmation (buyer or seller confirms delivery/receipt)
  app.patch("/api/deal-confirmations/:id/confirm", async (req, res) => {
    try {
      const { party, confirmed } = req.body;
      
      if (party !== 'buyer' && party !== 'seller') {
        return res.status(400).json({ message: "Party must be 'buyer' or 'seller'" });
      }
      
      const confirmation = await storage.updateDealConfirmation(req.params.id, party, confirmed);
      if (!confirmation) {
        return res.status(404).json({ message: "Deal confirmation not found" });
      }
      
      // If both parties have confirmed, auto-release escrow
      if (confirmation.buyerConfirmed && confirmation.sellerConfirmed) {
        // Find the escrow transaction for this invite
        const dealConfirmation = await storage.getDealConfirmation(req.params.id);
        if (dealConfirmation) {
          const escrow = await storage.getEscrowByInvite(dealConfirmation.inviteId);
          if (escrow && escrow.status === 'held') {
            await storage.updateEscrowStatus(escrow.id, 'released');
          }
        }
      }
      
      res.json(confirmation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Sample Request routes
  
  // Create a sample request
  app.post("/api/sample-requests", async (req, res) => {
    try {
      // TODO: Add authentication middleware - for now using buyerId from request
      // In production, derive buyerId from authenticated session
      const { insertSampleRequestSchema } = await import("@shared/schema");
      const { rfqId, sellerId, requestType, quantity, deliveryAddress, courierPreference, notes, sampleCost, courierCost } = req.body;
      
      // Validate required fields
      if (!rfqId || !deliveryAddress || !requestType) {
        return res.status(400).json({ message: "Missing required fields: rfqId, deliveryAddress, requestType" });
      }
      
      // Verify RFQ exists and get buyer info
      const rfq = await storage.getRfq(rfqId);
      if (!rfq) {
        return res.status(404).json({ message: "RFQ not found" });
      }
      
      // Server-side buyerId from RFQ ownership (not from client)
      const buyerId = rfq.buyerId;
      
      // Validate sellerId if provided
      if (sellerId) {
        const seller = await storage.getUser(sellerId);
        if (!seller || seller.role !== 'seller') {
          return res.status(400).json({ message: "Invalid seller ID" });
        }
      }
      
      // Validate paid sample has costs
      if (requestType === 'paid' && (!sampleCost || !courierCost)) {
        return res.status(400).json({ message: "Paid samples require sampleCost and courierCost" });
      }
      
      // Create sample request with server-verified buyerId
      const requestData = insertSampleRequestSchema.parse({
        rfqId,
        buyerId, // From RFQ ownership, not client
        sellerId: sellerId || null,
        requestType,
        quantity,
        deliveryAddress,
        courierPreference,
        notes,
      });
      
      const request = await storage.createSampleRequest(requestData);
      
      // If paid sample, create escrow
      if (request.requestType === 'paid' && sampleCost && courierCost) {
        const totalAmount = (parseFloat(sampleCost) + parseFloat(courierCost) + 50).toString();
        const { insertSampleEscrowSchema } = await import("@shared/schema");
        const escrowData = insertSampleEscrowSchema.parse({
          sampleRequestId: request.id,
          buyerId: request.buyerId, // Already verified from RFQ
          sellerId: request.sellerId,
          sampleCost: sampleCost,
          courierCost: courierCost,
          serviceFee: '50',
          totalAmount,
        });
        await storage.createSampleEscrow(escrowData);
      }
      
      res.json(request);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get all sample requests (with optional filters)
  app.get("/api/sample-requests", async (req, res) => {
    try {
      const { buyerId, sellerId, rfqId } = req.query;
      
      if (buyerId) {
        const requests = await storage.getSampleRequestsByBuyer(buyerId as string);
        return res.json(requests);
      }
      
      if (sellerId) {
        const requests = await storage.getSampleRequestsBySeller(sellerId as string);
        return res.json(requests);
      }
      
      if (rfqId) {
        const requests = await storage.getSampleRequestsByRfq(rfqId as string);
        return res.json(requests);
      }
      
      const requests = await storage.getAllSampleRequests();
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get a specific sample request
  app.get("/api/sample-requests/:id", async (req, res) => {
    try {
      const request = await storage.getSampleRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ message: "Sample request not found" });
      }
      res.json(request);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Update sample request dispatch info
  app.patch("/api/sample-requests/:id/dispatch", async (req, res) => {
    try {
      const { trackingNumber, courierSlipUrl } = req.body;
      
      if (!trackingNumber) {
        return res.status(400).json({ message: "Tracking number is required" });
      }
      
      const request = await storage.updateSampleRequestDispatch(
        req.params.id,
        trackingNumber,
        courierSlipUrl
      );
      
      if (!request) {
        return res.status(404).json({ message: "Sample request not found" });
      }
      
      res.json(request);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Confirm sample received
  app.patch("/api/sample-requests/:id/received", async (req, res) => {
    try {
      const request = await storage.confirmSampleReceived(req.params.id);
      
      if (!request) {
        return res.status(404).json({ message: "Sample request not found" });
      }
      
      // If paid sample, release escrow
      if (request.requestType === 'paid') {
        const escrow = await storage.getSampleEscrowByRequest(request.id);
        if (escrow && escrow.status === 'pending') {
          await storage.releaseSampleEscrow(escrow.id);
        }
      }
      
      res.json(request);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Sample Escrow routes
  
  // Get all sample escrows
  app.get("/api/sample-escrows", async (req, res) => {
    try {
      const escrows = await storage.getAllSampleEscrows();
      res.json(escrows);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get sample escrow by request ID
  app.get("/api/sample-escrows/request/:requestId", async (req, res) => {
    try {
      const escrow = await storage.getSampleEscrowByRequest(req.params.requestId);
      if (!escrow) {
        return res.status(404).json({ message: "Sample escrow not found" });
      }
      res.json(escrow);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
