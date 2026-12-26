import { MongoMemoryReplSet } from 'mongodb-memory-server';
import path from 'path';
import fs from 'fs';
import net from 'net';

const DB_PORT = 27017;
const DB_PATH = path.resolve(__dirname, '../storage/mongodb-data');

// Check if port is already running a MongoDB server
function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

async function startDevDb() {
  const inUse = await isPortInUse(DB_PORT);
  if (inUse) {
    console.log(`Port ${DB_PORT} is already in use. Assuming MongoDB is already running on port ${DB_PORT}.`);
    return;
  }

  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
  } else {
    for (const lockFile of ['mongod.lock', 'WiredTiger.lock']) {
      const lockPath = path.join(DB_PATH, lockFile);
      if (fs.existsSync(lockPath)) {
        try {
          fs.unlinkSync(lockPath);
        } catch (_) {}
      }
    }
  }

  console.log(`Starting local persistent MongoDB replica set on port ${DB_PORT}...`);
  console.log(`Data directory: ${DB_PATH}`);

  const replSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      name: 'rs0',
      storageEngine: 'wiredTiger',
      dbPath: DB_PATH,
    },
    instanceOpts: [
      {
        port: DB_PORT,
        dbPath: DB_PATH,
        launchTimeout: 60000,
      },
    ],
  });

  await replSet.waitUntilRunning();

  const uri = replSet.getUri('clothing_store_dev');
  fs.writeFileSync(path.resolve(__dirname, '../.active-db-uri'), uri);
  console.log(`===================================================`);
  console.log(`MongoDB replica set 'rs0' running successfully!`);
  console.log(`Actual Connection URI: ${uri}`);
  console.log(`Persistent Storage: ${DB_PATH}`);
  console.log(`Press Ctrl+C to stop`);
  console.log(`===================================================`);

  process.on('SIGINT', async () => {
    console.log('\nGracefully shutting down replica set...');
    await replSet.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\nGracefully shutting down replica set...');
    await replSet.stop();
    process.exit(0);
  });

  // Keep alive
  setInterval(() => {}, 30000);
  await new Promise(() => {});
}

startDevDb().catch((err) => {
  console.error('Failed to start dev database:', err);
  process.exit(1);
});
