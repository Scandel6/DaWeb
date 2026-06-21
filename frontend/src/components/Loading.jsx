import { Spinner } from 'react-bootstrap';

const Loading = () => (
    <div className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary" />
        <p className="mt-2 text-muted">Cargando...</p>
    </div>
);

export default Loading;
