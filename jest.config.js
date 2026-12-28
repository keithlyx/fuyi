module.exports = {
  preset: '@react-native/jest-preset',
  testMatch: ['<rootDir>/__tests__/**/*.test.{ts,tsx,js,jsx}'],
  collectCoverageFrom: [
    'App.tsx',
    'src/**/*.{ts,tsx}',
    'spike/**/*.{ts,tsx}',
    '!spike/diagnostics/buildInfo.json',
  ],
};
