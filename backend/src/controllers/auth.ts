import {
  NextFunction,
  Request,
  Response,
  CookieOptions,
} from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import ms from 'ms';
import User from '../models/user';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import NotFoundError from '../errors/not-found-error';
import UnauthorizedError from '../errors/unauthorized-error';
import { AuthRequest } from '../types';
import {
  AUTH_REFRESH_TOKEN_EXPIRY,
} from '../config';
import {
  createAccessToken,
  createRefreshToken,
  verifyToken,
} from '../utils/tokens';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY as ms.StringValue),
  path: '/',
};

const publicUser = (user: { email: string; name: string }) => ({
  email: user.email,
  name: user.name,
});

const issueTokens = async (
  userId: string,
  email: string,
  name: string,
  res: Response,
) => {
  const accessToken = createAccessToken(userId);
  const refreshToken = createRefreshToken(userId);

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $push: {
        tokens: {
          token: refreshToken,
        },
      },
    },
    {
      new: true,
    },
  );

  if (!updatedUser) {
    throw new NotFoundError('Пользователь не найден');
  }

  res.cookie('refreshToken', refreshToken, cookieOptions);

  return {
    user: publicUser({ email, name }),
    success: true,
    accessToken,
  };
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const {
    name,
    email,
    password,
  } = req.body;

  try {
    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
    });

    const response = await issueTokens(
      user._id.toString(),
      user.email,
      user.name,
      res,
    );

    return res.status(201).send(response);
  } catch (error) {
    if (
      error instanceof Error
      && error.message.includes('E11000')
    ) {
      return next(new ConflictError(
        'Пользователь с таким email уже существует',
      ));
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return next(new BadRequestError(error.message));
    }

    return next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const {
    email,
    password,
  } = req.body;

  try {
    const user = await User.findOne({ email })
      .select('+password');

    if (!user) {
      throw new UnauthorizedError(
        'Неправильные почта или пароль',
      );
    }

    const matched = await bcrypt.compare(
      password,
      user.password,
    );

    if (!matched) {
      throw new UnauthorizedError(
        'Неправильные почта или пароль',
      );
    }

    const response = await issueTokens(
      user._id.toString(),
      user.email,
      user.name,
      res,
    );

    return res.status(200).send(response);
  } catch (error) {
    return next(error);
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const refreshToken = req.cookies.refreshToken as string | undefined;

  if (!refreshToken) {
    return next(new UnauthorizedError('Ошибка авторизации'));
  }

  try {
    const payload = verifyToken(refreshToken);

    if (!mongoose.isValidObjectId(payload._id)) {
      throw new UnauthorizedError('Ошибка авторизации');
    }

    const user = await User.findOne({
      _id: payload._id,
      'tokens.token': refreshToken,
    }).select('+tokens');

    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    user.tokens = user.tokens.filter(
      (item) => item.token !== refreshToken,
    );

    await user.save();

    const response = await issueTokens(
      user._id.toString(),
      user.email,
      user.name,
      res,
    );

    return res.status(200).send(response);
  } catch (error) {
    if (
      error instanceof UnauthorizedError
      || error instanceof NotFoundError
    ) {
      return next(error);
    }

    return next(new UnauthorizedError('Ошибка авторизации'));
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const refreshToken = req.cookies.refreshToken as string | undefined;

  if (!refreshToken) {
    return next(new UnauthorizedError('Ошибка авторизации'));
  }

  try {
    const payload = verifyToken(refreshToken);

    if (!mongoose.isValidObjectId(payload._id)) {
      throw new BadRequestError(
        'Передан некорректный идентификатор пользователя',
      );
    }

    const user = await User.findById(payload._id)
      .select('+tokens');

    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    user.tokens = user.tokens.filter(
      (item) => item.token !== refreshToken,
    );

    await user.save();

    res.clearCookie('refreshToken', {
      ...cookieOptions,
      maxAge: 0,
    });

    return res.status(200).send({
      success: true,
    });
  } catch (error) {
    if (
      error instanceof BadRequestError
      || error instanceof NotFoundError
      || error instanceof UnauthorizedError
    ) {
      return next(error);
    }

    return next(new UnauthorizedError('Ошибка авторизации'));
  }
};

export const getCurrentUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedError('Ошибка авторизации');
    }

    const user = await User.findById(userId);

    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    return res.status(200).send({
      user: publicUser(user),
      success: true,
    });
  } catch (error) {
    return next(error);
  }
};
