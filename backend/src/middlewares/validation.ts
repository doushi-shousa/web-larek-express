import {
  celebrate,
  Joi,
  Segments,
} from 'celebrate';

const productImage = Joi.object({
  fileName: Joi.string().required(),
  originalName: Joi.string().required(),
});

export const validateCreateProduct = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string()
      .min(2)
      .max(30)
      .required(),
    image: productImage.required(),
    category: Joi.string().required(),
    description: Joi.string().optional(),
    price: Joi.number()
      .allow(null)
      .default(null),
  }),
});

export const validateUpdateProduct = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    productId: Joi.string().hex().length(24).required(),
  }),
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().min(2).max(30),
    image: productImage,
    category: Joi.string(),
    description: Joi.string(),
    price: Joi.number().allow(null),
  }).min(1),
});

export const validateProductId = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    productId: Joi.string().hex().length(24).required(),
  }),
});

export const validateCreateOrder = celebrate({
  [Segments.BODY]: Joi.object().keys({
    payment: Joi.string()
      .valid('card', 'online')
      .required(),
    email: Joi.string()
      .email()
      .required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number()
      .min(0)
      .required(),
    items: Joi.array()
      .items(Joi.string().required())
      .min(1)
      .required(),
  }),
});

export const validateRegister = celebrate({
  [Segments.BODY]: Joi.object().keys({
    name: Joi.string().min(2).max(30),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
});

export const validateLogin = celebrate({
  [Segments.BODY]: Joi.object().keys({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
});
