/**
 * Global test setup for Jest
 * Configures MongoDB Memory Server and other test utilities
 */

import {
  startMongoMemoryServer,
  stopMongoMemoryServer,
  closeMongooseConnections,
} from './common/test-utils';

// Increase timeout for property-based tests
jest.setTimeout(30000);

// Global test lifecycle hooks
beforeAll(async () => {
  // Start MongoDB Memory Server for all tests
  await startMongoMemoryServer();
});

afterAll(async () => {
  // Close all Mongoose connections
  await closeMongooseConnections();
  
  // Stop MongoDB Memory Server
  await stopMongoMemoryServer();
});
