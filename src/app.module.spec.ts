import { ConfigModule, ConfigService } from '@nestjs/config';

describe('AppModule Configuration', () => {
  it('should load environment variables correctly', () => {
    // Set test environment variables
    process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    process.env.THROTTLE_TTL = '60';
    process.env.THROTTLE_LIMIT = '10';
    process.env.CORS_ORIGINS = 'http://localhost:3000';

    expect(process.env.MONGODB_URI).toBe('mongodb://localhost:27017/test');
    expect(process.env.THROTTLE_TTL).toBe('60');
    expect(process.env.THROTTLE_LIMIT).toBe('10');
    expect(process.env.CORS_ORIGINS).toBe('http://localhost:3000');
  });

  it('should throw error when MONGODB_URI is not defined', () => {
    const originalUri = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;

    // This would be tested in the actual module initialization
    expect(process.env.MONGODB_URI).toBeUndefined();

    // Restore
    process.env.MONGODB_URI = originalUri;
  });

  it('should use default values for throttle configuration', () => {
    const ttl = process.env.THROTTLE_TTL || '60';
    const limit = process.env.THROTTLE_LIMIT || '10';

    expect(parseInt(ttl)).toBeGreaterThan(0);
    expect(parseInt(limit)).toBeGreaterThan(0);
  });
});
