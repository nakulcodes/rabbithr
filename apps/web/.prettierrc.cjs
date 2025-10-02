module.exports = {
  ...require('../../.prettierrc.cjs'),
  // Web-specific overrides
  printWidth: 80, // Standard for frontend code
  plugins: ['prettier-plugin-tailwindcss'], // Format Tailwind classes
};
