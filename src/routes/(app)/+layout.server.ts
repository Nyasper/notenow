import { db } from '$lib/server/db';
import {
	notes,
	pageAccess,
	pages,
	roles,
	workspaceAccess,
	workspaces as workspacesSchema
} from '$lib/server/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { requireLogin } from '$lib/server/auth';

export const load = (async ({ locals }) => {
	const { user } = requireLogin();

	if (user) {
		const workspacePromise = db
			.select({
				name: workspacesSchema.name,
				id: workspacesSchema.id,
				role: roles.name
			})
			.from(workspaceAccess)
			.innerJoin(workspacesSchema, eq(workspaceAccess.workspaceId, workspacesSchema.id))
			.innerJoin(roles, eq(workspaceAccess.roleId, roles.id))
			.where(eq(workspaceAccess.userId, user.id));

		const recentPagesPromise = db
			.select({
				title: pages.title,
				id: pages.id,
				updatedAt: pages.updatedAt,
				role: roles.name,
				workspaces: workspacesSchema.name
			})
			.from(pageAccess)
			.innerJoin(pages, eq(pages.id, pageAccess.pageId))
			.innerJoin(roles, eq(roles.id, pageAccess.roleId))
			.innerJoin(workspacesSchema, eq(workspacesSchema.id, pages.workspaceId))
			.where(eq(pageAccess.userId, user.id))
			.orderBy(desc(pages.createdAt))
			.limit(5);

		const recentNotesPromise = db
			.select({
				id: notes.id,
				content: notes.content,
				createdAt: notes.createdAt,
				pageId: notes.pageId,
				pageTitle: pages.title,
				workspaceName: workspacesSchema.name
			})
			.from(notes)
			.innerJoin(pages, eq(notes.pageId, pages.id))
			.innerJoin(pageAccess, eq(pageAccess.pageId, pages.id))
			.innerJoin(workspacesSchema, eq(workspacesSchema.id, pages.workspaceId))
			.where(and(eq(notes.userId, user.id), eq(pageAccess.userId, user.id)))
			.orderBy(desc(notes.createdAt))
			.limit(3);

		const [workspace, recentPages, recentNotes] = await Promise.all([
			workspacePromise,
			recentPagesPromise,
			recentNotesPromise
		]);

		console.log('workspace:', workspace);
		console.log('recentPages:', recentPages);
		console.log('recentNotes:', recentNotes);

		return {
			user: locals?.session?.user,
			workspace,
			recentPages,
			recentNotes
		};
	}
	return {
		user
	};
}) satisfies LayoutServerLoad;
