import express, { Request, Response, NextFunction } from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { connectToDatabase } from './utils/db.js';
import { processReservationCleanup } from './jobs/reservation-cleanup.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import ownerAuthRoutes from './routes/owner.auth.routes.js';
import catalogueRoutes from './routes/catalogue.routes.js';
import cartRoutes from './routes/cart.routes.js';
import checkoutRoutes from './routes/checkout.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import orderRoutes from './routes/order.routes.js';
import ownerRoutes from './routes/owner.routes.js';
import mediaRoutes from './routes/media.routes.js';
import contentRoutes from './routes/content.routes.js';
import locationRoutes from './routes/location.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const APP_ORIGIN = process.env.APP_ORIGIN || 'http://localhost:5173';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store_dev?replicaSet=rs0';

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows flexible Three.js canvas & local media
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
app.use(
  cors({
    origin: APP_ORIGIN,
    credentials: true,
    exposedHeaders: ['x-guest-token'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static Uploads Serving
const uploadsDir = path.resolve(__dirname, '../../storage/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use(
  '/uploads',
  express.static(uploadsDir, {
    maxAge: 0,
    etag: true,
    lastModified: true,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    },
  })
);

// MongoDB-backed Session Store
app.use(
  session({
    name: 'forme.sid',
    secret: process.env.SESSION_SECRET || 'forme_default_dev_session_secret_2026',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGODB_URI,
      collectionName: 'sessions',
      ttl: 14 * 24 * 60 * 60, // 14 days
      autoRemove: 'native',
    }),
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 14 * 24 * 60 * 60 * 1000,
    },
  })
);

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/owner/auth', ownerAuthRoutes);
app.use('/api', catalogueRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/owner/media', mediaRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/location', locationRoutes);

// JSON 404 for unknown API routes
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Production: serve built client assets & SPA fallback
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
});

async function startServer() {
  await connectToDatabase();

  // Periodic background reservation cleanup
  setInterval(async () => {
    await processReservationCleanup();
  }, 120000); // Every 2 minutes

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`Drip sense API Server running on http://localhost:${PORT}`);
    console.log(`Client Origin: ${APP_ORIGIN}`);
    console.log(`Environment:   ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
  });

  process.on('SIGINT', () => {
    console.log('Shutting down server...');
    server.close(() => process.exit(0));
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Failed to launch Drip sense server:', err);
    process.exit(1);
  });
}

export default app;
