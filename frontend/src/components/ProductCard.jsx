import { Link } from 'react-router-dom';
import { Card, Badge } from 'react-bootstrap';
import '../styles/custom.css';

const ProductCard = ({ product }) => {
    return (
        <Card className="h-100 shadow-sm">
            <div className="product-image position-relative">
                <Badge bg="light" text="dark" className="position-absolute top-0 end-0 m-2">
                    {product.estado}
                </Badge>
            </div>
            <Card.Body>
                <Card.Title>
                    <Link to={`/producto/${product.id}`} className="text-decoration-none text-dark">
                        {product.titulo}
                    </Link>
                </Card.Title>
                <h4 className="text-primary mb-2">{product.precio}€</h4>
                {product.categoria_nombre && (
                    <Card.Text className="text-muted small mb-2">{product.categoria_nombre}</Card.Text>
                )}
                <div className="d-flex justify-content-between small text-muted mb-2">
                    <span>{product.num_visualizaciones} visualizaciones</span>
                    {product.envio_disponible && <span className="text-success">Envío disponible</span>}
                </div>
                <Card.Text className="small text-muted">{product.lugar_recogida}</Card.Text>
            </Card.Body>
        </Card>
    );
};

export default ProductCard;
