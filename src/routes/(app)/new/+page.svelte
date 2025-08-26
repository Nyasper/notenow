<script lang="ts">
	import { page } from '$app/state';
	import { CircleCheck, CircleX } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import FormMessage from '$lib/components/FormMessage.svelte';
	import { applyAction, enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';

	let { data, form }: PageProps = $props();
	let isSubmitting = $state(false);

	$effect(() => {
		console.log('form', form);
	});
</script>

<div class="p-5">
	<div class="card bg-base-200 prose border-base-300 w-full rounded-md border-1">
		<div class="card-body">
			{#if form?.message}
				<FormMessage message={form.message} />
			{/if}
			<form
				method="POST"
				action="?/createWorkspace"
				use:enhance={({ formElement, formData, action, submitter, cancel }) => {
					isSubmitting = true;
					//this runs on form submission

					//formElement => the form HTML element
					console.log('formElement', formElement);
					//formData => the FormData object that contains the form values
					console.log('formData', formData.get('name'));
					//action => the action URL object related to the action url
					console.log('action', action);
					//submitter => the button or input element that triggered the form submission
					console.log('submitter', submitter);
					//cancel => to cancel the form submission based on some condition
					console.log('cancel', cancel);

					return ({ result, update }) => {
						//this runs after the form is submitted and a response is received
						console.log('form submission result', result);

						isSubmitting = false;

						if (result.type === 'failure') {
							toast.error((result.data?.message as string) || 'Failed to create workspace');
						} else if (result.type === 'redirect') {
							toast.success('Workspace created successfully!');
							goto(result.location, { invalidateAll: true });

							//or
							// applyAction(result);
						} else {
							//this will the normal behavior of the form action but only for the current result type.
							applyAction(result);
						}

						//update => this is going to continue the flow of the form action without overriding it
						//if you don't call update() the form will not proceed to the action and will run this instead.
						update();
					};
				}}
			>
				<label for="ws-name">Name</label>
				<input
					id="ws-name"
					value={form?.name}
					name="name"
					class="input bg-base-200 w-full rounded-md"
					type="text"
				/>
				<button
					disabled={isSubmitting}
					class="btn btn-primary mt-4 w-full rounded-md"
					type="submit"
				>
					{#if isSubmitting}
						<span class="loading loading-spinner"></span>
					{/if}
					Submit
				</button>
			</form>
		</div>
	</div>
</div>
