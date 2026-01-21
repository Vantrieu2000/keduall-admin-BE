# Pagination, Filtering, and Sorting Guide

## Overview

The Keduall Admin Backend implements comprehensive pagination, filtering, and sorting capabilities across all list endpoints. This document explains how to use these features effectively.

## Features

### 1. Pagination

All list endpoints support pagination through query parameters:

- `page` - Page number (1-indexed, default: 1)
- `limit` - Number of items per page (default: 10, max: 100)

**Example:**
```
GET /qna?page=2&limit=20
```

**Response includes pagination metadata:**
```json
{
  "data": [...],
  "meta": {
    "total": 100,
    "page": 2,
    "limit": 20,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

### 2. Sorting

All list endpoints support sorting by any field:

- `sortBy` - Field name to sort by (e.g., 'createdAt', 'priority', 'name')
- `sortOrder` - Sort direction: 'asc' or 'desc' (default: 'desc')

**Default behavior:** If no sort parameters are provided, results are sorted by `createdAt` in descending order (newest first).

**Examples:**
```
GET /notifications?sortBy=priority&sortOrder=desc
GET /partner-posts?sortBy=partnerName&sortOrder=asc
GET /qna?sortBy=createdAt&sortOrder=asc
```

### 3. Filtering

Filtering is supported through two mechanisms:

#### a) Module-specific filters (built-in)

Each module implements its own filtering logic:

- **Notifications**: Non-admin users only see active notifications (`isActive: true`)
- **Partner Posts**: Non-admin users only see active posts (`isActive: true`)
- **Q&A**: All authenticated users see all entries

#### b) Generic filter parameter

You can pass a `filter` query parameter with a JSON string for complex filtering:

**Example:**
```
GET /qna?filter={"status":"answered"}
GET /notifications?filter={"priority":"high"}
GET /partner-posts?filter={"partnerName":"Acme Corp"}
```

**Complex filters:**
```
GET /qna?filter={"status":"answered","category":"technical"}
GET /notifications?filter={"priority":{"$in":["high","medium"]}}
```

The filter parameter is merged with module-specific filters, so both are applied.

### 4. Search

The Q&A module supports full-text search:

- `search` - Search query string (searches in question and answer fields)

**Example:**
```
GET /qna?search=authentication
GET /qna/search?search=password reset&page=1&limit=10
```

## Combining Features

All features can be combined in a single request:

**Example: Get active notifications, sorted by priority, page 2:**
```
GET /notifications?page=2&limit=10&sortBy=priority&sortOrder=desc&filter={"type":"alert"}
```

**Example: Search Q&A entries with pagination and sorting:**
```
GET /qna?search=login&page=1&limit=20&sortBy=createdAt&sortOrder=desc
```

## API Endpoints

### Q&A Endpoints

```
GET /qna
  - Supports: pagination, sorting, filtering, search
  - Access: Authenticated users

GET /qna/search?search={query}
  - Supports: pagination, sorting
  - Access: Authenticated users

GET /qna/:id
  - Access: Authenticated users
```

### Notifications Endpoints

```
GET /notifications
  - Supports: pagination, sorting, filtering
  - Access: Authenticated users
  - Note: Non-admin users only see active notifications

GET /notifications/:id
  - Access: Authenticated users
```

### Partner Posts Endpoints

```
GET /partner-posts
  - Supports: pagination, sorting, filtering
  - Access: Authenticated users
  - Note: Non-admin users only see active posts

GET /partner-posts/:id
  - Access: Authenticated users
```

## Query Parameter Reference

| Parameter | Type | Default | Description | Example |
|-----------|------|---------|-------------|---------|
| `page` | number | 1 | Page number (1-indexed) | `page=2` |
| `limit` | number | 10 | Items per page (max: 100) | `limit=20` |
| `sortBy` | string | 'createdAt' | Field to sort by | `sortBy=priority` |
| `sortOrder` | string | 'desc' | Sort direction ('asc' or 'desc') | `sortOrder=asc` |
| `filter` | string | - | JSON string for filtering | `filter={"status":"active"}` |
| `search` | string | - | Search query (Q&A only) | `search=login` |

## Implementation Details

### QueryDto

The `QueryDto` class defines all query parameters:

```typescript
export class QueryDto {
  page?: number = 1;
  limit?: number = 10;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc' = 'desc';
  search?: string;
  filter?: string;
}
```

### Pagination Helper

The `paginateQuery` helper function handles all pagination, sorting, and filtering logic:

```typescript
export async function paginateQuery<T>(
  model: Model<T>,
  filter: any,
  query: QueryDto,
): Promise<PaginatedResponse<T>>
```

**Features:**
- Merges base filter with query filter parameter
- Applies sorting with default fallback
- Calculates pagination metadata
- Returns standardized paginated response

### Response Format

All paginated endpoints return a consistent response format:

```typescript
{
  data: T[],           // Array of items
  meta: {
    total: number,           // Total number of items
    page: number,            // Current page number
    limit: number,           // Items per page
    totalPages: number,      // Total number of pages
    hasNextPage: boolean,    // Whether there's a next page
    hasPreviousPage: boolean // Whether there's a previous page
  }
}
```

## Validation

Query parameters are validated using class-validator:

- `page`: Must be a positive integer (min: 1)
- `limit`: Must be a positive integer (min: 1, max: 100)
- `sortBy`: Must be a string
- `sortOrder`: Must be either 'asc' or 'desc'
- `filter`: Must be a valid JSON string
- `search`: Must be a string

Invalid parameters will result in a 400 Bad Request response with detailed error messages.

## Error Handling

### Invalid Filter JSON

If the `filter` parameter contains invalid JSON, it will be ignored and only the base filter will be applied. No error is thrown.

### Invalid Sort Field

If you specify a `sortBy` field that doesn't exist in the schema, MongoDB will ignore it and use the default sort.

### Invalid Page Number

If you request a page number beyond the available pages, you'll receive an empty data array with correct metadata showing the actual total pages.

## Performance Considerations

1. **Indexes**: All sortable fields should have database indexes for optimal performance
2. **Limit**: The maximum limit is capped at 100 to prevent performance issues
3. **Text Search**: Q&A search uses MongoDB text indexes for efficient full-text search
4. **Filtering**: Complex filters with multiple conditions may impact performance on large datasets

## Examples

### Example 1: Basic Pagination

**Request:**
```
GET /qna?page=1&limit=10
```

**Response:**
```json
{
  "data": [
    {
      "_id": "...",
      "question": "How do I reset my password?",
      "answer": "Click on 'Forgot Password'...",
      "status": "answered",
      "createdAt": "2024-01-15T10:30:00Z"
    }
    // ... 9 more items
  ],
  "meta": {
    "total": 45,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Example 2: Sorting by Priority

**Request:**
```
GET /notifications?sortBy=priority&sortOrder=desc&limit=5
```

**Response:**
```json
{
  "data": [
    {
      "_id": "...",
      "title": "Critical System Update",
      "priority": "high",
      "type": "alert",
      "isActive": true
    }
    // ... 4 more items
  ],
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 5,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Example 3: Filtering and Sorting

**Request:**
```
GET /partner-posts?filter={"partnerName":"Acme Corp"}&sortBy=createdAt&sortOrder=desc
```

**Response:**
```json
{
  "data": [
    {
      "_id": "...",
      "title": "New Product Launch",
      "partnerName": "Acme Corp",
      "isActive": true,
      "createdAt": "2024-01-20T14:00:00Z"
    }
    // ... more items
  ],
  "meta": {
    "total": 8,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### Example 4: Full-Text Search with Pagination

**Request:**
```
GET /qna?search=authentication&page=1&limit=5&sortBy=createdAt&sortOrder=desc
```

**Response:**
```json
{
  "data": [
    {
      "_id": "...",
      "question": "How does authentication work?",
      "answer": "Authentication is handled via JWT tokens...",
      "status": "answered",
      "createdAt": "2024-01-18T09:15:00Z"
    }
    // ... 4 more items
  ],
  "meta": {
    "total": 12,
    "page": 1,
    "limit": 5,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Testing

Comprehensive tests are available in:
- `src/common/utils/pagination.helper.spec.ts` - Unit tests for helper functions
- `src/common/utils/pagination.integration.spec.ts` - Integration tests with MongoDB

Run tests:
```bash
npm test -- pagination.helper.spec.ts
npm test -- pagination.integration.spec.ts
```

## Requirements Validation

This implementation validates the following requirements:

- **Requirement 13.1**: Pagination parameters return specified page with total count
- **Requirement 13.2**: Default pagination returns first page with default size
- **Requirement 13.3**: Filter parameters return only matching entries
- **Requirement 13.4**: Sort parameters return entries ordered by field and direction
- **Requirement 13.5**: Pagination parameters are validated to prevent invalid values
