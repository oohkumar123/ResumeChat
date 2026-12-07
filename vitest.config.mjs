export default { resolve: { alias: { '@': new URL('.', import.meta.url).pathname } }, test: { include: ['tests/**/*.test.ts'], coverage: { include: ['lib/**/*.ts'] } } };
