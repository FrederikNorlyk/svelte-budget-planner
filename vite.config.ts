// vp migrate: merged .oxlintrc.json (123ca271e57b426bb32a14099ac8c18f).
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import dotenvExpand from 'dotenv-expand';
import { loadEnv, defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig(({ mode }) => {
	if (mode === 'development') {
		const env = loadEnv(mode, process.cwd(), '');
		dotenvExpand.expand({ parsed: env });
	}

	return {
		staged: {
			'*': 'vp check --fix'
		},
		fmt: {
			useTabs: true,
			singleQuote: true,
			trailingComma: 'none',
			printWidth: 80,
			sortPackageJson: true,
			sortTailwindcss: {
				stylesheet: './src/app.css'
			},
			svelte: {},
			associations: [
				{
					files: ['*.svelte'],
					language: 'svelte'
				}
			],
			ignorePatterns: [
				'package-lock.json',
				'pnpm-lock.yaml',
				'yarn.lock',
				'/static/',
				'.idea'
			]
		},
		lint: {
			ignorePatterns: ['.agents/skills/**'],
			plugins: ['typescript', 'unicorn', 'oxc'],
			categories: {
				correctness: 'error',
				perf: 'error',
				suspicious: 'error'
			},
			env: {
				builtin: true
			},
			options: {
				denyWarnings: true,
				typeAware: true,
				typeCheck: true
			},
			rules: {
				'unicorn/prefer-add-event-listener': 'off',
				'typescript/no-extraneous-class': 'off',
				'no-underscore-dangle': 'off',
				'vite-plus/prefer-vite-plus-imports': 'error',
				'vite-plus/vitest-matcher-types': 'error'
			},
			jsPlugins: [
				{
					name: 'vite-plus',
					specifier: 'vite-plus/oxlint-plugin'
				}
			]
		},
		plugins: lazyPlugins(() => [
			tailwindcss(),
			sveltekit({
				preprocess: vitePreprocess(),
				adapter: adapter(),
				paths: { relative: false },
				experimental: {},
				tracing: { server: true }
			})
		]),
		test: {
			include: ['tests/lib/**/*.{test,spec}.{js,ts}'],
			coverage: {
				include: ['src/**'],
				exclude: ['src/routes/**']
			}
		}
	};
});
