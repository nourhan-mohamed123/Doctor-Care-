import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/Toast'
import './Appointments.css'

const API_URL = 'http://localhost:3001'

function Appointments() {
  const navigate = useNavigate()
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      navigate('/login')
      return
    }
    setUser(JSON.parse(storedUser))
  }, [navigate])

  useEffect(() => {
    if (!user) return

    const fetchData = async () => {
      try {
        const [appointmentsRes, doctorsRes] = await Promise.all([
          fetch(`${API_URL}/appointments`),
          fetch(`${API_URL}/doctors`)
        ])
        
        const appointmentsData = await appointmentsRes.json()
        const doctorsData = await doctorsRes.json()
        
        // Filter appointments for the logged-in user
        const userAppointments = appointmentsData.filter(
          apt => apt.patientId === user.id || apt.patientId === parseInt(user.id)
        )
        
        setAppointments(userAppointments)
        setDoctors(doctorsData)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('فشل تحميل المواعيد. يرجى المحاولة مرة أخرى.')
        setLoading(false)
      }
    }

    fetchData()
  }, [user])

  const getDoctorById = (doctorId) => {
    return doctors.find(d => d.id === String(doctorId) || d.id === doctorId)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'status-confirmed'
      case 'pending': return 'status-pending'
      case 'cancelled': return 'status-cancelled'
      case 'completed': return 'status-completed'
      default: return 'status-pending'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed': return 'مؤكد'
      case 'pending': return 'قيد الانتظار'
      case 'cancelled': return 'ملغى'
      case 'completed': return 'مكتمل'
      default: return status
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ar-EG', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'م' : 'ص'
    const formattedHour = hour % 12 || 12
    return `${formattedHour}:${minutes} ${ampm}`
  }

  const isUpcoming = (dateString) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const appointmentDate = new Date(dateString)
    return appointmentDate >= today
  }

  const filteredAppointments = appointments.filter(apt => {
    if (activeFilter === 'upcoming') {
      if (!isUpcoming(apt.date)) return false
    } else if (activeFilter === 'past') {
      if (isUpcoming(apt.date)) return false
    } else if (activeFilter !== 'all') {
      if (apt.status !== activeFilter) return false
    }
    if (searchQuery) {
      const doctor = getDoctorById(apt.doctorId)
      const searchLower = searchQuery.toLowerCase()
      const matchesDoctor = doctor?.name?.toLowerCase().includes(searchLower)
      const matchesReason = apt.reason?.toLowerCase().includes(searchLower)
      const matchesDate = apt.date?.includes(searchQuery)
      return matchesDoctor || matchesReason || matchesDate
    }
    return true
  })

  const handleCancelAppointment = async (appointmentId) => {
    try {
      const response = await fetch(`${API_URL}/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'cancelled' })
      })

      if (response.ok) {
        setAppointments(appointments.map(apt => 
          apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt
        ))
        toast.success('تم إلغاء الموعد بنجاح')
      } else {
        toast.error('فشل إلغاء الموعد')
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      toast.error('فشل إلغاء الموعد. يرجى المحاولة مرة أخرى.')
    }
  }

  const confirmCancel = (appointmentId) => {
    if (window.confirm('هل أنت متأكد أنك تريد إلغاء هذا الموعد؟')) {
      handleCancelAppointment(appointmentId)
    }
  }

  const stats = {
    total: appointments.length,
    upcoming: appointments.filter(apt => isUpcoming(apt.date) && apt.status !== 'cancelled').length,
    completed: appointments.filter(apt => !isUpcoming(apt.date) || apt.status === 'completed').length,
    cancelled: appointments.filter(apt => apt.status === 'cancelled').length
  }

  if (loading) {
    return (
      <div className="appointments-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>جاري تحميل المواعيد...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="appointments-page">
      <section className="appointments-hero">
        <div className="container">
          <div className="hero-content">
            <nav className="breadcrumb">
              <Link to="/">الرئيسية</Link>
              <span>/</span>
              <span className="current">مواعيدي</span>
            </nav>
            <h1>مواعيدي</h1>
            <p>إدارة وتتبع جميع مواعيدك الطبية في مكان واحد</p>
          </div>
        </div>
        <div className="hero-pattern"></div>
      </section>
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon total">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">إجمالي المواعيد</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon upcoming">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-number">{stats.upcoming}</span>
                <span className="stat-label">القادمة</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon completed">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-number">{stats.completed}</span>
                <span className="stat-label">المكتملة</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cancelled">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-number">{stats.cancelled}</span>
                <span className="stat-label">الغاء</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="appointments-content">
        <div className="container">
          <div className="controls-bar">
            <div className="filter-tabs">
              {[
                { key: 'all', label: 'الكل' },
                { key: 'upcoming', label: 'القادمة' },
                { key: 'past', label: 'السابقة' },
                { key: 'confirmed', label: 'المؤكدة' },
                { key: 'pending', label: 'قيد الانتظار' },
                { key: 'cancelled', label: 'الملغاة' }
              ].map(filter => (
                <button
                  key={filter.key}
                  className={`filter-tab ${activeFilter === filter.key ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="search-box">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              <input
                type="text"
                placeholder="ابحث حسب الطبيب، السبب، أو التاريخ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          {filteredAppointments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                  <line x1="9" y1="16" x2="15" y2="16"></line>
                </svg>
              </div>
              <h3>لم يتم العثور على مواعيد</h3>
              <p>
                {activeFilter !== 'all' 
                  ? `ليس لديك أي مواعيد ${
                      activeFilter === 'upcoming' ? 'قادمة' :
                      activeFilter === 'past' ? 'سابقة' :
                      activeFilter === 'confirmed' ? 'مؤكدة' :
                      activeFilter === 'pending' ? 'قيد الانتظار' :
                      activeFilter === 'cancelled' ? 'ملغاة' : ''
                    }.`
                  : "لم تحجز أي مواعيد بعد."}
              </p>
              <Link to="/doctors" className="btn btn-primary">
                احجز موعد
              </Link>
            </div>
          ) : (
            <div className="appointments-grid">
              {filteredAppointments.map(appointment => {
                const doctor = getDoctorById(appointment.doctorId)
                return (
                  <div 
                    key={appointment.id} 
                    className={`appointment-card ${!isUpcoming(appointment.date) ? 'past' : ''}`}
                  >
                    <div className="appointment-header">
                      <span className={`status-badge ${getStatusColor(appointment.status)}`}>
                        {getStatusText(appointment.status)}
                      </span>
                      {isUpcoming(appointment.date) && appointment.status !== 'cancelled' && (
                        <span className="upcoming-badge">قادم</span>
                      )}
                    </div>

                    <div className="appointment-body">
                      {doctor && (
                        <div className="doctor-info">
                          <img 
                            src={doctor.image} 
                            alt={doctor.name}
                            className="doctor-avatar"
                          />
                          <div className="doctor-details">
                            <h4>{doctor.name}</h4>
                            <p>{doctor.specialty}</p>
                          </div>
                        </div>
                      )}

                      <div className="appointment-details">
                        <div className="detail-item">
                          <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                          <span>{formatDate(appointment.date)}</span>
                        </div>
                        <div className="detail-item">
                          <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          <span>{formatTime(appointment.time)}</span>
                        </div>
                        <div className="detail-item reason">
                          <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                          </svg>
                          <span>{appointment.reason}</span>
                        </div>
                      </div>
                    </div>

                    <div className="appointment-footer">
                      <Link 
                        to={`/appointments/${appointment.id}`} 
                        className="btn btn-outline"
                      >
                        عرض التفاصيل
                      </Link>
                      {isUpcoming(appointment.date) && 
                       appointment.status !== 'cancelled' && 
                       appointment.status !== 'completed' && (
                        <button 
                          className="btn btn-cancel"
                          onClick={() => confirmCancel(appointment.id)}
                        >
                          إلغاء
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Book New Appointment CTA */}
          <div className="book-cta">
            <div className="cta-content">
              <div className="cta-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                </svg>
              </div>
              <div className="cta-text">
                <h3>هل تحتاج لرؤية طبيب؟</h3>
                <p>تصفح قائمة الأخصائيين واحجز الموعد المناسب لك.</p>
              </div>
            </div>
            <Link to="/doctors" className="btn btn-primary btn-lg">
              اعثر على طبيب
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Appointments
