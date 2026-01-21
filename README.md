# Keduall Admin Backend

A comprehensive NestJS-based REST API for managing Q&A entries, notifications, and partner posts with JWT authentication and role-based access control.

## Features

- 🔐 **JWT Authentication** - Secure token-based authentication
- 👥 **Role-Based Access Control** - Admin and user roles with different permissions
- ❓ **Q&A Management** - Create, read, update, delete Q&A entries with search functionality
- 🔔 **Notifications** - Admin notifications with priority levels and active status filtering
- 🤝 **Partner Posts** - Manage partner content with active status filtering
- 📤 **File Upload** - Image upload support with validation (JPEG, PNG, GIF)
- 📄 **API Documentation** - Interactive Swagger/OpenAPI documentation
- 🔍 **Advanced Filtering** - Pagination, sorting, and filtering on all list endpoints
- 🛡️ **Security** - Helmet, CORS, rate limiting, and request validation
- 📊 **Logging** - Request/response logging with error tracking

## Tech Stack

- **Framework**: NestJS 11.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with Passport
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest with 200+ tests

## Prerequisites

- Node.js >= 18.x
- MongoDB >= 6.x
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd keduall-admin
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
# Application
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/keduall-admin

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=24h

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=10
```

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

### Debug Mode
```bash
npm run start:debug
```

## Database Seeding

Seed the database with initial admin user and sample data:

```bash
npm run seed
```

This creates:
- **Admin User**: admin@keduall.com / admin123
- **Regular User**: user@keduall.com / user123
- Sample Q&A entries
- Sample notifications
- Sample partner posts

## API Documentation

Once the application is running, access the interactive Swagger documentation at:

```
http://localhost:3000/api/docs
```

### Authentication Flow

1. **Login** - POST `/auth/login`
   ```json
   {
     "email": "admin@keduall.com",
     "password": "admin123"
   }
   ```

2. **Get JWT Token** - Copy the `accessToken` from response

3. **Authorize** - Click "Authorize" button in Swagger UI and paste the token

4. **Test Endpoints** - All protected endpoints are now accessible

## API Endpoints

### Authentication
- `POST /auth/login` - User login (returns JWT token)

### Q&A Management
- `POST /qna` - Create Q&A entry (authenticated users)
- `GET /qna` - List Q&A entries with pagination
- `GET /qna/search?search=query` - Search Q&A entries
- `GET /qna/:id` - Get single Q&A entry
- `PATCH /qna/:id` - Update Q&A entry (admin only)
- `DELETE /qna/:id` - Delete Q&A entry (admin only)

### Notifications
- `POST /notifications` - Create notification (admin only)
- `GET /notifications` - List notifications (users see only active)
- `GET /notifications/:id` - Get single notification
- `PATCH /notifications/:id` - Update notification (admin only)
- `DELETE /notifications/:id` - Delete notification (admin only)

### Partnerships
- `POST /partnerships` - Create partnership (authenticated users)
- `GET /partnerships` - List partnerships (authenticated users)
- `GET /partnerships/:id` - Get single partnership
- `PATCH /partnerships/:id` - Update partnership (authenticated users)
- `DELETE /partnerships/:id` - Delete partnership (authenticated users)

### Contact Submissions
- `POST /api/contact-submissions` - Create contact submission (authenticated users)
- `GET /api/contact-submissions` - List contact submissions (authenticated users)
- `GET /api/contact-submissions/:id` - Get single contact submission
- `PATCH /api/contact-submissions/:id` - Update contact submission (authenticated users)
- `DELETE /api/contact-submissions/:id` - Delete contact submission (authenticated users)

### File Upload
- `POST /upload/image` - Upload single image (authenticated users)
- `POST /upload/images` - Upload multiple images (authenticated users)

### Users
- `POST /users` - Create user
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

## Pagination & Filtering

All list endpoints support pagination, sorting, and filtering:

```
GET /qna?page=1&limit=10&sortBy=createdAt&sortOrder=desc&filter={"status":"answered"}
```

Query Parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `sortBy` - Field to sort by (e.g., createdAt, title)
- `sortOrder` - Sort direction: asc or desc (default: desc)
- `filter` - JSON string for complex filtering
- `search` - Search query (Q&A only)

## Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:cov
```

### Test Results
- **Test Suites**: 25 passed
- **Tests**: 200 passed
- **Coverage**: 80%+ line coverage

## Project Structure

```
keduall-admin/
├── src/
│   ├── auth/              # Authentication module
│   │   ├── guards/        # JWT and Roles guards
│   │   ├── strategies/    # Passport JWT strategy
│   │   └── decorators/    # Custom decorators
│   ├── users/             # User management module
│   ├── qna/               # Q&A module
│   ├── notifications/     # Notifications module
│   ├── partnerships/      # Partnerships module
│   ├── contact-submissions/ # Contact submissions module
│   ├── upload/            # File upload module
│   ├── common/            # Shared utilities
│   │   ├── dto/           # Common DTOs
│   │   ├── filters/       # Exception filters
│   │   ├── interceptors/  # Interceptors
│   │   └── utils/         # Helper functions
│   ├── scripts/           # Database seeding scripts
│   └── main.ts            # Application entry point
├── test/                  # E2E tests
├── uploads/               # Uploaded files directory
└── docs/                  # Documentation
```

## Security Features

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (Admin/User)
- Password hashing with bcrypt (10 salt rounds)
- Token expiration and validation

### Security Middleware
- **Helmet**: Security headers (CSP, XSS protection)
- **CORS**: Configurable allowed origins
- **Rate Limiting**: Prevent abuse and DOS attacks
- **Request Validation**: Input sanitization and validation

### Data Validation
- DTO validation with class-validator
- Whitelist and forbid non-whitelisted properties
- Type transformation and implicit conversion
- Length constraints and format validation

## Error Handling

All errors follow a standardized format:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2026-01-19T12:00:00.000Z",
  "path": "/qna"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Application port | 3000 | No |
| `NODE_ENV` | Environment | development | No |
| `MONGODB_URI` | MongoDB connection string | - | Yes |
| `JWT_SECRET` | JWT signing secret | - | Yes |
| `JWT_EXPIRATION` | JWT token expiration | 24h | No |
| `CORS_ORIGINS` | Allowed CORS origins | http://localhost:3000 | No |
| `THROTTLE_TTL` | Rate limit time window (seconds) | 60 | No |
| `THROTTLE_LIMIT` | Rate limit max requests | 10 | No |

## File Upload

### Supported Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)

### File Size Limit
- Maximum: 5MB per file

### Storage Location
- Files are stored in `uploads/` directory
- Accessible via `/uploads/<filename>` URL

### Upload Example
```bash
curl -X POST http://localhost:3000/upload/image \
  -H "Authorization: Bearer <your-jwt-token>" \
  -F "file=@image.jpg"
```

## Development

### Code Style
```bash
npm run format    # Format code with Prettier
npm run lint      # Lint code with ESLint
```

### Build
```bash
npm run build     # Build for production
```

## Deployment

### Production Checklist
- [ ] Set strong `JWT_SECRET` in environment
- [ ] Configure production MongoDB URI
- [ ] Set appropriate `CORS_ORIGINS`
- [ ] Enable HTTPS
- [ ] Configure rate limiting
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Review security headers

### Docker Deployment (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running: `mongosh`
- Check connection string in `.env`
- Ensure MongoDB version >= 6.x

### JWT Token Issues
- Verify `JWT_SECRET` is set
- Check token expiration time
- Ensure token is sent in Authorization header: `Bearer <token>`

### File Upload Issues
- Check file size (max 5MB)
- Verify file format (JPEG, PNG, GIF only)
- Ensure `uploads/` directory exists and is writable

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the UNLICENSED license.

## Support

For issues and questions:
- Create an issue in the repository
- Contact: support@keduall.com

## Changelog

### Version 1.0.0 (2026-01-19)
- Initial release
- JWT authentication
- Q&A management
- Notifications system
- Partner posts management
- File upload support
- Swagger documentation
- Comprehensive testing (200+ tests)
