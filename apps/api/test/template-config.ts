export const config = () => ({
  // DB config
  DB_HOST: 'localhost',
  DB_PORT: 15432,
  DB_USER: 'postgres',
  DB_PASSWORD: 'postgres',
  DB_DATABASE: 'template_test',

  // Session config
  SESSION_INVALIDATION_TIME: 5,
  SESSION_EXPIRATION_TIME: 5,
});
