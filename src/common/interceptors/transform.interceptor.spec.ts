import { TransformInterceptor } from './transform.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;
  let mockExecutionContext: ExecutionContext;
  let mockCallHandler: CallHandler;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
    mockExecutionContext = {} as ExecutionContext;
  });

  it('should wrap simple data in response format', (done) => {
    const testData = { id: 1, name: 'Test' };
    mockCallHandler = {
      handle: () => of(testData),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: testData });
        done();
      },
    });
  });

  it('should not wrap paginated response', (done) => {
    const paginatedData = {
      data: [{ id: 1 }, { id: 2 }],
      meta: {
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
    mockCallHandler = {
      handle: () => of(paginatedData),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual(paginatedData);
        done();
      },
    });
  });

  it('should wrap array data in response format', (done) => {
    const testData = [{ id: 1 }, { id: 2 }];
    mockCallHandler = {
      handle: () => of(testData),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: testData });
        done();
      },
    });
  });

  it('should wrap null data in response format', (done) => {
    mockCallHandler = {
      handle: () => of(null),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: null });
        done();
      },
    });
  });

  it('should wrap string data in response format', (done) => {
    const testData = 'Success message';
    mockCallHandler = {
      handle: () => of(testData),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: testData });
        done();
      },
    });
  });

  it('should wrap boolean data in response format', (done) => {
    mockCallHandler = {
      handle: () => of(true),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: true });
        done();
      },
    });
  });
});
