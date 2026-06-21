import { useState, useEffect } from 'react';
import { Container, Alert } from 'react-bootstrap';
import { api } from '../services/api';
import FilterForm from '../components/FilterForm';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 12,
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
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1 className="h3 mb-1">Productos en venta</h1>
                    <p className="text-muted mb-0">
                        {pagination.total} productos encontrados
                    </p>
                </div>
            </div>

            <FilterForm onFilter={handleFilter} initialFilters={filters} />

            {loading && <Loading />}
            
            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && products.length === 0 && (
                <div className="text-center py-5">
                    <p className="text-muted mb-0">No se encontraron productos con los filtros seleccionados</p>
                </div>
            )}

            {!loading && products.length > 0 && (
                <>
                    <div className="products-grid">
                        {products.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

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
