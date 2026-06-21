import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import HomePage from './pages/HomePage'
import Login from './pages/Login'
import Register from './pages/Register'
import ProductDetail from './pages/ProductDetail'
import './App.css'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading">Cargando...</div>
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/dashboard" element={
          user ? <div>DashboardUser (próximamente)</div> : <Navigate to="/login" />
        } />
        <Route path="/admin" element={
          user?.rol === 'admin' ? <div>DashboardAdmin (próximamente)</div> : <Navigate to="/" />
        } />
      </Routes>
    </div>
  )
}

export default App
