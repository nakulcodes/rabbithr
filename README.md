# 🚀 Full-Stack Template

A production-ready monorepo template featuring NestJS backend and Next.js frontend with comprehensive DevOps setup.

Other products :

NutriCRM : https://nutricrm.co
## 📋 Features

### 🔧 Development Tools

- **Monorepo Setup**: Turborepo for efficient builds and caching
- **Git Hooks**: Husky with pre-commit linting and testing
- **Code Quality**: ESLint, Prettier, and TypeScript strict mode
- **Testing**: Jest with coverage reporting

### 🏗️ Backend (NestJS)

- **Database**: PostgreSQL with Drizzle ORM
- **Caching**: Redis integration
- **Authentication**: JWT-based auth ready
- **Validation**: Class-validator with global pipes
- **Documentation**: Swagger/OpenAPI auto-generation
- **Logging**: Winston structured logging
- **Security**: Helmet, CORS, rate limiting
- **Health Checks**: Comprehensive health endpoints
- **Configuration**: Environment validation with Joi

### 🎨 Frontend (Next.js)

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Context API setup
- **Type Safety**: Full TypeScript integration

### 🐳 DevOps & Deployment

- **Containerization**: Multi-stage Docker builds
- **Orchestration**: Docker Compose for development and production
- **CI/CD**: Comprehensive GitLab CI pipeline
- **Security**: Vulnerability scanning and audit checks
- **Monitoring**: Health checks and readiness probes

## 🚀 Quick Start

### Prerequisites

- Node.js 22+
- Yarn
- Docker & Docker Compose

### 1. Clone and Install

```bash
git clone <repository-url>
cd template
yarn install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Development Environment

```bash
# Start with Docker (includes PostgreSQL and Redis)
docker-compose -f docker-compose.dev.yaml up -d

# Or start services individually
yarn dev
```

### 4. Access Applications

- **API**: http://localhost:3000/api/v1
- **Frontend**: http://localhost:3001
- **API Docs**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## 📁 Project Structure

```
template/
├── apps/
│   ├── api/                    # NestJS Backend
│   │   ├── src/
│   │   │   ├── config/         # Configuration & validation
│   │   │   ├── common/         # Shared utilities
│   │   │   ├── health/         # Health check endpoints
│   │   │   ├── users/          # User module example
│   │   │   └── drizzle/        # Database layer
│   │   ├── Dockerfile          # Production Docker image
│   │   └── package.json
│   └── web/                    # Next.js Frontend
│       ├── src/
│       │   ├── app/            # App Router pages
│       │   ├── components/     # React components
│       │   └── lib/            # Utilities
│       ├── Dockerfile          # Production Docker image
│       └── package.json
├── .husky/                     # Git hooks
├── docker-compose.yaml         # Production setup
├── docker-compose.dev.yaml     # Development setup
├── .gitlab-ci.yml              # CI/CD pipeline
└── package.json                # Root package.json
```

## 🔧 Development Scripts

### Root Level

```bash
yarn dev        # Start all apps in development
yarn build      # Build all apps
yarn lint       # Lint all apps
yarn test       # Run all tests
yarn format     # Format code with Prettier
```

### API Specific

```bash
yarn workspace api start:dev       # Start API in watch mode
yarn workspace api test           # Run API tests
yarn workspace api drizzle:generate # Generate DB migrations
yarn workspace api drizzle:migrate  # Run DB migrations
```

### Web Specific

```bash
yarn workspace web dev            # Start Next.js dev server
yarn workspace web build         # Build Next.js app
yarn workspace web start         # Start production server
```

## 🐳 Docker Commands

### Development

```bash
# Start development environment
docker-compose -f docker-compose.dev.yaml up -d

# View logs
docker-compose -f docker-compose.dev.yaml logs -f

# Stop services
docker-compose -f docker-compose.dev.yaml down
```

### Production

```bash
# Build and start production environment
docker-compose up -d --build

# Scale services
docker-compose up -d --scale api=3

# Health check all services
docker-compose ps
```

## 🔒 Environment Variables

### Required Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/db
POSTGRES_PASSWORD=your-secure-password

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your-redis-password

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Application
NODE_ENV=development
API_PREFIX=/api/v1
```

### Optional Variables

```bash
# Ports
PORT=3000
API_PORT=3000
WEB_PORT=3001

# CORS
CORS_ORIGIN=http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

## 🧪 Testing

### Running Tests

```bash
# All tests
yarn test

# API tests only
yarn workspace api test

# API tests with coverage
yarn workspace api test:cov

# E2E tests
yarn workspace api test:e2e
```

### Test Structure

- **Unit Tests**: `*.spec.ts` files alongside source code
- **E2E Tests**: `/test` directory in API app
- **Coverage**: Automatically generated in `/coverage`

## 📚 API Documentation

The API documentation is automatically generated using Swagger/OpenAPI:

- **Local**: http://localhost:3000/docs
- **Features**: Interactive testing, schema definitions, authentication

### Adding Documentation

```typescript
@ApiOperation({ summary: 'Get user by ID' })
@ApiResponse({ status: 200, description: 'User found' })
@ApiParam({ name: 'id', description: 'User ID' })
```

## 🔍 Health & Monitoring

### Health Endpoints

- `GET /health` - Overall health status
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Monitoring Features

- **Structured Logging**: JSON logs with correlation IDs
- **Request Tracking**: Automatic request/response logging
- **Error Handling**: Global exception filters
- **Metrics**: Performance and business metrics ready

## 🚢 Deployment

### GitLab CI/CD

The pipeline includes:

1. **Test Stage**: Linting, type checking, unit tests
2. **Security Stage**: Vulnerability scanning
3. **Build Stage**: Docker image creation
4. **Deploy Stage**: Automated deployment

### Manual Deployment

```bash
# Build production images
docker-compose -f docker-compose.yaml build

# Deploy to production
docker-compose -f docker-compose.yaml up -d
```

## 🛠️ Customization

### Adding New Features

1. **Backend**: Generate NestJS modules with `nest g module feature-name`
2. **Frontend**: Create components in `/src/components`
3. **Database**: Add schema in `/src/drizzle/schema.ts`

### Configuration

- **Environment**: Update `/src/config/env.validation.ts`
- **Database**: Modify Drizzle schema and run migrations
- **Docker**: Adjust Dockerfiles for custom requirements

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Database Connection Issues**

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View database logs
docker-compose logs postgres
```

**Port Conflicts**

```bash
# Check what's running on ports
lsof -i :3000
lsof -i :3001
```

**Build Failures**

```bash
# Clean and rebuild
yarn clean
rm -rf node_modules
yarn install
yarn build
```

### Getting Help

- Check the [Issues](link-to-issues) page
- Review logs: `docker-compose logs`
- Verify environment variables are set correctly
