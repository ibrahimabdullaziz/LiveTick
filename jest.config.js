/** @type {import('jest').Config} */
export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': ['ts-jest', { useESM: true }],
  },
  // The project is ESM ("type": "module"), so .ts files are loaded as ESM.
  extensionsToTreatAsEsm: ['.ts'],
  // Imports end in `.js` (ESM rule), but the file on disk is `.ts`.
  // Strip the `.js` so Jest's resolver can find the source file.
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testEnvironment: 'node',
};
