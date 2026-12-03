import cors from 'cors';
import express from 'express';
import { globalErrorHandler, notFound } from './middleware/error.middleware';
import router from './routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1', router);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
