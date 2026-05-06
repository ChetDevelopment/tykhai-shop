# API Documentation

Complete API reference for SaaS Pro boilerplate.

## Base URL

```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

### JWT Authentication (Browser)
Most endpoints require authentication via NextAuth session cookies.

### API Key Authentication
For server-to-server communication:

```bash
curl -H "X-API-Key: sk_xxxxx" https://api.example.com/products
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": { ... }
  }
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| UNAUTHORIZED | 401 | Authentication required |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| VALIDATION_ERROR | 400 | Invalid input data |
| CONFLICT | 409 | Resource already exists |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |

---

## Authentication Endpoints

### POST /api/auth/register

Register a new user and create organization.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "tenantName": "Acme Inc",
  "slug": "acme-inc"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "ADMIN"
    },
    "tenant": {
      "id": "tenant_123",
      "name": "Acme Inc",
      "slug": "acme-inc"
    }
  },
  "message": "Registration successful"
}
```

### POST /api/auth/signin

Sign in with credentials.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

### POST /api/auth/signout

Sign out (clears session).

---

## User Endpoints

### GET /api/users

List all users in organization.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20, max: 100)
- `sortBy` (string): Field to sort by (default: createdAt)
- `sortOrder` (string): Sort direction (asc/desc, default: desc)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "user_123",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": null,
      "role": "ADMIN",
      "status": "ACTIVE",
      "lastLoginAt": "2024-01-01T00:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### POST /api/users

Create a new user.

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "SecurePass123!",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "USER"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "user_456",
    "email": "newuser@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "USER"
  },
  "message": "User created successfully"
}
```

### GET /api/users/me

Get current user profile.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "avatar": null,
    "role": "ADMIN",
    "tenant": {
      "id": "tenant_123",
      "name": "Acme Inc",
      "slug": "acme-inc",
      "plan": "FREE"
    }
  }
}
```

### PUT /api/users/me

Update current user profile.

**Request:**
```json
{
  "firstName": "Johnny",
  "lastName": "Doe",
  "avatar": "https://example.com/avatar.jpg"
}
```

---

## Product Endpoints

### GET /api/products

List all products.

**Query Parameters:**
- `page`, `limit`, `sortBy`, `sortOrder`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "prod_123",
      "name": "Pro Plan",
      "description": "Premium features",
      "price": "29.99",
      "currency": "USD",
      "status": "ACTIVE",
      "metadata": {},
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### POST /api/products

Create a new product.

**Request:**
```json
{
  "name": "Enterprise Plan",
  "description": "For large organizations",
  "price": 99.99,
  "currency": "USD",
  "status": "ACTIVE",
  "metadata": {
    "features": ["Unlimited users", "Priority support"]
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "prod_456",
    "name": "Enterprise Plan",
    "price": "99.99",
    "status": "ACTIVE"
  },
  "message": "Product created successfully"
}
```

### GET /api/products/:id

Get product by ID.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "prod_123",
    "name": "Pro Plan",
    "description": "Premium features",
    "price": "29.99",
    "currency": "USD",
    "status": "ACTIVE"
  }
}
```

### PUT /api/products/:id

Update product.

**Request:**
```json
{
  "name": "Pro Plan Updated",
  "price": 39.99,
  "status": "ACTIVE"
}
```

### DELETE /api/products/:id

Soft delete product.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "success": true
  },
  "message": "Product deleted successfully"
}
```

---

## API Key Endpoints

### GET /api/api-keys

List all API keys (without full key value).

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "key_123",
      "name": "Production Key",
      "prefix": "sk_prod_",
      "permissions": ["read", "write"],
      "lastUsedAt": "2024-01-01T00:00:00Z",
      "expiresAt": null,
      "createdAt": "2024-01-01T00:00:00Z",
      "revokedAt": null
    }
  ]
}
```

### POST /api/api-keys

Create new API key.

**Request:**
```json
{
  "name": "Production Key",
  "permissions": ["read", "write"],
  "expiresAt": "2025-01-01T00:00:00Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "key_123",
    "name": "Production Key",
    "key": "sk_prod_abc123xyz...",
    "prefix": "sk_prod_",
    "permissions": ["read", "write"],
    "expiresAt": "2025-01-01T00:00:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "message": "API key created successfully"
}
```

⚠️ **Important:** The full key is only shown once at creation.

### DELETE /api/api-keys/:id

Revoke API key.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "success": true
  },
  "message": "API key revoked successfully"
}
```

---

## Audit Log Endpoints

### GET /api/audit-logs

Get audit logs.

**Query Parameters:**
- `page`, `limit`
- `action`: Filter by action type
- `userId`: Filter by user ID
- `startDate`: Filter by start date (ISO 8601)
- `endDate`: Filter by end date (ISO 8601)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "log_123",
      "action": "USER_CREATED",
      "entity": "User",
      "entityId": "user_456",
      "oldData": null,
      "newData": {
        "email": "newuser@example.com",
        "role": "USER"
      },
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-01T00:00:00Z",
      "user": {
        "id": "user_123",
        "email": "admin@example.com",
        "firstName": "Admin",
        "lastName": "User"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

---

## System Endpoints

### GET /api/health

Health check endpoint.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00Z",
  "services": {
    "database": "healthy"
  },
  "uptime": 12345.67
}
```

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| /api/auth/* | 5 requests | 1 minute |
| /api/* | 100 requests | 1 minute |
| /api/api-keys | 10 requests | 1 minute |

Rate limit headers included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640000000
```

---

## Webhooks (Future)

Webhook support is planned for:
- User created/updated/deleted
- Product created/updated/deleted
- Subscription events
- Payment events

---

## SDK Examples

### JavaScript/TypeScript
```typescript
import { createClient } from 'saas-pro-client';

const client = createClient({
  apiKey: 'sk_prod_xxxxx',
  baseUrl: 'https://api.example.com',
});

// List products
const products = await client.products.list();

// Create user
const user = await client.users.create({
  email: 'user@example.com',
  password: 'SecurePass123!',
});
```

### cURL
```bash
# List products
curl -H "X-API-Key: sk_prod_xxxxx" \
  https://api.example.com/api/products

# Create product
curl -X POST https://api.example.com/api/products \
  -H "X-API-Key: sk_prod_xxxxx" \
  -H "Content-Type: application/json" \
  -d '{"name":"Pro Plan","price":29.99}'
```

### Python
```python
import requests

api_key = "sk_prod_xxxxx"
headers = {"X-API-Key": api_key}

# List products
response = requests.get(
    "https://api.example.com/api/products",
    headers=headers
)
products = response.json()
```
