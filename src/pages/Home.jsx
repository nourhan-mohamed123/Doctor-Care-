import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const API_URL = 'http://localhost:3001'

function Home() {
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }

    // Fetch data from JSON server
    const fetchData = async () => {
      try {
        const [doctorsRes, patientsRes, appointmentsRes] = await Promise.all([
          fetch(`${API_URL}/doctors`),
          fetch(`${API_URL}/patients`),
          fetch(`${API_URL}/appointments`)
        ])
        
        const doctorsData = await doctorsRes.json()
        const patientsData = await patientsRes.json()
        const appointmentsData = await appointmentsRes.json()
        
        setDoctors(doctorsData)
        setPatients(patientsData)
        setAppointments(appointmentsData)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Get doctor name by ID
  const getDoctorName = (doctorId) => {
    const doctor = doctors.find(d => String(d.id) === String(doctorId))
    return doctor ? doctor.name : 'طبيب غير معروف'
  }

  // Get patient name by ID
  const getPatientName = (patientId) => {
    const patient = patients.find(p => String(p.id) === String(patientId))
    return patient ? patient.name : 'مريض غير معروف'
  }

  // Format date for display
  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return {
      day: date.getDate(),
      month: date.toLocaleString('ar-EG', { month: 'short' })
    }
  }

  const services = [
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>,
      title: 'مشاكل الجهاز الهضمي',
      description: 'تشخيص وعلاج متخصص لجميع اضطرابات الجهاز الهضمي.'
    },
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>,
      title: 'الصحة الهرمونية',
      description: 'رعاية هرمونية شاملة بما في ذلك اضطرابات الغدة الدرقية والسكري.'
    },
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>,
      title: 'الصحة النفسية',
      description: 'دعم مهني للصحة النفسية بما في ذلك العلاج والاستشارة.'
    },
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>,
      title: 'رعاية العظام',
      description: 'رعاية كاملة للعظام والمفاصل من الإصابات الرياضية إلى التهاب المفاصل.'
    },
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path></svg>,
      title: 'رعاية الأطفال',
      description: 'رعاية صحية متخصصة للرضع والأطفال والمراهقين.'
    },
    {
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>,
      title: 'طب القلب',
      description: 'رعاية قلبية متقدمة بما في ذلك الوقاية من أمراض القلب وتشخيصها.'
    }
  ]

  return (
    <>
      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-badge">مرحبًا بك في دكتور كير</div>
            <h1 className="hero-title">
              رعاية طبية مبسطة للجميع
            </h1>
            <p className="hero-description">
              يتجاوز أطباؤنا الأعراض لعلاج الأسباب الجذرية لمرضك وتوفير علاجات طويلة الأمد. جرب الرعاية الصحية الشخصية التي تضعك في المقام الأول.
            </p>
            <div className="hero-buttons">
              {user ? (
                <Link to="/profile" className="btn btn-primary">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '8px'}}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                   ملفي الشخصي
                </Link>
              ) : (
                <Link to="/register" className="btn btn-primary">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '8px'}}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                   ابدأ الآن
                </Link>
              )}
              <a href="#services" className="btn btn-secondary">
                اعرف المزيد
              </a>
            </div>
            
            {/* Stats */}
            <div className="stats">
              <div className="stat-item">
                <div className="stat-number">+{patients.length > 0 ? '3,500' : '...'}</div>
                <div className="stat-label">مريض تم علاجه</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">+{doctors.length}</div>
                <div className="stat-label">طبيب متخصص</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">+10</div>
                <div className="stat-label">سنوات خبرة</div>
              </div>
            </div>
          </div>
          
          <div className="hero-image">
            <div className="hero-image-decoration"></div>
            <div className="hero-image-decoration"></div>
            <div className="hero-image-wrapper">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=700&fit=crop" 
                alt="طبيب محترف"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="services">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">خدماتنا</span>
            <h2 className="section-title">كيف يمكننا مساعدتك على الشعور بالتحسن؟</h2>
            <p className="section-subtitle">
              نقدم مجموعة واسعة من الخدمات الطبية لتلبية جميع احتياجاتك الصحية برحمة وخبرة.
            </p>
          </div>
          
          <div className="services-grid">
            {services.map((service, index) => (
              <div key={index} className="service-card">
                <div className="service-icon">
                  {service.icon}
                </div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-description">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Section */}
      <section id="doctors" className="doctors">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">فريقنا</span>
            <h2 className="section-title">تعرف على أطبائنا الخبراء</h2>
            <p className="section-subtitle">
               أطباؤنا المعتمدين مكرسون لتقديم أعلى جودة من الرعاية لك.
            </p>
          </div>
          
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="doctors-grid">
              {doctors.slice(0, 6).map((doctor) => (
                <div key={doctor.id} className="doctor-card">
                  <div className="doctor-image">
                    <img src={doctor.image} alt={doctor.name} />
                  </div>
                  <div className="doctor-info">
                    <h3 className="doctor-name">{doctor.name}</h3>
                    <p className="doctor-specialty">{doctor.specialty}</p>
                    <div className="doctor-stats">
                      <span className="doctor-stat">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        {doctor.rating}
                      </span>
                      <span className="doctor-stat">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        {doctor.experience} سنوات
                      </span>
                    </div>
                    <span className={`doctor-availability ${doctor.available ? 'available' : 'unavailable'}`}>
                      {doctor.available ? 'متاح' : 'غير متاح'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Appointments Section */}
      <section id="appointments" className="appointments">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">المواعيد</span>
            <h2 className="section-title">المواعيد القادمة</h2>
            <p className="section-subtitle">
              عرض وإدارة جميع المواعيد المجدولة في نظامنا.
            </p>
          </div>
          
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="appointments-list">
              {appointments.map((appointment) => {
                const { day, month } = formatDate(appointment.date)
                return (
                  <div key={appointment.id} className="appointment-card">
                    <div className="appointment-date">
                      <div className="appointment-day">{day}</div>
                      <div className="appointment-month">{month}</div>
                    </div>
                    <div className="appointment-details">
                      <h4>{getDoctorName(appointment.doctorId)}</h4>
                      <p>المريض: {getPatientName(appointment.patientId)} • {appointment.reason}</p>
                    </div>
                    <div className="appointment-time">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '6px'}}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                      {appointment.time}
                    </div>
                    <span className={`appointment-status ${appointment.status}`}>
                      {appointment.status}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default Home
