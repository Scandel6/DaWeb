SET NAMES utf8mb4;
DROP DATABASE IF EXISTS compraventa_db;
CREATE DATABASE compraventa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE compraventa_db;

-- Tabla de usuarios
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    clave VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'usuario') NOT NULL DEFAULT 'usuario',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

-- Tabla de productos
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    estado ENUM('nuevo', 'como nuevo', 'buen estado', 'aceptable', 'para piezas o reparar') NOT NULL DEFAULT 'aceptable',
    fecha_publicacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    categoria_id INT,
    num_visualizaciones INT DEFAULT 0,
    envio_disponible BOOLEAN DEFAULT FALSE,
    lugar_recogida VARCHAR(200),
    vendedor_id INT NOT NULL,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
    FOREIGN KEY (vendedor_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de compraventas
CREATE TABLE compraventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producto_id INT NOT NULL,
    comprador_id INT NOT NULL,
    fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (comprador_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Datos de prueba: categorías
INSERT INTO categorias (nombre) VALUES
('Electrónica'),
('Hogar'),
('Moda'),
('Deportes'),
('Libros'),
('Vehículos'),
('Juguetes'),
('Música'),
('Informática'),
('Coleccionismo');

-- Datos de prueba: usuarios (contraseña: 123456)
-- node -e "const bcrypt = require('bcrypt'); bcrypt.hash('123456', 10).then(h => console.log(h))"
-- Admin
INSERT INTO usuarios (nombre, apellidos, email, clave, rol) VALUES
('Admin', 'Sistema', 'admin@compraventa.com', '$2b$10$2pche.t8o0AH5ypgpbxHxuM1OhEtNszgAgWJx7Df6QVYyMv5DBj4C', 'admin');

-- Usuarios normales
INSERT INTO usuarios (nombre, apellidos, email, clave, rol) VALUES
('Juan', 'García López', 'juan@email.com', '$2b$10$2pche.t8o0AH5ypgpbxHxuM1OhEtNszgAgWJx7Df6QVYyMv5DBj4C', 'usuario'),
('María', 'Fernández Ruiz', 'maria@email.com', '$2b$10$2pche.t8o0AH5ypgpbxHxuM1OhEtNszgAgWJx7Df6QVYyMv5DBj4C', 'usuario');

-- Datos de prueba: productos
INSERT INTO productos (titulo, descripcion, precio, estado, categoria_id, envio_disponible, lugar_recogida, vendedor_id) VALUES
('iPhone 12 Pro', 'iPhone 12 Pro de 128GB en excelente estado. Incluye cargador original.', 650.00, 'como nuevo', 1, TRUE, 'Murcia centro', 2),
('Bicicleta de montaña', 'Bicicleta MTB talla M, 21 velocidades. Perfecta para rutas.', 180.00, 'buen estado', 4, FALSE, 'Zarandona', 2),
('Sofá 3 plazas', 'Sofá de cuero marrón, muy cómodo. Se entrega desmontado.', 250.00, 'aceptable', 2, FALSE, 'El Palmar', 3),
('Harry Potter completo', 'Colección completa de Harry Potter en español. Tapa dura.', 80.00, 'como nuevo', 5, TRUE, 'Murcia centro', 3),
('PlayStation 4', 'PS4 Slim 500GB con 2 mandos y 3 juegos incluidos.', 220.00, 'buen estado', 1, FALSE, 'La Flota', 2);
