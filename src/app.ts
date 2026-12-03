import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db';
import { globalErrorHandler, notFound } from './middleware/error.middleware';
import router from './routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'EventHive API is running',
    data: null,
  });
});

app.use('/api/v1', router);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
