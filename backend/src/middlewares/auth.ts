import {
  NextFunction,
  Response,
} from 'express';
import { AuthRequest } from '../types';
import UnauthorizedError from '../errors/unauthorized-error';
import { verifyToken } from '../utils/tokens';

const auth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Ошибка авторизации'));
  }

  const token = authorization.replace('Bearer ', '');

  try {
    const payload = verifyToken(token);
    req.user = {
      _id: payload._id,
    };

    return next();
  } catch (error) {
    return next(new UnauthorizedError('Ошибка авторизации'));
  }
};

export default auth;
