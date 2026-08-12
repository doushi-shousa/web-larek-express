import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../controllers/products';
import auth from '../middlewares/auth';
import {
  validateCreateProduct,
  validateProductId,
  validateUpdateProduct,
} from '../middlewares/validation';

const router = Router();

router.get('/', getProducts);
router.post('/', auth, validateCreateProduct, createProduct);
router.patch(
  '/:productId',
  auth,
  validateUpdateProduct,
  updateProduct,
);
router.delete(
  '/:productId',
  auth,
  validateProductId,
  deleteProduct,
);

export default router;
