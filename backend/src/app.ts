import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errors as celebrateErrors } from 'celebrate';
import productsRouter from './routes/products';
import orderRouter from './routes/order';
import authRouter from './routes/auth';
import uploadRouter from './routes/upload';
import auth from './middlewares/auth';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';
import {
  requestLogger,
  errorLogger,
} from './middlewares/logger';
import {
  DB_ADDRESS,
  ORIGIN_ALLOW,
  PORT,
  PUBLIC_DIR,
} from './config';
import { ensureUploadDirectories } from './utils/files';
import startTempCleaner from './utils/temp-cleaner';

const app = express();

app.use(cors({
  origin: ORIGIN_ALLOW,
  credentials: true,
}));

app.use(express.json());

app.use(express.urlencoded({
  extended: true,
}));

app.use(cookieParser());

app.use(express.static(PUBLIC_DIR));

app.use(requestLogger);

app.use('/auth', authRouter);
app.use('/product', productsRouter);
app.use('/order', orderRouter);
app.use('/upload', auth, uploadRouter);

app.use((_req, _res, next) => {
  next(new NotFoundError('Маршрут не найден'));
});

app.use(errorLogger);
app.use(celebrateErrors());
app.use(errorHandler);

const start = async () => {
  await ensureUploadDirectories();
  await mongoose.connect(DB_ADDRESS);

  startTempCleaner();

  app.listen(Number(PORT));
};

start();
