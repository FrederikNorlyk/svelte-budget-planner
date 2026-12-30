import { resolve } from '$app/paths';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async (event) => {
	const tagName = event.params.name;

	return {
		title: tagName,
		details: 'tagView.details',
		backHref: resolve('/')
	};
};
