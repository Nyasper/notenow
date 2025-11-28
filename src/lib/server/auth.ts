import { betterAuth } from 'better-auth';
import { env } from '$env/dynamic/private';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db';
import { getRequestEvent } from '$app/server';
import { redirect } from '@sveltejs/kit';
import { building } from '$app/environment';

export const auth = betterAuth({
	baseURL: building ? '' : env.BETTER_AUTH_URL,
	basePath: '/api/auth',
	emailAndPassword: {
		enabled: true
	},
	database: drizzleAdapter(db, {
		provider: 'pg',
		usePlural: true
	}),
	socialProviders: {
		github: {
			clientId: building ? '' : env.GITHUB_CLIENT_ID!,
			clientSecret: building ? '' : env.GITHUB_CLIENT_SECRET!,
			mapProfileToUser: (profile) => {
				return {
					username: profile.login
				};
			}
		}
	},
	user: {
		additionalFields: {
			username: {
				type: 'string',
				required: true,
				unique: true
			}
		},
		image: {
			type: 'string'
		}
	},
	advanced: {
		database: {
			generateId: false
		}
	},
	telemetry: {
		enabled: false
	}
});

export function requireLogin() {
	const { locals, url } = getRequestEvent();
	if (!locals.session) {
		const redirectTo = url.pathname + url.search;
		const searchParams = new URLSearchParams({ redirectTo });
		console.log({ redirectTo, searchParams });
		redirect(307, `/signin?${new URLSearchParams({ redirectTo })}`);
	}
	return locals.session;
}
