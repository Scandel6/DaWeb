import { Link } from 'react-router-dom';
import { Card, Badge } from 'react-bootstrap';

const ProductCard = ({ product }) => (
    <Card className="h-100 shadow-sm">
        <Card.Body>
            <div className="d-flex justify-content-between align-items-start mb-2">
                <Card.Title>
                    <Link to={`/producto/${product.id}`} className="text-decoration-none">
                        {product.titulo}
                    </Link>
                </Card.Title>
                <Badge bg="light" text="dark">{product.estado}</Badge>
            </div>
            <h4 className="text-primary fw-bold mb-2">{product.precio}€</h4>
            {product.categoria_nombre && (
                <p className="text-muted small mb-2">{product.categoria_nombre}</p>
            )}
            <div className="d-flex justify-content-between small text-muted mb-2">
                <span>{product.num_visualizaciones} visualizaciones</span>
                <span className={product.envio_disponible ? 'text-success' : 'text-danger'}>
                    {product.envio_disponible ? 'Envío disponible' : 'Envío no disponible'}
                </span>
            </div>
            {product.lugar_recogida && (
                <p className="small text-muted mb-0">{product.lugar_recogida}</p>
            )}
        </Card.Body>
    </Card>
);

export default ProductCard;
