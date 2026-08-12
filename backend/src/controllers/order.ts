import {
  NextFunction,
  Request,
  Response,
} from 'express';
import mongoose from 'mongoose';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const {
    total,
    items,
  } = req.body;

  try {
    const invalidId = items.some(
      (item: string) => !mongoose.isValidObjectId(item),
    );

    if (invalidId) {
      throw new BadRequestError(
        'Передан некорректный идентификатор товара',
      );
    }

    const products = await Product.find({
      _id: {
        $in: items,
      },
    });

    if (products.length !== items.length) {
      throw new BadRequestError(
        'Один или несколько товаров не существуют',
      );
    }

    const unavailableProduct = products.some(
      (product) => product.price === null,
    );

    if (unavailableProduct) {
      throw new BadRequestError(
        'В заказе присутствует товар без цены',
      );
    }

    const calculatedTotal = products.reduce(
      (sum, product) => sum + (product.price ?? 0),
      0,
    );

    if (calculatedTotal !== total) {
      throw new BadRequestError(
        'Стоимость заказа не совпадает со стоимостью товаров',
      );
    }

    const orderId = new mongoose.Types.ObjectId().toString();

    res.status(200).send({
      id: orderId,
      total: calculatedTotal,
    });
  } catch (error) {
    next(error);
  }
};

export default createOrder;
