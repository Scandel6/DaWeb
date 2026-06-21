import { Navbar as BSNavbar, Nav, Button } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <BSNavbar bg="light" expand="lg">
            <BSNavbar.Brand as={Link} to="/">Compraventa 2ª Mano</BSNavbar.Brand>
            
            <BSNavbar.Toggle aria-controls="main-navbar" />
            
            <BSNavbar.Collapse id="main-navbar">
                <Nav className="me-auto mt-2 mt-lg-0">
                    <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
                    
                    {user && user.rol === 'usuario' && (
                        <Nav.Link as={NavLink} to="/dashboard">Mi Panel</Nav.Link>
                    )}
                    
                    {user && user.rol === 'admin' && (
                        <Nav.Link as={NavLink} to="/admin">Panel Admin</Nav.Link>
                    )}
                </Nav>
                
                <Nav className="ms-auto mt-2 mt-lg-0 align-items-center">
                    {!user ? (
                        <>
                            <Nav.Link as={Link} to="/login" className="me-2">
                                <Button variant="outline-primary" size="sm">Iniciar Sesión</Button>
                            </Nav.Link>
                            <Nav.Link as={Link} to="/register">
                                <Button variant="primary" size="sm">Registrarse</Button>
                            </Nav.Link>
                        </>
                    ) : (
                        <>
                            <span className="navbar-text me-3">
                                Hola, {user.nombre}
                            </span>
                            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                                Cerrar Sesión
                            </Button>
                        </>
                    )}
                </Nav>
            </BSNavbar.Collapse>
        </BSNavbar>
    );
};

export default Navbar;
