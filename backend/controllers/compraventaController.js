const pool = require('../config/db');

const requestPurchase = async (req, res) => {
    try {
        const { producto_id } = req.body;
        const comprador_id = req.user.id;

        if (!producto_id) {
            return res.status(400).json({ error: 'producto_id es obligatorio' });
        }

        const [products] = await pool.query('SELECT * FROM productos WHERE id = ?', [producto_id]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        const product = products[0];
        if (product.vendedor_id === comprador_id) {
            return res.status(400).json({ error: 'No puedes comprar tu propio producto' });
        }

        const [existingPurchase] = await pool.query(
            'SELECT * FROM compraventas WHERE producto_id = ?',
            [producto_id]
        );
        if (existingPurchase.length > 0) {
            return res.status(400).json({ error: 'Este producto ya ha sido vendido' });
        }

        const [result] = await pool.query(
            'INSERT INTO compraventas (producto_id, comprador_id) VALUES (?, ?)',
            [producto_id, comprador_id]
        );

        res.status(201).json({
            message: 'Compra solicitada correctamente',
            compraventaId: result.insertId
        });
    } catch (error) {
        console.error('Error en requestPurchase:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getUserProductsForSale = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [products] = await pool.query(
            `SELECT p.*, c.nombre as categoria_nombre
             FROM productos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             LEFT JOIN compraventas cv ON p.id = cv.producto_id
             WHERE p.vendedor_id = ? AND cv.id IS NULL
             ORDER BY p.fecha_publicacion DESC
             LIMIT ? OFFSET ?`,
            [id, parseInt(limit), offset]
        );

        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total
             FROM productos p
             LEFT JOIN compraventas cv ON p.id = cv.producto_id
             WHERE p.vendedor_id = ? AND cv.id IS NULL`,
            [id]
        );

        const total = countResult[0].total;
        const totalPages = Math.ceil(total / parseInt(limit));

        res.json({
            products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error en getUserProductsForSale:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getUserSoldProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [products] = await pool.query(
            `SELECT p.*, c.nombre as categoria_nombre, cv.comprador_id, cv.fecha_solicitud,
                    u.nombre as comprador_nombre, u.apellidos as comprador_apellidos
             FROM productos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             INNER JOIN compraventas cv ON p.id = cv.producto_id
             LEFT JOIN usuarios u ON cv.comprador_id = u.id
             WHERE p.vendedor_id = ?
             ORDER BY cv.fecha_solicitud DESC
             LIMIT ? OFFSET ?`,
            [id, parseInt(limit), offset]
        );

        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total
             FROM productos p
             INNER JOIN compraventas cv ON p.id = cv.producto_id
             WHERE p.vendedor_id = ?`,
            [id]
        );

        const total = countResult[0].total;
        const totalPages = Math.ceil(total / parseInt(limit));

        res.json({
            products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error en getUserSoldProducts:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getUserPurchasedProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [products] = await pool.query(
            `SELECT p.*, c.nombre as categoria_nombre, cv.fecha_solicitud,
                    u.nombre as vendedor_nombre, u.apellidos as vendedor_apellidos
             FROM productos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             INNER JOIN compraventas cv ON p.id = cv.producto_id
             LEFT JOIN usuarios u ON p.vendedor_id = u.id
             WHERE cv.comprador_id = ?
             ORDER BY cv.fecha_solicitud DESC
             LIMIT ? OFFSET ?`,
            [id, parseInt(limit), offset]
        );

        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total
             FROM compraventas cv
             WHERE cv.comprador_id = ?`,
            [id]
        );

        const total = countResult[0].total;
        const totalPages = Math.ceil(total / parseInt(limit));

        res.json({
            products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error en getUserPurchasedProducts:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

module.exports = { requestPurchase, getUserProductsForSale, getUserSoldProducts, getUserPurchasedProducts };
