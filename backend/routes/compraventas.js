const express = require('express');
const router = express.Router();
const compraventaController = require('../controllers/compraventaController');
const { authenticateToken } = require('../middlewares/auth');

router.post('/', authenticateToken, compraventaController.requestPurchase);
router.get('/usuarios/:id/venta', compraventaController.getUserProductsForSale);
router.get('/usuarios/:id/vendidos', compraventaController.getUserSoldProducts);
router.get('/usuarios/:id/comprados', compraventaController.getUserPurchasedProducts);

module.exports = router;
