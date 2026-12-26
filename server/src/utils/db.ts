import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
dotenv.config();

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/clothing_store_dev?replicaSet=rs0';

export async function connectToDatabase(uriOverride?: string): Promise<typeof mongoose> {
  let uri = uriOverride || process.env.MONGODB_URI;
  const activeUriFile = path.resolve(process.cwd(), '.active-db-uri');
  if (fs.existsSync(activeUriFile)) {
    try {
      const activeUri = fs.readFileSync(activeUriFile, 'utf-8').trim();
      if (activeUri) uri = activeUri;
    } catch (_) {}
  }
  if (!uri) uri = DEFAULT_URI;

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  try {
    // Redact password from log output
    const safeUri = uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
    console.log(`Connecting to MongoDB at: ${safeUri}`);

    let attempts = 0;
    while (attempts < 5) {
      try {
        await mongoose.connect(uri, {
          autoIndex: true,
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 10000,
        });
        break;
      } catch (e) {
        attempts++;
        if (attempts >= 5) throw e;
        console.log(`Waiting for MongoDB replica set primary election (attempt ${attempts}/5)...`);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }

    console.log('MongoDB connected successfully.');
    return mongoose;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
}
