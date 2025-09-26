# 🚀 NestJS Microservices Starter

Project ini adalah **arsitektur microservices penuh** berbasis **NestJS** dengan implementasi:

- **Auth Service** → Registrasi, login, JWT **RS256**
- **User Service** → Manajemen user, implementasi **Outbox Pattern**
- **Email Service** → Kirim email (welcome email, notifikasi user)
- **RabbitMQ** → Message broker antar service
- **PostgreSQL** → Database untuk Auth & User service
- **Docker Compose** → Orkestrasi service & dependency
- **Shared Contracts** → Folder untuk **public/private keys** dan kontrak antar service
- **Postman Collection** → Contoh request untuk testing
- **Global Response Format** → Konsisten di REST API

---

## 📂 Struktur Project

```
.
├── auth-service/         # Layanan Auth (JWT RS256)
├── user-service/         # Layanan User + Outbox Pattern
├── email-service/        # Layanan Email (listener event RabbitMQ)
├── shared-contracts/
│   └── keys/
│       ├── private.pem   # RSA private key untuk JWT
│       └── public.pem    # RSA public key untuk verifikasi JWT
├── docker-compose.yml    # Orkestrasi semua service
├── postman-collection.json
└── README.md
```

---

## ⚡ Teknologi yang Digunakan

- [NestJS](https://nestjs.com) (Framework utama)
- [TypeORM](https://typeorm.io) (ORM dengan PostgreSQL)
- [GraphQL](https://graphql.org) (API untuk query)
- [REST API](https://developer.mozilla.org/en-US/docs/Glossary/REST) (Auth & User service)
- [RabbitMQ](https://www.rabbitmq.com/) (Event-driven communication)
- [Nodemailer](https://nodemailer.com/) (Email service)
- [Docker Compose](https://docs.docker.com/compose/) (Deployment & orchestration)
- [JWT (HS256)](https://jwt.io) (Autentikasi dengan public/private key)

---

## 🔑 JWT Keys

Project sudah menyertakan contoh **RSA keypair**:

- `shared-contracts/keys/private.pem`
- `shared-contracts/keys/public.pem`

⚠️ Untuk production, **generate key baru**:

```bash
openssl genrsa -out private.pem 2048
openssl rsa -in private.pem -pubout -out public.pem
```

---

## 🐳 Cara Menjalankan (Docker Compose)

1. Clone repository
2. Jalankan:

```bash
docker-compose up --build
```

3. Service yang berjalan:
   - **Auth Service** → `http://localhost:3001`
   - **User Service** → `http://localhost:3002`
   - **Email Service** → `http://localhost:3003`
   - **RabbitMQ Management** → `http://localhost:15672` (user: guest / guest)
   - **Postgres DB** → `localhost:5432`

---

## 📮 Postman Collection

File: `postman-collection.json`

Contoh request:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/:id`
- `GraphQL` → `http://localhost:3002/graphql`

---

## 📨 Outbox Pattern (User Service)

- Event `user.created` disimpan dulu di tabel `outbox_events`
- Cron job (`*/10 * * * * *`) akan publish ke RabbitMQ
- Email Service mendengar event dan mengirimkan email

Flow:
```
User Register → UserService.save() → Insert ke Outbox → Cron publish → RabbitMQ → EmailService → Kirim Email
```

---

## 📧 Email Service

- Mendengarkan event `user.created`
- Mengirimkan welcome email ke user baru
- Config SMTP melalui ENV:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

## 🔥 Fitur Utama

- ✅ Autentikasi JWT HS256
- ✅ Register + Validasi email unik
- ✅ Global Response Format `{ statusCode, message, data }`
- ✅ Outbox Pattern untuk event-driven reliability
- ✅ Microservices penuh via RabbitMQ
- ✅ Docker Compose untuk sekali jalan
- ✅ GraphQL + REST API support
- ✅ Postman Collection siap pakai
- ✅ Email Service untuk notifikasi

---

## 📌 Next Step (Exploration)

- Tambah **API Gateway** (BFF)
- Tambah **Monitoring & Logging** (Grafana, Prometheus)
- Tambah **CI/CD pipeline**
- Scale horizontal (multiple instances per service)

---

👉 Dengan ini kamu bisa langsung:  

```bash
docker-compose up -d
docker-compose down -v
```

lalu test pakai **Postman collection** 🚀  
