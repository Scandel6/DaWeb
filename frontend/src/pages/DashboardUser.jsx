import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Tabs, Tab, Table } from 'react-bootstrap';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import '../styles/custom.css';

const DashboardUser = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('crear');
    const [newProduct, setNewProduct] = useState({ titulo: '', descripcion: '', precio: '', estado: 'nuevo', categoria_id: '', envio_disponible: false, lugar_recogida: '' });
    const [categorias, setCategorias] = useState([]);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');
    const [productosVenta, setProductosVenta] = useState([]);
    const [productosVendidos, setProductosVendidos] = useState([]);
    const [productosComprados, setProductosComprados] = useState([]);
    const [loadingListas, setLoadingListas] = useState(false);

    useEffect(() => {
        (async () => {
            try { setCategorias(await api.get('/productos/categorias')); } catch {}
        })();
        loadUserProducts();
    }, []);

    const loadUserProducts = async () => {
        setLoadingListas(true);
        try {
            const [vta, ven, com] = await Promise.all([
                api.get(`/compraventas/usuarios/${user.id}/venta`),
                api.get(`/compraventas/usuarios/${user.id}/vendidos`),
                api.get(`/compraventas/usuarios/${user.id}/comprados`)
            ]);
            setProductosVenta(vta.products || []);
            setProductosVendidos(ven.products || []);
            setProductosComprados(com.products || []);
        } catch {} finally {
            setLoadingListas(false);
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setCreating(true);
        setCreateError('');
        setCreateSuccess('');
        try {
            await api.post('/productos', {
                ...newProduct,
                precio: parseFloat(newProduct.precio),
                categoria_id: newProduct.categoria_id ? parseInt(newProduct.categoria_id) : null
            });
            setCreateSuccess('Producto creado exitosamente');
            setNewProduct({ titulo: '', descripcion: '', precio: '', estado: 'nuevo', categoria_id: '', envio_disponible: false, lugar_recogida: '' });
            loadUserProducts();
        } catch (err) {
            setCreateError(err.message);
        } finally {
            setCreating(false);
        }
    };

    const update = (field) => (e) => {
        const { value, type, checked } = e.target;
        setNewProduct(prev => ({ ...prev, [field]: type === 'checkbox' ? checked : value }));
    };

    const OPT_ESTADOS = ['nuevo', 'como nuevo', 'buen estado', 'aceptable', 'para piezas o reparar'];

    return (
        <Container className="py-4">
            <h1 className="h3 mb-1">Mi Panel</h1>
            <p className="text-muted mb-4">Gestiona tus productos y compraventas</p>
            
            <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'crear')} className="mb-4">
                <Tab eventKey="crear" title="Crear Producto">
                    <Card className="shadow-sm">
                        <Card.Header><h5 className="mb-0">Nuevo Producto</h5></Card.Header>
                        <Card.Body>
                            {createError && <Alert variant="danger">{createError}</Alert>}
                            {createSuccess && <Alert variant="success">{createSuccess}</Alert>}
                            <Form onSubmit={handleCreateProduct}>
                                <div className="filters-grid">
                                    <Form.Group>
                                        <Form.Label>Título *</Form.Label>
                                        <Form.Control type="text" value={newProduct.titulo} onChange={update('titulo')} required />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Precio (€) *</Form.Label>
                                        <Form.Control type="number" value={newProduct.precio} onChange={update('precio')} step="0.01" min="0" required />
                                    </Form.Group>
                                </div>
                                <Form.Group className="mt-3">
                                    <Form.Label>Descripción</Form.Label>
                                    <Form.Control as="textarea" value={newProduct.descripcion} onChange={update('descripcion')} rows={3} />
                                </Form.Group>
                                <div className="filters-grid mt-3">
                                    <Form.Group>
                                        <Form.Label>Estado *</Form.Label>
                                        <Form.Select value={newProduct.estado} onChange={update('estado')} required>
                                            {OPT_ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                                        </Form.Select>
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Categoría</Form.Label>
                                        <Form.Select value={newProduct.categoria_id} onChange={update('categoria_id')}>
                                            <option value="">Sin categoría</option>
                                            {categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nombre}</option>)}
                                        </Form.Select>
                                    </Form.Group>
                                </div>
                                <div className="filters-grid mt-3">
                                    <Form.Group>
                                        <Form.Label>Lugar de recogida</Form.Label>
                                        <Form.Control type="text" value={newProduct.lugar_recogida} onChange={update('lugar_recogida')} placeholder="Ej: Murcia centro" />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Check type="checkbox" label="Envío disponible" checked={newProduct.envio_disponible} onChange={update('envio_disponible')} className="mt-4" />
                                    </Form.Group>
                                </div>
                                <Button type="submit" variant="primary" className="mt-3" disabled={creating}>
                                    {creating ? 'Creando...' : 'Crear Producto'}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Tab>

                <Tab eventKey="venta" title={`En Venta (${productosVenta.length})`}>
                    <Card className="shadow-sm">
                        <Card.Header><h5 className="mb-0">Mis Productos en Venta</h5></Card.Header>
                        <Card.Body>
                            {loadingListas ? <Loading /> : productosVenta.length === 0 ? (
                                <Alert variant="info" className="mb-0">No tienes productos en venta</Alert>
                            ) : (
                                <div className="dashboard-products-grid">
                                    {productosVenta.map(p => <ProductCard key={p.id} product={p} />)}
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Tab>

                <Tab eventKey="vendidos" title={`Vendidos (${productosVendidos.length})`}>
                    <Card className="shadow-sm">
                        <Card.Header><h5 className="mb-0">Productos Vendidos</h5></Card.Header>
                        {loadingListas ? <Loading /> : productosVendidos.length === 0 ? (
                            <Card.Body><Alert variant="info" className="mb-0">No has vendido ningún producto todavía</Alert></Card.Body>
                        ) : (
                            <Table responsive hover className="mb-0">
                                <thead><tr><th>Título</th><th>Precio</th><th>Comprador</th><th>Fecha</th></tr></thead>
                                <tbody>
                                    {productosVendidos.map(p => (
                                        <tr key={p.id}><td>{p.titulo}</td><td className="fw-bold text-primary">{p.precio}€</td><td>{p.comprador_nombre} {p.comprador_apellidos}</td><td>{new Date(p.fecha_solicitud).toLocaleDateString()}</td></tr>
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </Card>
                </Tab>

                <Tab eventKey="comprados" title={`Comprados (${productosComprados.length})`}>
                    <Card className="shadow-sm">
                        <Card.Header><h5 className="mb-0">Productos Comprados</h5></Card.Header>
                        {loadingListas ? <Loading /> : productosComprados.length === 0 ? (
                            <Card.Body><Alert variant="info" className="mb-0">No has comprado ningún producto todavía</Alert></Card.Body>
                        ) : (
                            <Table responsive hover className="mb-0">
                                <thead><tr><th>Título</th><th>Precio</th><th>Vendedor</th><th>Fecha</th></tr></thead>
                                <tbody>
                                    {productosComprados.map(p => (
                                        <tr key={p.id}><td>{p.titulo}</td><td className="fw-bold text-primary">{p.precio}€</td><td>{p.vendedor_nombre} {p.vendedor_apellidos}</td><td>{new Date(p.fecha_solicitud).toLocaleDateString()}</td></tr>
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </Card>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default DashboardUser;
