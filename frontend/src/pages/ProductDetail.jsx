import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Alert } from 'react-bootstrap';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [purchasing, setPurchasing] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setError('');
            try {
                const data = await api.get(`/productos/${id}`);
                setProduct(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const handlePurchase = async () => {
        if (!user) { navigate('/login'); return; }
        setPurchasing(true);
        setError('');
        try {
            await api.post('/compraventas', { producto_id: parseInt(id) });
            alert('¡Compra solicitada con éxito!');
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setPurchasing(false);
        }
    };

    if (loading) return <Container className="py-4"><Loading /></Container>;

    if (error) return (
        <Container className="py-5">
            <Alert variant="danger">{error}</Alert>
            <div className="text-center mt-3">
                <Link to="/" className="btn btn-outline-primary">Volver al inicio</Link>
            </div>
        </Container>
    );

    if (!product) return (
        <Container className="py-5 text-center">
            <p className="text-muted mb-3">Producto no encontrado</p>
            <Link to="/" className="btn btn-outline-primary">Volver al inicio</Link>
        </Container>
    );

    return (
        <Container className="py-4">
            <Link to="/" className="d-inline-block mb-4">&larr; Volver</Link>

            <Card className="shadow-sm">
                <Row className="g-0">
                    <Col md={12}>
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <Card.Title as="h1" className="mb-0">{product.titulo}</Card.Title>
                                <Badge bg="light" text="dark">{product.estado}</Badge>
                            </div>
                            <h2 className="text-primary fw-bold mb-4">{product.precio}€</h2>

                            <div className="mb-4">
                                {[
                                    ['Categoría', product.categoria_nombre || 'Sin categoría'],
                                    ['Estado', product.estado],
                                    ['Visualizaciones', product.num_visualizaciones],
                                    ['Envío', <span className={product.envio_disponible ? 'text-success' : 'text-danger'}>{product.envio_disponible ? 'Disponible' : 'No disponible'}</span>],
                                    ['Recogida', product.lugar_recogida || 'No especificado'],
                                    ['Publicado', new Date(product.fecha_publicacion).toLocaleDateString()]
                                ].map(([label, value]) => (
                                    <div key={label} className="border-bottom py-2">
                                        <strong>{label}:</strong> {value}
                                    </div>
                                ))}
                            </div>

                            <div className="mb-4">
                                <h5>Descripción</h5>
                                <p className="text-muted">{product.descripcion || 'Sin descripción'}</p>
                            </div>

                            <div className="bg-light p-3 rounded mb-4">
                                <h5>Vendedor</h5>
                                <p className="mb-1">{product.vendedor_nombre} {product.vendedor_apellidos}</p>
                                <p className="text-muted mb-0">{product.vendedor_email}</p>
                            </div>

                            {user?.id === product.vendedor_id && (
                                <Alert variant="warning" className="text-center mb-0">Este es tu producto</Alert>
                            )}

                            {user?.rol === 'admin' && user?.id !== product.vendedor_id && (
                                <Alert variant="info" className="text-center mb-0">Los administradores no pueden comprar productos</Alert>
                            )}

                            {user?.id !== product.vendedor_id && user?.rol !== 'admin' && (
                                <Button variant="success" size="lg" className="w-100" onClick={handlePurchase} disabled={purchasing}>
                                    {purchasing ? 'Procesando...' : 'Solicitar Compra'}
                                </Button>
                            )}
                        </Card.Body>
                    </Col>
                </Row>
            </Card>
        </Container>
    );
};

export default ProductDetail;
