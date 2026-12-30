import { Month } from '#lib/enums/Month.ts';
import { Account } from '#lib/models/Account.ts';
import { Expense } from '#lib/models/Expense.ts';
import { PaymentDate } from '#lib/models/PaymentDate.ts';
import { describe, expect, test } from 'vite-plus/test';

describe('Tests for the Account model', () => {
	describe('Test for monthlyAmount', () => {
		test('Various expenses', () => {
			const account = new Account({
				id: 1,
				name: 'Test',
				userIds: ['user1'],
				expenses: [
					createExpense(100, []),
					createExpense(1200, [Month.MARCH]),
					createExpense(600, [Month.JANUARY, Month.JULY])
				]
			});

			expect(account.monthlyAmount).toBe(300);
		});

		test('Disabled expenses are not included', () => {
			const account = new Account({
				id: 1,
				name: 'Test',
				userIds: ['user1'],
				expenses: [createExpense(100, [], false)]
			});

			expect(account.monthlyAmount).toBe(0);
		});
	});
});

function createExpense(
	amount: number,
	months: Month[],
	isEnabled: boolean = true
) {
	const expense = new Expense({
		id: 0,
		name: 'Test',
		amount: amount,
		tag: 'tag',
		accountId: 0,
		isEnabled: isEnabled,
		isShared: false,
		userIds: ['user1']
	});

	for (let i = 0; i < months.length; i++) {
		expense.addPaymentDate(
			new PaymentDate({
				id: 0,
				expenseId: expense.id,
				month: months[i],
				userIds: ['user1']
			})
		);
	}

	return expense;
}
