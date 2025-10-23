module.exports = {
  testEnvironment: 'node',
  // look for tests in src/tests so existing tests are picked up
  testMatch: ['<rootDir>/src/tests/**/*.js'],
  setupFilesAfterEnv: ['<rootDir>/src/tests/setup.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/tests/**',
    '!**/node_modules/**',
  ],
  coverageDirectory: 'coverage',
};