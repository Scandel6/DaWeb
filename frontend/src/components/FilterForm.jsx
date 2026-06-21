import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Form, Row, Col, Button, Card } from 'react-bootstrap';

const FilterForm = ({ onFilter, initialFilters = {} }) => {
    const [categorias, setCategorias] = useState([]);
    const [filters, setFilters] = useState({
        categoria: initialFilters.categoria || '',
        descripcion: initialFilters.descripcion || '',
        estado: initialFilters.estado || '',
        precio_max: initialFilters.precio_max || ''
    });

    useEffect(() => {
        loadCategorias();
    }, []);

    const loadCategorias = async () => {
        try {
            const data = await api.get('/productos/categorias');
            setCategorias(data);
        } catch (error) {
            console.error('Error al cargar categorías:', error);
        }
    };

    const handleChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onFilter(filters);
    };

    const handleClear = () => {
        const emptyFilters = {
            categoria: '',
            descripcion: '',
            estado: '',
            precio_max: ''
        };
        setFilters(emptyFilters);
        onFilter(emptyFilters);
    };

    return (
        <Card className="shadow-sm mb-4">
            <Card.Body>
                <Form onSubmit={handleSubmit}>
                    <Row className="g-3">
                        <Col md={3}>
                            <Form.Group>
                                <Form.Label>Buscar</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="descripcion"
                                    value={filters.descripcion}
                                    onChange={handleChange}
                                    placeholder="Título o descripción..."
                                />
                            </Form.Group>
                        </Col>

                        <Col md={3}>
                            <Form.Group>
                                <Form.Label>Categoría</Form.Label>
                                <Form.Select
                                    name="categoria"
                                    value={filters.categoria}
                                    onChange={handleChange}
                                >
                                    <option value="">Todas</option>
                                    {categorias.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={3}>
                            <Form.Group>
                                <Form.Label>Estado</Form.Label>
                                <Form.Select
                                    name="estado"
                                    value={filters.estado}
                                    onChange={handleChange}
                                >
                                    {/* Hardcodeado, cambiar? */}
                                    <option value="">Todos</option>
                                    <option value="nuevo">Nuevo</option>
                                    <option value="como nuevo">Como nuevo</option>
                                    <option value="buen estado">Buen estado</option>
                                    <option value="aceptable">Aceptable</option>
                                    <option value="para piezas o reparar">Para piezas o reparar</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={3}>
                            <Form.Group>
                                <Form.Label>Precio máximo</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="precio_max"
                                    value={filters.precio_max}
                                    onChange={handleChange}
                                    placeholder="€"
                                    min="0"
                                    step="0.01"
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                    <div className="d-flex gap-2 mt-3">
                        <Button type="submit" variant="primary">Filtrar</Button>
                        <Button type="button" variant="secondary" onClick={handleClear}>Limpiar</Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default FilterForm;
