const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireRole } = require('../middlewares/auth');

router.get('/usuarios', authenticateToken, requireRole('admin'), adminController.getAllUsers);
router.get('/compraventas', authenticateToken, requireRole('admin'), adminController.getAllCompraventas);

module.exports = router;
