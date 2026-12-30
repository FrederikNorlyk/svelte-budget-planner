import { AccountClient } from '#lib/server/clients/AccountClient.ts';
import { SettingsClient } from '#lib/server/clients/SettingsClient.ts';
import { redirect } from '@sveltejs/kit';
import type { Account } from '#lib/models/Account.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const session = await event.locals.auth();
	if (!session) {
		throw redirect(303, '/');
	}

	const id = +event.params.accountId;
	let account: Account | null = null;

	if (id !== 0) {
		const accountClient = new AccountClient(session.user.id);

		account = await accountClient.getById(id);
	}

	return {
		account
	};
};

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		const data = await request.formData();
		const nameValue = data.get('name');
		const name = typeof nameValue === 'string' ? nameValue : null;
		const isShared = data.get('shared') == 'on';

		if (name == null || name.trim().length == 0) {
			return {
				error: 'Name is required'
			};
		}

		const session = await locals.auth();

		if (!session) {
			throw redirect(303, '/');
		}

		const id = +params.accountId;
		const client = new AccountClient(session.user.id);

		const userIds = [session.user.id];
		if (isShared) {
			const settingsClient = new SettingsClient(session.user.id);
			const setting = await settingsClient.getForCurrentUser();

			const partnerId = setting.partnerId;
			if (partnerId != null) {
				userIds.push(partnerId);
			}
		}

		if (id == 0) {
			await client.create({ name: name, userIds: userIds });
		} else {
			await client.update(id, { name: name, userIds: userIds });
		}

		throw redirect(303, '/accounts');
	},

	delete: async ({ params, locals }) => {
		const session = await locals.auth();

		if (!session) {
			throw redirect(303, '/');
		}

		const client = new AccountClient(session.user.id);
		const id = +params.accountId;
		const result = await client.delete(id);

		if (result.getError() != null) {
			return {
				error: result.getError()
			};
		}

		throw redirect(303, '/accounts');
	}
};
