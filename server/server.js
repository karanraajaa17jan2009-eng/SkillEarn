import 'dotenv/config';
import crypto from 'node:crypto';
import { createServer } from 'node:http';
import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import passport from 'passport';
import { connectDatabase } from './config/db.js';
import { configureGoogleAuth } from './config/googleAuth.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import bidRoutes from './routes/bidRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import milestoneRoutes from './routes/milestoneRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import disputeRoutes from './routes/disputeRoutes.js';
import referralRoutes from './routes/referralRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import helperRoutes from './routes/helperRoutes.js';
import { configureSocket } from './config/socket.js';
import { startWeeklyPayoutJob } from './jobs/weeklyPayoutJob.js';
import { startDeadlineReminderJob } from './jobs/deadlineReminderJob.js';
import { startLevelRecalculationJob } from './jobs/levelRecalculationJob.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { validateProductionConfig } from './config/validateConfig.js';

const app = express();
const httpServer = createServer(app);
const port = process.env.PORT || 5000;

validateProductionConfig();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use((req, res, next) => {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();
  res.setHeader('X-Request-Id', requestId);
  res.on('finish', () => console.log(JSON.stringify({ requestId, method: req.method, path: req.originalUrl, status: res.statusCode, durationMs: Date.now() - startedAt })));
  next();
});
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/uploads', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
configureGoogleAuth();
app.use(passport.initialize());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/helpers', helperRoutes);
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: 'skillearn-api', status: 'ok' });
});

app.use(notFound);
app.use(errorHandler);

connectDatabase()
  .then(() => {
    configureSocket(httpServer);
    startWeeklyPayoutJob();
    startDeadlineReminderJob();
    startLevelRecalculationJob();
    httpServer.listen(port, () => console.log(`SkillEarn API listening on port ${port}`));
  })
  .catch((error) => {
    console.error(`Unable to start SkillEarn API: ${error.message}`);
    process.exitCode = 1;
  });
