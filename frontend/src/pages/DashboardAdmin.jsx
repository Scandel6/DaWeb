import { useState, useEffect } from 'react';
import { Container, Card, Table, Alert, Badge } from 'react-bootstrap';
import { api } from '../services/api';
import Loading from '../components/Loading';
import '../styles/custom.css';

const DashboardAdmin = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [compraventas, setCompraventas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        (async () => {
            setLoading(true);
            setError('');
            try {
                const [usr, cv] = await Promise.all([
                    api.get('/admin/usuarios'),
                    api.get('/admin/compraventas')
                ]);
                setUsuarios(usr);
                setCompraventas(cv);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) return <Container className="py-4"><Loading /></Container>;
    if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;

    const volumenTotal = compraventas.reduce((sum, c) => sum + parseFloat(c.precio), 0).toFixed(2);

    return (
        <Container className="py-4">
            <h1 className="h3 mb-1">Panel de Administración</h1>
            <p className="text-muted mb-4">Gestión de usuarios y compraventas</p>

            <div className="stats-grid">
                <Card body className="text-center shadow-sm">
                    <h2 className="text-primary fw-bold">{usuarios.length}</h2>
                    <p className="text-muted small mb-0">Usuarios Registrados</p>
                </Card>
                <Card body className="text-center shadow-sm">
                    <h2 className="text-success fw-bold">{compraventas.length}</h2>
                    <p className="text-muted small mb-0">Compraventas Realizadas</p>
                </Card>
                <Card body className="text-center shadow-sm">
                    <h2 className="text-info fw-bold">{volumenTotal}€</h2>
                    <p className="text-muted small mb-0">Volumen Total</p>
                </Card>
            </div>

            <Card className="mb-4 shadow-sm">
                <Card.Header><h5 className="mb-0">Usuarios Registrados</h5></Card.Header>
                {usuarios.length === 0 ? (
                    <Card.Body><Alert variant="info" className="mb-0">No hay usuarios registrados</Alert></Card.Body>
                ) : (
                    <Table responsive hover className="mb-0">
                        <thead>
                            <tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Fecha Registro</th></tr>
                        </thead>
                        <tbody>
                            {usuarios.map(u => (
                                <tr key={u.id}>
                                    <td>{u.id}</td>
                                    <td>{u.nombre} {u.apellidos}</td>
                                    <td>{u.email}</td>
                                    <td><Badge bg={u.rol === 'admin' ? 'danger' : 'primary'}>{u.rol}</Badge></td>
                                    <td>{new Date(u.fecha_registro).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card>

            <Card className="shadow-sm">
                <Card.Header><h5 className="mb-0">Compraventas Realizadas</h5></Card.Header>
                {compraventas.length === 0 ? (
                    <Card.Body><Alert variant="info" className="mb-0">No hay compraventas registradas</Alert></Card.Body>
                ) : (
                    <Table responsive hover className="mb-0">
                        <thead>
                            <tr><th>ID</th><th>Producto</th><th>Precio</th><th>Vendedor</th><th>Comprador</th><th>Fecha</th></tr>
                        </thead>
                        <tbody>
                            {compraventas.map(cv => (
                                <tr key={cv.id}>
                                    <td>{cv.id}</td>
                                    <td>{cv.titulo}</td>
                                    <td className="fw-bold text-primary">{cv.precio}€</td>
                                    <td>{cv.vendedor_nombre} {cv.vendedor_apellidos}</td>
                                    <td>{cv.comprador_nombre} {cv.comprador_apellidos}</td>
                                    <td>{new Date(cv.fecha_solicitud).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card>
        </Container>
    );
};

export default DashboardAdmin;
