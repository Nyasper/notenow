<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';
	import { applyAction, enhance } from '$app/forms';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import Plus from '@lucide/svelte/icons/plus';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import Sun from '@lucide/svelte/icons/sun';
	import { page } from '$app/state';
	import { toast, Toaster } from 'svelte-sonner';
	import { handlePopoverLink } from '$lib/utils';
	import PushStateModal from './pushStateModal.svelte';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	let selectedWorkspaceID = $derived(
		page.route.id === '/(app)/(workspace)/w/[wid]' && page.params.wid
	);
</script>

<div class="flex h-svh flex-col">
	<div class="navbar bg-base-100 border-b-base-300 border-b px-4 shadow-sm">
		<div class="flex flex-1 items-center gap-4">
			<a class="flex items-center no-underline" href="/app"
				><NotebookPen /> <span class="ms-2">NoteNow</span></a
			>
			<div class="">
				<!-- TO POPULATE -->
				<ul class="menu menu-horizontal space-x-2 p-0">
					{@render workspacesSubmenu()}
					{@render pagesSubmenu()}
					{@render createPageButton()}
				</ul>
			</div>
		</div>
		<div class="flex flex-1 justify-end gap-2">
			<label class="swap swap-rotate me-3">
				<!-- this hidden checkbox controls the state -->
				<input type="checkbox" class="theme-controller" value="synthwave" />

				<!-- sun icon -->
				<Sun class="swap-off" />

				<MoonIcon class="swap-on" />
			</label>
			<input
				type="text"
				placeholder="Search"
				class="input input-bordered w-24 rounded-md md:w-auto"
			/>
			<div class="dropdown dropdown-end">
				<div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar">
					<div class="w-10 rounded-full">
						<!-- TO POPULATE -->
						<img alt="" src={data.user?.image} />
					</div>
				</div>
				<!-- dropdown dropdown-right menu rounded-box bg-base-100 border-base-300 -ms-1 w-52 animate-none! rounded-md
			border-1 shadow-md transition-none! -->
				<div tabindex="0" role="menu" class="menu menu-md dropdown-content dropdown-menu">
					<ul>
						<li>
							<a href="#a" class="rounded-md">Profile</a>
						</li>
						<li><a href="#a" class="rounded-md">Settings</a></li>
					</ul>
					<form
						method="POST"
						action="/app?/logout"
						use:enhance={() => {
							return ({ result }) => {
								if (result.type === 'failure') {
									toast.error('An error has occurred');
								} else {
									applyAction(result);
								}
							};
						}}
					>
						<button
							class="btn btn-sm mt-2 w-full cursor-pointer rounded-md bg-red-700 text-white"
							type="submit">Signout</button
						>
					</form>
				</div>
			</div>
		</div>
	</div>

	<!-- Page content here -->
	<div class=" w-full flex-1 overflow-y-hidden">
		{@render children()}
	</div>
</div>

<Toaster />

<svelte:head>
	<title>{page.data.title ? `${page.data.title} | NoteNow` : 'NoteNow'}</title>
	<meta
		property="og:title"
		content={page.data.title ? `${page.data.title} | NoteNow` : 'NoteNow'}
	/>
	{#if page.data.description}
		<meta property="og:description" content={page.data.description} />
		<meta name="description" content={page.data.description} />
	{/if}
</svelte:head>

<PushStateModal />

{#snippet workspacesSubmenu()}
	<li>
		<button
			class="btn btn-md btn-ghost rounded-md px-2 font-normal"
			popovertarget="popover-1"
			style="anchor-name:--anchor-1"
		>
			Workspaces
			<ChevronDown size="18" />
		</button>
		<ul
			class="dropdown dropdown-start menu menu-md dropdown-content dropdown-menu min-w-75!"
			popover
			id="popover-1"
			style="position-anchor:--anchor-1"
		>
			{#each data.workspace || [] as workspace}
				<li>
					<a
						href="/w/{workspace.id}"
						class="rounded-md"
						onclick={(e) => {
							(e.currentTarget.closest('[popover]') as HTMLElement)?.hidePopover();
						}}
					>
						<div class="avatar avatar-placeholder">
							<div class="w-10 rounded-md bg-blue-700">
								<span class="text-lg text-white">{workspace.name[0].toUpperCase()}</span>
							</div>
						</div>
						<p>{workspace.name}</p>
						{#if selectedWorkspaceID === workspace.id}
							<div class="badge badge-sm rounded-lg">Current</div>
						{/if}
					</a>
				</li>
			{:else}
				<li class="mx-1">No Workspaces Yet</li>
			{/each}
			<li>
				<a
					href="/new"
					class="btn btn-sm bg-base-300 mt-3 w-full rounded-md"
					onclick={handlePopoverLink('newWorkspace')}
				>
					<Plus size={16} />
					New Workspace</a
				>
			</li>
		</ul>
	</li>
{/snippet}

{#snippet pagesSubmenu()}
	<li>
		<button
			class="btn btn-md btn-ghost rounded-md px-2 font-normal"
			popovertarget="popover-2"
			style="anchor-name:--anchor-2"
		>
			Pages
			<ChevronDown size="18" />
		</button>
		<ul
			class="dropdown dropdown-start menu menu-md dropdown-content dropdown-menu min-w-75!"
			popover
			id="popover-2"
			style="position-anchor:--anchor-2"
		>
			{#each data.recentPages || [] as page}
				<li>
					<a
						class="items-start rounded-md"
						href="/p/{page.id}"
						onclick={(e) => {
							(e.currentTarget.closest('[popover]') as HTMLElement)?.hidePopover();
						}}
					>
						<StickyNote size="22" class="me-1 mt-1" />
						<div>
							<span class="block text-[16px]">{page.title}</span>
							<span class="text-xs italic"><span>Workspace:</span> {page.workspaces}</span>
						</div>
					</a>
				</li>
			{:else}
				<li class="mx-1">No Pages Yet</li>
			{/each}
			<li>
				<a href="/new" class="btn btn-sm bg-base-300 mt-3 w-full rounded-md">
					<Plus size={16} />
					New Workspace</a
				>
			</li>
		</ul>
	</li>
{/snippet}

{#snippet createPageButton()}
	{#if data.user}
		<li class="ms-2">
			<a href="#a" class="btn btn-md rounded-md bg-orange-600 px-2 font-normal text-black">
				Create <Plus size="18" />
			</a>
		</li>
	{/if}
{/snippet}
