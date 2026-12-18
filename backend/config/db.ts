import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const configuredUri = process.env.MONGO_URI?.trim();

  if (configuredUri) {
    try {
      console.log('Connecting to configured MongoDB URI...');
      await mongoose.connect(configuredUri, {
        dbName: 'mytasks',
        serverSelectionTimeoutMS: 5000,
      });
      console.log('Connected to configured MongoDB database.');
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(
        `Unable to reach configured MONGO_URI (${message}). Falling back to embedded MongoDB instance.`
      );
      await mongoose.disconnect().catch(() => {});
    }
  }

  memoryServer = await MongoMemoryServer.create();
  const fallbackUri = memoryServer.getUri();
  await mongoose.connect(fallbackUri, {
    dbName: 'mytasks',
  });
  console.log('Connected to embedded MongoDB instance.');
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
