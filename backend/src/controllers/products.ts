import {
  NextFunction,
  Request,
  Response,
} from 'express';
import mongoose from 'mongoose';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import NotFoundError from '../errors/not-found-error';
import { moveUploadedImage } from '../utils/files';

const handleProductError = (
  error: unknown,
  next: NextFunction,
) => {
  if (
    error instanceof Error
    && error.message.includes('E11000')
  ) {
    return next(new ConflictError(
      'Товар с таким названием уже существует',
    ));
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return next(new BadRequestError(error.message));
  }

  if (error instanceof mongoose.Error.CastError) {
    return next(new BadRequestError(
      'Передан некорректный идентификатор товара',
    ));
  }

  return next(error);
};

export const getProducts = (
  _req: Request,
  res: Response,
  next: NextFunction,
) => Product.find({})
  .then((products) => res.status(200).send({
    items: products,
    total: products.length,
  }))
  .catch(next);

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const {
    title,
    image,
    category,
    description,
    price,
  } = req.body;

  try {
    await moveUploadedImage(image.fileName);

    const product = await Product.create({
      title,
      image,
      category,
      description,
      price,
    });

    return res.status(201).send(product);
  } catch (error) {
    return handleProductError(error, next);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { productId } = req.params;

  try {
    if (!mongoose.isValidObjectId(productId)) {
      throw new BadRequestError(
        'Передан некорректный идентификатор товара',
      );
    }

    if (req.body.image?.fileName) {
      await moveUploadedImage(req.body.image.fileName);
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      throw new NotFoundError('Товар не найден');
    }

    return res.status(200).send(product);
  } catch (error) {
    if (
      error instanceof BadRequestError
      || error instanceof NotFoundError
    ) {
      return next(error);
    }

    return handleProductError(error, next);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { productId } = req.params;

  try {
    if (!mongoose.isValidObjectId(productId)) {
      throw new BadRequestError(
        'Передан некорректный идентификатор товара',
      );
    }

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      throw new NotFoundError('Товар не найден');
    }

    return res.status(200).send(product);
  } catch (error) {
    if (
      error instanceof BadRequestError
      || error instanceof NotFoundError
    ) {
      return next(error);
    }

    return handleProductError(error, next);
  }
};
