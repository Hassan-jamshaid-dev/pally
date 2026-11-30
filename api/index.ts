import { createApp } from '../server/app';

/** Vercel serverless entry — same Express app as local `server/`. */
export default createApp(process.env);
