# Bearfoot Backoffice

A modern full-stack backoffice application built with Next.js App Router, React, and Prisma, featuring a custom JWT authentication system and AWS S3 integration.

## 🚀 Tech Stack

### Core Framework
- **[Next.js](https://nextjs.org/) (v16.2.0)** - React framework using the App Router (`app/` directory).
- **[React](https://react.dev/) (v19.2.3)** - Library for web and native user interfaces.
- **[TypeScript](https://www.typescriptlang.org/) (v5.9.3)** - For type-safe development.

### Styling
- **[Tailwind CSS](https://tailwindcss.com/) (v4.1.18)** - Utility-first CSS framework for rapid UI development.

### Database & ORM
- **[Prisma](https://www.prisma.io/) (v6.19.2)** - Next-generation Node.js and TypeScript ORM for database interaction.

### Authentication & Security
- **[JWT `jsonwebtoken`](https://github.com/auth0/node-jsonwebtoken) (v9.0.3)** - Secure token-based authentication.
- **[`bcryptjs`](https://github.com/dcodeIO/bcrypt.js) (v2.4.3)** - Password hashing for secure credential storage.

### Cloud & External Services
- **[AWS S3](https://aws.amazon.com/s3/) (`@aws-sdk/client-s3` v3.980.0)** - Object storage for managing file and image uploads.

### Utilities
- **[Zod](https://zod.dev/) (v3.25.76)** - TypeScript-first schema declaration and validation.
- **[UUID](https://github.com/uuidjs/uuid) (v13.0.0)** - For generating unique identifiers.

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v20 or newer recommended)
- Database (Ensure you have your database URL configured)

### Installation

1. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

2. Set up environment variables:
   Create a `.env` file in the root directory and configure your environment variables (Database URL, JWT Secret, AWS Credentials, etc.).

3. Set up the Database:
   ```bash
   # Push schema to the database
   npx prisma db push
   
   # Or run migrations
   npx prisma migrate dev
   
   # Seed the database (if applicable)
   npm run prisma:seed # Or: npx tsx prisma/seed.ts
   ```

### Running the Application

Start the development server:
```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build for Production
```bash
npm run build
npm run start
```