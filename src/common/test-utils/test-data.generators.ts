/**
 * Test Data Generators
 * 
 * Provides fast-check arbitraries (generators) for creating random test data
 * that conforms to the application's validation rules. These generators are
 * used in property-based tests to verify system behavior across a wide range
 * of inputs.
 */

import * as fc from 'fast-check';

/**
 * Generate a valid email address
 */
export const emailArbitrary = (): fc.Arbitrary<string> => {
  return fc
    .tuple(
      fc.stringMatching(/^[a-z0-9._-]{1,20}$/),
      fc.stringMatching(/^[a-z0-9-]{2,15}$/),
      fc.constantFrom('com', 'org', 'net', 'edu', 'io'),
    )
    .map(([local, domain, tld]) => `${local}@${domain}.${tld}`);
};

/**
 * Generate a string within specified length constraints
 * 
 * @param minLength Minimum string length
 * @param maxLength Maximum string length
 * @param charset Optional character set (default: alphanumeric with spaces)
 */
export const stringWithLengthArbitrary = (
  minLength: number,
  maxLength: number,
  charset?: string,
): fc.Arbitrary<string> => {
  if (charset) {
    return fc
      .array(fc.constantFrom(...charset.split('')), { minLength, maxLength })
      .map((chars) => chars.join(''));
  }
  
  // Use string generator with alphanumeric and common punctuation
  return fc.string({
    minLength,
    maxLength,
    unit: fc.oneof(
      fc.constantFrom(...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?-_'.split('')),
    ),
  });
};

/**
 * Generate a valid URL
 */
export const urlArbitrary = (): fc.Arbitrary<string> => {
  return fc
    .tuple(
      fc.constantFrom('http', 'https'),
      fc.stringMatching(/^[a-z0-9-]{3,20}$/),
      fc.constantFrom('com', 'org', 'net', 'io'),
      fc.option(fc.stringMatching(/^\/[a-z0-9-/]{0,30}$/), { nil: '' }),
    )
    .map(([protocol, domain, tld, path]) => 
      `${protocol}://${domain}.${tld}${path || ''}`
    );
};

/**
 * Generate a valid ISO 8601 date string
 * 
 * @param minDate Minimum date (default: 2020-01-01)
 * @param maxDate Maximum date (default: 2030-12-31)
 */
export const dateStringArbitrary = (
  minDate: Date = new Date('2020-01-01'),
  maxDate: Date = new Date('2030-12-31'),
): fc.Arbitrary<string> => {
  const minTime = minDate.getTime();
  const maxTime = maxDate.getTime();
  
  return fc
    .integer({ min: minTime, max: maxTime })
    .map((timestamp) => new Date(timestamp).toISOString());
};

/**
 * Generate a valid MongoDB ObjectId string
 */
export const objectIdArbitrary = (): fc.Arbitrary<string> => {
  return fc
    .array(fc.constantFrom(...'0123456789abcdef'.split('')), {
      minLength: 24,
      maxLength: 24,
    })
    .map((chars) => chars.join(''));
};

/**
 * Generate a status enum value
 */
export const statusArbitrary = (): fc.Arbitrary<'draft' | 'published' | 'archived'> => {
  return fc.constantFrom('draft', 'published', 'archived');
};

/**
 * Generate a priority enum value
 */
export const priorityArbitrary = (): fc.Arbitrary<'low' | 'medium' | 'high' | 'urgent'> => {
  return fc.constantFrom('low', 'medium', 'high', 'urgent');
};

/**
 * Generate a category enum value for announcements
 */
export const announcementCategoryArbitrary = (): fc.Arbitrary<
  'news' | 'update' | 'alert' | 'maintenance'
> => {
  return fc.constantFrom('news', 'update', 'alert', 'maintenance');
};

/**
 * Generate a contact submission status
 */
export const contactStatusArbitrary = (): fc.Arbitrary<
  'new' | 'in-progress' | 'resolved' | 'closed'
> => {
  return fc.constantFrom('new', 'in-progress', 'resolved', 'closed');
};

/**
 * Generate a valid partnership data object
 */
export const partnershipArbitrary = (): fc.Arbitrary<{
  title: string;
  description: string;
  partnerName: string;
  partnerLogo?: string;
  status?: 'draft' | 'published' | 'archived';
  publishedAt?: string;
}> => {
  return fc.record({
    title: stringWithLengthArbitrary(3, 200),
    description: stringWithLengthArbitrary(10, 2000),
    partnerName: stringWithLengthArbitrary(2, 100),
    partnerLogo: fc.option(urlArbitrary(), { nil: undefined }),
    status: fc.option(statusArbitrary(), { nil: undefined }),
    publishedAt: fc.option(dateStringArbitrary(), { nil: undefined }),
  });
};

/**
 * Generate a valid announcement data object
 */
export const announcementArbitrary = (): fc.Arbitrary<{
  title: string;
  content: string;
  category: 'news' | 'update' | 'alert' | 'maintenance';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  expiresAt?: string;
}> => {
  return fc.record({
    title: stringWithLengthArbitrary(3, 200),
    content: stringWithLengthArbitrary(10, 5000),
    category: announcementCategoryArbitrary(),
    priority: fc.option(priorityArbitrary(), { nil: undefined }),
    status: fc.option(statusArbitrary(), { nil: undefined }),
    publishedAt: fc.option(dateStringArbitrary(), { nil: undefined }),
    expiresAt: fc.option(dateStringArbitrary(), { nil: undefined }),
  });
};

/**
 * Generate a valid FAQ data object
 */
export const faqArbitrary = (): fc.Arbitrary<{
  question: string;
  answer: string;
  category: string;
  order?: number;
  status?: 'draft' | 'published' | 'archived';
  views?: number;
  helpful?: number;
}> => {
  return fc.record({
    question: stringWithLengthArbitrary(10, 500),
    answer: stringWithLengthArbitrary(10, 5000),
    category: stringWithLengthArbitrary(2, 50),
    order: fc.option(fc.integer({ min: 0, max: 1000 }), { nil: undefined }),
    status: fc.option(statusArbitrary(), { nil: undefined }),
    views: fc.option(fc.integer({ min: 0, max: 100000 }), { nil: undefined }),
    helpful: fc.option(fc.integer({ min: 0, max: 10000 }), { nil: undefined }),
  });
};

/**
 * Generate a valid contact submission data object
 */
export const contactSubmissionArbitrary = (): fc.Arbitrary<{
  name: string;
  email: string;
  subject: string;
  message: string;
  status?: 'new' | 'in-progress' | 'resolved' | 'closed';
  assignedTo?: string;
  notes?: string;
  resolvedAt?: string;
}> => {
  return fc.record({
    name: stringWithLengthArbitrary(2, 100),
    email: emailArbitrary(),
    subject: stringWithLengthArbitrary(5, 200),
    message: stringWithLengthArbitrary(10, 5000),
    status: fc.option(contactStatusArbitrary(), { nil: undefined }),
    assignedTo: fc.option(objectIdArbitrary(), { nil: undefined }),
    notes: fc.option(stringWithLengthArbitrary(0, 1000), { nil: undefined }),
    resolvedAt: fc.option(dateStringArbitrary(), { nil: undefined }),
  });
};

/**
 * Generate pagination query parameters
 */
export const paginationQueryArbitrary = (): fc.Arbitrary<{
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}> => {
  return fc.record({
    page: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    limit: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    sortBy: fc.option(
      fc.constantFrom('createdAt', 'updatedAt', 'title', 'name'),
      { nil: undefined },
    ),
    sortOrder: fc.option(fc.constantFrom('asc', 'desc'), { nil: undefined }),
    search: fc.option(stringWithLengthArbitrary(1, 50), { nil: undefined }),
  });
};

/**
 * Generate invalid data for testing validation
 * Returns objects with missing required fields or invalid values
 */
export const invalidDataArbitrary = (): fc.Arbitrary<Record<string, any>> => {
  return fc.oneof(
    // Empty object
    fc.constant({}),
    // Object with only some fields
    fc.record({
      title: fc.option(fc.string(), { nil: undefined }),
    }),
    // Object with invalid types
    fc.record({
      title: fc.integer(),
      description: fc.boolean(),
      email: fc.constant('not-an-email'),
    }),
    // Object with strings that are too short
    fc.record({
      title: fc.constant('ab'), // Too short (min 3)
      description: fc.constant('short'), // Too short (min 10)
    }),
    // Object with strings that are too long
    fc.record({
      title: fc.string({ minLength: 201, maxLength: 300 }),
    }),
  );
};
