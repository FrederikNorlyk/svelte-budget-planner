<script lang="ts">
	import CircleArrowRight from '@lucide/svelte/icons/circle-arrow-right';
	import type { Account } from '#lib/models/Account.ts';
	import { AmountUtil } from '#lib/util/AmountUtil.ts';
	import { _ } from 'svelte-i18n';
	import { resolve } from '$app/paths';

	interface Props {
		account: Account;
	}

	const { account }: Props = $props();
</script>

<a
	class="card-primary clickable group p-10"
	href={resolve('/(authenticated)/accounts/[accountId]', {
		accountId: String(account.id)
	})}
	aria-label="Open the account {account.name}"
>
	<div class="flex">
		<h2 class="grow text-2xl text-surface-contrast-100-900">{account.name}</h2>

		<CircleArrowRight
			class="ml-2 h-8 w-8 flex-none text-primary-400-600 group-hover:text-primary-600-400"
		/>
	</div>

	<div class="flex flex-wrap">
		<p class="text-4xl font-bold text-surface-contrast-100-900">
			{AmountUtil.localizeInteger(account.monthlyAmount)}
		</p>
		<p class="text-neutral mt-auto">/{$_('month')}</p>
	</div>
</a>
