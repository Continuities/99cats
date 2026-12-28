import { defineEnvVars } from '@sveltejs/kit/env';
import { building } from '$app/env';

const required = (name: string) => (value?: string) => {
	if (value) {
		return value;
	}
	if (building) {
		return '';
	}
	throw new Error(`${name} is required`);
};

const optional = (name: string) => (value?: string) => value;

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'The database connection string.',
		schema: required('DATABASE_URL')
	},
	DATABASE_TOKEN: { description: 'The database token', schema: required('DATABASE_TOKEN') },
	ORIGIN: {
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.',
		schema: required('ORIGIN')
	},
	BETTER_AUTH_SECRET: {
		description:
			'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).',
		schema: required('BETTER_AUTH_SECRET')
	},
	IMAGE_PATH: {
		description: 'Base path for images.',
		schema: required('IMAGE_PATH'),
		public: true
	},
	UPLOAD_BUCKET: {
		description: 'Google Cloud bucket to upload to. If missing, uploads to the local filesystem.',
		schema: optional('UPLOAD_BUCKET')
	},
	CURRENT_SERIES: {
		description: 'The currently active series.',
		schema: required('CURRENT_SERIES')
	},
	IMAGE_FORMAT: {
		description: 'MIMEtype of the image format to use',
		schema: required('IMAGE_FORMAT')
	}
});
