import baseConfig from './jest.config.js';

/** @type {import('jest').Config} */
export default {
  ...baseConfig,
  roots: ['<rootDir>/test'],
  testRegex: '.*\\.e2e-spec\\.ts$',
};
