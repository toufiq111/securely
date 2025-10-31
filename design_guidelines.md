# Securely - Design Guidelines

## Design Approach
**Reference-Based Fintech Approach**: Drawing inspiration from Stripe's clean professionalism, Wise's trustworthy simplicity, and PayPal's dashboard clarity. This B2B payment platform requires a design that communicates security, transparency, and efficiency while maintaining a distinctly Bangladeshi character.

## Core Brand Colors
- **Primary Navy**: #003267 (trust, authority, professionalism)
- **Accent Teal**: #009596 (innovation, growth, action)
- **Background**: #F8FAFB (light grayish blue, fintech-inspired)
- **Neutral Grays**: #E9ECEF (borders), #6C757D (secondary text)
- **Semantic Colors**: Success (#28A745), Warning (#FFC107), Error (#DC3545)

## Typography System
**Primary Font**: Inter (professional, highly legible for dashboards and forms)
**Secondary Font**: Poppins (friendly warmth for marketing content)

**Hierarchy**:
- H1: 48px/56px (landing hero), 32px/40px (dashboard)
- H2: 36px/44px (sections), 24px/32px (dashboard cards)
- H3: 24px/32px (subsections)
- Body: 16px/24px (primary text)
- Small: 14px/20px (metadata, captions)
- Tiny: 12px/16px (labels, badges)

**Weights**: Regular (400), Medium (500), Semibold (600), Bold (700)

## Layout System
**Spacing Units**: Tailwind scale focusing on 4, 6, 8, 12, 16, 24, 32 (as in p-4, gap-6, my-8, etc.)

**Container Widths**:
- Marketing pages: max-w-7xl with px-4 md:px-6 lg:px-8
- Dashboard content: max-w-full with controlled inner containers
- Forms: max-w-2xl
- Text content: max-w-prose

**Grid Systems**:
- Landing features: 3-column (lg:grid-cols-3, md:grid-cols-2, grid-cols-1)
- Dashboard cards: 4-column metrics (lg:grid-cols-4, md:grid-cols-2)
- RFQ listings: 2-column (lg:grid-cols-2)

## Landing Page Architecture

### Hero Section (80vh)
- Full-width background with subtle navy-to-teal gradient overlay
- Large hero image: Professional Bangladeshi business environment (modern office, handshake, or digital payment illustration)
- Centered content with bilingual headline stacking
- Two prominent CTAs side-by-side: "Post Requirement" (teal solid) and "Become a Verified Seller" (navy outline)
- Trust indicator row below CTAs: "1,500+ Verified Businesses" | "৳50Cr+ Secured" | "850+ Safe Deals"

### Problem Section (py-24)
- Two-column layout: Left side bold statistic callout ("80%" in massive 120px teal), right side problem description
- Background: Light gray (#F8F9FA)
- Supporting icon grid below: 4 mini-cards showing pain points

### Solution Section (py-24)
- Centered content with illustration/diagram
- 3-column feature grid: Escrow Protection | Verified Sellers | Transparent Process
- Each card: Icon (teal), bold title, 2-3 line description

### How It Works (py-32)
- 5-step horizontal timeline on desktop (stacks on mobile)
- Each step: Number badge (circular, teal), icon, title, description
- Connecting line between steps (dotted, navy)

### Trust Builders (py-24)
- Testimonials: 3-column cards with company logo placeholder, quote, name/title
- Background: White cards on light gray section
- Optional: Rotating carousel on mobile

### CTA Section (py-20)
- Full-width navy background with teal accent border
- Split layout: 60% compelling copy, 40% signup form preview
- Single prominent button: "Get Started Today"

## Dashboard Design System

### Navigation
**Top Navbar** (fixed):
- Height: 64px
- Background: White with subtle shadow
- Left: Securely logo + role badge (Buyer/Seller/Admin in teal pill)
- Right: Language toggle (EN/বাং), notification bell, user avatar dropdown
- Border-bottom: 1px #E9ECEF

**Sidebar** (Buyer/Seller/Admin):
- Width: 240px on desktop, collapsible to icon-only (64px)
- Background: #F8F9FA
- Active state: Teal left border (4px) + light teal background
- Icon + label for each menu item
- Logout at bottom

### Dashboard Cards
**Metric Cards** (4-column grid on overview):
- White background, rounded-lg (8px), shadow-sm
- Icon in teal circle (top-left)
- Large number (36px, bold)
- Label below (14px, gray)
- Optional: Small trend indicator (↑ +12%)

**Content Cards**:
- White background, rounded-lg, shadow-sm
- Header: Title + action button (right-aligned)
- Divider (1px #E9ECEF)
- Content area with appropriate padding (p-6)

### Tables (RFQs, Orders, Bids)
- Zebra striping on hover
- Column headers: Semibold, 14px, uppercase tracking
- Row height: 56px minimum
- Action buttons: Icon-only (view/edit/delete) in last column
- Status badges: Pill-shaped with semantic colors
  - Open: Teal
  - Pending: Yellow
  - Completed: Green
  - Disputed: Red

### Forms
**Input Fields**:
- Height: 48px (comfortable touch target)
- Border: 1px #E9ECEF, rounded-md
- Focus state: 2px teal border, no shadow
- Label: 14px, semibold, above input with 8px gap
- Placeholder: Light gray (#6C757D)

**File Uploads**:
- Dashed border box with centered upload icon
- "Drag & drop or click to upload" text
- Accepted formats list below

**Buttons**:
- Primary (Teal #009596): White text, rounded-md, px-6, py-3
- Secondary (Navy outline): Navy text/border, same padding
- Danger: Red background for destructive actions
- Disabled: 50% opacity, no hover state

### Status Indicators
**Escrow Flow**:
- Progress bar with 4 stages: Posted → Funded → Delivered → Released
- Active stage: Teal fill
- Completed stages: Light teal
- Future stages: Gray

**Verification Badge**:
- Small circular badge with checkmark
- Teal background, white icon
- Appears next to seller names

## Component Patterns

### RFQ Card (Seller Marketplace):
- White card, shadow-sm, rounded-lg
- Header: Category badge + posted date (right)
- Title (18px, bold)
- Details grid: Quantity | Budget | Location
- Description preview (2 lines, truncated)
- Footer: "View Details" + "Submit Bid" button

### Bid Submission Modal:
- Overlay: 40% opacity black
- Modal: max-w-2xl, white, rounded-lg
- Header with close icon
- Form sections clearly separated
- Sticky footer with Cancel + Submit buttons

### Dispute Card (Admin/Buyer):
- Left border: 4px red
- Top row: Dispute ID + status badge
- Parties involved (buyer/seller names)
- Reason + proof thumbnails
- Action buttons at bottom

## Bilingual Considerations
- Language toggle: Pill-shaped switcher in navbar (EN | বাং)
- Maintain same spacing for both languages (Bangla text may need +2px line-height)
- RTL support not needed (Bangla reads LTR)
- Date formats: DD/MM/YYYY (Bangladesh standard)
- Currency: ৳ (Taka symbol) before amount

## Images Strategy
**Hero Image**: High-quality photograph of Bangladeshi business professionals in a modern setting or abstract digital payment illustration (1920x1080, optimized)

**Section Illustrations**: Use placeholder boxes for:
- How It Works steps (icon-based illustrations)
- About Us team photo
- Testimonial company logos

**Dashboard**: Minimal imagery, icon-driven for clarity

## Responsive Breakpoints
- Mobile: < 768px (single column, stacked navigation)
- Tablet: 768px - 1024px (2-column grids, sidebar collapses)
- Desktop: > 1024px (full layouts)

## Micro-interactions
- Button hover: Slight scale (1.02), no color change
- Card hover: Lift shadow (shadow-md → shadow-lg)
- Input focus: Smooth border color transition
- Loading states: Skeleton screens for tables, spinner for buttons