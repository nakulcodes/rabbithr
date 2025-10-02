/** @type {import('next').NextConfig} */
const nextConfig = {
  // See https://lucide.dev/guide/packages/lucide-react#nextjs-example

  // Turbopack optimizations
  experimental: {
    // Turbopack-specific optimizations
    turbo: {
      // Optimize module resolution for faster builds
      resolveExtensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
    },
  },

  // Compiler optimizations (works with both webpack and Turbopack)
  compiler: {
    // Remove console logs in production but keep in development
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Image optimization
  images: {
    // Optimize image loading
    formats: ['image/webp', 'image/avif'],
  },

  // Webpack configuration
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      // Ignore NestJS packages on client-side builds
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp:
            /^@nestjs\/(swagger|mapped-types|core|websockets|microservices)$/,
        }),
        new webpack.IgnorePlugin({
          resourceRegExp: /^class-transformer(\/storage)?$/,
        }),
        new webpack.IgnorePlugin({
          resourceRegExp: /^class-validator$/,
        }),
      );

      // Add fallbacks for node modules
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

export default nextConfig;
