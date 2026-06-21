import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Card, Row, Col, Badge, Button, Alert } from 'react-bootstrap';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import '../styles/custom.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [purchasing, setPurchasing] = useState(false);

    useEffect(() => {
        loadProduct();
    }, [id]);

    const loadProduct = async () => {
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
    };

    const handlePurchase = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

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

    if (loading) {
        return <Container className="py-5 text-center text-muted">Cargando producto...</Container>;
    }

    if (error) {
        return (
            <Container className="py-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    if (!product) {
        return <Container className="py-5 text-center text-muted">Producto no encontrado</Container>;
    }

    return (
        <Container className="py-4">
            <div className="mb-3">
                <Link to="/" className="text-decoration-none">← Volver</Link>
            </div>

            <Card className="shadow-sm">
                <Row className="g-0">
                    <Col md={6}>
                        <div className="product-image-detail h-100 d-flex align-items-start justify-content-end p-3">
                            <Badge bg="light" text="dark" className="fs-6">{product.estado}</Badge>
                        </div>
                    </Col>
                    <Col md={6}>
                        <Card.Body className="p-4">
                            <Card.Title as="h1" className="mb-3">{product.titulo}</Card.Title>
                            <h2 className="text-primary mb-4">{product.precio}€</h2>

                            <div className="mb-4">
                                <div className="border-bottom py-2">
                                    <strong>Categoría:</strong> {product.categoria_nombre || 'Sin categoría'}
                                </div>
                                <div className="border-bottom py-2">
                                    <strong>Estado:</strong> {product.estado}
                                </div>
                                <div className="border-bottom py-2">
                                    <strong>Visualizaciones:</strong> {product.num_visualizaciones}
                                </div>
                                <div className="border-bottom py-2">
                                    <strong>Envío:</strong> {product.envio_disponible ? 'Disponible' : 'No disponible'}
                                </div>
                                <div className="border-bottom py-2">
                                    <strong>Recogida:</strong> {product.lugar_recogida || 'No especificado'}
                                </div>
                                <div className="border-bottom py-2">
                                    <strong>Publicado:</strong> {new Date(product.fecha_publicacion).toLocaleDateString()}
                                </div>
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

                            {user?.id !== product.vendedor_id && (
                                <Button
                                    variant="success"
                                    size="lg"
                                    className="w-100"
                                    onClick={handlePurchase}
                                    disabled={purchasing}
                                >
                                    {purchasing ? 'Procesando...' : 'Solicitar Compra'}
                                </Button>
                            )}

                            {user?.id === product.vendedor_id && (
                                <Alert variant="warning" className="text-center mb-0">
                                    Este es tu producto
                                </Alert>
                            )}
                        </Card.Body>
                    </Col>
                </Row>
            </Card>
        </Container>
    );
};

export default ProductDetail;
