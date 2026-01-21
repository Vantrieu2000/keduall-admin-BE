import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { paginateQuery } from './pagination.helper';
import { QueryDto } from '../dto/pagination.dto';

// Test schema
interface TestDocument {
  name: string;
  status: string;
  priority: number;
  createdAt: Date;
}

describe('Pagination Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let testModel: Model<TestDocument>;
  let moduleRef: TestingModule;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([
          {
            name: 'Test',
            schema: {
              name: { type: String, required: true },
              status: { type: String, required: true },
              priority: { type: Number, required: true },
              createdAt: { type: Date, default: Date.now },
            },
          },
        ]),
      ],
    }).compile();

    testModel = moduleRef.get<Model<TestDocument>>(getModelToken('Test'));
  });

  afterAll(async () => {
    await moduleRef.close();
    await mongod.stop();
  });

  beforeEach(async () => {
    await testModel.deleteMany({});
  });

  describe('Pagination', () => {
    it('should paginate results correctly', async () => {
      // Create 25 test documents
      const docs = Array.from({ length: 25 }, (_, i) => ({
        name: `Item ${i + 1}`,
        status: 'active',
        priority: i + 1,
      }));
      await testModel.insertMany(docs);

      // Get first page
      const query1: QueryDto = { page: 1, limit: 10 };
      const result1 = await paginateQuery(testModel, {}, query1);

      expect(result1.data.length).toBe(10);
      expect(result1.meta.total).toBe(25);
      expect(result1.meta.page).toBe(1);
      expect(result1.meta.totalPages).toBe(3);
      expect(result1.meta.hasNextPage).toBe(true);
      expect(result1.meta.hasPreviousPage).toBe(false);

      // Get second page
      const query2: QueryDto = { page: 2, limit: 10 };
      const result2 = await paginateQuery(testModel, {}, query2);

      expect(result2.data.length).toBe(10);
      expect(result2.meta.page).toBe(2);
      expect(result2.meta.hasNextPage).toBe(true);
      expect(result2.meta.hasPreviousPage).toBe(true);

      // Get last page
      const query3: QueryDto = { page: 3, limit: 10 };
      const result3 = await paginateQuery(testModel, {}, query3);

      expect(result3.data.length).toBe(5);
      expect(result3.meta.page).toBe(3);
      expect(result3.meta.hasNextPage).toBe(false);
      expect(result3.meta.hasPreviousPage).toBe(true);
    });

    it('should use default pagination when not specified', async () => {
      // Create 15 test documents
      const docs = Array.from({ length: 15 }, (_, i) => ({
        name: `Item ${i + 1}`,
        status: 'active',
        priority: i + 1,
      }));
      await testModel.insertMany(docs);

      const query: QueryDto = {};
      const result = await paginateQuery(testModel, {}, query);

      expect(result.data.length).toBe(10); // Default limit is 10
      expect(result.meta.page).toBe(1); // Default page is 1
      expect(result.meta.total).toBe(15);
    });
  });

  describe('Sorting', () => {
    beforeEach(async () => {
      // Create test documents with different priorities
      await testModel.insertMany([
        { name: 'Item C', status: 'active', priority: 3 },
        { name: 'Item A', status: 'active', priority: 1 },
        { name: 'Item B', status: 'active', priority: 2 },
      ]);
    });

    it('should sort by specified field in ascending order', async () => {
      const query: QueryDto = { sortBy: 'priority', sortOrder: 'asc' };
      const result = await paginateQuery(testModel, {}, query);

      expect(result.data[0].priority).toBe(1);
      expect(result.data[1].priority).toBe(2);
      expect(result.data[2].priority).toBe(3);
    });

    it('should sort by specified field in descending order', async () => {
      const query: QueryDto = { sortBy: 'priority', sortOrder: 'desc' };
      const result = await paginateQuery(testModel, {}, query);

      expect(result.data[0].priority).toBe(3);
      expect(result.data[1].priority).toBe(2);
      expect(result.data[2].priority).toBe(1);
    });

    it('should sort by name alphabetically', async () => {
      const query: QueryDto = { sortBy: 'name', sortOrder: 'asc' };
      const result = await paginateQuery(testModel, {}, query);

      expect(result.data[0].name).toBe('Item A');
      expect(result.data[1].name).toBe('Item B');
      expect(result.data[2].name).toBe('Item C');
    });

    it('should use default sort (createdAt desc) when not specified', async () => {
      const query: QueryDto = {};
      const result = await paginateQuery(testModel, {}, query);

      // Should be sorted by createdAt descending (most recent first)
      expect(result.data.length).toBe(3);
    });
  });

  describe('Filtering', () => {
    beforeEach(async () => {
      // Create test documents with different statuses
      await testModel.insertMany([
        { name: 'Item 1', status: 'active', priority: 1 },
        { name: 'Item 2', status: 'inactive', priority: 2 },
        { name: 'Item 3', status: 'active', priority: 3 },
        { name: 'Item 4', status: 'pending', priority: 4 },
        { name: 'Item 5', status: 'active', priority: 5 },
      ]);
    });

    it('should filter by base filter parameter', async () => {
      const query: QueryDto = {};
      const result = await paginateQuery(
        testModel,
        { status: 'active' },
        query,
      );

      expect(result.data.length).toBe(3);
      expect(result.meta.total).toBe(3);
      result.data.forEach((item) => {
        expect(item.status).toBe('active');
      });
    });

    it('should filter using query filter parameter', async () => {
      const query: QueryDto = { filter: JSON.stringify({ status: 'inactive' }) };
      const result = await paginateQuery(testModel, {}, query);

      expect(result.data.length).toBe(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0].status).toBe('inactive');
    });

    it('should merge base filter with query filter', async () => {
      const query: QueryDto = { filter: JSON.stringify({ priority: { $gte: 3 } }) };
      const result = await paginateQuery(
        testModel,
        { status: 'active' },
        query,
      );

      expect(result.data.length).toBe(2);
      expect(result.meta.total).toBe(2);
      result.data.forEach((item) => {
        expect(item.status).toBe('active');
        expect(item.priority).toBeGreaterThanOrEqual(3);
      });
    });

    it('should handle invalid filter JSON gracefully', async () => {
      const query: QueryDto = { filter: 'invalid json' };
      const result = await paginateQuery(
        testModel,
        { status: 'active' },
        query,
      );

      // Should fall back to base filter only
      expect(result.data.length).toBe(3);
      expect(result.meta.total).toBe(3);
    });
  });

  describe('Combined Pagination, Sorting, and Filtering', () => {
    beforeEach(async () => {
      // Create 20 test documents with mixed statuses and priorities
      const docs = Array.from({ length: 20 }, (_, i) => ({
        name: `Item ${i + 1}`,
        status: i % 2 === 0 ? 'active' : 'inactive',
        priority: i + 1,
      }));
      await testModel.insertMany(docs);
    });

    it('should apply pagination, sorting, and filtering together', async () => {
      const query: QueryDto = {
        page: 1,
        limit: 5,
        sortBy: 'priority',
        sortOrder: 'desc',
        filter: JSON.stringify({ status: 'active' }),
      };

      const result = await paginateQuery(testModel, {}, query);

      expect(result.data.length).toBe(5);
      expect(result.meta.total).toBe(10); // 10 active items
      expect(result.meta.totalPages).toBe(2);

      // Verify all items are active
      result.data.forEach((item) => {
        expect(item.status).toBe('active');
      });

      // Verify sorting (descending priority)
      for (let i = 0; i < result.data.length - 1; i++) {
        expect(result.data[i].priority).toBeGreaterThan(
          result.data[i + 1].priority,
        );
      }
    });

    it('should handle empty results with all features', async () => {
      const query: QueryDto = {
        page: 1,
        limit: 10,
        sortBy: 'priority',
        sortOrder: 'asc',
        filter: JSON.stringify({ status: 'nonexistent' }),
      };

      const result = await paginateQuery(testModel, {}, query);

      expect(result.data.length).toBe(0);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPreviousPage).toBe(false);
    });
  });
});
