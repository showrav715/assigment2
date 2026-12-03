import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

export default app;

async function start() {
  try {
    await connectDB();
    app.listen(env.PORT, () => {
      console.log(`Server is running on port ${env.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  start();
}
