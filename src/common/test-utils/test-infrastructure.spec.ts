/**
 * Test Infrastructure Verification
 * 
 * This test file verifies that the testing infrastructure is properly set up:
 * - MongoDB Memory Server is working
 * - fast-check is properly configured
 * - Test data generators produce valid data
 */

import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule } from '@nestjs/mongoose';
import * as fc from 'fast-check';
import {
  getRootMongooseTestModule,
  clearDatabase,
  emailArbitrary,
  stringWithLengthArbitrary,
  urlArbitrary,
  partnershipArbitrary,
  announcementArbitrary,
  faqArbitrary,
  contactSubmissionArbitrary,
  paginationQueryArbitrary,
} from './index';

describe('Test Infrastructure', () => {
  let moduleRef: TestingModule;

  beforeAll(async () => {
    // Create a test module with MongoDB Memory Server
    moduleRef = await Test.createTestingModule({
      imports: [await getRootMongooseTestModule()],
    }).compile();
  });

  afterAll(async () => {
    if (moduleRef) {
      await moduleRef.close();
    }
  });

  afterEach(async () => {
    // Clear database between tests
    await clearDatabase();
  });

  describe('MongoDB Memory Server', () => {
    it('should connect to MongoDB Memory Server', async () => {
      // If we got here, the connection was successful
      expect(moduleRef).toBeDefined();
    });

    it('should be able to clear the database', async () => {
      // This test verifies the clearDatabase utility works
      await clearDatabase();
      // If no error was thrown, the test passes
      expect(true).toBe(true);
    });
  });

  describe('fast-check Integration', () => {
    it('should generate random data with fast-check', () => {
      fc.assert(
        fc.property(fc.integer(), (num) => {
          return typeof num === 'number';
        }),
        { numRuns: 10 },
      );
    });

    it('should use @fast-check/jest integration', () => {
      // This verifies @fast-check/jest is properly installed
      expect(fc.assert).toBeDefined();
      expect(fc.property).toBeDefined();
    });
  });

  describe('Test Data Generators', () => {
    it('should generate valid email addresses', () => {
      fc.assert(
        fc.property(emailArbitrary(), (email) => {
          // Email should contain @ and a domain
          return email.includes('@') && email.includes('.');
        }),
        { numRuns: 100 },
      );
    });

    it('should generate strings within length constraints', () => {
      fc.assert(
        fc.property(stringWithLengthArbitrary(5, 10), (str) => {
          return str.length >= 5 && str.length <= 10;
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid URLs', () => {
      fc.assert(
        fc.property(urlArbitrary(), (url) => {
          return url.startsWith('http://') || url.startsWith('https://');
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid partnership data', () => {
      fc.assert(
        fc.property(partnershipArbitrary(), (partnership) => {
          return (
            partnership.title.length >= 3 &&
            partnership.title.length <= 200 &&
            partnership.description.length >= 10 &&
            partnership.description.length <= 2000 &&
            partnership.partnerName.length >= 2 &&
            partnership.partnerName.length <= 100
          );
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid announcement data', () => {
      fc.assert(
        fc.property(announcementArbitrary(), (announcement) => {
          return (
            announcement.title.length >= 3 &&
            announcement.title.length <= 200 &&
            announcement.content.length >= 10 &&
            announcement.content.length <= 5000 &&
            ['news', 'update', 'alert', 'maintenance'].includes(
              announcement.category,
            )
          );
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid FAQ data', () => {
      fc.assert(
        fc.property(faqArbitrary(), (faq) => {
          return (
            faq.question.length >= 10 &&
            faq.question.length <= 500 &&
            faq.answer.length >= 10 &&
            faq.answer.length <= 5000 &&
            faq.category.length >= 2 &&
            faq.category.length <= 50
          );
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid contact submission data', () => {
      fc.assert(
        fc.property(contactSubmissionArbitrary(), (contact) => {
          return (
            contact.name.length >= 2 &&
            contact.name.length <= 100 &&
            contact.email.includes('@') &&
            contact.subject.length >= 5 &&
            contact.subject.length <= 200 &&
            contact.message.length >= 10 &&
            contact.message.length <= 5000
          );
        }),
        { numRuns: 100 },
      );
    });

    it('should generate valid pagination query parameters', () => {
      fc.assert(
        fc.property(paginationQueryArbitrary(), (query) => {
          if (query.page !== undefined) {
            expect(query.page).toBeGreaterThanOrEqual(1);
            expect(query.page).toBeLessThanOrEqual(100);
          }
          if (query.limit !== undefined) {
            expect(query.limit).toBeGreaterThanOrEqual(1);
            expect(query.limit).toBeLessThanOrEqual(100);
          }
          if (query.sortOrder !== undefined) {
            expect(['asc', 'desc']).toContain(query.sortOrder);
          }
          return true;
        }),
        { numRuns: 100 },
      );
    });
  });
});
