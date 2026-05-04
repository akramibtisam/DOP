module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'cognitive-complexity'],
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module'
  },
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  rules: {
    complexity: ['warn', 1],
    'cognitive-complexity/cognitive-complexity': ['warn', 1]
  }
};