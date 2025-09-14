import { getWorkspaceIdFromPageId } from '$lib/server/db/utils';
import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { and, eq } from 'drizzle-orm';
import { pageAccess, pages, workspaces } from '$lib/server/db/schema';
import { title } from 'process';
import { create } from 'domain';
import { requireLogin } from '$lib/utils';

export const load = (async ({ locals, route, params, untrack }) => {
	requireLogin();
	const isPage = untrack(() => route.id).startsWith('/(app)/(workspace)/p/[pid]');
	const workspaceId = isPage ? await getWorkspaceIdFromPageId(params.pid!) : params.wid;
	console.log('ejecutando workspaces layout');
	if (!workspaceId) {
		return error(404, 'Workspace not found');
	}

	const [workspace] = await db
		.select()
		.from(workspaces)
		.where(eq(workspaces.id, workspaceId))
		.limit(1);

	if (!workspace) {
		return error(404, 'Workspace not found');
	}

	const userPages = await db
		.select({
			id: pages.id,
			title: pages.title,
			createdAt: pages.createdAt
		})
		.from(pages)
		.innerJoin(pageAccess, eq(pages.id, pageAccess.pageId))
		.where(and(eq(pages.workspaceId, workspaceId), eq(pageAccess.userId, locals.session!.user.id)));

	return {
		workspace,
		pages: userPages
	};
}) satisfies LayoutServerLoad;
