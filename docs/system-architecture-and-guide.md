# FORME Atelier — System Architecture, Design Language & Operational Guide

## 1. Executive Summary

**FORME** is a single-brand, contemporary unisex clothing ecommerce web application built with a modern MERN stack (MongoDB, Express, React, Node.js) in TypeScript. The user interface has been redesigned to faithfully recreate the visual density, dark palette, typography, and interactive fluidity of the **RAWLINE** visual reference (`RAWLINE.mp4` / `https://rawline.framer.website/explore`).

The platform incorporates end-to-end shopping journeys, multi-document ACID inventory transactions, secured administrative operations, two-factor authentication, after-sales management (returns, exchanges, restock, and refunds), and production-ready packaging for Hostinger application hosting with MongoDB Atlas.

---

## 2. Technology Stack & Directory Layout

### Frontend Architecture
- **Framework**: React 18, Vite 6, TypeScript
- **Routing**: React Router v6 (declarative protected route guards for `CUSTOMER` and `OWNER`)
- **Styling**: Tailwind CSS with custom editorial design tokens
- **State Management**: TanStack Query (Server state), Lucide React (Icons), Canvas Confetti (Celebrations)
- **Design Inspiration**: RAWLINE dark editorial streetwear canvas (`#101010` background, `#FF1717` accent, `#F0EFDA` cream typography, dense 4-column product grid, 70/30 split hero, 3-column product details, slide-out cart & search drawers).

### Backend Architecture
- **Runtime**: Node.js 20+, Express 4/5, TypeScript
- **Database**: MongoDB with Mongoose ODM (Replica Set `rs0` for multi-document ACID transactions)
- **Sessions & Auth**: `express-session` with `connect-mongo` session persistence, bcryptjs password hashing, Speakeasy TOTP MFA with QR code generation.
- **Security & Integrity**: Helmet, CORS with strict origin validation, rate limiting, Zod schema validation on all inputs.
- **Payments**: Razorpay SDK integration with deterministic local simulation gateway.
- **Logistics**: BlueDart, Delhivery, DTDC courier integration with shipment dispatch and real-time status transitions.

### Directory Structure
```
d:\CLOTH_STORE
├── client/                     # Vite + React + TypeScript Frontend
│   ├── src/
│   │   ├── components/         # FloatingHeader, ShopDropdown, CartDrawer, SearchDrawer, RawProductCard, etc.
│   │   ├── pages/              # Storefront (HomePage, ShopPage, ProductDetailPage, CartPage, CheckoutPage, etc.)
│   │   │   └── owner/          # Owner Console (Overview, Products, Inventory, Orders, Returns, Discounts, Content, Audit)
│   │   ├── context/            # CartContext, AuthContext, OwnerAuthContext
│   │   └── lib/                # API client, formatting utilities (paise to INR)
├── server/                     # Express + Node.js + TypeScript Backend
│   ├── src/
│   │   ├── config/             # Environment, database, session, mail config
│   │   ├── models/             # 36 Mongoose collections (Product, Variant, Inventory, Order, Return, User, etc.)
│   │   ├── routes/             # auth, products, cart, checkout, payments, orders, owner
│   │   ├── services/           # CartService, OrderService, InventoryService, ReturnService, PaymentService, AuditService
│   │   └── middleware/         # authGuards, validateBody, rateLimiter
├── shared/                     # Shared TypeScript schemas & types
│   └── src/schemas/            # Zod validation schemas across client & server
├── scripts/                    # Automation scripts
│   ├── dev-db.ts               # Local persistent MongoDB replica set runner (mongodb-memory-server)
│   ├── db-init.ts              # Collection and index initialization
│   ├── db-migrate.ts           # Idempotent versioned database migrations
│   ├── db-seed.ts              # Production-grade seed dataset (14 garments, variants, balances)
│   ├── owner-create.ts         # Secured Store Director account provisioning
│   ├── jobs-run.ts             # Background cron routines (cart expiry, stock sync)
│   ├── db-backup.ts            # Full database backup generator
│   ├── db-verify-restore.ts    # Backup verification and test restore
│   ├── db-export-launch.ts     # Sanitized launch dataset exporter
│   └── package-deployment.ts   # Hostinger & MongoDB Atlas deployment packager
├── tests/                      # Automated test suite
│   ├── unit/                   # Pricing, discount, tax, and shipping calculation tests
│   ├── concurrency/            # Multi-document ACID inventory lock tests
│   ├── integration/            # Comprehensive Express REST API integration tests
│   └── e2e/                    # Complete 10-stage end-to-end shopping & fulfilment runner
├── docs/                       # Specifications and analysis documents
│   ├── rawline_design_analysis.md  # Frame-by-frame breakdown of RAWLINE reference video
│   ├── reference-analysis.md       # Initial motion and layout reference study
│   └── system-architecture-and-guide.md
└── deploy/hostinger-app/       # Ready-to-upload Hostinger production bundle
```

---

## 3. Account Roles & Security Model

There are exactly **two account roles**:
1. **`OWNER`**:
   - Provisioned via secured CLI script (`npm run owner:create`).
   - Accesses `/owner/login` and `/owner/*` dashboard.
   - Protected by optional/mandatory TOTP Multi-Factor Authentication (MFA) and emergency recovery codes.
   - Capabilities: Product catalog CRUD, variant matrix management, real-time inventory adjustments, order fulfillment (shipment dispatch, carrier tracking, status updates), return & exchange inspection, stock restock, refund issuance, discount rules, audit trail inspection.
2. **`CUSTOMER`**:
   - Self-registers via `/register` or logs in via `/login`.
   - Accesses order history, profile details, wishlist, and return submission.
3. **`GUEST`**:
   - Guests browse without restriction and checkout via `x-guest-token` session persistence.
   - Guest is an unauthenticated state, not a third database role.

---

## 4. RAWLINE Visual Design System

The storefront strictly follows the RAWLINE aesthetic:
- **Canvas Palette**:
  - Background: Deep Void (`#101010`)
  - Elevated Surfaces: `#151515`, `#1B1B1B`
  - Structural Borders: Hairline 1px `#2C2C2C` & `#48483F`
  - High-Contrast Text: Pale Cream (`#F0EFDA`)
  - Secondary Text: Warm Charcoal (`#A6A59A`)
  - Accent / CTA: Vivid Signal Red (`#FF1717`)
- **Typography Matrix**:
  - Display Sans: `Bebas Neue` / `Oswald` (Bold, uppercase, condensed, tight line height)
  - Editorial Serif: `Playfair Display` (Italic, expressive for words like *"latest"*, *"curated"*, *"engineered"*)
  - Technical Mono: `JetBrains Mono` (Small, uppercase, tabular tracking for prices, SKUs, inventory status, and navigation)
- **Signature UI Elements**:
  - **Floating Navigation**: Compact floating header with quick-action icons and hover mega-dropdown displaying collections and lookbook previews.
  - **Hero Split**: 70/30 asymmetric grid with large campaign imagery, animated marquee ticker, and direct drop links.
  - **Dense Product Grid**: 4-column compact grid with hairline borders, cutout garment hover shifts, rapid size selectors, and wishlist hearts.
  - **Slide-Out Drawers**: Right-anchored cart drawer and instant search drawer with live debounced querying.
  - **Three-Column Product View**: High-fashion 3-column product details (Left: Details/Composition, Center: Interactive Media Gallery, Right: Buy Box, Size Matrix, Fabric Specs, Delivery Estimator).
  - **Intro Photo Stack Loader**: Multi-layer editorial photo deck that gracefully unfolds and collapses on first visit.

---

## 5. Inventory & Multi-Document ACID Transactions

To prevent overselling during high-traffic drops:
1. Every size/color variant maintains an `InventoryBalance` document tracking `onHand`, `reserved`, `committed`, and `unavailable`.
2. Available stock is calculated strictly as: `available = onHand - reserved - committed - unavailable`.
3. When a customer initiates checkout:
   - A MongoDB replica set transaction is opened.
   - Stock availability is verified under transaction isolation.
   - `reserved` count is incremented for all cart variants.
   - The order is created in `pending` state with a 15-minute reservation TTL.
   - The transaction commits atomically.
4. If payment fails or expires, background routines (`npm run jobs:run`) automatically roll back `reserved` units to available stock.
5. Upon successful payment capture, `reserved` converts to `committed` until carrier dispatch converts it to fulfilled.

---

## 6. Automated Test Suite Results

The test suite covers every layer of the application:

| Test Suite | File | Tests | Status | Key Coverage |
| :--- | :--- | :---: | :---: | :--- |
| **Unit Calculations** | `tests/unit/pricing.test.ts` | 5 | ✅ Passed | Integer paise precision, free shipping thresholds, discount caps, coupon validation |
| **Concurrency & ACID** | `tests/concurrency/inventory-lock.test.ts` | 1 | ✅ Passed | Concurrent race for last remaining unit; zero overselling |
| **API Integration** | `tests/integration/api.test.ts` | 15 | ✅ Passed | Catalog browse, auth, cart, checkout, payment simulation, owner console, shipment |
| **End-to-End Journey** | `tests/e2e/e2e-runner.ts` | 10 Stages | ✅ Passed | Full 10-stage customer purchase, owner dispatch, delivery, customer return, restock & refund |

**Total Tests**: 21 automated suite tests + 10-stage end-to-end journey = **100% Passing**.

---

## 7. Production Deployment: Hostinger & MongoDB Atlas

The deployable package is pre-assembled in `deploy/hostinger-app`:
1. **Build & Package**: Run `npm run deploy:package` to refresh all bundles.
2. **MongoDB Atlas**:
   - Deploy an M0 or M10 replica set on MongoDB Atlas.
   - Whitelist Hostinger IP and retrieve the SRV connection URI.
3. **Hostinger Node.js Application**:
   - In Hostinger hPanel, configure a Node.js 20.x application pointing to `public_html`.
   - Upload all files from `deploy/hostinger-app/`.
   - Set `.env` with production `MONGODB_URI`, `SESSION_SECRET`, and `CLIENT_URL`.
   - Run `npm install --omit=dev`.
   - Provision the owner account using `npm run owner:create`.
   - Start the Node.js application.
