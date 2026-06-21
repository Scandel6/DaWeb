import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Tabs, Tab, Table, Badge } from 'react-bootstrap';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const DashboardUser = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('crear');
    
    // Estado para crear producto
    const [newProduct, setNewProduct] = useState({
        titulo: '',
        descripcion: '',
        precio: '',
        estado: 'nuevo',
        categoria_id: '',
        envio_disponible: false,
        lugar_recogida: ''
    });
    const [categorias, setCategorias] = useState([]);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    // Estado para listados
    const [productosVenta, setProductosVenta] = useState([]);
    const [productosVendidos, setProductosVendidos] = useState([]);
    const [productosComprados, setProductosComprados] = useState([]);
    const [loadingListas, setLoadingListas] = useState(false);

    useEffect(() => {
        loadCategorias();
        loadUserProducts();
    }, []);

    const loadCategorias = async () => {
        try {
            const data = await api.get('/productos/categorias');
            setCategorias(data);
        } catch (error) {
            console.error('Error al cargar categorías:', error);
        }
    };

    const loadUserProducts = async () => {
        setLoadingListas(true);
        try {
            // Cargar productos en venta
            const ventaResponse = await api.get(`/compraventas/usuarios/${user.id}/venta`);
            setProductosVenta(ventaResponse.products || []);

            // Cargar productos vendidos
            const vendidosResponse = await api.get(`/compraventas/usuarios/${user.id}/vendidos`);
            setProductosVendidos(vendidosResponse.products || []);

            // Cargar productos comprados
            const compradosResponse = await api.get(`/compraventas/usuarios/${user.id}/comprados`);
            setProductosComprados(compradosResponse.products || []);
        } catch (error) {
            console.error('Error al cargar productos del usuario:', error);
        } finally {
            setLoadingListas(false);
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setCreating(true);
        setCreateError('');
        setCreateSuccess('');

        try {
            const productData = {
                ...newProduct,
                precio: parseFloat(newProduct.precio),
                categoria_id: newProduct.categoria_id ? parseInt(newProduct.categoria_id) : null
            };
            
            await api.post('/productos', productData);
            setCreateSuccess('Producto creado exitosamente');
            
            // Resetear formulario
            setNewProduct({
                titulo: '',
                descripcion: '',
                precio: '',
                estado: 'nuevo',
                categoria_id: '',
                envio_disponible: false,
                lugar_recogida: ''
            });
            
            // Recargar productos
            loadUserProducts();
        } catch (error) {
            setCreateError(error.message);
        } finally {
            setCreating(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setNewProduct(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    return (
        <Container className="py-4">
            <h1 className="mb-4">Panel de Usuario</h1>
            
            <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k || 'crear')}
                className="mb-4"
            >
                {/* Tab para crear producto */}
                <Tab eventKey="crear" title="Crear Producto">
                    <Card>
                        <Card.Body>
                            <h3 className="mb-3">Nuevo Producto</h3>
                            
                            {createError && <Alert variant="danger">{createError}</Alert>}
                            {createSuccess && <Alert variant="success">{createSuccess}</Alert>}
                            
                            <Form onSubmit={handleCreateProduct}>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Título *</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="titulo"
                                                value={newProduct.titulo}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Precio *</Form.Label>
                                            <Form.Control
                                                type="number"
                                                name="precio"
                                                value={newProduct.precio}
                                                onChange={handleInputChange}
                                                step="0.01"
                                                min="0"
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-3">
                                    <Form.Label>Descripción</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        name="descripcion"
                                        value={newProduct.descripcion}
                                        onChange={handleInputChange}
                                        rows={3}
                                    />
                                </Form.Group>

                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Estado *</Form.Label>
                                            <Form.Select
                                                name="estado"
                                                value={newProduct.estado}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="nuevo">Nuevo</option>
                                                <option value="como nuevo">Como nuevo</option>
                                                <option value="buen estado">Buen estado</option>
                                                <option value="aceptable">Aceptable</option>
                                                <option value="para piezas o reparar">Para piezas o reparar</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Categoría</Form.Label>
                                            <Form.Select
                                                name="categoria_id"
                                                value={newProduct.categoria_id}
                                                onChange={handleInputChange}
                                            >
                                                <option value="">Sin categoría</option>
                                                {categorias.map(cat => (
                                                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Lugar de recogida</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="lugar_recogida"
                                                value={newProduct.lugar_recogida}
                                                onChange={handleInputChange}
                                                placeholder="Ej: Murcia centro"
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Check
                                                type="checkbox"
                                                name="envio_disponible"
                                                label="Envío disponible"
                                                checked={newProduct.envio_disponible}
                                                onChange={handleInputChange}
                                                className="mt-4"
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Button type="submit" variant="primary" disabled={creating}>
                                    {creating ? 'Creando...' : 'Crear Producto'}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Tab>

                {/* Tab para productos en venta */}
                <Tab eventKey="venta" title="Mis Productos en Venta">
                    <Card>
                        <Card.Body>
                            <h3 className="mb-3">Productos en Venta ({productosVenta.length})</h3>
                            
                            {loadingListas ? (
                                <div className="text-center py-4">Cargando...</div>
                            ) : productosVenta.length === 0 ? (
                                <Alert variant="info">No tienes productos en venta</Alert>
                            ) : (
                                <Row className="g-3">
                                    {productosVenta.map(product => (
                                        <Col key={product.id} xs={12} sm={6} lg={4}>
                                            <ProductCard product={product} />
                                        </Col>
                                    ))}
                                </Row>
                            )}
                        </Card.Body>
                    </Card>
                </Tab>

                {/* Tab para productos vendidos */}
                <Tab eventKey="vendidos" title="Productos Vendidos">
                    <Card>
                        <Card.Body>
                            <h3 className="mb-3">Productos Vendidos ({productosVendidos.length})</h3>
                            
                            {loadingListas ? (
                                <div className="text-center py-4">Cargando...</div>
                            ) : productosVendidos.length === 0 ? (
                                <Alert variant="info">No has vendido ningún producto todavía</Alert>
                            ) : (
                                <Table responsive hover>
                                    <thead>
                                        <tr>
                                            <th>Título</th>
                                            <th>Precio</th>
                                            <th>Comprador</th>
                                            <th>Fecha venta</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productosVendidos.map(product => (
                                            <tr key={product.id}>
                                                <td>{product.titulo}</td>
                                                <td>{product.precio}€</td>
                                                <td>{product.comprador_nombre} {product.comprador_apellidos}</td>
                                                <td>{new Date(product.fecha_solicitud).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                </Tab>

                {/* Tab para productos comprados */}
                <Tab eventKey="comprados" title="Productos Comprados">
                    <Card>
                        <Card.Body>
                            <h3 className="mb-3">Productos Comprados ({productosComprados.length})</h3>
                            
                            {loadingListas ? (
                                <div className="text-center py-4">Cargando...</div>
                            ) : productosComprados.length === 0 ? (
                                <Alert variant="info">No has comprado ningún producto todavía</Alert>
                            ) : (
                                <Table responsive hover>
                                    <thead>
                                        <tr>
                                            <th>Título</th>
                                            <th>Precio</th>
                                            <th>Vendedor</th>
                                            <th>Fecha compra</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productosComprados.map(product => (
                                            <tr key={product.id}>
                                                <td>{product.titulo}</td>
                                                <td>{product.precio}€</td>
                                                <td>{product.vendedor_nombre} {product.vendedor_apellidos}</td>
                                                <td>{new Date(product.fecha_solicitud).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default DashboardUser;