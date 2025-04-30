import { createEnv } from '@t3-oss/env-core';
import { z } from 'zod';

const env = createEnv({
    clientPrefix: 'VITE_',
    client: {
        VITE_PUBLIC_URL: z.string().url(),
        VITE_API_URL: z.string().url(),
        VITE_KEY: z.string(),
    },
    runtimeEnv: process.env,
    emptyStringAsUndefined: true,
});

export default env;
