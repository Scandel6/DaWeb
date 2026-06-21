import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Alert, Badge } from 'react-bootstrap';
import { api } from '../services/api';

const DashboardAdmin = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [compraventas, setCompraventas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            // Cargar usuarios
            const usuariosResponse = await api.get('/admin/usuarios');
            setUsuarios(usuariosResponse);

            // Cargar compraventas
            const compraventasResponse = await api.get('/admin/compraventas');
            setCompraventas(compraventasResponse);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-4">
                <div className="text-center py-5">Cargando datos...</div>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="py-4">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <h1 className="mb-4">Panel de Administración</h1>

            {/* Resumen */}
            <Row className="mb-4">
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h2 className="text-primary">{usuarios.length}</h2>
                            <p className="mb-0">Usuarios Registrados</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h2 className="text-success">{compraventas.length}</h2>
                            <p className="mb-0">Compraventas Realizadas</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h2 className="text-info">
                                {compraventas.reduce((sum, c) => sum + parseFloat(c.precio), 0).toFixed(2)}€
                            </h2>
                            <p className="mb-0">Volumen Total</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Tabla de usuarios */}
            <Card className="mb-4">
                <Card.Body>
                    <h3 className="mb-3">Usuarios Registrados</h3>
                    <Table responsive hover>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Fecha Registro</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map(usuario => (
                                <tr key={usuario.id}>
                                    <td>{usuario.id}</td>
                                    <td>{usuario.nombre} {usuario.apellidos}</td>
                                    <td>{usuario.email}</td>
                                    <td>
                                        <Badge bg={usuario.rol === 'admin' ? 'danger' : 'primary'}>
                                            {usuario.rol}
                                        </Badge>
                                    </td>
                                    <td>{new Date(usuario.fecha_registro).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            {/* Tabla de compraventas */}
            <Card>
                <Card.Body>
                    <h3 className="mb-3">Compraventas Realizadas</h3>
                    {compraventas.length === 0 ? (
                        <Alert variant="info">No hay compraventas registradas</Alert>
                    ) : (
                        <Table responsive hover>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Producto</th>
                                    <th>Precio</th>
                                    <th>Vendedor</th>
                                    <th>Comprador</th>
                                    <th>Fecha</th>
                                </tr>
                            </thead>
                            <tbody>
                                {compraventas.map(compraventa => (
                                    <tr key={compraventa.id}>
                                        <td>{compraventa.id}</td>
                                        <td>{compraventa.titulo}</td>
                                        <td>{compraventa.precio}€</td>
                                        <td>{compraventa.vendedor_nombre} {compraventa.vendedor_apellidos}</td>
                                        <td>{compraventa.comprador_nombre} {compraventa.comprador_apellidos}</td>
                                        <td>{new Date(compraventa.fecha_solicitud).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default DashboardAdmin;