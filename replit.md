# Securely - B2B Payment Assurance Platform

## Overview

Securely is a bilingual (English/Bangla) B2B marketplace platform designed for Bangladesh's SME ecosystem. The platform connects buyers who need products/services with verified sellers through a Request for Quotation (RFQ) system. It operates as a trust-first marketplace where buyers post requirements, sellers submit competitive quotes, and transactions are tracked through a simulated escrow process to ensure payment assurance.

The application targets industries including Construction & Real Estate, Trading & Distribution, Media & Advertising, Garments & Textiles, Transport & Logistics, and Export/Import sectors.

**Recent Update (Oct 31, 2025):** Implemented comprehensive KYC seller verification system with document upload, admin review queue, and AI-powered verification features.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Architectural Decisions

**Cache Synchronization (Oct 31, 2025)**
- Added refreshUser() method to AuthContext to fetch latest user data from server
- Resolves cache invalidation bug where admin approval of seller verification wasn't reflected in seller's dashboard
- SellerDashboard calls refreshUser() on mount to sync verification status
- User data stored in localStorage + React state (not React Query)
- Future consideration: Migrate user state to React Query for better cache management

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for client-side routing (lightweight alternative to React Router)

**UI Component System**
- Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- Design system based on fintech aesthetics (inspired by Stripe, Wise, PayPal) with primary colors: deep navy (#003267) and teal (#009596)
- Typography system using Inter (primary) and Poppins (secondary) fonts
- Responsive design with mobile-first breakpoints

**State Management**
- React Context API for global state (Authentication and Language/i18n)
- TanStack Query (React Query) for server state management, caching, and data synchronization
- Local storage for session persistence

**Internationalization**
- Custom translation system supporting English and Bangla
- Language toggle functionality throughout the application
- Translation keys organized by feature/section

### Backend Architecture

**Server Framework**
- Express.js running on Node.js for RESTful API endpoints
- TypeScript for type safety across the entire stack
- Shared schema definitions between client and server via monorepo structure

**API Design**
- RESTful endpoints organized by resource type (auth, users, rfqs, quotations, categories)
- JSON request/response format
- Session-based authentication (credentials included in requests)
- Role-based access control (buyer, seller, admin roles)

**Database Layer**
- Drizzle ORM for type-safe database queries and schema management
- Neon serverless PostgreSQL as the database provider
- WebSocket connection pooling for serverless compatibility
- Schema-first approach with migrations managed via Drizzle Kit

### Data Models

**Core Entities**

1. **Users** - Authentication and profile management
   - Roles: buyer, seller, admin
   - KYC verification system for sellers with document upload
   - Verification status: unsubmitted, pending, verified, rejected
   - Document fields: Trade License, TIN/BIN Certificate, NID, Business Address Proof, Business Address, Company Logo (optional)
   - Timestamp tracking for submission and review
   - Company information for B2B context

2. **Categories** - Industry classification
   - Bilingual naming (English/Bangla)
   - Icon-based visual identification

3. **RFQs (Requests for Quotation)** - Buyer requirements
   - Product/service specifications
   - Budget and delivery requirements
   - Quotation deadline tracking
   - Status workflow: open → awarded → completed
   - Association with winning seller upon award

4. **Quotations** - Seller bids
   - Price and delivery time proposals
   - Optional notes and attachments
   - Status tracking: pending → accepted/rejected

**Data Relationships**
- One-to-many: User (buyer) to RFQs
- One-to-many: RFQ to Quotations
- Many-to-one: RFQs to Categories
- Optional one-to-one: RFQ to awarded Seller

### Authentication & Authorization

**Authentication Strategy**
- Custom email/password authentication (not using third-party providers)
- Password stored in plain text (note: not production-ready, requires hashing)
- Client-side session storage via localStorage
- Server validates user credentials on login
- Password stripped from API responses for security

**Authorization Model**
- Role-based access: buyers post RFQs, sellers submit quotations, admins manage verifications
- Route-level protection based on user roles
- Dashboard views customized per role
- Security limitation: Application lacks session-based authentication middleware. Verification endpoints have Zod validation and basic role checks with TODO comments noting this limitation. GET /api/users/:id endpoint currently accessible without proper authorization (architectural limitation).

### Application Flow

**Buyer Journey**
1. Register/login as buyer
2. Access buyer dashboard to create new RFQ
3. Specify category, requirements, budget, and deadlines
4. Receive quotations from multiple sellers
5. Compare quotes and award project to selected seller
6. Track delivery and confirm completion (simulated escrow release)

**Seller Journey**
1. Register/login as seller
2. Browse open RFQs in marketplace
3. Submit competitive quotations with pricing and delivery terms
4. Track submitted quotes and awarded projects
5. Deliver products/services and upload proof
6. Receive payment upon buyer confirmation (simulated)

**Admin Journey**
1. Access admin dashboard to view all users, RFQs, and quotations
2. Toggle seller verification status (blue badge)
3. Monitor platform activity and statistics

### Simulation vs. Real Features

**Currently Simulated**
- Escrow payment holding (no actual payment integration)
- Transaction commission calculation (0.8%-2%)
- Fund release upon delivery confirmation
- Payment gateway integration

**Fully Functional**
- User authentication and authorization
- RFQ posting and management
- Quotation submission and tracking
- Seller verification system
- Category-based filtering
- Bilingual content delivery
- Role-based dashboards

## External Dependencies

### Database & ORM
- **Neon Database** (@neondatabase/serverless) - Serverless PostgreSQL provider
- **Drizzle ORM** (drizzle-orm) - TypeScript ORM for database operations
- **Drizzle Kit** (drizzle-kit) - Schema migration and management tool
- **Drizzle Zod** (drizzle-zod) - Schema validation integration
- **connect-pg-simple** - PostgreSQL session store for Express

### UI Component Libraries
- **Radix UI** - Unstyled, accessible component primitives (accordion, dialog, dropdown, select, toast, etc.)
- **Shadcn/ui** - Pre-built components using Radix UI and Tailwind CSS
- **Lucide React** - Icon library
- **cmdk** - Command menu component
- **Embla Carousel** - Carousel/slider functionality
- **Recharts** - Charting library for data visualization

### Form Management & Validation
- **React Hook Form** - Form state management
- **@hookform/resolvers** - Validation resolver adapters
- **Zod** - TypeScript-first schema validation

### State & Data Fetching
- **TanStack Query** (@tanstack/react-query) - Server state management and caching

### Styling & Utilities
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing
- **class-variance-authority** - Variant-based component styling
- **clsx** & **tailwind-merge** - Conditional className utilities

### Date & Time
- **date-fns** - Date utility library for formatting and manipulation

### Development Tools
- **Vite** - Build tool and dev server
- **TypeScript** - Type checking and compilation
- **tsx** - TypeScript execution for development
- **esbuild** - Fast JavaScript bundler for production builds
- **Replit plugins** - Development environment integrations (vite-plugin-runtime-error-modal, vite-plugin-cartographer, vite-plugin-dev-banner)

### Additional Utilities
- **ws** - WebSocket client for Neon database connections
- **nanoid** - Unique ID generation
- **memoizee** - Function memoization
- **vaul** - Drawer/bottom sheet component