import { Navbar as BSNavbar, Container, Nav, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <BSNavbar bg="dark" variant="dark" expand="lg" sticky="top">
            <Container>
                <BSNavbar.Brand as={Link} to="/">
                    Compraventa 2ª Mano
                </BSNavbar.Brand>
                
                <BSNavbar.Toggle aria-controls="main-navbar" />
                
                <BSNavbar.Collapse id="main-navbar">
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/">
                            Inicio
                        </Nav.Link>
                        
                        {user && user.rol === 'usuario' && (
                            <Nav.Link as={Link} to="/dashboard">
                                Mi Panel
                            </Nav.Link>
                        )}
                        
                        {user && user.rol === 'admin' && (
                            <Nav.Link as={Link} to="/admin">
                                Panel Admin
                            </Nav.Link>
                        )}
                    </Nav>
                    
                    <Nav>
                        {!user ? (
                            <>
                                <Nav.Link as={Link} to="/login">
                                    Iniciar Sesión
                                </Nav.Link>
                                <Nav.Link as={Link} to="/register">
                                    Registrarse
                                </Nav.Link>
                            </>
                        ) : (
                            <>
                                <BSNavbar.Text className="me-3">
                                    {user.nombre} {user.apellidos}
                                </BSNavbar.Text>
                                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                                    Cerrar Sesión
                                </Button>
                            </>
                        )}
                    </Nav>
                </BSNavbar.Collapse>
            </Container>
        </BSNavbar>
    );
};

export default Navbar;
