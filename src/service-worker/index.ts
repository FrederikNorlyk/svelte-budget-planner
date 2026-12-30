import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { self } from '$app/service-worker';

// Create a unique cache name for this deployment
const CACHE = `cache-${version}`;

// Manifest paths are relative to the configured base path.
const ASSETS: string[] = [
	...immutable.map((asset) => new URL(asset.path, self.location.href).pathname), // the Vite output
	...assets.map((asset) => new URL(asset.path, self.location.href).pathname) // everything in `static`
];

async function addFilesToCache() {
	const cache = await caches.open(CACHE);
	await cache.addAll(ASSETS);
}

self.addEventListener('install', (event) => {
	// Create a new cache and add all files to it
	event.waitUntil(addFilesToCache());
});

async function deleteOldCaches() {
	const keys = await caches.keys();
	await Promise.all(
		keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
	);
}

self.addEventListener('activate', (event) => {
	// Remove previous cached data from disk
	event.waitUntil(deleteOldCaches());
});

self.addEventListener('fetch', (event) => {
	// ignore POST requests etc

	if (event.request.method !== 'GET') return;

	async function respond() {
		const url = new URL(event.request.url);
		const cache = await caches.open(CACHE);

		// `immutable`/`assets` can always be served from the cache

		if (ASSETS.includes(url.pathname)) {
			const response = await cache.match(url.pathname);

			if (response) {
				return response;
			}
		}

		// for everything else, try the network first...

		try {
			const response = await fetch(event.request);

			if (
				response.status === 200 &&
				!response.headers.get('cache-control')?.includes('no-store')
			) {
				// ...and cache responses in the background for next time....

				void cache.put(event.request, response.clone());
			}

			return response;
		} catch (error) {
			// ...otherwise fall back to previously cached data if it exists...

			const response = await cache.match(event.request);

			if (response) {
				return response;
			}

			// ...or throw the error

			throw error;
		}
	}

	event.respondWith(respond());
});
