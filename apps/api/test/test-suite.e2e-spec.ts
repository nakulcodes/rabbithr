import { INestApplication } from '@nestjs/common';
import { TestUtils, TestContext } from './utils/test-utils';

// Import all API test suites
import './api/auth.e2e-spec';
import './api/users.e2e-spec';
import './api/patients.e2e-spec';
import './api/queue.e2e-spec';

describe('Complete API Test Suite', () => {
  let context: TestContext;
  let app: INestApplication;

  beforeAll(async () => {
    console.log('🚀 Starting Complete API Test Suite...');
    context = await TestUtils.setupTestApp();
    app = context.app;
    console.log('✅ Test application setup complete');
  });

  afterAll(async () => {
    console.log('🧹 Cleaning up test suite...');
    await TestUtils.teardownTestApp(context);
    console.log('✅ Test cleanup complete');
  });

  it('should have all required modules loaded', () => {
    expect(app).toBeDefined();
    expect(context.userRepository).toBeDefined();
    expect(context.patientRepository).toBeDefined();
    expect(context.queueRepository).toBeDefined();
    expect(context.roleRepository).toBeDefined();
    expect(context.jwtService).toBeDefined();
  });

  it('should be able to connect to database', async () => {
    // Test database connection by creating and querying a simple entity
    const roleCount = await context.roleRepository.count();
    expect(typeof roleCount).toBe('number');
  });
});
