import { AccountClient } from '#lib/server/clients/AccountClient.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
	const session = await event.locals.auth();
	if (session == null) {
		throw new Error('Invalid session');
	}

	const accountClient = new AccountClient(session.user.id);

	const id = +event.params.accountId;
	if (id === 0 || Number.isNaN(id)) {
		return {
			title: '',
			details: ''
		};
	}

	const account = await accountClient.getById(id);
	if (account == null) {
		throw new Error('Could not get account #' + id);
	}

	return {
		title: 'accountBalance.title',
		titleParams: { account: account.name },
		details: 'accountBalance.details',
		backHref: '.'
	};
};
