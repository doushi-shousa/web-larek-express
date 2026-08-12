import 'dotenv/config';
import path from 'path';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';
import router from './routes';
import {
  requestLogger,
  errorLogger,
} from './middlewares/logger';

const {
  PORT = 3000,
  DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek',
  ORIGIN_ALLOW = 'http://localhost:5173',
} = process.env;

const app = express();

app.use(cors({
  origin: ORIGIN_ALLOW,
}));

app.use(express.json());

app.use(express.urlencoded({
  extended: true,
}));

app.use(express.static(
  path.join(__dirname, 'public'),
));

app.use(requestLogger);

app.use('/', router);

app.use((_req, _res, next) => {
  next(new NotFoundError('Маршрут не найден'));
});

app.use(errorLogger);

app.use(errorHandler);

mongoose.connect(DB_ADDRESS)
  .then(() => {
    app.listen(PORT);
  })
  .catch(() => {
    process.exit(1);
  });
