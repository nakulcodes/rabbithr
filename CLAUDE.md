# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

This is a TypeScript monorepo using Yarn workspaces and Turborepo for build orchestration. The project contains:

- **apps/api**: NestJS backend API with PostgreSQL database
- **apps/web**: Next.js frontend application with React 19
- **packages/shared**: Shared TypeScript utilities and types

## Common Development Commands

### Root-level commands (run from project root):
```bash
# Development
yarn dev              # Start all apps in development mode
yarn build           # Build all apps
yarn test            # Run all tests
yarn lint            # Lint all workspaces
yarn format          # Format all code with Prettier

# Clean build artifacts
yarn clean           # Clean all build outputs
```

### API-specific commands (run from apps/api or use yarn workspace api):
```bash
# Development
yarn dev             # Start API with hot reload
yarn start:debug     # Start with debugger attached

# Database Operations
yarn migration:generate  # Generate new migration from entity changes
yarn migration:create    # Create empty migration file
yarn migration:run      # Run pending migrations
yarn migration:revert   # Revert last migration
yarn seed:run           # Run database seeds

# Testing
yarn test            # Run unit tests
yarn test:watch      # Run tests in watch mode
yarn test:cov        # Run tests with coverage
yarn test:e2e        # Run e2e tests

# Build & Production
yarn build           # Build API for production
yarn start:prod      # Run production build
```

### Web-specific commands (run from apps/web or use yarn workspace web):
```bash
# Development
yarn dev             # Start Next.js with Turbopack

# Build & Production
yarn build           # Build for production
yarn start           # Run production build
```

## Architecture Overview

### Backend (apps/api)
- **Framework**: NestJS with modular architecture
- **Database**: PostgreSQL with TypeORM (synchronize: true for development)
- **Authentication**: JWT-based auth with @nestjs/jwt and Google OAuth with @nestjs/passport
- **API Documentation**: Swagger/OpenAPI via @nestjs/swagger
- **Configuration**: Environment-based config with @nestjs/config
- **Validation**: class-validator and class-transformer
- **Logging**: Winston logger via nest-winston
- **Testing**: Jest with supertest for e2e tests

Key directories:
- `src/modules/`: Feature modules (auth, health, patient, queue, role, service, user, visit)
  - `auth/`: Authentication with JWT/Google OAuth strategies and DTOs
  - `health/`: Health check endpoints
  - `patient/`: Patient management functionality
  - `queue/`: Queue management system
  - `role/`: Role-based access control
  - `service/`: Service management
  - `user/`: User management
  - `visit/`: Visit tracking and management
- `src/common/`: Shared utilities and cross-cutting concerns
  - `constants/`: Application constants
  - `decorators/`: Custom decorators
  - `dto/`: Common data transfer objects
  - `filters/`: Exception filters
  - `guards/`: Authentication and authorization guards
  - `helpers/`: Utility helper functions
  - `interceptors/`: Request/response interceptors
  - `logger/`: Logging configuration
  - `rbac/`: Role-based access control utilities
  - `types/`: Common type definitions
- `src/config/`: Configuration modules and validation
  - `configuration.module.ts`: Configuration module setup
  - `configuration.ts`: Environment configuration schema
  - `env.validation.ts`: Environment variable validation
- `src/db/`: Complete database layer with full entity management
  - `entities/`: TypeORM entities (13 entities: base, billing, inventory, patient, queue, record, referral-tracking, role, service, session, template, user, visit)
  - `repositories/`: Custom repositories extending BaseRepository (13 repositories matching entities)
  - `migrations/`: Database migration files
  - `seeds/`: Database seeding scripts
  - `scripts/`: Database utility scripts (migrate, seed)
  - `config/`: TypeORM configuration
  - `database.module.ts`: Database module configuration
- `src/types/`: Application-wide type definitions

### Frontend (apps/web)
- **Framework**: Next.js 15 with App Router
- **UI Components**: Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query (React Query) for server state
- **Styling**: Tailwind CSS v4 with CSS-in-JS support
- **HTTP Client**: Axios for API communication

Key directories:
- `src/app/`: Next.js app router pages and layouts
- `src/components/`: Reusable UI components
- `src/hooks/`: Custom React hooks
- `src/providers/`: Context providers and app-level configuration
- `src/lib/`: Utility functions and helpers

### Shared Package (packages/shared)
- Shared TypeScript types and interfaces
- Common validation schemas (Zod)
- Utility functions used across apps
- Built with tsup for optimal bundling

## Docker Setup

The project includes Docker Compose configuration for local development:
- PostgreSQL database on port 5432
- Redis cache on port 6379
- API service on port 3000
- Web service on port 3001

Run with: `docker-compose up`

## Testing Approach

- **Unit tests**: Jest with TypeScript support
- **E2E tests**: Supertest for API endpoints
- **Test database**: Uses separate test database configuration
- Path aliases configured: `@src/`, `@test/`

## Pre-commit Hooks

Husky and lint-staged are configured to run:
- ESLint fixes on staged TypeScript files
- Prettier formatting on all staged files
- Tests before allowing commits

## Database Architecture

### TypeORM Setup
- **Global Database Module**: DatabaseModule is globally available across all modules
- **Base Entity**: All entities extend BaseEntity (UUID primary key, timestamps, soft deletes)
- **Custom Repositories**: All repositories extend BaseRepository with common CRUD operations
- **Schema Management**: Using `synchronize: true` for development convenience
- **Isolated Structure**: Complete database layer in `src/db/` folder

### Repository Usage
Repositories are automatically injected into service constructors:
```typescript
@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}
}
```

### Environment Variables
Required database environment variables:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`

## Important Notes

- **Module Aliases**: The API uses path aliases (@src/, @db/, @test/) - ensure tsconfig paths are properly configured
- **Monorepo Management**: All package installations should be done from the root using Yarn workspaces
- **Environment Variables**: Each app has its own .env file for local development
- **Database First**: Using synchronize mode for development, production should consider migrationn