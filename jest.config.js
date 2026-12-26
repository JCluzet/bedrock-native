/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/tools/jest.setup.js'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!**/*.d.ts'],
  coverageThreshold: { global: { branches: 75, functions: 80, lines: 85, statements: 85 } },
  clearMocks: true,
  restoreMocks: true,
};
