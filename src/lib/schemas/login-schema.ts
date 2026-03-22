import z from 'zod';

export const userLoginSchema = z.object({
	email: z.email('Invalid email address'),
	password: z
		.string()
		.min(8, 'Password must be at least 8 characters long')
		.max(100, 'Password must be at most 100 characters long')
});
