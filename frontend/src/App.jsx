import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import './App.css'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading">Cargando...</div>
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<div>HomePage (próximamente)</div>} />
        <Route path="/login" element={<div>Login (próximamente)</div>} />
        <Route path="/register" element={<div>Register (próximamente)</div>} />
        <Route path="/producto/:id" element={<div>ProductDetail (próximamente)</div>} />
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
