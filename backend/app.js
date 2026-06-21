require('dotenv').config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const compraventaRoutes = require('./routes/compraventas');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/compraventas', compraventaRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'API Compraventa 2ª Mano' });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutando en http://localhost:${PORT}`);
});