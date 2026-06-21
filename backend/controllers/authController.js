const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const register = async (req, res) => {
    try {
        const { nombre, apellidos, email, clave } = req.body;
        
        if (!nombre || !apellidos || !email || !clave) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const [existingUser] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        const hashedPassword = await bcrypt.hash(clave, 10);
        
        const [result] = await pool.query(
            'INSERT INTO usuarios (nombre, apellidos, email, clave, rol) VALUES (?, ?, ?, ?, ?)',
            [nombre, apellidos, email, hashedPassword, 'usuario']
        );

        res.status(201).json({ 
            message: 'Usuario registrado correctamente',
            userId: result.insertId 
        });
    } catch (error) {
        console.error('Error en register:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const login = async (req, res) => {
    try {
        const { email, clave } = req.body;
        
        if (!email || !clave) {
            return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
        }

        const [users] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(clave, user.clave);
        if (!validPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, rol: user.rol },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.cookie('accessToken', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({ 
            message: 'Login exitoso',
            user: {
                id: user.id,
                nombre: user.nombre,
                apellidos: user.apellidos,
                email: user.email,
                rol: user.rol
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

const logout = (req, res) => {
    res.clearCookie('accessToken');
    res.json({ message: 'Logout exitoso' });
};

const getMe = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, nombre, apellidos, email, rol FROM usuarios WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json(users[0]);
    } catch (error) {
        console.error('Error en getMe:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

module.exports = { register, login, logout, getMe };
