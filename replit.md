# Securely - B2B Payment Assurance Platform

## Overview

Securely is a bilingual (English/Bangla) B2B marketplace platform for Bangladesh's SME ecosystem. It connects buyers with verified sellers via a Request for Quotation (RFQ) system, operating as a trust-first marketplace with a simulated escrow process for payment assurance. The platform targets industries such as Construction & Real Estate, Trading & Distribution, Media & Advertising, Garments & Textiles, Transport & Logistics, and Export/Import. Key capabilities include a comprehensive profile management system, invite-based secure deals, investor-focused trust features, and an escrow simulation with AI trust scoring.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend uses React with TypeScript, Vite for bundling, and Wouter for routing. UI components are built with Shadcn/ui (based on Radix UI) and styled with Tailwind CSS, following a fintech aesthetic with deep navy and teal colors. State management relies on React Context API for global state (Auth, i18n) and TanStack Query for server state. The application supports internationalization for English and Bangla.

### Backend Architecture

The backend is built with Express.js on Node.js, using TypeScript for type safety. It provides RESTful API endpoints, organized by resource. The database layer uses Drizzle ORM with Neon serverless PostgreSQL, following a schema-first approach with Drizzle Kit for migrations.

### Data Models

Core entities include Users (with roles, KYC verification, and company info), Categories, EscrowTransactions (simulating payment holding), RFQs (buyer requirements), Quotations (seller bids), SampleRequests (free/paid sample requests from buyers), and SampleEscrows (mini-escrow for paid samples). Relationships connect users to RFQs, RFQs to Quotations and SampleRequests, and RFQs to Categories. SampleRequests link to SampleEscrows for paid samples.

### Authentication & Authorization

The platform uses custom email/password authentication with client-side session storage. Authorization is role-based (buyer, seller, admin) with route-level protection. **Critical Security Limitation:** The application currently lacks session-based authentication middleware for certain endpoints, posing a significant vulnerability for production deployment.

### Application Flow

The application supports distinct journeys for Buyers (RFQ creation, quotation comparison, project awarding), Sellers (browsing RFQs, submitting quotations, project tracking), and Admins (KYC review, escrow management, platform monitoring).

### Simulation vs. Real Features

**Currently Simulated:** Escrow payment holding, AI trust scoring, transaction commission calculation, and payment gateway integration.
**Fully Functional:** Escrow transaction creation and status tracking, admin escrow management, user authentication and authorization, RFQ posting and management, quotation submission, seller verification, category filtering, bilingual content, role-based dashboards, sample request system (free/paid samples with mini-escrow), and invite-based secure deals.

## External Dependencies

### Database & ORM
- **Neon Database**: Serverless PostgreSQL provider.
- **Drizzle ORM**: TypeScript ORM for database operations.
- **Drizzle Kit**: Schema migration and management.
- **Drizzle Zod**: Schema validation integration.
- **connect-pg-simple**: PostgreSQL session store for Express.

### UI Component Libraries
- **Radix UI**: Accessible component primitives.
- **Shadcn/ui**: Pre-built components using Radix UI and Tailwind CSS.
- **Lucide React**: Icon library.
- **cmdk**: Command menu component.
- **Embla Carousel**: Carousel functionality.
- **Recharts**: Charting library.
- **vaul**: Drawer/bottom sheet component.

### Form Management & Validation
- **React Hook Form**: Form state management.
- **@hookform/resolvers**: Validation resolver adapters.
- **Zod**: TypeScript-first schema validation.

### State & Data Fetching
- **TanStack Query**: Server state management and caching.

### Styling & Utilities
- **Tailwind CSS**: Utility-first CSS framework.
- **PostCSS**: CSS processing.
- **Autoprefixer**: CSS vendor prefixing.
- **class-variance-authority**: Variant-based component styling.
- **clsx** & **tailwind-merge**: Conditional className utilities.

### Date & Time
- **date-fns**: Date utility library.

### Development Tools
- **Vite**: Build tool and dev server.
- **TypeScript**: Type checking and compilation.
- **tsx**: TypeScript execution for development.
- **esbuild**: Fast JavaScript bundler.

### Additional Utilities
- **ws**: WebSocket client for Neon database connections.
- **nanoid**: Unique ID generation.
- **memoizee**: Function memoization.