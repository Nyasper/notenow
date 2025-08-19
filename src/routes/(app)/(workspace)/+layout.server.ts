import { getWorkspaceIdFromPageId } from '$lib/server/db/utils';
import type { LayoutServerLoad } from './$types';

export const load = (async ({ locals, route, params }) => {
	const isPage = route.id.startsWith('/(app)/(workspace)/p/[pid]');
	const workspaceId = isPage ? await getWorkspaceIdFromPageId(params.pid!) : params.wid;
	console.log({ workspaceId });
	return {};
}) satisfies LayoutServerLoad;
