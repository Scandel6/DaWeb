import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Form, Button, Card } from 'react-bootstrap';
import '../styles/custom.css';

const FilterForm = ({ onFilter, initialFilters = {} }) => {
    const [categorias, setCategorias] = useState([]);
    const [filters, setFilters] = useState({
        categoria: initialFilters.categoria || '',
        descripcion: initialFilters.descripcion || '',
        estado: initialFilters.estado || '',
        precio_max: initialFilters.precio_max || ''
    });

    useEffect(() => {
        (async () => {
            try {
                const data = await api.get('/productos/categorias');
                setCategorias(data);
            } catch (error) {
                console.error('Error al cargar categorías:', error);
            }
        })();
    }, []);

    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleClear = () => {
        const empty = { categoria: '', descripcion: '', estado: '', precio_max: '' };
        setFilters(empty);
        onFilter(empty);
    };

    return (
        <Card className="mb-4 shadow-sm">
            <Card.Body>
                <Form onSubmit={(e) => { e.preventDefault(); onFilter(filters); }}>
                    <div className="filters-grid">
                        <Form.Group>
                            <Form.Label>Buscar</Form.Label>
                            <Form.Control type="text" name="descripcion" placeholder="Título o descripción..." value={filters.descripcion} onChange={handleChange} />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Categoría</Form.Label>
                            <Form.Select name="categoria" value={filters.categoria} onChange={handleChange}>
                                <option value="">Todas</option>
                                {categorias.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Estado</Form.Label>
                            <Form.Select name="estado" value={filters.estado} onChange={handleChange}>
                                <option value="">Todos</option>
                                <option value="nuevo">Nuevo</option>
                                <option value="como nuevo">Como nuevo</option>
                                <option value="buen estado">Buen estado</option>
                                <option value="aceptable">Aceptable</option>
                                <option value="para piezas o reparar">Para piezas o reparar</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Precio máximo</Form.Label>
                            <Form.Control type="number" name="precio_max" placeholder="€" value={filters.precio_max} onChange={handleChange} min="0" step="0.01" />
                        </Form.Group>
                    </div>
                    <div className="d-flex gap-2 mt-3">
                        <Button type="submit" variant="primary">Filtrar</Button>
                        <Button type="button" variant="outline-secondary" onClick={handleClear}>Limpiar</Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default FilterForm;
