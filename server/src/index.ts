import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes    from './routes/auth.routes.js';
import taskRoutes    from './routes/tasks.routes.js';
import projectRoutes from './routes/projects.routes.js';
import labelRoutes   from './routes/labels.routes.js';
import { errorMiddleware } from './middleware/error.middleware.js';

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth',     authRoutes);
app.use('/api/tasks',    taskRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/labels',   labelRoutes);

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});

export default app;
