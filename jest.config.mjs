import presets from 'jest-preset-angular/presets/index.js';

const { createCjsPreset } = presets;

export default {
  ...createCjsPreset(),
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testEnvironment: 'jsdom',
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/main.ts',
    '!src/**/*.config.ts',
    '!src/**/*.routes.ts',
    '!src/**/*.spec.ts',
    '!src/environments/**',
  ],
  coverageThreshold: {
    global: { branches: 80, functions: 80, lines: 80, statements: 80 },
  },
  coverageReporters: ['text', 'text-summary', 'html', 'json-summary'],
};
