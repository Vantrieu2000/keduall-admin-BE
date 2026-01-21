# Test Utilities

This directory contains shared testing utilities for the keduall-admin application.

## Overview

The testing infrastructure provides:

1. **MongoDB Memory Server Integration**: In-memory MongoDB for isolated testing
2. **Property-Based Testing**: fast-check arbitraries for generating random test data
3. **Test Data Generators**: Pre-configured generators for all content types

## Files

### `mongodb-memory.helper.ts`

Provides utilities for managing MongoDB Memory Server:

- `startMongoMemoryServer()`: Start an in-memory MongoDB instance
- `stopMongoMemoryServer()`: Stop and cleanup the MongoDB instance
- `getMongoMemoryServerUri()`: Get the connection URI
- `getRootMongooseTestModule()`: Get configured MongooseModule for testing
- `closeMongooseConnections()`: Close all Mongoose connections
- `clearDatabase()`: Clear all collections (soft reset)
- `dropDatabase()`: Drop entire database (hard reset)

**Usage Example:**

```typescript
import { Test } from '@nestjs/testing';
import { getRootMongooseTestModule, clearDatabase } from './test-utils';

describe('MyService', () => {
  let moduleRef: TestingModule;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [await getRootMongooseTestModule()],
      providers: [MyService],
    }).compile();
  });

  afterEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await moduleRef.close();
  });
});
```

### `test-data.generators.ts`

Provides fast-check arbitraries for generating random test data:

**Basic Generators:**
- `emailArbitrary()`: Valid email addresses
- `stringWithLengthArbitrary(min, max, charset?)`: Strings within length constraints
- `urlArbitrary()`: Valid URLs
- `dateStringArbitrary(minDate?, maxDate?)`: ISO 8601 date strings
- `objectIdArbitrary()`: MongoDB ObjectId strings

**Enum Generators:**
- `statusArbitrary()`: 'draft' | 'published' | 'archived'
- `priorityArbitrary()`: 'low' | 'medium' | 'high' | 'urgent'
- `announcementCategoryArbitrary()`: 'news' | 'update' | 'alert' | 'maintenance'
- `contactStatusArbitrary()`: 'new' | 'in-progress' | 'resolved' | 'closed'

**Content Type Generators:**
- `partnershipArbitrary()`: Valid partnership data
- `announcementArbitrary()`: Valid announcement data
- `faqArbitrary()`: Valid FAQ data
- `contactSubmissionArbitrary()`: Valid contact submission data

**Query Generators:**
- `paginationQueryArbitrary()`: Valid pagination query parameters

**Validation Testing:**
- `invalidDataArbitrary()`: Invalid data for testing validation

**Usage Example:**

```typescript
import * as fc from 'fast-check';
import { partnershipArbitrary } from './test-utils';

describe('Property Tests', () => {
  it('should create and retrieve partnerships', async () => {
    await fc.assert(
      fc.asyncProperty(
        partnershipArbitrary(),
        async (partnership) => {
          const created = await service.create(partnership);
          const retrieved = await service.findOne(created._id);
          
          expect(retrieved.title).toBe(partnership.title);
          expect(retrieved.description).toBe(partnership.description);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

## Configuration

### Jest Configuration

The testing infrastructure is configured in `jest.config.js`:

- **Test Timeout**: 30 seconds (for property-based tests)
- **Setup File**: `src/test-setup.ts` (global setup/teardown)
- **Test Environment**: Node.js
- **Coverage**: Excludes module files, main.ts, and index.ts

### Global Setup

The `src/test-setup.ts` file:

- Starts MongoDB Memory Server before all tests
- Stops MongoDB Memory Server after all tests
- Sets Jest timeout to 30 seconds

## Property-Based Testing

Property-based tests verify that properties hold true across many randomly generated inputs.

**Best Practices:**

1. **Run at least 100 iterations**: `{ numRuns: 100 }`
2. **Test universal properties**: Properties that should hold for all valid inputs
3. **Use descriptive test names**: Clearly state what property is being tested
4. **Reference design properties**: Link tests to design document properties

**Example:**

```typescript
describe('Property 5: Create Operation Round Trip', () => {
  it('Feature: content-management-standardization, Property 5: For any valid content data, creating then retrieving returns equivalent data', async () => {
    await fc.assert(
      fc.asyncProperty(
        partnershipArbitrary(),
        async (partnership) => {
          const created = await service.create(partnership);
          const retrieved = await service.findOne(created._id);
          
          // Verify all fields match
          expect(retrieved.title).toBe(partnership.title);
          expect(retrieved.description).toBe(partnership.description);
          expect(retrieved.partnerName).toBe(partnership.partnerName);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run specific test file
npm test -- my-file.spec.ts

# Run E2E tests
npm run test:e2e
```

## Dependencies

- **@fast-check/jest**: Property-based testing library (v2.1.1)
- **mongodb-memory-server**: In-memory MongoDB for testing (v11.0.1)
- **jest**: Testing framework (v30.0.0)
- **ts-jest**: TypeScript support for Jest (v29.2.5)
- **@nestjs/testing**: NestJS testing utilities (v11.0.1)

## Coverage Goals

- Minimum 80% code coverage across all modules
- 100% coverage of service methods
- 100% coverage of controller endpoints
- All correctness properties must have corresponding property tests
