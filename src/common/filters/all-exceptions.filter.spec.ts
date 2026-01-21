import { HttpException, HttpStatus } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { ArgumentsHost } from '@nestjs/common';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let mockArgumentsHost: ArgumentsHost;
  let mockResponse: any;
  let mockRequest: any;

  beforeEach(() => {
    filter = new AllExceptionsFilter();

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockRequest = {
      url: '/test-url',
      method: 'GET',
    };

    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    } as any;

    // Suppress console.error during tests
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should handle HTTP exceptions', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Test error',
        error: 'Bad Request',
        path: '/test-url',
      }),
    );
  });

  it('should handle unexpected errors with 500 status', () => {
    const exception = new Error('Unexpected error');

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        error: 'Internal Server Error',
        path: '/test-url',
      }),
    );
  });

  it('should not expose internal error details to client', () => {
    const exception = new Error('Database connection failed with secret info');

    filter.catch(exception, mockArgumentsHost);

    const callArgs = mockResponse.json.mock.calls[0][0];
    expect(callArgs.message).toBe('Internal server error');
    expect(callArgs.message).not.toContain('secret info');
  });

  it('should log unexpected errors', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error');
    const exception = new Error('Unexpected error');

    filter.catch(exception, mockArgumentsHost);

    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should include timestamp in error response', () => {
    const exception = new Error('Test error');
    const beforeTime = new Date().toISOString();

    filter.catch(exception, mockArgumentsHost);

    const callArgs = mockResponse.json.mock.calls[0][0];
    expect(callArgs.timestamp).toBeDefined();
    expect(new Date(callArgs.timestamp).getTime()).toBeGreaterThanOrEqual(
      new Date(beforeTime).getTime(),
    );
  });

  it('should handle non-Error exceptions', () => {
    const exception = 'String exception';

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
      }),
    );
  });
});
