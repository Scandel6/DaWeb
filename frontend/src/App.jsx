import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Loading from './components/Loading'
import HomePage from './pages/HomePage'
import Login from './pages/Login'
import Register from './pages/Register'
import ProductDetail from './pages/ProductDetail'
import DashboardUser from './pages/DashboardUser'
import DashboardAdmin from './pages/DashboardAdmin'
import './App.css'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <Loading />
  }

  return (
    <div className="app">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/dashboard" element={
          user ? <DashboardUser /> : <Navigate to="/login" />
        } />
        <Route path="/admin" element={
          user?.rol === 'admin' ? <DashboardAdmin /> : <Navigate to="/" />
        } />
      </Routes>
    </div>
  )
}

export default App
