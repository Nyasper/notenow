import { requireLogin } from '$lib/server/auth';
import type { PageServerLoad } from './$types';

export const load = (async () => {
	requireLogin();

	return {};
}) satisfies PageServerLoad;
