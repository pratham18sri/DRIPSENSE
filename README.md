# DRIPSENSE

Official MERN (MongoDB, Express, React + Vite, TypeScript) streetwear ecommerce storefront and owner operations console for **Drip sense**.

## Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, GSAP
- **Backend**: Node.js, Express, TypeScript, MongoDB + Mongoose, express-session
- **Shared**: Zod schemas & TypeScript contracts (`shared/`)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   npm --prefix client install
   ```
2. Configure environment variables:
   Copy `.env.example` to `.env` and adjust MongoDB URI, session secret, and payment settings.
3. Start MongoDB (`npm run db:start`), API server (`npm run server:dev`), and Vite client (`npm run client:dev`).
4. Run unit & integration tests:
   ```bash
   npm test
   ```
