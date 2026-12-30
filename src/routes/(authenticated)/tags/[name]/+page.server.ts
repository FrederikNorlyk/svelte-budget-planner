import { ExpenseClient } from '#lib/server/clients/ExpenseClient.ts';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const session = await event.locals.auth();
	if (!session) {
		throw redirect(303, '/');
	}

	const tagName = event.params.name;
	const expenseClient = new ExpenseClient(session.user.id);

	return {
		session,
		expenses: await expenseClient.listAllExpanded({ tag: tagName })
	};
};
