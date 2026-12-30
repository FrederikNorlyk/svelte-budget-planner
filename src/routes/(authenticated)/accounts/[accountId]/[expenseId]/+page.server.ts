import type { Expense } from '#lib/models/Expense.ts';
import { ExpenseClient } from '#lib/server/clients/ExpenseClient.ts';
import { PaymentDateClient } from '#lib/server/clients/PaymentDateClient.ts';
import { SettingsClient } from '#lib/server/clients/SettingsClient.ts';
import PaymentDateValidationUtil from '#lib/util/PaymentDateValidationUtil.ts';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const session = await event.locals.auth();

	if (!session) {
		throw redirect(303, '/');
	}

	const expenseClient = new ExpenseClient(session.user.id);
	const id = +event.params.expenseId;

	if (Number.isNaN(id)) {
		throw redirect(303, '/accounts/' + event.params.accountId);
	}

	let expense: Expense | null = null;

	if (id !== 0) {
		const expenses = await expenseClient.listAllExpanded({ ids: [id] });

		if (expenses.length === 0) {
			throw redirect(303, '/accounts/' + event.params.accountId);
		}

		expense = expenses[0];
	}

	return {
		session,
		expense: expense,
		tags: await expenseClient.listAllTags()
	};
};

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		const session = await locals.auth();

		if (!session) {
			throw redirect(303, '/');
		}

		const data = await request.formData();
		const nameValue = data.get('name');
		const name = typeof nameValue === 'string' ? nameValue : null;
		const amountValue = data.get('amount');
		const amount = typeof amountValue === 'string' ? Number(amountValue) : NaN;
		const isEnabled = !!data.get('isEnabled');
		const isShared = data.get('isShared') == 'true';
		const months = data.getAll('month').map((value) => {
			if (typeof value !== 'string' || value.trim() === '') {
				return Number.NaN;
			}

			return Number(value);
		});

		if (name == null || amount == 0 || Number.isNaN(amount)) {
			return fail(400, { error: 'expense.error.requiredFields' });
		}

		if (!PaymentDateValidationUtil.validateCombination(months)) {
			return fail(400, { error: 'expense.error.invalidCombinationOfMonths' });
		}

		const id = +params.expenseId;
		const accountId = +params.accountId;

		const userIds = [session.user.id];
		if (isShared) {
			const settingsClient = new SettingsClient(session.user.id);
			const setting = await settingsClient.getForCurrentUser();

			const partnerId = setting.partnerId;
			if (partnerId != null) {
				userIds.push(partnerId);
			}
		}

		const tagValue = data.get('tag');
		const tag = typeof tagValue === 'string' ? tagValue.trim() : null;

		const expenseClient = new ExpenseClient(session.user.id);

		let newExpense: Expense;
		if (id == 0) {
			newExpense = await expenseClient.create({
				userIds: userIds,
				name: name,
				amount: amount,
				accountId: accountId,
				isEnabled: isEnabled,
				isShared: isShared,
				tag: tag
			});
		} else {
			newExpense = await expenseClient.update(id, {
				userIds: userIds,
				name: name,
				amount: amount,
				accountId: accountId,
				isEnabled: isEnabled,
				isShared: isShared,
				tag: tag
			});
		}

		const paymentDateClient = new PaymentDateClient(session.user.id);

		if (id != 0) {
			await paymentDateClient.deleteAllBelongingTo(id);
		}

		const paymentDateCreationFailed = await months.reduce(
			async (previousCreationFailed, month) => {
				if (await previousCreationFailed) {
					return true;
				}

				const createdPaymentDate = await paymentDateClient.create({
					userIds: userIds,
					expenseId: newExpense.id,
					month
				});

				return createdPaymentDate == null;
			},
			Promise.resolve(false)
		);

		if (paymentDateCreationFailed) {
			return fail(400, { error: 'Could not create payment date' });
		}

		throw redirect(303, '/accounts/' + params.accountId);
	},

	delete: async ({ params, locals }) => {
		const session = await locals.auth();

		if (!session) {
			throw redirect(303, '/');
		}

		const client = new ExpenseClient(session.user.id);
		const id = +params.expenseId;
		const result = await client.delete(id);

		if (result.getError() != null) {
			return fail(400, { error: result.getError() });
		}

		throw redirect(303, '/accounts/' + params.accountId);
	}
};
