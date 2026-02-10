# Secure JWT Authentication Service (RS256)

A secure, stateless authentication backend built using **JSON Web Tokens (JWT)** with **RSA asymmetric encryption (RS256)**.  
This project demonstrates production-ready authentication practices including access & refresh tokens, secure password hashing, rate limiting, and Docker-based deployment.

---

## 📌 Project Overview

Modern web applications require scalable and secure authentication mechanisms.  
This project implements a **JWT-based authentication API** using **RSA public/private key encryption**, ensuring that private keys are never shared while allowing secure token verification.

The system supports:
- User registration and login
- Short-lived access tokens
- Long-lived refresh tokens
- Token refresh and logout
- Protected API routes
- Rate limiting against brute-force attacks

---

## 🚀 Features

- 🔐 JWT authentication using **RS256 (RSA asymmetric encryption)**
- ⏳ Access tokens (15 minutes expiry)
- 🔄 Refresh tokens (7 days expiry)
- 🔑 Secure password hashing using **bcrypt**
- 🛡️ Login rate limiting (5 requests/minute/IP)
- 🔒 Protected API routes with JWT middleware
- 🧪 Token verification endpoint
- 🐳 Fully Dockerized (one-command setup)
- 🗄️ PostgreSQL database
- 🧾 End-to-end authentication test script

---

## 🧰 Tech Stack

- **Backend:** Node.js, Express.js
- **Authentication:** JSON Web Tokens (jsonwebtoken)
- **Encryption:** RSA-2048 (OpenSSL)
- **Database:** PostgreSQL
- **Security:** bcrypt, express-rate-limit
- **Containerization:** Docker, Docker Compose

---

## 📂 Project Structure

```
jwt-auth-rsa/
│
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── generate-keys.sh
├── test-auth-flow.sh
├── README.md
│
├── src/
│   ├── app.js
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── api.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── loginRateLimiter.js
│   └── utils/
│       ├── jwt.js
│       └── password.js
│
└── keys/ (ignored by git)
```

---

## 🔑 RSA Key Generation

Generate RSA-2048 key pair:

```bash
./generate-keys.sh
```

This creates:
- `keys/private.pem`
- `keys/public.pem`

⚠️ **The `keys/` directory is ignored by Git for security.**

---

## ⚙️ Environment Configuration

Create a `.env` file using `.env.example`.

Example:

```env
API_PORT=8080
DATABASE_URL=postgresql://postgres:postgres@db:5432/authdb
JWT_PRIVATE_KEY_PATH=./keys/private.pem
JWT_PUBLIC_KEY_PATH=./keys/public.pem
JWT_ISSUER=jwt-auth-service
```

---

## 🐳 Running the Application

Start everything with one command:

```bash
docker-compose up --build
```

**Services:**
- **API** → http://localhost:8080
- **Database** → PostgreSQL (Docker)

**Health check:**
```
GET /health
```

---

## 🔐 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and get tokens |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout and revoke refresh token |

### Protected APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Get user profile (JWT required) |

### Token Utilities

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/verify-token` | Verify JWT validity |

---

## 🛡️ Rate Limiting

Applied to `/auth/login`:
- **5 requests per minute per IP**
- Exceeding limit returns:
  - `HTTP 429 Too Many Requests`
  - `Retry-After` header

---

## 🧪 Test Authentication Flow

A shell script is provided to demonstrate a full authentication cycle:

```bash
./test-auth-flow.sh
```

**Flow covered:**
1. Register user
2. Login
3. Access protected route
4. Refresh token
5. Access protected route again
6. Logout

*Note: The script is intended for Linux/Docker environments.*

---

## 🔒 Security Notes

- ✅ RSA private key is never committed
- ✅ Refresh tokens stored securely in DB
- ✅ Passwords are never stored in plaintext
- ✅ JWT verification uses public key only
- ✅ Stateless authentication design

---

## 📄 License

MIT License

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

## 📧 Contact

For questions or support, please open an issue on GitHub.
