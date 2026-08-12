import fs from 'fs/promises';
import path from 'path';
import {
  IMAGE_DIR,
  TEMP_DIR,
} from '../config';

export const ensureUploadDirectories = async () => {
  await fs.mkdir(TEMP_DIR, {
    recursive: true,
  });

  await fs.mkdir(IMAGE_DIR, {
    recursive: true,
  });
};

export const moveUploadedImage = async (
  fileName: string,
) => {
  const baseName = path.basename(fileName);
  const source = path.join(TEMP_DIR, baseName);
  const destination = path.join(IMAGE_DIR, baseName);

  try {
    await fs.access(source);
    await fs.copyFile(source, destination);
    await fs.unlink(source);
  } catch (error) {
    // Файл может уже находиться в public/images.
  }
};

export const removeImage = async (
  fileName: string,
) => {
  const baseName = path.basename(fileName);
  const imagePath = path.join(IMAGE_DIR, baseName);

  try {
    await fs.unlink(imagePath);
  } catch (error) {
    // Если файла нет, удаление товара всё равно должно завершиться.
  }
};
