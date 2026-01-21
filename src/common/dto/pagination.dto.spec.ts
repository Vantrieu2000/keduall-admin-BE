import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { QueryDto, PaginationMeta, PaginatedResponse } from './pagination.dto';

describe('QueryDto', () => {
  it('should accept valid pagination parameters', async () => {
    const dto = plainToInstance(QueryDto, {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: 'test',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should use default values when parameters are not provided', async () => {
    const dto = plainToInstance(QueryDto, {});

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
    expect(dto.page).toBe(1);
    expect(dto.limit).toBe(10);
    expect(dto.sortOrder).toBe('desc');
  });

  it('should reject page less than 1', async () => {
    const dto = plainToInstance(QueryDto, { page: 0 });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('page');
  });

  it('should reject limit less than 1', async () => {
    const dto = plainToInstance(QueryDto, { limit: 0 });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject limit greater than 100', async () => {
    const dto = plainToInstance(QueryDto, { limit: 101 });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('limit');
  });

  it('should reject invalid sortOrder', async () => {
    const dto = plainToInstance(QueryDto, { sortOrder: 'invalid' });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('sortOrder');
  });

  it('should accept asc and desc sortOrder', async () => {
    const dtoAsc = plainToInstance(QueryDto, { sortOrder: 'asc' });
    const dtoDesc = plainToInstance(QueryDto, { sortOrder: 'desc' });

    const errorsAsc = await validate(dtoAsc);
    const errorsDesc = await validate(dtoDesc);

    expect(errorsAsc.length).toBe(0);
    expect(errorsDesc.length).toBe(0);
  });
});

describe('PaginationMeta', () => {
  it('should create pagination metadata with correct values', () => {
    const meta: PaginationMeta = {
      total: 100,
      page: 1,
      limit: 10,
      totalPages: 10,
      hasNextPage: true,
      hasPreviousPage: false,
    };

    expect(meta.total).toBe(100);
    expect(meta.page).toBe(1);
    expect(meta.limit).toBe(10);
    expect(meta.totalPages).toBe(10);
    expect(meta.hasNextPage).toBe(true);
    expect(meta.hasPreviousPage).toBe(false);
  });
});

describe('PaginatedResponse', () => {
  it('should create paginated response with data and meta', () => {
    const data = [{ id: 1 }, { id: 2 }];
    const meta: PaginationMeta = {
      total: 2,
      page: 1,
      limit: 10,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    };

    const response = new PaginatedResponse(data, meta);

    expect(response.data).toEqual(data);
    expect(response.meta).toEqual(meta);
  });
});
