import { Request } from 'express';

export interface JwtUserPayload {
  _id: string;
}

export interface AuthRequest extends Request {
  user?: JwtUserPayload;
}
