module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.js', '**/__tests__/**/*.mjs', '**/*.test.js'],
  moduleFileExtensions: ['js', 'mjs', 'cjs', 'json'],
  // Widgets are ES modules; Babel isn't used, so no transform is needed.
  transform: {},
  collectCoverageFrom: [
    'widgets/**/*.js',
    '!**/*.test.js',
    '!node_modules/**'
  ]
};
