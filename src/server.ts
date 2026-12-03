import app from './app';
import { env } from './config/env';

export default app;

const start = () => {
  app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
  });
};

if (!process.env.VERCEL) {
  start();
}
