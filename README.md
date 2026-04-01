# Finance Data Processing & Access Control API

A production-grade **Node.js + Express + MongoDB** REST API for financial data management with **JWT authentication**, **Role-Based Access Control (RBAC)**, pagination, filtering, aggregation dashboards, and full **Swagger documentation**.

---

## 📁 Project Structure

```
.
├── server.js                    # App entry point
├── swagger.js                   # OpenAPI 3.0 spec config
├── .env.example                 # Sample environment variables
├── package.json
├── scripts/
│   └── seed.js                  # Demo data seeder
└── src/
    ├── config/
    │   ├── db.js                # MongoDB connection
    │   └── constants.js         # Roles, types, HTTP codes
    ├── models/
    │   ├── User.js              # User schema + bcrypt hooks
    │   └── Record.js            # Financial record schema
    ├── services/
    │   ├── auth.service.js      # Login/register/JWT logic
    │   ├── user.service.js      # User CRUD logic
    │   ├── record.service.js    # Record CRUD + filtering
    │   └── dashboard.service.js # MongoDB aggregations
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── user.controller.js
    │   ├── record.controller.js
    │   └── dashboard.controller.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── user.routes.js
    │   ├── record.routes.js
    │   └── dashboard.routes.js
    ├── middlewares/
    │   ├── auth.js              # authenticate + authorize (RBAC)
    │   ├── validate.js          # express-validator runner
    │   └── errorHandler.js      # Global error handler + 404
    └── utils/
        └── helpers.js           # sendResponse, asyncHandler, paginate
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+  
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- npm or yarn

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/finance_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### 3. Seed the database (optional)
```bash
npm run seed
```
This creates 3 demo users and 50 sample financial records.

### 4. Start the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

The API will be running at `http://localhost:5000`  
Swagger docs: `http://localhost:5000/api-docs`  
Health check: `http://localhost:5000/health`

---

## 🔑 Demo Credentials (after seeding)

| Role    | Email                 | Password   |
|---------|-----------------------|------------|
| Admin   | admin@finance.com     | admin123   |
| Analyst | analyst@finance.com   | analyst123 |
| Viewer  | viewer@finance.com    | viewer123  |

---

## 🛡️ Role Permissions

| Endpoint                         | Viewer | Analyst | Admin |
|----------------------------------|:------:|:-------:|:-----:|
| POST /api/auth/register          | ✅     | ✅      | ✅    |
| POST /api/auth/login             | ✅     | ✅      | ✅    |
| GET  /api/auth/me                | ✅     | ✅      | ✅    |
| POST /api/users                  | ❌     | ❌      | ✅    |
| GET  /api/users                  | ❌     | ❌      | ✅    |
| GET  /api/users/:id              | ❌     | ❌      | ✅    |
| PATCH /api/users/:id             | ❌     | ❌      | ✅    |
| DELETE /api/users/:id            | ❌     | ❌      | ✅    |
| POST /api/records                | ❌     | ❌      | ✅    |
| GET  /api/records                | ❌     | ✅      | ✅    |
| GET  /api/records/:id            | ❌     | ✅      | ✅    |
| PATCH /api/records/:id           | ❌     | ❌      | ✅    |
| DELETE /api/records/:id          | ❌     | ❌      | ✅    |
| GET /api/dashboard/summary       | ✅     | ✅      | ✅    |
| GET /api/dashboard/category      | ❌     | ✅      | ✅    |
| GET /api/dashboard/recent        | ❌     | ✅      | ✅    |
| GET /api/dashboard/trends        | ❌     | ✅      | ✅    |

---

## 📡 API Endpoints Reference

### Authentication

| Method | Route               | Description            | Auth Required |
|--------|---------------------|------------------------|:-------------:|
| POST   | /api/auth/register  | Register new user      | No            |
| POST   | /api/auth/login     | Login, get JWT token   | No            |
| GET    | /api/auth/me        | Get current user info  | Yes           |

**Login Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "_id": "...", "name": "Super Admin", "role": "admin" },
    "token": "eyJhbGci..."
  }
}
```

### Users (Admin Only)

| Method | Route          | Description                  |
|--------|----------------|------------------------------|
| POST   | /api/users     | Create user                  |
| GET    | /api/users     | Get all users (paginated)    |
| GET    | /api/users/:id | Get user by ID               |
| PATCH  | /api/users/:id | Update role/status/name      |
| DELETE | /api/users/:id | Delete user                  |

**Query Params for GET /api/users:**
- `page` (default: 1), `limit` (default: 10)
- `role` — filter by role: `viewer` | `analyst` | `admin`
- `isActive` — filter by status: `true` | `false`

### Records (Admin write, Analyst+Admin read)

| Method | Route            | Description                     |
|--------|------------------|---------------------------------|
| POST   | /api/records     | Create financial record         |
| GET    | /api/records     | Get records (filter + paginate) |
| GET    | /api/records/:id | Get single record               |
| PATCH  | /api/records/:id | Update record                   |
| DELETE | /api/records/:id | Delete record                   |

**Query Params for GET /api/records:**
- `page`, `limit`
- `type` — `income` | `expense`
- `category` — see category list below
- `startDate`, `endDate` — ISO 8601 format (e.g. `2024-01-01`)
- `sortBy` (default: `date`), `sortOrder` — `asc` | `desc`
- `userId` — filter by user ID

**Valid Categories:**
- Income: `salary`, `freelance`, `investment`, `gift`, `other_income`
- Expense: `food`, `rent`, `utilities`, `transport`, `healthcare`, `entertainment`, `education`, `shopping`, `insurance`, `other_expense`

### Dashboard

| Method | Route                     | Description                          | Roles           |
|--------|---------------------------|--------------------------------------|-----------------|
| GET    | /api/dashboard/summary    | Total income, expense, net balance   | All             |
| GET    | /api/dashboard/category   | Category-wise totals                 | Analyst + Admin |
| GET    | /api/dashboard/recent     | Last N records (default 5)           | Analyst + Admin |
| GET    | /api/dashboard/trends     | Monthly income/expense trends        | Analyst + Admin |

**Summary response:**
```json
{
  "totalIncome": 45000.00,
  "totalExpense": 12500.00,
  "netBalance": 32500.00,
  "incomeCount": 15,
  "expenseCount": 35,
  "avgIncome": 3000.00,
  "avgExpense": 357.14
}
```

---

## 🔒 Authentication

Use JWT Bearer tokens in all protected endpoints:

```
Authorization: Bearer <your_jwt_token>
```

Tokens expire based on `JWT_EXPIRES_IN` in `.env` (default: 7 days).

---

## ✅ Validation Rules

| Field    | Rules                                       |
|----------|---------------------------------------------|
| name     | Required, 2–100 chars                       |
| email    | Valid email format, unique                  |
| password | Min 6 characters                            |
| amount   | Must be a positive number (> 0)             |
| type     | Must be `income` or `expense`               |
| category | Must be one of the defined enum values      |
| date     | Valid ISO 8601 date (optional, defaults now)|
| notes    | Max 500 characters                          |

---

## 🏗️ Architecture & Design Decisions

### Clean Architecture
- **Controllers** — thin HTTP layer (parse request, call service, return response)
- **Services** — all business logic and database queries
- **Models** — Mongoose schemas with validation
- **Middlewares** — cross-cutting concerns (auth, RBAC, validation, errors)
- **Utils** — reusable helpers (response builder, asyncHandler, paginator)

### Security
- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT authentication with configurable expiry
- Helmet.js for security headers
- Rate limiting (100 req / 15 min per IP)
- Input validation with express-validator
- Password field never returned in responses (`select: false`)

### Database
- Compound indexes for common dashboard queries
- Timestamps on all models
- Mongoose validation at schema level
- Graceful error handling for duplicate keys, invalid IDs, etc.

---

## 📎 Assumptions

1. **Authentication is required** for all routes except `/api/auth/register` and `/api/auth/login`
2. **Viewers** can only access `GET /api/dashboard/summary` (read-only, aggregate view)
3. **Analysts** can read records and view all dashboard endpoints but cannot mutate data
4. **Admins** have full access including user management and all record CRUD
5. **Record userId** in POST body is optional — defaults to the authenticated admin's ID
6. **Categories** are predefined enums for data consistency in aggregations
7. The seed script uses `User.create()` (not `insertMany`) to trigger password hashing hooks

---

## 🧪 Testing with Swagger UI

1. Start the server: `npm run dev`
2. Open: `http://localhost:5000/api-docs`
3. Click **Authorize** and enter your JWT token
4. All endpoints are documented and testable directly in the browser

---

## 📦 Dependencies

| Package               | Purpose                         |
|-----------------------|---------------------------------|
| express               | Web framework                   |
| mongoose              | MongoDB ODM                     |
| jsonwebtoken          | JWT creation & verification     |
| bcryptjs              | Password hashing                |
| express-validator     | Input validation                |
| helmet                | HTTP security headers           |
| cors                  | Cross-Origin Resource Sharing   |
| express-rate-limit    | Rate limiting                   |
| morgan                | HTTP request logging            |
| swagger-jsdoc         | OpenAPI spec from JSDoc         |
| swagger-ui-express    | Swagger UI middleware           |
| dotenv                | Environment variable loading    |
| nodemon (dev)         | Auto-restart in development     |
