import { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from 'react-bootstrap';
import { api } from '../services/api';
import FilterForm from '../components/FilterForm';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });
    const [filters, setFilters] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadProducts();
    }, [pagination.page, filters]);

    const loadProducts = async () => {
        setLoading(true);
        setError('');

        try {
            const queryParams = new URLSearchParams({
                page: pagination.page,
                limit: pagination.limit,
                ...filters
            });

            const data = await api.get(`/productos?${queryParams}`);
            setProducts(data.products);
            setPagination(data.pagination);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = (newFilters) => {
        setFilters(newFilters);
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handlePageChange = (page) => {
        setPagination(prev => ({ ...prev, page }));
    };

    return (
        <Container className="py-4">
            <h1 className="mb-4">Productos en venta</h1>

            <FilterForm onFilter={handleFilter} initialFilters={filters} />

            {loading && <div className="text-center text-muted py-4">Cargando productos...</div>}
            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && products.length === 0 && (
                <div className="text-center text-muted py-5">No se encontraron productos</div>
            )}

            {!loading && products.length > 0 && (
                <>
                    <Row className="g-4">
                        {products.map(product => (
                            <Col key={product.id} xs={12} sm={6} lg={4} xl={3}>
                                <ProductCard product={product} />
                            </Col>
                        ))}
                    </Row>

                    <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.totalPages}
                        onPageChange={handlePageChange}
                    />
                </>
            )}
        </Container>
    );
};

export default HomePage;
