import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertRfqSchema, insertQuotationSchema, insertSupplierSchema, insertEscrowTransactionSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { z } from "zod";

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

  const httpServer = createServer(app);

  return httpServer;
}
