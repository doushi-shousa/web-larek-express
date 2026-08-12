import fs from 'fs/promises';
import path from 'path';
import cron from 'node-cron';
import { TEMP_DIR } from '../config';

const MAX_TEMP_AGE_MS = 24 * 60 * 60 * 1000;

const clearOldTempFiles = async () => {
  try {
    const files = await fs.readdir(TEMP_DIR);
    const now = Date.now();

    await Promise.all(files.map(async (fileName) => {
      const filePath = path.join(TEMP_DIR, fileName);
      const stats = await fs.stat(filePath);

      if (now - stats.mtimeMs > MAX_TEMP_AGE_MS) {
        await fs.unlink(filePath);
      }
    }));
  } catch (error) {
    // Очистка temp не должна останавливать сервер.
  }
};

const startTempCleaner = () => {
  cron.schedule('0 * * * *', () => {
    clearOldTempFiles();
  });
};

export default startTempCleaner;
