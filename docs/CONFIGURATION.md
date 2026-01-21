# Configuration Guide

This document describes the configuration setup for the Keduall Admin Backend.

## MongoDB Connection

The application uses Mongoose to connect to MongoDB. The connection is configured in `app.module.ts` with the following features:

### Connection String
- Environment variable: `MONGODB_URI`
- Required: Yes
- Example: `mongodb://localhost:27017/keduall-admin`
- For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`

### Connection Events
The application logs the following MongoDB connection events:
- ✅ **Connected**: When successfully connected to MongoDB
- ❌ **Error**: When a connection error occurs
- ⚠️ **Disconnected**: When disconnected from MongoDB

### Error Handling
- If `MONGODB_URI` is not defined, the application will throw an error at startup
- Connection errors are logged with descriptive messages
- The application will retry connection attempts automatically (NestJS default behavior)

## Global Validation Pipe

The application uses a global validation pipe with the following configuration:

```typescript
new ValidationPipe({
  whitelist: true,              // Strip properties not in DTO
  forbidNonWhitelisted: true,   // Throw error for non-whitelisted properties
  transform: true,              // Transform payloads to DTO instances
  transformOptions: {
    enableImplicitConversion: true, // Auto-convert types
  },
})
```

### Features
- **Whitelist**: Automatically removes properties that are not defined in DTOs
- **Forbid Non-Whitelisted**: Returns 400 error if unknown properties are sent
- **Transform**: Converts plain objects to DTO class instances
- **Implicit Conversion**: Automatically converts string numbers to numbers, etc.

## Security Middleware

### Helmet
- **Purpose**: Sets secure HTTP headers
- **Configuration**: Default Helmet configuration
- **Headers Set**: X-DNS-Prefetch-Control, X-Frame-Options, X-Content-Type-Options, etc.

### CORS (Cross-Origin Resource Sharing)
- **Environment Variable**: `CORS_ORIGINS`
- **Format**: Comma-separated list of allowed origins
- **Default**: `http://localhost:3000`
- **Example**: `http://localhost:3000,http://localhost:4200,https://app.example.com`

**Configuration**:
```typescript
{
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}
```

### Compression
- **Purpose**: Compresses response payloads to reduce bandwidth
- **Configuration**: Default compression settings
- **Applies to**: All responses

## Rate Limiting

The application uses `@nestjs/throttler` for rate limiting:

### Configuration
- **TTL (Time To Live)**: `THROTTLE_TTL` (default: 60 seconds)
- **Limit**: `THROTTLE_LIMIT` (default: 10 requests)
- **Behavior**: Limits requests per IP address within the TTL window

### Environment Variables
```env
THROTTLE_TTL=60        # Time window in seconds
THROTTLE_LIMIT=10      # Maximum requests per window
```

### Response
When rate limit is exceeded:
- **Status Code**: 429 (Too Many Requests)
- **Message**: "ThrottlerException: Too Many Requests"

## Base Mongoose Schema Options

All Mongoose schemas use base configuration from `src/common/schemas/base.schema.ts`:

### Features
- **Timestamps**: Automatically adds `createdAt` and `updatedAt` fields
- **ID Transformation**: Converts MongoDB `_id` to `id` in JSON responses
- **Version Key Removal**: Removes `__v` field from responses
- **Virtuals**: Enables virtual properties in JSON/Object output

### Usage
```typescript
import { baseSchemaOptions } from '@/common/schemas/base.schema';

@Schema(baseSchemaOptions)
export class MyEntity {
  // ... fields
}
```

## Environment Variables

### Required Variables
- `MONGODB_URI`: MongoDB connection string

### Optional Variables (with defaults)
- `PORT`: Application port (default: 3000)
- `NODE_ENV`: Environment (default: development)
- `CORS_ORIGINS`: Allowed CORS origins (default: http://localhost:3000)
- `THROTTLE_TTL`: Rate limit time window in seconds (default: 60)
- `THROTTLE_LIMIT`: Rate limit max requests (default: 10)

### JWT Configuration (for future use)
- `JWT_SECRET`: Secret key for JWT signing
- `JWT_EXPIRATION`: Token expiration time (e.g., "24h", "7d")

### File Upload Configuration (for future use)
- `MAX_FILE_SIZE`: Maximum file size in bytes (default: 5242880 = 5MB)
- `UPLOAD_DIRECTORY`: Directory for uploaded files (default: uploads)

## Startup Validation

The application validates configuration at startup:

1. **MongoDB URI Check**: Throws error if `MONGODB_URI` is not defined
2. **Connection Test**: Attempts to connect to MongoDB
3. **Environment Loading**: Loads variables from `.env` file
4. **Default Values**: Applies default values for optional configuration

## Testing Configuration

For testing, use the following environment variables:

```env
MONGODB_URI=mongodb://localhost:27017/test
THROTTLE_TTL=60
THROTTLE_LIMIT=100
CORS_ORIGINS=http://localhost:3000
```

Or use an in-memory MongoDB instance for unit tests.

## Production Recommendations

1. **MongoDB URI**: Use MongoDB Atlas or a managed MongoDB service
2. **CORS Origins**: Specify exact allowed origins (no wildcards)
3. **Rate Limiting**: Adjust based on expected traffic
4. **JWT Secret**: Use a strong, randomly generated secret
5. **Environment Variables**: Use a secrets manager (AWS Secrets Manager, Azure Key Vault, etc.)
6. **Helmet**: Review and customize security headers for your needs
7. **Compression**: Consider using a reverse proxy (nginx) for compression in production

## Troubleshooting

### MongoDB Connection Issues
- **IP Whitelist**: Ensure your IP is whitelisted in MongoDB Atlas
- **Credentials**: Verify username and password are correct
- **Network**: Check firewall and network connectivity
- **URI Format**: Ensure the connection string is properly formatted

### Rate Limiting Issues
- **Too Restrictive**: Increase `THROTTLE_LIMIT` or `THROTTLE_TTL`
- **Not Working**: Ensure `ThrottlerModule` is imported in `AppModule`
- **Per-Route Limits**: Use `@Throttle()` decorator for custom limits

### CORS Issues
- **Blocked Requests**: Add the origin to `CORS_ORIGINS`
- **Credentials**: Ensure `credentials: true` is set if using cookies
- **Preflight**: Ensure OPTIONS method is allowed

### Validation Issues
- **Unexpected Properties**: Check DTO definitions
- **Type Conversion**: Ensure `transform: true` is enabled
- **Custom Validation**: Use class-validator decorators in DTOs
