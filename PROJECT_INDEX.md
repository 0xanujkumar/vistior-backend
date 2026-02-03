# Visitor Management Backend - Project Index

## Project Overview
A Node.js/Express backend system for managing visitor requests, approvals, and passes for Midland Microfin Ltd.

**Version**: 1.0.0  
**Author**: Midland Microfin Ltd  
**License**: ISC

## Tech Stack
- **Runtime**: Node.js 20
- **Framework**: Express.js 5.x
- **Database**: PostgreSQL (via Sequelize ORM)
- **Authentication**: JWT (Passport.js)
- **File Storage**: AWS S3
- **SMS**: Onextel API
- **Employee Verification**: HROne API
- **Containerization**: Docker

## Quick Start
```bash
# Install dependencies
npm install

# Development with hot reload
npm run dev

# Production
npm start

# Run migrations
npx sequelize-cli db:migrate
```

---

## 📁 Project Architecture

### Layered Architecture
```
Routes (API Endpoints)
    ↓
Validators (Request Validation)
    ↓
Services (Business Logic)
    ↓
Repository (Data Access)
    ↓
Models (Database Schema)
```

### Directory Structure Overview

```
visitor_backend/
├── config/           # Configuration files (DB, AWS, JWT, SMS, etc.)
├── helpers/          # Utility functions & external integrations
├── logs/             # Application logs (Winston)
├── migrations/       # Database migrations (Sequelize)
├── models/           # Sequelize models (DB schema)
├── repository/       # Data access layer
├── routes/           # API endpoint definitions
├── services/         # Business logic layer
├── validator/        # Request validation (Joi schemas)
├── server.js         # Application entry point
├── Dockerfile        # Docker configuration
└── entrypoint.sh     # Container startup script
```

---

## 📁 Core Directories

### `/config`
Configuration files for various services and environments.

| File | Purpose | Key Settings |
|------|---------|--------------|
| `config.js` | Database configuration | Development/Staging/Production DB settings |
| `general-config.js` | Application settings | Port, JWT secret, API keys, visitor types |
| `aws-config.js` | AWS S3 and SNS | S3 bucket, CloudFront, access keys |
| `logs-config.js` | Winston logger | Daily rotation, log levels, file paths |
| `passport-config.js` | JWT authentication | JWT strategy, token extraction |
| `department-config.json` | Department master data | Static department list |
| `smsTemplates.json` | SMS message templates | OTP, approval, rejection messages |

### `/models`
Sequelize models defining database schema.

| Model | Description | Key Fields |
|-------|-------------|------------|
| `users.js` | Admin/employee users | id, employeeCode, password, createdAt |
| `visitorRequests.js` | Visitor request records | id, firstName, lastName, phoneNo, governmentId, visitType, visitPurpose, status, officeId, guestHouseId |
| `comments.js` | Approval/rejection comments | id, comment, visitorRequestId, userId |
| `offices.js` | Office locations | id, name, address, createdBy |
| `guestHouses.js` | Guest house facilities | id, name, address, createdBy |
| `otps.js` | OTP verification records | id, txnId, phoneNo, otp, expiresAt |
| `officeUsersMappings.js` | User-office relationships | userId, officeId |
| `guestHouseMappings.js` | User-guesthouse relationships | userId, guestHouseId |

### `/migrations`
Database migration files (chronological order).

| Migration | Date | Purpose |
|-----------|------|---------|
| `create-users-table.js` | 2024-12-08 | Initial users table creation |
| `init-tables.js` | 2024-12-09 | Core tables (offices, guestHouses, visitorRequests) |
| `edit-governmentId-columnName.js` | 2024-12-10 | Rename email column to governmentId |
| `insert-headoffice.js` | 2024-12-10 | Seed Head Office data |
| `remove-requestedBy-FK.js` | 2024-12-10 | Change requestedBy to string field |
| `create-otps-tables.js` | 2024-12-15 | OTP table creation |
| `migration-name.js` | 2024-12-15 | Change txnId to string |
| `create-comments-table.js` | 2024-12-16 | Comments table for approvals |
| `your_migration_name.js` | 2026-01-02 | Add visitorSelfie column |
| `make-columns-nullable.js` | 2026-01-05 | Make specific columns nullable |

### `/repository`
Data access layer - handles database operations.

| Repository | Methods | Responsibility |
|------------|---------|----------------|
| `auth.js` | User CRUD, OTP management | `createUser()`, `getUserByEmployeeCode()`, `createOtp()`, `getOtpByTxnId()` |
| `visitor.js` | Visitor request operations | `createVisitorRequest()`, `getVisitorRequests()`, `getVisitorRequestById()`, `updateVisitorRequest()` |
| `admin.js` | Building management | `createOffice()`, `createGuestHouse()`, `getOffices()`, `getGuestHouses()` |
| `index.js` | Repository initialization | Dependency injection, exports all repositories |

### `/services`
Business logic layer - orchestrates repository calls and implements business rules.

| Service | Methods | Functionality |
|---------|---------|---------------|
| `auth.js` | `loginUser()`, `sendOtp()`, `verifyOtp()` | User authentication, JWT generation, OTP workflow |
| `visitor.js` | `createVisitorRequest()`, `getVisitorRequests()`, `addVisitorComment()`, `generateVisitorPass()`, `storeVisitorSelfie()` | Visitor request lifecycle, selfie upload, pass generation |
| `admin.js` | `getDepartments()`, `createBuilding()`, `getBuildings()` | Department and building management |
| `index.js` | Service initialization | Dependency injection for all services |

### `/routes`
API endpoint definitions with validation and authentication.

| Route File | Base Path | Endpoints | Authentication |
|------------|-----------|-----------|----------------|
| `auth.js` | `/api/v1/auth` | Login, SendOTP, VerifyOTP | Public |
| `visitor.js` | `/api/v1/visitor` | Create request, List requests, Action, Pass, Selfie | Mixed (admin routes protected) |
| `admin.js` | `/api/v1/admin` | Departments, Buildings | Protected (JWT) |
| `index.js` | `/api/v1` | Route aggregation | N/A |

### `/validator`
Request validation using Joi schemas.

| Validator | Validates |
|-----------|-----------|
| `requestbodyValidator.js` | Login credentials, visitor request data, OTP data, building data, comment data |
| `index.js` | Validator exports |

### `/helpers`
Utility functions and external integrations.

| Helper | Purpose | Key Functions |
|--------|---------|---------------|
| `errorHelper.js` | Centralized error definitions | `ServiceError` class, predefined errors (invalidCredentials, invalidOtp, etc.) |
| `loginHelper.js` | JWT & password utilities | `generateUserToken()`, `verifyUserToken()`, `encryptPassword()`, `checkPassword()` |
| `loggingHelper.js` | Request/response logging | `logRequestResponse()` middleware |
| `uploadHelper.js` | AWS S3 operations | `uploadFileToS3()`, `deleteObjectFromS3()` with retry logic |
| `smsHelper.js` | SMS sending via Onextel | `sendSMS()` with template support |
| `external/hroneHelper.js` | Employee verification | `fetchEmployeeDetails()` via HROne API |
| `external/onextel.js` | Onextel SMS API client | Low-level SMS sending |

---

## 🔌 API Endpoints

### Authentication (`/api/v1/auth`)

#### POST `/login`
Admin user login with JWT token generation.
- **Body**: `{ employeeCode, password }`
- **Response**: `{ token, user }`
- **Auth**: Public

#### POST `/sendOtp`
Send OTP to visitor phone number.
- **Body**: `{ phoneNo }`
- **Response**: `{ txnId, message }`
- **Auth**: Public

#### GET `/verifyOtp`
Verify OTP code.
- **Query**: `txnId={id}&otp={code}`
- **Response**: `{ verified: true/false }`
- **Auth**: Public

### Visitor Management (`/api/v1/visitor`)

#### POST `/visitor-selfie`
Upload visitor selfie image (multipart/form-data).
- **Body**: `selfie (file), visitType, visitorType, governmentId`
- **Response**: `{ visitorId: "MV123" }`
- **Auth**: Public
- **Note**: Returns visitorId to be used in subsequent request

#### POST `/visitor-request/:visitorId`
Submit complete visitor request details.
- **Params**: `visitorId` (e.g., "MV123")
- **Body**: `{ firstName, lastName, phoneNo, governmentId, visitType, visitPurpose, visitDuration, department, officeId, employeeCode?, registerdBy, registerdByEmployeeCode? }`
- **Response**: `{ success: true, message, data }`
- **Auth**: Public
- **Validation**: HROne employee verification for internal visitors

#### GET `/visitor-requests/:page/:pageSize`
List all visitor requests with pagination.
- **Params**: `page` (integer), `pageSize` (max 100)
- **Response**: `{ data: [...], count, page, pageSize }`
- **Auth**: **Required** (JWT)
- **Role**: Admin only

#### POST `/visitor-request-action`
Approve or reject a visitor request.
- **Body**: `{ visitorRequestId, comment, action: "APPROVED"/"REJECTED", guestHouseId? }`
- **Response**: `{ success: true, message }`
- **Auth**: **Required** (JWT)
- **Role**: Admin only

#### GET `/visitor-pass/:visitorId`
Generate visitor pass (only for approved requests).
- **Params**: `visitorId` (e.g., "MV123")
- **Response**: `{ passDetails, validFrom, validTill, visitor, office, guestHouse? }`
- **Auth**: Public
- **Note**: Checks expiry based on approvalDate + visitDuration

### Admin (`/api/v1/admin`)

#### GET `/department`
Get list of all departments from config.
- **Response**: `{ departments: [...] }`
- **Auth**: Public

#### POST `/buidling` (typo in route)
Create new office or guest house.
- **Body**: `{ buildingType: "office"/"guestHouse", name, address }`
- **Response**: `{ success: true, data }`
- **Auth**: **Required** (JWT)

#### GET `/buildings`
Get all offices and guest houses.
- **Response**: `{ offices: [...], guestHouses: [...] }`
- **Auth**: **Required** (JWT)

---

## 💾 Database Schema

### Core Tables

#### `users`
Admin and employee users with authentication.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| employeeCode | STRING | Unique employee identifier |
| password | STRING | Bcrypt hashed password |
| createdAt | TIMESTAMP | Record creation time |
| updatedAt | TIMESTAMP | Last update time |

#### `visitorRequests`
Main visitor request records.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| firstName | STRING | Visitor first name |
| lastName | STRING | Visitor last name |
| phoneNo | STRING | Visitor phone number |
| governmentId | STRING | Aadhar/PAN/other ID |
| visitType | STRING | FIRST_TIME/REPEAT |
| visitPurpose | TEXT | Purpose description |
| visitDuration | INTEGER | Days of visit |
| department | STRING | Department to visit |
| visitorType | STRING | Internal (employeeCode) or External |
| requestedBy | STRING | Who registered (employeeCode or "self") |
| officeId | INTEGER | FK to offices |
| guestHouseId | INTEGER | FK to guestHouses (nullable) |
| status | STRING | PENDING/APPROVED/REJECTED |
| actionTakenBy | INTEGER | FK to users (approver) |
| approvalDate | TIMESTAMP | When approved/rejected |
| visitorSelfie | STRING | S3 URL of selfie photo |
| createdAt | TIMESTAMP | Request creation time |

#### `comments`
Approval/rejection comments.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| comment | TEXT | Admin comment |
| visitorRequestId | INTEGER | FK to visitorRequests |
| userId | INTEGER | FK to users (commenter) |
| createdAt | TIMESTAMP | Comment time |

#### `offices`
Office location master data.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name | STRING | Office name |
| address | STRING | Office address |
| createdBy | INTEGER | FK to users |

#### `guestHouses`
Guest house accommodation facilities.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name | STRING | Guest house name |
| address | STRING | Guest house address |
| createdBy | INTEGER | FK to users |

#### `otps`
OTP verification records (5-minute expiry).

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| txnId | STRING | Transaction identifier (UUID) |
| phoneNo | STRING | Phone number |
| otp | STRING | 6-digit OTP |
| expiresAt | TIMESTAMP | Expiry time (5 minutes) |
| verified | BOOLEAN | Verification status |

#### Relationship Tables

**`officeUsersMappings`**: userId ↔ officeId (many-to-many)  
**`guestHouseMappings`**: userId ↔ guestHouseId (many-to-many)

---

## 🔄 Application Workflows

### 1. Visitor Request Flow (Complete Journey)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Upload Selfie                                            │
│    POST /visitor-selfie                                     │
│    → Returns: visitorId (e.g., "MV123")                     │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Submit Request Details                                   │
│    POST /visitor-request/:visitorId                         │
│    → Validates employee codes via HROne (if internal)       │
│    → Prevents self-registration                             │
│    → Sets status: PENDING                                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Admin Review                                             │
│    GET /visitor-requests/:page/:pageSize (Admin View)       │
│    → Lists all pending requests                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Approval/Rejection                                       │
│    POST /visitor-request-action                             │
│    → Admin adds comment                                     │
│    → Status: APPROVED or REJECTED                           │
│    → Optional: Assign guest house (if approved)             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Generate Pass (If Approved)                              │
│    GET /visitor-pass/:visitorId                             │
│    → Validates approval status                              │
│    → Checks expiry (approvalDate + visitDuration)           │
│    → Returns pass with visitor, office, guest house details │
└─────────────────────────────────────────────────────────────┘
```

### 2. Authentication Flow

**Admin Login:**
```
POST /login
→ Validate credentials (bcrypt)
→ Generate JWT token (1 day expiry)
→ Return token + user info
```

**Visitor OTP Verification:**
```
POST /sendOtp
→ Generate 6-digit OTP
→ Store in DB with txnId (UUID)
→ Send SMS via Onextel
→ Return txnId

GET /verifyOtp?txnId=xxx&otp=123456
→ Validate OTP (5-minute expiry)
→ Mark as verified
→ Return verification status
```

### 3. Status Management

| Status | Description | Actions Available |
|--------|-------------|-------------------|
| **PENDING** | Initial state after request submission | Admin can approve/reject |
| **APPROVED** | Admin approved the request | Can generate visitor pass |
| **REJECTED** | Admin rejected the request | No further actions |

### 4. Employee Verification (HROne Integration)

```javascript
// Internal Visitor or Employee Registration
If (visitorType === "internal" OR registerdBy === "employee") {
    → Call HROne API: fetchEmployeeDetails(employeeCode)
    → Validate employee exists
    → Validate registeredBy employee exists
    → Ensure employeeCode ≠ registerdByEmployeeCode
}
```

### 5. File Upload Flow (AWS S3)

```
Upload Selfie (Multipart)
→ Generate UUID filename
→ Upload to S3 bucket
→ Get CloudFront URL
→ Store URL in visitorRequests.visitorSelfie
→ Return visitorId (MV + primary key)
```

---

## 🔐 Security Features

### Authentication & Authorization
- **JWT-based authentication** with Passport.js
- **Token expiry**: 1 day
- **Password hashing**: bcrypt with 10 salt rounds
- **Protected routes**: Admin endpoints require valid JWT

### Request Security
- **Helmet.js**: HTTP security headers
- **CORS**: Cross-Origin Resource Sharing enabled
- **Request validation**: Joi schema validation for all inputs
- **Request ID tracking**: cls-rtracer for distributed tracing

### Data Security
- **OTP expiry**: 5 minutes
- **OTP verification**: One-time use, marked as verified
- **Employee verification**: HROne API integration
- **Self-registration prevention**: Employees cannot register themselves

### File Security
- **AWS S3**: Secure file storage
- **CloudFront CDN**: Secure content delivery
- **UUID filenames**: Prevent file name conflicts

---

## 📊 Error Handling

### Centralized Error System (`errorHelper.js`)

All errors extend the `ServiceError` class with structured JSON responses:

```javascript
{
    errorCode: "errorType",
    errorDescription: "Human-readable message"
}
```

### Common Errors

| Error Code | Description | Trigger Condition |
|------------|-------------|-------------------|
| `unexpectedError` | Generic server error | Uncaught exceptions |
| `invalidCredentials` | Login failed | Wrong employeeCode/password |
| `invalidEmployeeCode` | Employee not found | HROne API returns no data |
| `visitorAndRegisteredBySame` | Self-registration | employeeCode === registerdByEmployeeCode |
| `invalidOtp` | OTP verification failed | Wrong OTP or expired |
| `visitorRequestNotFound` | Request doesn't exist | Invalid visitorId |
| `visitorRequestAlreadyCompleted` | Already processed | Status not PENDING |
| `invalidGuestHouseId` | Invalid guest house | Guest house doesn't exist |
| `invalidPage` | Pagination error | Page < 1 |
| `invalidPageSize` | Pagination error | PageSize < 1 or > 100 |

---

## 📝 Logging System

### Winston Logger Configuration

**Features:**
- Daily rotating log files
- Request/response logging middleware
- Error level logging
- Request ID tracking via cls-rtracer

**Log Locations:**
- `/logs` directory
- Daily rotation with timestamp
- Separate error logs

**Log Format:**
```
[timestamp] [level] [requestId] message
```

**Middleware:**
- `logRequestResponse()`: Logs all HTTP requests/responses with duration

---

## 🌐 External Integrations

### 1. HROne API (Employee Verification)

**Purpose**: Validate employee codes  
**Endpoint**: `/production/api/external/employees`  
**Method**: POST  
**Headers**: `apiKey`, `Ocp-Apim-Subscription-Key`, `userId`, `domainCode`  
**Response**: Employee information array

**Usage:**
- Validate internal visitors
- Verify employee registration

### 2. Onextel SMS API

**Purpose**: Send OTP and notification SMS  
**Configuration**: `smsTemplates.json` with locale support  
**Features**:
- Template-based messaging
- Variable substitution (`{#var#}`)
- Retry logic in upload helper

**Templates:**
- OTP verification
- Request approval notifications
- Request rejection notifications

### 3. AWS S3

**Purpose**: Store visitor selfie images  
**Features**:
- Automatic retry (configurable `noOfRetries`)
- CloudFront CDN integration
- Upload/delete operations
- Error handling with logging

**Bucket Structure:**
```
S3_BUCKET/
└── visitor-selfies/
    └── {uuid}.jpg
```

---

## ⚙️ Configuration & Environment

### Environment Variables

```env
# Server Configuration
NODE_ENV=development|staging|production
PORT=5678

# Database (PostgreSQL)
DB_USER=postgres_user
DB_PASSWORD=postgres_password
DB_NAME=visitor_management
DB_HOST=localhost
DB_PORT=5432

# JWT Authentication
JWT_SECRET_KEY=your_jwt_secret_key_here
SALT_ROUNDS=10

# HROne API (Employee Verification)
HRONE_URL=https://api.hrone.cloud
HRONE_DOMAIN_CODE=your_domain_code
HRONE_API_KEY=your_api_key
HRONE_SUBSCRIPTION_KEY=your_subscription_key
HRONE_USER_ID=your_user_id

# Onextel SMS API
ONEXTEL_API_URL=https://api.onextel.com
ONEXTEL_API_KEY=your_onextel_api_key
ONEXTEL_SOURCE_ADDRESS=sender_id
ONEXTEL_SMS_ENTITY_ID=entity_id

# AWS S3 & CloudFront
AWS_ACCESS_KEY=your_aws_access_key
AWS_SECRET_KEY=your_aws_secret_key
AWS_S3_BUCKET_NAME=visitor-management-bucket
S3BUCKET_CLOUDFRONT_LINK=https://your-cloudfront-url.com

# Application Settings
APP_HASH=your_app_hash
NO_OF_RETRIES=3
```

### General Configuration (`general-config.js`)

**Key Constants:**
```javascript
{
    serverPort: process.env.PORT || 5678,
    jwtSecretKey: process.env.JWT_SECRET_KEY,
    saltRounds: 10,
    
    visitorType: {
        internal: "internal",
        external: "external"
    },
    
    registerdBy: {
        self: "self",
        employee: "employee"
    },
    
    visitType: {
        firstTime: "FIRST_TIME",
        repeat: "REPEAT"
    },
    
    requestStatus: {
        pending: "PENDING",
        approved: "APPROVED",
        rejected: "REJECTED"
    }
}
```

---

## 🐳 Docker & Deployment

### Dockerfile Structure

**Multi-stage build:**
```dockerfile
# Stage 1: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Runtime
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 5678
CMD ["sh", "entrypoint.sh"]
```

### Entrypoint Script (`entrypoint.sh`)

```bash
#!/bin/sh
# Run database migrations
npx sequelize-cli db:migrate

# Start the application
node server.js
```

### Container Orchestration
- **CI/CD**: GitHub Actions pipeline
- **Registry**: GitHub Container Registry (GHCR)
- **Auto-deployment**: On push to main branch

---

## 📦 Dependencies

### Core Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web framework |
| sequelize | ^6.37.7 | ORM for PostgreSQL |
| pg | ^8.16.3 | PostgreSQL client |
| passport | ^0.7.0 | Authentication middleware |
| passport-jwt | ^4.0.1 | JWT strategy for Passport |
| joi | ^18.0.2 | Request validation |
| bcryptjs | ^3.0.3 | Password hashing |
| jsonwebtoken | ^9.0.3 | JWT generation/verification |

### AWS & Storage
| Package | Version | Purpose |
|---------|---------|---------|
| aws-sdk | ^2.1693.0 | AWS S3 operations |
| multer | ^2.0.2 | File upload handling |

### Utilities
| Package | Version | Purpose |
|---------|---------|---------|
| winston | ^3.19.0 | Logging framework |
| winston-daily-rotate-file | ^5.0.0 | Log rotation |
| dayjs | ^1.11.19 | Date/time manipulation |
| axios | ^1.13.2 | HTTP client |
| uuid | ^13.0.0 | UUID generation |
| cls-rtracer | ^2.6.3 | Request ID tracking |
| node-cache | ^5.1.2 | In-memory caching |

### Security
| Package | Version | Purpose |
|---------|---------|---------|
| helmet | ^8.1.0 | HTTP security headers |
| cors | ^2.8.5 | CORS handling |
| dotenv | ^17.2.3 | Environment variables |

### Development
| Package | Version | Purpose |
|---------|---------|---------|
| eslint | ^9.39.1 | Code linting |
| prettier | ^3.6.2 | Code formatting |
| sequelize-cli | ^6.6.3 | Database migrations |

---

## 💻 Development Guide

### Code Standards

**ESLint Configuration:**
- Double quotes
- 4-space indentation
- 120 character line width
- Prettier integration
- ES6+ features

**File Naming:**
- kebab-case for files: `error-helper.js`
- PascalCase for classes: `ServiceError`
- camelCase for functions: `generateUserToken()`

### NPM Scripts

```json
{
    "dev": "node --watch server.js",        // Hot reload development
    "start": "node server.js",              // Production start
    "lint": "eslint .",                     // Check code quality
    "lint:fix": "eslint . --fix",           // Auto-fix issues
    "format": "prettier --write ."          // Format code
}
```

### Database Commands

```bash
# Run migrations
npx sequelize-cli db:migrate

# Rollback migration
npx sequelize-cli db:migrate:undo

# Create new migration
npx sequelize-cli migration:generate --name migration-name

# Database seed (if needed)
npx sequelize-cli db:seed:all
```

### Adding New Features

**1. Create Migration:**
```bash
npx sequelize-cli migration:generate --name add-new-feature
```

**2. Define Model:**
Create model in `/models` directory

**3. Create Repository:**
Add data access methods in `/repository`

**4. Implement Service:**
Add business logic in `/services`

**5. Add Validator:**
Define Joi schema in `/validator`

**6. Create Route:**
Add endpoint in `/routes`

**7. Test:**
Test with Postman or similar tool

---

## 🧪 Testing Guide

### Manual Testing with Postman

**Collection Structure:**
```
Visitor Management API
├── Auth
│   ├── Admin Login
│   ├── Send OTP
│   └── Verify OTP
├── Visitor
│   ├── Upload Selfie
│   ├── Create Request
│   ├── List Requests (Admin)
│   ├── Approve/Reject (Admin)
│   └── Generate Pass
└── Admin
    ├── Get Departments
    ├── Create Building
    └── List Buildings
```

**Environment Variables:**
- `base_url`: http://localhost:5678
- `token`: {{jwt_token}}
- `visitorId`: {{visitor_id}}

### Test Scenarios

**1. Complete Visitor Flow:**
```
1. Upload selfie → Get visitorId
2. Submit request with visitorId
3. Admin login → Get token
4. List requests (verify pending)
5. Approve request with comment
6. Generate visitor pass
7. Verify pass details
```

**2. Validation Tests:**
```
- Invalid employee codes
- Self-registration prevention
- Expired OTP
- Missing required fields
- Invalid visitor ID
- Unauthorized access to admin routes
```

---

## 🔍 Troubleshooting

### Common Issues

**Database Connection Failed:**
```
Solution: Check DB_HOST, DB_PORT, DB_NAME in .env
Verify PostgreSQL is running
```

**JWT Token Invalid:**
```
Solution: Check JWT_SECRET_KEY matches
Verify token not expired (1 day)
Format: Bearer <token>
```

**HROne API Error:**
```
Solution: Verify API keys in .env
Check network connectivity
Review logs for specific error
```

**S3 Upload Failed:**
```
Solution: Check AWS credentials
Verify bucket permissions
Check bucket name and region
```

**Migration Failed:**
```
Solution: Check database connection
Review migration file syntax
Run migrations sequentially
```

### Debug Mode

**Enable verbose logging:**
```javascript
// In logs-config.js
level: 'debug'  // instead of 'info'
```

**Check logs:**
```bash
tail -f logs/application-YYYY-MM-DD.log
```

---

## 📋 Business Rules & Validations

### Visitor Request Rules

**1. Visitor Type Classification:**
- **Internal**: Employee visitors (requires valid employeeCode)
- **External**: Non-employee visitors

**2. Registration Rules:**
- Visitor can register themselves (`registerdBy = "self"`)
- Employee can register for visitor (`registerdBy = "employee"`)
- **Validation**: employeeCode ≠ registerdByEmployeeCode (prevent self-registration by employees)

**3. Employee Verification (HROne):**
```javascript
If (visitorType === "internal" OR registerdBy === "employee") {
    // Both codes must be verified through HROne API
    validate(employeeCode)
    validate(registerdByEmployeeCode)
}
```

**4. Status Workflow:**
```
PENDING → APPROVED → [Can generate pass]
PENDING → REJECTED → [Cannot generate pass]
```

**5. Guest House Assignment:**
- Optional during approval
- Can only be assigned when status = APPROVED

**6. Visitor Pass Validity:**
```javascript
validFrom: approvalDate
validTill: approvalDate + visitDuration (days)
currentDate must be <= validTill
```

### Validation Rules (Joi Schemas)

**Login:**
- employeeCode: required, string
- password: required, string

**Visitor Request:**
- firstName: required, string
- lastName: required, string
- phoneNo: required, 10 digits
- governmentId: required, string
- visitType: required, enum [FIRST_TIME, REPEAT]
- visitPurpose: required, text
- visitDuration: required, integer (days)
- department: required, string
- officeId: required, integer
- employeeCode: optional, string
- registerdBy: required, enum [self, employee]
- registerdByEmployeeCode: conditional, required if registerdBy = employee

**Approval/Rejection:**
- visitorRequestId: required, integer
- comment: required, text, min 10 characters
- action: required, enum [APPROVED, REJECTED]
- guestHouseId: optional, integer

**OTP:**
- phoneNo: required, 10 digits
- otp: required, 6 digits, numeric
- txnId: required, UUID

**Building:**
- buildingType: required, enum [office, guestHouse]
- name: required, string
- address: required, string

### Pagination Rules
- page: >= 1
- pageSize: 1-100 (max 100)

---

## 🚀 Performance Optimizations

### Database Optimization
- **Indexes**: Primary keys, foreign keys
- **Pagination**: Limit queries with offset/limit
- **Eager Loading**: Sequelize includes for joins

### Caching Strategy
- Department list (static data)
- node-cache for in-memory caching

### File Upload Optimization
- **Direct S3 upload**: No intermediate storage
- **CloudFront CDN**: Fast content delivery
- **Retry logic**: Automatic retry on upload failures

### Logging Optimization
- **Daily rotation**: Prevents large log files
- **Async logging**: Non-blocking I/O
- **Request ID tracking**: Efficient debugging

---

## 📈 Monitoring & Observability

### Log Monitoring
**Winston Logger provides:**
- Error logs with stack traces
- Request/response logs with duration
- External API call logs (HROne, Onextel)
- S3 upload/delete operation logs

**Log Levels:**
- `error`: Critical errors
- `warn`: Warning messages
- `info`: General information
- `debug`: Debugging information

### Request Tracing
**cls-rtracer integration:**
- Unique request ID for each request
- Header: `X-Request-Id`
- Tracked across all log entries

### Health Check
**Endpoint:** `GET /status`
```json
{
    "status": "success",
    "message": "Visitor Management APIs are running"
}
```

---

## 🔮 Future Enhancements

### Planned Features
- [ ] **Visitor Check-in/Check-out Tracking**
  - Real-time entry/exit logging
  - Duration tracking
  
- [ ] **QR Code Generation for Passes**
  - Unique QR code per visitor
  - Mobile scanning support
  
- [ ] **Email Notifications**
  - Approval/rejection emails
  - Pass generation emails
  - Reminder emails
  
- [ ] **Visitor Analytics Dashboard**
  - Total visitors per day/month
  - Department-wise breakdown
  - Approval rate metrics
  
- [ ] **Multi-language Support**
  - i18n integration
  - Regional language templates
  
- [ ] **Rate Limiting**
  - API request throttling
  - DDoS protection
  
- [ ] **API Documentation**
  - Swagger/OpenAPI integration
  - Interactive API explorer
  
- [ ] **Bulk Upload**
  - CSV import for multiple visitors
  - Batch processing
  
- [ ] **Visitor History**
  - Past visit records
  - Repeat visitor identification
  
- [ ] **Mobile App Integration**
  - React Native app
  - Push notifications

### Technical Improvements
- [ ] Unit testing (Jest)
- [ ] Integration testing
- [ ] API versioning strategy
- [ ] GraphQL support
- [ ] WebSocket for real-time updates
- [ ] Redis caching layer
- [ ] Database connection pooling optimization
- [ ] Microservices architecture

---

## 📞 Support & Maintenance

### Contact Information
**Team**: Midland Microfin IT Team  
**Email**: [it-support@midlandmicrofin.com]  
**Project Repository**: [GitHub URL]

### Maintenance Tasks

**Daily:**
- Monitor application logs
- Check error rates
- Verify API uptime

**Weekly:**
- Review database performance
- Check S3 storage usage
- Update dependencies (security patches)

**Monthly:**
- Database backup verification
- Performance optimization review
- Security audit

### Version History
- **v1.0.0** (Current): Initial release with core features
  - Visitor request management
  - Admin approval workflow
  - SMS OTP verification
  - S3 selfie upload
  - HROne integration

---

## 📚 Additional Resources

### Documentation Links
- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Passport.js Documentation](http://www.passportjs.org/docs/)
- [AWS SDK for JavaScript](https://docs.aws.amazon.com/sdk-for-javascript/)
- [Winston Logger](https://github.com/winstonjs/winston)
- [Joi Validation](https://joi.dev/api/)

### Related Technologies
- **PostgreSQL**: [Official Docs](https://www.postgresql.org/docs/)
- **Docker**: [Docker Docs](https://docs.docker.com/)
- **JWT**: [jwt.io](https://jwt.io/)

---

## 📊 Project Statistics

**Project Metrics:**
- **Total Files**: ~30 source files
- **API Endpoints**: 11 routes
- **Database Tables**: 8 tables
- **External Integrations**: 3 (HROne, Onextel, AWS)
- **Dependencies**: 20+ packages
- **Supported Environments**: Development, Staging, Production

**Code Organization:**
- **Layered Architecture**: 5 layers (Routes → Validators → Services → Repository → Models)
- **Separation of Concerns**: Clear module boundaries
- **Dependency Injection**: Service/Repository initialization
- **Error Handling**: Centralized error management
- **Configuration Management**: Environment-based configs

---

## 🎯 Key Takeaways

### Architecture Highlights
✅ **Clean Architecture**: Separation of routing, business logic, and data access  
✅ **Dependency Injection**: Flexible and testable service layer  
✅ **Centralized Error Handling**: Consistent error responses  
✅ **JWT Authentication**: Secure admin access  
✅ **Input Validation**: Joi schema validation for all requests  

### Best Practices Implemented
✅ **Environment Variables**: Secure configuration management  
✅ **Password Hashing**: bcrypt for secure password storage  
✅ **Token Expiry**: Short-lived tokens for security  
✅ **Logging & Monitoring**: Winston with daily rotation  
✅ **CORS & Helmet**: Security headers and cross-origin handling  

### Integration Strengths
✅ **HROne API**: Automated employee verification  
✅ **AWS S3**: Scalable file storage with CDN  
✅ **Onextel SMS**: Reliable OTP delivery  

---

**Last Updated**: February 3, 2026  
**Project Status**: Active Development  
**Maintained By**: Midland Microfin IT Team
