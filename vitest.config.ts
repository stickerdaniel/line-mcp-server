import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		include: ['test/**/*.test.ts'],
		// Tests never reach LINE; each test gets its own temporary state root.
		environment: 'node',
		pool: 'forks',
		globalSetup: ['test/warm-powershell.ts', 'test/port-claims.ts'],
		testTimeout: 15_000
	}
});
