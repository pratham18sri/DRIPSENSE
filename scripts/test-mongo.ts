import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';

async function main() {
  console.log('Starting MongoDB replica set test...');
  const replSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      name: 'rs0',
      storageEngine: 'wiredTiger',
    },
  });

  const uri = replSet.getUri('clothing_store_dev');
  console.log('Replica set started at:', uri);

  await mongoose.connect(uri);
  console.log('Connected to mongoose!');

  const testSchema = new mongoose.Schema({ name: String });
  const TestModel = mongoose.model('TestTx', testSchema);
  // Ensure collection exists first (standard MongoDB best practice)
  await TestModel.createCollection();

  // Test multi-document transaction
  const session = await mongoose.startSession();
  session.startTransaction();
  await TestModel.create([{ name: 'Tx item' }], { session });
  await session.commitTransaction();
  session.endSession();

  console.log('Transaction committed successfully!');
  const count = await TestModel.countDocuments();
  console.log('TestModel count:', count);

  await mongoose.disconnect();
  await replSet.stop();
  console.log('Stopped replica set successfully.');
}

main().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
