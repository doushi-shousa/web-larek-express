import {
  NextFunction,
  Request,
  Response,
} from 'express';
import { isCelebrateError } from 'celebrate';

interface HttpError extends Error {
  statusCode?: number;
}

const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (isCelebrateError(err)) {
    const validation = Array.from(err.details.values())[0];
    const message = validation?.details[0]?.message || 'Ошибка валидации';

    return res.status(400).send({ message });
  }

  const {
    statusCode = 500,
    message,
  } = err;

  return res.status(statusCode).send({
    message: statusCode === 500
      ? 'На сервере произошла ошибка'
      : message,
  });
};

export default errorHandler;
