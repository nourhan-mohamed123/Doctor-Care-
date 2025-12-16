import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Doctors from './pages/Doctors'
import DoctorDetails from './pages/DoctorDetails'
import Services from './pages/Services'
import ServiceDetails from './pages/ServiceDetails'
import Appointments from './pages/Appointments'
import AppointmentDetails from './pages/AppointmentDetails'
import Header from './components/Header'
import Footer from './components/Footer'
import { ToastProvider } from './components/Toast'
function AppContent() {
  const location = useLocation()
    const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  const isProfilePage = location.pathname === '/profile'
  return (
    <div className="app">
      {!isAuthPage && !isProfilePage && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetails />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/appointments/:id" element={<AppointmentDetails />} />
      </Routes>
      
      {!isAuthPage && !isProfilePage && <Footer />}
    </div>
  )
}

function App() {
  return (
    <Router>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </Router>
  )
}

export default App

