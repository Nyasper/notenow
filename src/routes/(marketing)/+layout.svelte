<script lang="ts">
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import type { LayoutProps } from './$types';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import type { Session, User } from 'better-auth';

	let { children, data }: LayoutProps = $props();

	const menuItems = [
		{
			path: '/',
			label: 'Home'
		},
		{
			path: '/about',
			label: 'About'
		},
		{
			path: '/blog',
			label: 'Blog'
		},
		{
			path: '/faq',
			label: 'FAQ'
		},
		{
			path: '/pricing',
			label: 'Pricing'
		}
	];

	let session: { user: User; session: Session } | null = $state(null);
	onMount(async () => {
		const res = await fetch('/api/get-session');
		const _session = await res.json();
		session = _session;
	});
</script>

<header class="bg-base-100 py-4">
	<div class="container mx-auto flex items-center justify-between">
		<h1 class="text-2xl font-bold">
			<a class="flex items-center no-underline" href="/"
				><NotebookPen /> <span class="ms-2">NoteNow</span></a
			>
		</h1>
		<nav>
			<ul class="menu menu-horizontal items-center space-x-4">
				{#each menuItems as menuItem}
					<li>
						<a
							href={menuItem.path}
							class={[
								'rounded-md hover:underline',
								page.url.pathname === menuItem.path && 'bg-base-300'
							]}>{menuItem.label}</a
						>
					</li>
				{/each}

				<li>
					{#if session}
						<a href="/app" class="btn rounded-md bg-orange-600 text-white">Dashboard</a>
					{:else}
						<a href="/signin" class="btn btn-primary rounded-md">Login</a>
					{/if}
				</li>
			</ul>
		</nav>
	</div>
</header>

{@render children()}
