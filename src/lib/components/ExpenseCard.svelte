<script lang="ts">
	import type { Expense } from '#lib/models/Expense.ts';
	import { AmountUtil } from '#lib/util/AmountUtil.ts';
	import { AccountBalanceUtil } from '#lib/util/AccountBalanceUtil.ts';
	import { DateUtil } from '#lib/util/DateUtil.ts';
	import { _ } from 'svelte-i18n';
	import { resolve } from '$app/paths';

	interface Props {
		expense: Expense;
	}

	const { expense }: Props = $props();

	const accountBalanceUtil = new AccountBalanceUtil();
	const nextPaymentDate = $derived(
		accountBalanceUtil.getNextPaymentDateForExpense(expense)
	);
	const monthlyAmount = $derived(expense.monthlyAmount);
	const amount = $derived(
		expense.isShared ? expense.amount / 2 : expense.amount
	);

	const paymentFrequency = $derived.by(() => {
		const numberOfPaymentDates = expense.paymentDates.length;

		switch (numberOfPaymentDates) {
			case 1:
				return $_('paid.yearly');
			case 2:
				return $_('paid.halfYearly');
			case 4:
				return $_('paid.quarterly');
			case 12:
			case 0:
				return $_('paid.monthly');
			default:
				return $_('paid.custom', { values: { times: numberOfPaymentDates } });
		}
	});
</script>

<a
	class={[
		'card-primary clickable grid grid-cols-2 gap-2 p-5',
		{ 'opacity-60': !expense.isEnabled }
	]}
	href={resolve('/(authenticated)/accounts/[accountId]/[expenseId]', {
		accountId: String(expense.accountId),
		expenseId: String(expense.id)
	})}
>
	<p class="text-xl">{expense.name}</p>
	<div class="text-neutral text-right">
		<p>{paymentFrequency}</p>
		<p>
			{#if !expense.isEnabled}
				{$_('expense.inactive')}
			{:else if nextPaymentDate != null}
				{$_('nextPayment')}: {DateUtil.localizeLongerFormat(nextPaymentDate)}
			{/if}
		</p>
	</div>
	<div class="col-span-2">
		<p class="inline-block text-2xl">{AmountUtil.localizeDecimal(amount)}</p>
		{#if expense.isMonthlyExpense}
			<small class="text-neutral">/{$_('month')}</small>
		{:else}
			<small class="text-neutral">
				{AmountUtil.localizeDecimal(monthlyAmount)}/{$_('month')}
			</small>
		{/if}
	</div>
</a>
