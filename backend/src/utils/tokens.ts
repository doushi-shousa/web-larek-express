import jwt, { SignOptions } from 'jsonwebtoken';
import {
  AUTH_ACCESS_TOKEN_EXPIRY,
  AUTH_REFRESH_TOKEN_EXPIRY,
  JWT_SECRET,
} from '../config';

interface TokenPayload {
  _id: string;
}

export const createAccessToken = (_id: string) => jwt.sign(
  { _id },
  JWT_SECRET,
  {
    expiresIn: AUTH_ACCESS_TOKEN_EXPIRY as SignOptions['expiresIn'],
  },
);

export const createRefreshToken = (_id: string) => jwt.sign(
  { _id },
  JWT_SECRET,
  {
    expiresIn: AUTH_REFRESH_TOKEN_EXPIRY as SignOptions['expiresIn'],
  },
);

export const verifyToken = (token: string) => jwt.verify(
  token,
  JWT_SECRET,
) as TokenPayload;
