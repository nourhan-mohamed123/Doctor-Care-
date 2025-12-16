import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import './Profile.css'

const API_URL = 'http://localhost:3001'

function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      navigate('/login')
      return
    }
    
    const userData = JSON.parse(storedUser)
    setUser(userData)
    setFormData(userData)

    const fetchData = async () => {
      try {
        const [appointmentsRes, doctorsRes] = await Promise.all([
          fetch(`${API_URL}/appointments`),
          fetch(`${API_URL}/doctors`)
        ])
        
        const appointmentsData = await appointmentsRes.json()
        const doctorsData = await doctorsRes.json()
        
        setAppointments(appointmentsData)
        setDoctors(doctorsData)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setLoading(false)
      }
    }

    fetchData()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async () => {
    try {
      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const updatedUser = await response.json()
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        setEditing(false)
      }
    } catch (error) {
      console.error('Error updating profile:', error)
    }
  }

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find(d => String(d.id) === String(doctorId))
    return doctor ? doctor.name : 'طبيب غير معروف'
  }

  const getDoctorSpecialty = (doctorId) => {
    const doctor = doctors.find(d => String(d.id) === String(doctorId))
    return doctor ? doctor.specialty : ''
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ar-EG', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('هل أنت متأكد أنك تريد إلغاء هذا الموعد؟')) return

    try {
      const response = await fetch(`${API_URL}/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'cancelled' })
      })

      if (response.ok) {
        // Update local state
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt
        ))
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error)
    }
  }



  if (!user) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <>
      <Header />
      <div className="profile-page">
      <div className="profile-container">
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
              <button className="avatar-edit-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
            </button>
            </div>
            <h2>{user.firstName} {user.lastName}</h2>
            <p className="profile-role">{user.role === 'doctor' ? 'طبيب' : 'مريض'}</p>
          </div>

          <nav className="profile-nav">
            <button 
              className={`profile-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              نظرة عامة
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'appointments' ? 'active' : ''}`}
              onClick={() => setActiveTab('appointments')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              المواعيد
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              الإعدادات
            </button>
          </nav>

          <button className="logout-btn" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            تسجيل خروج
          </button>
        </aside>

        <main className="profile-main">
          {activeTab === 'overview' && (
            <div className="profile-overview">
              <div className="profile-header">
                <div>
                  <h1>مرحباً بعودتك، {user.firstName}! </h1>
                  <p>إليك نظرة عامة على لوحة التحكم الصحية الخاصة بك</p>
                </div>
                <Link to="/" className="btn btn-secondary">
                  ← العودة للرئيسية
                </Link>
              </div>

              <div className="overview-stats">
                <div className="overview-stat-card">
                  <div className="stat-icon appointments-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                  </div>
                  <div className="stat-content">
                    <h3>{appointments.length}</h3>
                    <p>إجمالي المواعيد</p>
                  </div>
                </div>
                <div className="overview-stat-card">
                  <div className="stat-icon confirmed-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  </div>
                  <div className="stat-content">
                    <h3>{appointments.filter(a => a.status === 'confirmed').length}</h3>
                    <p>مؤكد</p>
                  </div>
                </div>
                <div className="overview-stat-card">
                  <div className="stat-icon pending-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  </div>
                  <div className="stat-content">
                    <h3>{appointments.filter(a => a.status === 'pending').length}</h3>
                    <p>قيد الانتظار</p>
                  </div>
                </div>
                <div className="overview-stat-card">
                  <div className="stat-icon doctors-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                  </div>
                  <div className="stat-content">
                    <h3>{doctors.length}</h3>
                    <p>الأطباء المتاحون</p>
                  </div>
                </div>
              </div>

              <div className="overview-sections">
                <div className="recent-appointments">
                  <div className="section-title">
                    <h2>المواعيد القادمة</h2>
                    <button 
                      className="view-all-btn"
                      onClick={() => setActiveTab('appointments')}
                    >
                      عرض الكل →
                    </button>
                  </div>
                  
                  {loading ? (
                    <div className="loading">
                      <div className="spinner"></div>
                    </div>
                  ) : (
                    <div className="appointments-preview">
                      {appointments.slice(0, 3).map(appointment => (
                        <div key={appointment.id} className="appointment-preview-card">
                          <div className="appointment-preview-doctor">
                            <div className="doctor-avatar">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                            </div>
                            <div>
                              <h4>{getDoctorName(appointment.doctorId)}</h4>
                              <p>{getDoctorSpecialty(appointment.doctorId)}</p>
                            </div>
                          </div>
                          <div className="appointment-preview-info">
                            <span className="appointment-preview-date">
                               <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                               {formatDate(appointment.date)}
                            </span>
                            <span className="appointment-preview-time">
                              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                              {appointment.time}
                            </span>
                          </div>
                          <span className={`status-badge ${appointment.status}`}>
                            {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'قيد الانتظار' : 'مكتمل'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="quick-actions">
                  <h2>إجراءات سريعة</h2>
                  <div className="actions-grid">
                    <button className="action-card">
                      <span className="action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><line x1="12" y1="14" x2="12" y2="18"></line><line x1="10" y1="16" x2="14" y2="16"></line></svg>
                      </span>
                      <span>حجز موعد</span>
                    </button>
                    <button className="action-card">
                      <span className="action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                      </span>
                      <span>محادثة الطبيب</span>
                    </button>
                    <button className="action-card">
                      <span className="action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                      </span>
                      <span>عرض السجلات</span>
                    </button>
                    <button className="action-card">
                      <span className="action-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 19.7 11.2 17.7 16.6h0a7 7 0 0 1-7 3.4c.43.34.86.67 1.3 1z"></path><path d="M12 2v4"></path><path d="M12 18v4"></path><path d="M4.93 4.93l2.83 2.83"></path><path d="M16.24 16.24l2.83 2.83"></path><path d="M2 12h4"></path><path d="M18 12h4"></path><path d="M4.93 19.07l2.83-2.83"></path><path d="M16.24 7.76l2.83-2.83"></path></svg>
                      </span>
                      <span>الوصفات الطبية</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="profile-appointments">
              <div className="profile-header">
                <div>
                  <h1>مواعيدي</h1>
                  <p>إدارة وعرض جميع مواعيدك</p>
                </div>
                <button className="btn btn-primary">
                  + موعد جديد
                </button>
              </div>

              <div className="appointments-filters">
                <button className="filter-btn active">الكل</button>
                <button className="filter-btn">مؤكد</button>
                <button className="filter-btn">قيد الانتظار</button>
                <button className="filter-btn">مكتمل</button>
              </div>

              {loading ? (
                <div className="loading">
                  <div className="spinner"></div>
                </div>
              ) : (
                <div className="appointments-full-list">
                  {appointments.map(appointment => (
                    <div key={appointment.id} className="appointment-full-card">
                      <div className="appointment-full-date">
                        <span className="date-day">{new Date(appointment.date).getDate()}</span>
                        <span className="date-month">{new Date(appointment.date).toLocaleString('ar-EG', { month: 'short' })}</span>
                      </div>
                      <div className="appointment-full-info">
                        <h3>{getDoctorName(appointment.doctorId)}</h3>
                        <p>{getDoctorSpecialty(appointment.doctorId)} • {appointment.reason}</p>
                      </div>
                      <div className="appointment-full-time">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        <span>{appointment.time}</span>
                      </div>
                      <span className={`status-badge ${appointment.status}`}>
                        {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'قيد الانتظار' : appointment.status === 'cancelled' ? 'ملغى' : 'مكتمل'}
                      </span>
                      <div className="appointment-actions">
                        <button 
                          className="action-btn view" 
                          title="عرض التفاصيل"
                          onClick={() => navigate(`/appointments/${appointment.id}`)}
                        >
                           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                          <>
                            <button 
                              className="action-btn edit" 
                              title="تعديل الموعد"
                              onClick={() => navigate(`/appointments/${appointment.id}`)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button 
                              className="action-btn delete" 
                              title="إلغاء الموعد"
                              onClick={() => handleCancelAppointment(appointment.id)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="profile-settings">
              <div className="profile-header">
                <div>
                  <h1>إعدادات الحساب</h1>
                  <p>إدارة معلومات حسابك</p>
                </div>
                {!editing ? (
                  <button className="btn btn-primary" onClick={() => setEditing(true)}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                     تعديل الملف الشخصي
                  </button>
                ) : (
                  <div className="edit-actions">
                    <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                      إلغاء
                    </button>
                    <button className="btn btn-primary" onClick={handleSave}>
                      حفظ التغييرات
                    </button>
                  </div>
                )}
              </div>

              <div className="settings-form">
                <div className="settings-section">
                  <h3>المعلومات الشخصية</h3>
                  <div className="settings-grid">
                    <div className="form-group">
                      <label>الاسم الأول</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName || ''}
                        onChange={handleChange}
                        disabled={!editing}
                      />
                    </div>
                    <div className="form-group">
                      <label>اسم العائلة</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName || ''}
                        onChange={handleChange}
                        disabled={!editing}
                      />
                    </div>
                    <div className="form-group">
                      <label>البريد الإلكتروني</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email || ''}
                        onChange={handleChange}
                        disabled={!editing}
                      />
                    </div>
                    <div className="form-group">
                      <label>رقم الهاتف</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleChange}
                        disabled={!editing}
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-section">
                  <h3>أمان الحساب</h3>
                  <button className="btn btn-secondary" disabled={!editing}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                     تغيير كلمة المرور
                  </button>
                </div>

                <div className="settings-section danger-zone">
                  <h3>منطقة الخطر</h3>
                  <p>بمجرد حذف حسابك، لا يمكنك التراجع. يرجى التأكد.</p>
                  <button className="btn btn-danger">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                     حذف الحساب
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
    </>
  )
}

export default Profile
