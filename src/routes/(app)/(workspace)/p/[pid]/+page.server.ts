import { db } from '$lib/server/db';
import { notes, pages, users } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { page } from '$app/state';

export const load = (async ({ params }) => {
	async function getPage() {
		const [page] = await db.select().from(pages).where(eq(pages.id, params.pid)).limit(1);
		return page;
	}

	async function getNotes() {
		const _notes = await db
			.select({
				id: notes.id,
				content: notes.content,
				userId: notes.userId,
				pageId: notes.pageId,
				username: users.username
			})
			.from(notes)
			.innerJoin(users, eq(users.id, notes.userId))
			.where(eq(notes.pageId, params.pid))
			.orderBy(desc(notes.createdAt));

		return _notes;
	}

	// const [page, _notes] = await Promise.all([getPage(), getNotes()]);

	return {
		notes: getNotes(),
		page: await getPage()
	};
}) satisfies PageServerLoad;
