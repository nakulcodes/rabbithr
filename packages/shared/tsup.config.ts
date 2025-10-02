import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/client.ts'],
  sourcemap: true,
  minify: true,
  dts: true,
  format: ['esm', 'cjs'],
  external: [
    '@nestjs/*',
    '@nestjs/common',
    '@nestjs/swagger',
    '@nestjs/websockets',
    '@nestjs/microservices',
    'class-validator',
    'class-transformer',
    'reflect-metadata',
  ],
});
