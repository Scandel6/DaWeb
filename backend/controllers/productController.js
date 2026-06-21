const pool = require('../config/db');

const getAllProducts = async (req, res) => {
    try {
        const { categoria, descripcion, estado, precio_max, page = 1, limit = 10 } = req.query;
        
        let query = `
            SELECT p.*, c.nombre as categoria_nombre, u.nombre as vendedor_nombre, u.apellidos as vendedor_apellidos
            FROM productos p
            LEFT JOIN categorias c ON p.categoria_id = c.id
            LEFT JOIN usuarios u ON p.vendedor_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (categoria) {
            query += ' AND (c.id = ? OR c.nombre LIKE ?)';
            params.push(categoria, `%${categoria}%`);
        }

        if (descripcion) {
            query += ' AND (p.titulo LIKE ? OR p.descripcion LIKE ?)';
            params.push(`%${descripcion}%`, `%${descripcion}%`);
        }

        if (estado) {
            query += ' AND p.estado = ?';
            params.push(estado);
        }

        if (precio_max) {
            query += ' AND p.precio <= ?';
            params.push(parseFloat(precio_max));
        }

        query += ' ORDER BY p.fecha_publicacion DESC';

        const offset = (parseInt(page) - 1) * parseInt(limit);
        query += ' LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const [products] = await pool.query(query, params);

        let countQuery = `
            SELECT COUNT(*) as total
            FROM productos p
            LEFT JOIN categorias c ON p.categoria_id = c.id
            WHERE 1=1
        `;
        const countParams = [];

        if (categoria) {
            countQuery += ' AND (c.id = ? OR c.nombre LIKE ?)';
            countParams.push(categoria, `%${categoria}%`);
        }
        if (descripcion) {
            countQuery += ' AND (p.titulo LIKE ? OR p.descripcion LIKE ?)';
            countParams.push(`%${descripcion}%`, `%${descripcion}%`);
        }
        if (estado) {
            countQuery += ' AND p.estado = ?';
            countParams.push(estado);
        }
        if (precio_max) {
            countQuery += ' AND p.precio <= ?';
            countParams.push(parseFloat(precio_max));
        }

        const [countResult] = await pool.query(countQuery, countParams);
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
        console.error('Error en getAllProducts:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query('UPDATE productos SET num_visualizaciones = num_visualizaciones + 1 WHERE id = ?', [id]);

        const [products] = await pool.query(
            `SELECT p.*, c.nombre as categoria_nombre, u.nombre as vendedor_nombre, u.apellidos as vendedor_apellidos, u.email as vendedor_email
             FROM productos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             LEFT JOIN usuarios u ON p.vendedor_id = u.id
             WHERE p.id = ?`,
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        res.json(products[0]);
    } catch (error) {
        console.error('Error en getProductById:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const createProduct = async (req, res) => {
    try {
        const { titulo, descripcion, precio, estado, categoria_id, envio_disponible, lugar_recogida } = req.body;
        const vendedor_id = req.user.id;

        if (!titulo || !precio || !estado) {
            return res.status(400).json({ error: 'Título, precio y estado son obligatorios' });
        }

        const [result] = await pool.query(
            `INSERT INTO productos (titulo, descripcion, precio, estado, categoria_id, envio_disponible, lugar_recogida, vendedor_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [titulo, descripcion, parseFloat(precio), estado, categoria_id || null, envio_disponible || false, lugar_recogida, vendedor_id]
        );

        res.status(201).json({
            message: 'Producto creado correctamente',
            productId: result.insertId
        });
    } catch (error) {
        console.error('Error en createProduct:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion, precio, estado, categoria_id, envio_disponible, lugar_recogida } = req.body;

        const [products] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        const product = products[0];
        if (product.vendedor_id !== req.user.id) {
            return res.status(403).json({ error: 'No tienes permiso para editar este producto' });
        }

        await pool.query(
            `UPDATE productos SET titulo = ?, descripcion = ?, precio = ?, estado = ?, categoria_id = ?, envio_disponible = ?, lugar_recogida = ?
             WHERE id = ?`,
            [titulo || product.titulo, descripcion !== undefined ? descripcion : product.descripcion, precio ? parseFloat(precio) : product.precio, estado || product.estado, categoria_id !== undefined ? categoria_id : product.categoria_id, envio_disponible !== undefined ? envio_disponible : product.envio_disponible, lugar_recogida !== undefined ? lugar_recogida : product.lugar_recogida, id]
        );

        res.json({ message: 'Producto actualizado correctamente' });
    } catch (error) {
        console.error('Error en updateProduct:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        const product = products[0];
        if (product.vendedor_id !== req.user.id) {
            return res.status(403).json({ error: 'No tienes permiso para eliminar este producto' });
        }

        await pool.query('DELETE FROM productos WHERE id = ?', [id]);

        res.json({ message: 'Producto eliminado correctamente' });
    } catch (error) {
        console.error('Error en deleteProduct:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getCategories = async (req, res) => {
    try {
        const [categories] = await pool.query('SELECT * FROM categorias ORDER BY nombre');
        res.json(categories);
    } catch (error) {
        console.error('Error en getCategories:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getCategories };
