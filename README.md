# Express Backend Starter with MySQL, Prisma, JWT, RBAC, and Zod

A production-ready Express.js backend starter template with:

- Scalable directory structure
- MySQL database with Prisma ORM
- JWT authentication with Passport.js
- Role-Based Access Control (RBAC)
- Password reset functionality with email
- Schema validation with Zod
- API versioning
- Winston logger
- Security headers with Helmet
- CORS enabled
- Swagger API documentation

## Features

- **Scalable Architecture**: Well-organized directory structure following best practices
- **Database**: MySQL with Prisma ORM for type-safe database operations
- **Authentication**: JWT-based authentication with Passport.js
- **Password Reset**: Secure password reset with email functionality
- **Authorization**: Role-Based Access Control (RBAC) system
- **Validation**: Request validation with Zod schema validation
- **API Versioning**: Support for API versioning
- **Logging**: Comprehensive logging with Winston
- **Security**: Helmet for security headers, CORS enabled
- **Caching**: Redis-based caching for GET endpoints with TTL and invalidation
- **API Documentation**: Swagger/OpenAPI documentation
- **Environment Config**: Environment-based configuration with dotenv

## Project Structure

```text
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── routes/          # API routes
├── services/        # Business logic & Data Access
├── utils/           # Utility functions
├── validations/     # Zod validation schemas
├── app.js           # Express app configuration
└── server.js        # Server entry point
```

## Architecture

This project follows a classic 3-tier architecture pattern, ensuring a clean separation of concerns.

`Request -> Routes -> Controller -> Service -> Prisma Client -> Database`

- **Routes (`src/routes`)**: Defines the API endpoints and maps them to the appropriate controllers.

- **Controllers (`src/controllers`)**: The entry point for any request. Its sole responsibility is to handle the HTTP request and response. It parses request parameters, calls the appropriate service to perform business logic, and then returns a formatted response (or error). It does not contain any database queries.

- **Services (`src/services`)**: This layer contains all the business logic and acts as the primary data access layer. It is responsible for interacting with the database via the Prisma Client, handling any complex logic, and providing data to the controllers.

- **Prisma Client**: Acts as the ORM and Data Access Layer (DAL). It is generated from the `prisma/schema.prisma` file and provides a type-safe interface to the database. It is only ever called from the Service layer.

## Getting Started

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up your environment variables in `.env`:

   ```env
   # Environment Type
   NODE_ENV=development

   # Service Port Backend
   PORT=3000

   # Prisma DB URL
   DATABASE_URL="mysql://root:rootpassword@localhost:3306/backend_db"

   # JWT Settings
   JWT_SECRET=yourjwtsecretkey
   JWT_REFRESH_SECRET=yourjwtrefreshsecretkey
   JWT_EXPIRES_IN=15m

   # MYSQL (for production only)
   MYSQL_ROOT_PASSWORD=rootpassword
   MYSQL_USER=backend_user
   MYSQL_PASSWORD=backend_password

   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=yoursmtpmail@gmail.com
   EMAIL_PASS=yourgmailapllicationpassword
   EMAIL_FROM=youremailfrom@gmail.com

   # Redis Configuration
   REDIS_HOST=localhost
   REDIS_PORT=6379
   # REDIS_PASSWORD="your_redis_password_if_any"
   CACHE_TTL_SECONDS=60
   CACHE_PREFIX="be:cache:"

   # App Configuration
   APP_URL=http://localhost:3300
   APP_NAME=Backend Express Starter
   ```

4. Set up the database:

   ```bash
   # For development only:
   npm run migrate:dev

   # For production with real data (safer):
   npm run migrate:deploy

   # Seed the database:
   npm run seed
   ```

5. Create an admin user:

   ```bash
   # The script will interactively prompt you for a name, email, and password.
   npm run create:admin
   ```

6. Create a staff user:

   ```bash
   # The script will interactively prompt you for a name, email, and password.
   npm run create:staff
   ```

7. Run the development server:
   ```bash
   npm run dev
   ```

## API Documentation

This project includes Swagger/OpenAPI documentation for all endpoints.

- **Swagger UI**: <http://localhost:3000/api-docs>
- **OpenAPI JSON**: <http://localhost:3000/api/v1/docs-json>

## Role-Based Access Control (RBAC)

This starter implements a flexible RBAC system with the following roles and permissions:

### Roles

1. **Admin** (role ID: 1)

   - Full access to all resources
   - Can perform all CRUD operations
   - Can manage users and roles

2. **Staff** (role ID: 3)

   - Read and write access to resources
   - Can create, read, and update resources
   - Cannot delete resources or manage users

3. **User** (role ID: 2)
   - Read-only access to resources
   - Can only view resources
   - Cannot create, update, or delete resources

### Permissions

- `admin_access` - Full administrative access
- `staff_access` - Staff-level access
- `user_access` - Basic user access
- `read_access` - Permission to read resources
- `write_access` - Permission to create and update resources

### Permission Mapping

| Role  | Permissions                             |
| ----- | --------------------------------------- |
| Admin | admin_access, read_access, write_access |
| Staff | staff_access, read_access, write_access |
| User  | user_access, read_access                |

### Admin Access

Admins have access to all operations by default. The RBAC middleware automatically grants access to admins for any permission check, ensuring they can perform all actions.

## Password Reset Functionality

This starter includes a complete password reset system with email functionality:

### Features

- **Secure Token Generation**: Uses crypto.randomBytes() for secure token generation
- **Token Expiration**: Reset tokens expire after 1 hour
- **One-Time Use**: Tokens can only be used once
- **Email Integration**: Professional email templates in Indonesian
- **Security**: Doesn't reveal if email exists or not
- **Confirmation**: Sends confirmation email after successful reset

### Setup Email Configuration

1. **Gmail Setup** (Recommended):

   ```bash
   # Enable 2-Factor Authentication in Gmail
   # Generate App Password: Google Account → Security → App passwords
   # Use App Password as EMAIL_PASS
   ```

2. **Other SMTP Providers**:
   ```env
   EMAIL_HOST="your_smtp_host"
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER="your_email@domain.com"
   EMAIL_PASS="your_password"
   ```

### Password Reset Flow

1. **Request Reset**: User submits email to `/api/v1/auth/forgot-password`
2. **Token Generation**: System generates secure random token
3. **Email Sent**: User receives email with reset link
4. **Reset Password**: User clicks link and submits new password
5. **Confirmation**: System sends confirmation email

### API Usage Examples

**Request Password Reset:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

**Reset Password:**

```bash
curl -X POST http://localhost:3000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token": "reset_token_from_email", "password": "newpassword123"}'
```

### Security Features

- ✅ Rate limiting protection
- ✅ Secure token generation
- ✅ Token expiration (1 hour)
- ✅ One-time use tokens
- ✅ No information disclosure
- ✅ Email confirmation
- ✅ Password validation

## ⚠️ Important: Database Migration Safety

### Development vs Production

**DO NOT run development migrations on production databases with real data:**

```bash
# ❌ DANGEROUS on production databases:
npm run migrate
npm run migrate:dev
```

**Use production-safe migrations instead:**

```bash
# ✅ SAFE for production databases:
npm run migrate:deploy
```

### Production Migration Workflow

1. **Always backup your database first**
2. **Review migration files** before applying to production
3. **Use `migrate:deploy`** for production deployments
4. **Test migrations** on a staging environment first

### Creating New Migrations

For production environments:

```bash
# 1. Create migration file (in development)
npx prisma migrate dev --name add_user_profile

# 2. Review the migration file in prisma/migrations/

# 3. Apply to production
npx prisma migrate deploy
```

## Available Scripts

- `npm run dev`: Start development server with nodemon
- `npm start`: Start production server
- `npm run setup`: Complete project setup (install deps, migrate, seed)
- `npm run migrate:dev`: Run development database migration (⚠️ NOT for production)
- `npm run migrate:deploy`: Run production-safe database migration (✅ SAFE for production)
- `npm run seed`: Seed database with initial data
- `npm run generate`: Generate Prisma client
- `npm run studio`: Open Prisma Studio
- `npm run create:admin`: Interactively create a new admin user
- `npm run create:staff`: Interactively create a new staff user
- `npm run test:rate-limit`: Test rate limiting functionality
- `npm run test:rbac`: Test RBAC functionality
- `npm test`: Run tests

## Docker (Development)

Run:

```bash
docker compose -f dev.docker-compose.yml up --build
```

Services: backend, db, redis. Redis is exposed on `localhost:6379`.

## Docker (Production)

Run:

```bash
docker compose up --build -d
```

Services: backend, db, redis. Backend container gets `REDIS_HOST=redis` and `REDIS_PORT=6379`.

## Caching

This boilerplate includes Redis-based caching for GET endpoints.

- Middleware: `src/middleware/cache.js`
- Config: `src/config/index.js` and `src/config/redis.js`
- Usage: routes `users` and `resources` use `cacheGet({ ttlSeconds: 60, keyPrefix: 'users:' })` and `'resources:'`.
- Bypass cache: set header `Cache-Control: no-cache` or query `__nocache=1`.
- Invalidation: write endpoints call `cacheInvalidateByPrefix('users:')` or `'resources:'`.

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login and get JWT token
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password with token
- `GET /api/v1/auth/profile` - Get user profile (requires authentication)

### Users

- `GET /api/v1/users` - Get all users (requires authentication)
- `GET /api/v1/users/{id}` - Get user by ID (admin only)
- `PUT /api/v1/users/{id}/role` - Update user role (admin only)

### Resources (Sample CRUD)

- `GET /api/v1/resources` - Get all resources (read access required)
- `GET /api/v1/resources/{id}` - Get resource by ID (read access required)
- `POST /api/v1/resources` - Create a new resource (write access required)
- `PUT /api/v1/resources/{id}` - Update resource by ID (write access required)
- `DELETE /api/v1/resources/{id}` - Delete resource by ID (admin only)

### Health

- `GET /api/health` - Health check endpoint

## Validation

All request data is validated using Zod schemas located in the `src/validations` directory.

## Database Schema

The database schema includes:

- Users
- Roles
- Permissions
- Role-Permission relationships
- Resources (sample model for demonstration)
- PasswordReset (for password reset functionality)

## Logging

All requests and errors are logged using Winston. Logs are saved to:

- `logs/error.log` for errors
- `logs/combined.log` for all logs

## Security

- Helmet for security headers
- CORS enabled
- Rate limiting implemented
- Input validation with Zod
- Password reset with secure tokens
- JWT token expiration
- Secure email functionality

## Troubleshooting

### Password Reset Issues

**Email not being sent:**

- Check EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS configuration
- For Gmail, ensure you're using App Password, not regular password
- Verify SMTP settings with your email provider

**Token not working:**

- Check if token has expired (1 hour limit)
- Ensure token hasn't been used before
- Verify token format is correct

**Database errors:**

- Run migration: `npm run migrate:dev`
- Check database connection
- Verify Prisma client is generated: `npm run generate`

### Common Issues

**Rate limiting:**

- Test with: `npm run test:rate-limit`
- Check rate limiter configuration in `src/config/rateLimiter.js`

**RBAC permissions:**

- Test with: `npm run test:rbac`
- Verify user roles and permissions in database

## Dependencies

### Core Dependencies

- `express` - Web framework
- `@prisma/client` - Database ORM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `passport` & `passport-jwt` - Authentication middleware
- `nodemailer` - Email functionality
- `zod` - Schema validation
- `winston` - Logging
- `helmet` - Security headers
- `cors` - Cross-origin resource sharing
- `express-rate-limit` - Rate limiting

### Development Dependencies

- `nodemon` - Development server
- `prisma` - Database toolkit
- `dotenv-cli` - Environment management

## License

MIT
