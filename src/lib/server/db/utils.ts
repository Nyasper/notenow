import { eq } from 'drizzle-orm';
import { db } from '.';
import { pages } from './schema';

export const getWorkspaceIdFromPageId = async (pageId: string) => {
	const [worskpace] = await db
		.select({ workspaceId: pages.workspaceId })
		.from(pages)
		.where(eq(pages.id, pageId))
		.limit(1);

	return worskpace.workspaceId;
};
