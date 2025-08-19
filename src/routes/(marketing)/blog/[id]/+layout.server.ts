import type { PostsResponse } from '$lib/types';
import type { LayoutServerLoad } from './$types';

export const load = (async ({ params, untrack, fetch, depends }) => {
	depends('blog:single_page_layout');
	const postReq = await fetch(
		`https://dummyjson.com/${Math.random() > 0.5 ? 'posts' : 'wdfef'}?limit=3`
	);
	return {
		morePosts: (postReq.ok ? await postReq.json() : { error: 'Something' }) as
			| PostsResponse
			| { error: string }
	};
}) satisfies LayoutServerLoad;
