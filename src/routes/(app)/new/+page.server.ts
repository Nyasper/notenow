import { fail, redirect, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { roles, workspaceAccess, workspaces } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { workspaceSchema } from '$lib/schemas/workspace-schema';

export const load = (async ({ locals }) => {
	if (!locals.session) {
		return redirect(307, '/signin');
	}
	return {
		form: await superValidate(zod4(workspaceSchema))
	};
}) satisfies PageServerLoad;

export const actions = {
	createWorkspace: async ({ locals, request }) => {
		if (!locals.session) {
			return fail(401, { message: 'Unauthorized', name: '' });
		}
		const data = await request.formData();
		const name = data.get('name');
		if (!name) {
			return fail(400, { message: 'Name is Required!', name: '' });
		}

		if (name.toString().length < 4) {
			return fail(400, { message: 'Name must be at least 4 characters long', name: '' });
		}

		let newWorkspaceId: string = '';
		//db transaction
		try {
			const _newWorkspace = await db.transaction(async (tx) => {
				const [newWorkspace] = await tx
					.insert(workspaces)
					.values({
						name: name.toString()
					})
					.returning({ id: workspaces.id });

				if (!newWorkspace) {
					throw new Error('Failed to create workspace');
				}
				newWorkspaceId = newWorkspace.id;
				const [adminRole] = await tx.select().from(roles).where(eq(roles.name, 'admin')).limit(1);

				if (!adminRole) {
					throw new Error('Admin role not found');
				}

				await tx.insert(workspaceAccess).values({
					userId: locals.session.user.id,
					workspaceId: newWorkspace.id,
					roleId: adminRole.id
				});
			});
		} catch (error) {
			console.error('Error creating workspace:', error);
			return fail(500, { message: 'Failed to create workspace', name });
		}
		return redirect(303, `/w/${newWorkspaceId}`); // Redirect to the new workspace page

		return {
			message: 'Workspace created successfully'
		};
	}
} satisfies Actions;
