/**
 * MongoDB Memory Server Helper
 * 
 * Provides utilities for setting up and tearing down an in-memory MongoDB instance
 * for testing purposes. This ensures tests run in isolation without affecting
 * production or development databases.
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';
import mongoose from 'mongoose';

let mongoServer: MongoMemoryServer | null = null;

/**
 * Start MongoDB Memory Server
 * Creates and starts an in-memory MongoDB instance
 * 
 * @returns Promise<MongoMemoryServer> The started MongoDB Memory Server instance
 */
export async function startMongoMemoryServer(): Promise<MongoMemoryServer> {
  if (mongoServer) {
    return mongoServer;
  }

  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'test-db',
    },
  });

  return mongoServer;
}

/**
 * Stop MongoDB Memory Server
 * Stops and cleans up the in-memory MongoDB instance
 */
export async function stopMongoMemoryServer(): Promise<void> {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}

/**
 * Get MongoDB Memory Server URI
 * Returns the connection URI for the in-memory MongoDB instance
 * 
 * @returns Promise<string> The MongoDB connection URI
 */
export async function getMongoMemoryServerUri(): Promise<string> {
  if (!mongoServer) {
    mongoServer = await startMongoMemoryServer();
  }
  return mongoServer.getUri();
}

/**
 * Get root Mongoose testing module configuration
 * Returns a configured MongooseModule for testing
 * 
 * @returns Promise<DynamicModule> Configured MongooseModule for testing
 */
export async function getRootMongooseTestModule() {
  const uri = await getMongoMemoryServerUri();
  
  return MongooseModule.forRoot(uri, {
    // Disable buffering for tests to fail fast
    bufferCommands: false,
    // Auto-create indexes for testing
    autoIndex: true,
  } as MongooseModuleOptions);
}

/**
 * Close all Mongoose connections
 * Useful for cleanup after tests
 */
export async function closeMongooseConnections(): Promise<void> {
  await mongoose.disconnect();
}

/**
 * Clear all collections in the test database
 * Useful for resetting state between tests
 */
export async function clearDatabase(): Promise<void> {
  if (!mongoServer) {
    return;
  }

  const collections = mongoose.connection.collections;
  
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
}

/**
 * Drop the entire test database
 * More thorough cleanup than clearDatabase
 */
export async function dropDatabase(): Promise<void> {
  if (!mongoServer) {
    return;
  }

  await mongoose.connection.dropDatabase();
}
