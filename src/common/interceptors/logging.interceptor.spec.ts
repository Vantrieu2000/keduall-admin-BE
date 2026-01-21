import { LoggingInterceptor } from './logging.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of, throwError } from 'rxjs';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let mockExecutionContext: ExecutionContext;
  let mockCallHandler: CallHandler;
  let mockRequest: any;
  let mockResponse: any;

  beforeEach(() => {
    interceptor = new LoggingInterceptor();

    mockRequest = {
      method: 'GET',
      url: '/test-url',
      ip: '127.0.0.1',
      headers: {
        'user-agent': 'Test Agent',
      },
    };

    mockResponse = {
      statusCode: 200,
    };

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: () => mockRequest,
        getResponse: () => mockResponse,
      }),
    } as any;

    // Suppress logger output during tests
    jest.spyOn(interceptor['logger'], 'log').mockImplementation(() => {});
    jest.spyOn(interceptor['logger'], 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should log incoming request', (done) => {
    const logSpy = jest.spyOn(interceptor['logger'], 'log');
    mockCallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: () => {
        expect(logSpy).toHaveBeenCalledWith(
          expect.stringContaining('Incoming Request: GET /test-url'),
        );
        done();
      },
    });
  });

  it('should log successful response with status code', (done) => {
    const logSpy = jest.spyOn(interceptor['logger'], 'log');
    mockCallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: () => {
        expect(logSpy).toHaveBeenCalledWith(
          expect.stringContaining('Outgoing Response: GET /test-url - Status: 200'),
        );
        done();
      },
    });
  });

  it('should log response time', (done) => {
    const logSpy = jest.spyOn(interceptor['logger'], 'log');
    mockCallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: () => {
        expect(logSpy).toHaveBeenCalledWith(
          expect.stringMatching(/\d+ms/),
        );
        done();
      },
    });
  });

  it('should log error response', (done) => {
    const errorSpy = jest.spyOn(interceptor['logger'], 'error');
    const error = { status: 400, message: 'Bad Request' };
    mockCallHandler = {
      handle: () => throwError(() => error),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: () => {
        expect(errorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Error Response: GET /test-url - Status: 400'),
        );
        done();
      },
    });
  });

  it('should log error with default 500 status when status is not provided', (done) => {
    const errorSpy = jest.spyOn(interceptor['logger'], 'error');
    const error = new Error('Unexpected error');
    mockCallHandler = {
      handle: () => throwError(() => error),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: () => {
        expect(errorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Status: 500'),
        );
        done();
      },
    });
  });

  it('should log request IP address', (done) => {
    const logSpy = jest.spyOn(interceptor['logger'], 'log');
    mockRequest.ip = '192.168.1.1';
    mockCallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: () => {
        expect(logSpy).toHaveBeenCalledWith(
          expect.stringContaining('IP: 192.168.1.1'),
        );
        done();
      },
    });
  });

  it('should log user agent', (done) => {
    const logSpy = jest.spyOn(interceptor['logger'], 'log');
    mockRequest.headers['user-agent'] = 'Mozilla/5.0';
    mockCallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: () => {
        expect(logSpy).toHaveBeenCalledWith(
          expect.stringContaining('User-Agent: Mozilla/5.0'),
        );
        done();
      },
    });
  });
});
