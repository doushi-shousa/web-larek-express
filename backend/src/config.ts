import path from 'path';

export const {
  PORT = '3000',
  DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek',
  ORIGIN_ALLOW = 'http://localhost:5173',
  AUTH_REFRESH_TOKEN_EXPIRY = '7d',
  AUTH_ACCESS_TOKEN_EXPIRY = '10m',
  JWT_SECRET = 'super-strong-secret',
  UPLOAD_PATH = 'images',
  UPLOAD_PATH_TEMP = 'temp',
} = process.env;

export const PUBLIC_DIR = path.join(__dirname, 'public');
export const IMAGE_DIR = path.join(PUBLIC_DIR, UPLOAD_PATH);
export const TEMP_DIR = path.resolve(process.cwd(), UPLOAD_PATH_TEMP);
