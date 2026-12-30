// See https://kit.svelte.dev/docs/types#app

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface Platform {}
		interface Locals {
			auth: () => Promise<{ user: { id: string } } | null>;
		}
	}
}

export type AuthSession = NonNullable<Awaited<ReturnType<App.Locals['auth']>>>;
