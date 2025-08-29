# Fullmakt - Power of Attorney Management System

A comprehensive web application for creating, managing, and verifying Power of Attorney documents in Sweden. Built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Features

- **Create Power of Attorney**: Principals can create and sign PoA documents with BankID integration (mock)
- **Agent Acknowledgment**: Agents can acknowledge PoA documents with BankID (mock)
- **Public Verification**: Third parties can verify PoA status and authenticity
- **Revocation**: Principals can revoke PoA documents instantly
- **Audit Trail**: Complete event logging for all actions
- **Swedish Integration**: Personnummer validation and BankID mock integration
- **Responsive Design**: Clean, accessible UI built with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT tokens
- **Validation**: Zod schema validation
- **UI Components**: Headless UI, Heroicons

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:Osten338/Fullmakt.git
   cd Fullmakt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/fullmakt"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   NEXTAUTH_SECRET="your-nextauth-secret-change-in-production"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`

## Usage

### For Principals

1. **Create a Power of Attorney**
   - Navigate to `/poa/new`
   - Fill in principal and agent information
   - Define scope of authority
   - Set validity period
   - Create draft

2. **Sign the Document**
   - Use the mock BankID signing process
   - Document becomes active
   - Receive verification and revocation links

3. **Manage POAs**
   - View all created POAs
   - Copy verification links for third parties
   - Revoke POAs when needed

### For Agents

1. **Acknowledge a Power of Attorney**
   - Navigate to `/poa/acknowledge`
   - Enter POA ID and your personnummer
   - Review document details
   - Acknowledge with mock BankID

### For Third Parties

1. **Verify a Power of Attorney**
   - Use the verification link provided by the principal
   - View document status, scope, and validity
   - Check document hash for authenticity

## API Endpoints

### POA Management
- `POST /api/poa` - Create new POA
- `GET /api/poa` - List POAs for authenticated user
- `GET /api/poa/:id` - Get specific POA

### BankID Mock Operations
- `POST /api/poa/:id/mock-principal-sign` - Simulate principal signing
- `POST /api/poa/:id/mock-agent-ack` - Simulate agent acknowledgment
- `POST /api/poa/:id/revoke` - Revoke POA

### Public Verification
- `GET /api/verify/:token` - Verify POA with public token
- `POST /api/revoke/:token` - Revoke POA with token

## Database Schema

### Users
- `id` (UUID, primary key)
- `email` (unique)
- `role` (PRINCIPAL | AGENT | ADMIN)
- `created_at`

### POA (Power of Attorney)
- `id` (UUID, primary key)
- `principal_user_id` (foreign key)
- `principal_personnummer`
- `agent_personnummer`
- `agent_full_name`
- `scope_json` (JSONB)
- `valid_from` (timestamp)
- `valid_to` (timestamp, nullable)
- `status` (DRAFT | ACTIVE | REVOKED | EXPIRED)
- `doc_hash` (SHA256 hash)
- `created_at`, `updated_at`

### POA Events (Audit Log)
- `id` (UUID, primary key)
- `poa_id` (foreign key)
- `type` (event type)
- `meta` (JSONB)
- `created_at`

### POA Tokens
- `id` (UUID, primary key)
- `poa_id` (foreign key)
- `type` (VERIFY | REVOKE)
- `token` (unique, random slug)
- `created_at`

## BankID Integration (Mock)

The application includes mock BankID modals for:
- **Principal Signing**: Simulates BankID Sign for document creation
- **Agent Acknowledgment**: Simulates BankID Auth/Sign for acknowledgment
- **Revocation**: Simulates BankID confirmation for revocation

In production, these would integrate with the actual BankID API.

## Personnummer Validation

The application includes Swedish personal identity number validation:
- Format validation (YYYYMMDD-XXXX)
- Basic checksum validation
- Masking for public display

## Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Server-side validation with Zod
- Input sanitization
- Audit logging for all actions
- Secure token generation for verification/revocation

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
```

### Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── poa/               # POA-related pages
│   ├── verify/            # Verification pages
│   ├── revoke/            # Revocation pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # Reusable components
├── lib/                   # Utility functions
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database connection
│   ├── types.ts          # TypeScript types
│   └── utils.ts          # General utilities
├── prisma/               # Database schema
└── public/               # Static assets
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support or questions, please open an issue on GitHub.
