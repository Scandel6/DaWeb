const pool = require('../config/db');

const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, nombre, apellidos, email, rol, fecha_registro FROM usuarios ORDER BY fecha_registro DESC'
        );
        res.json(users);
    } catch (error) {
        console.error('Error en getAllUsers:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const getAllCompraventas = async (req, res) => {
    try {
        const [compraventas] = await pool.query(
            `SELECT cv.id, cv.fecha_solicitud, 
                    p.id as producto_id, p.titulo, p.precio,
                    vendedor.id as vendedor_id, vendedor.nombre as vendedor_nombre, vendedor.apellidos as vendedor_apellidos,
                    comprador.id as comprador_id, comprador.nombre as comprador_nombre, comprador.apellidos as comprador_apellidos
             FROM compraventas cv
             INNER JOIN productos p ON cv.producto_id = p.id
             INNER JOIN usuarios vendedor ON p.vendedor_id = vendedor.id
             INNER JOIN usuarios comprador ON cv.comprador_id = comprador.id
             ORDER BY cv.fecha_solicitud DESC`
        );
        res.json(compraventas);
    } catch (error) {
        console.error('Error en getAllCompraventas:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

module.exports = { getAllUsers, getAllCompraventas };
