import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useToast } from '../components/Toast'
import './AppointmentDetails.css'

const API_URL = 'http://localhost:3001'

function AppointmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [appointment, setAppointment] = useState(null)
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [showReschedule, setShowReschedule] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ]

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
        const appointmentRes = await fetch(`${API_URL}/appointments/${id}`)
        if (!appointmentRes.ok) {
          throw new Error('Appointment not found')
        }
        const appointmentData = await appointmentRes.json()
        setAppointment(appointmentData)

        const doctorRes = await fetch(`${API_URL}/doctors/${appointmentData.doctorId}`)
        if (doctorRes.ok) {
          const doctorData = await doctorRes.json()
          setDoctor(doctorData)
        }

        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('فشل في تحميل تفاصيل الموعد')
        setLoading(false)
      }
    }

    fetchData()
  }, [id, user])

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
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

  const getStatusInfo = (status) => {
    switch (status) {
      case 'confirmed':
        return { label: 'مؤكد', color: 'confirmed', message: 'موعدك مؤكد وجاهز.' }
      case 'pending':
        return { label: 'قيد الانتظار', color: 'pending', message: 'بانتظار تأكيد الطبيب.' }
      case 'cancelled':
        return { label: 'ملغى', color: 'cancelled', message: 'تم إلغاء هذا الموعد.' }
      case 'completed':
        return { label: 'مكتمل', color: 'completed', message: 'تم اكتمال هذا الموعد.' }
      default:
        return { label: 'مجدول', color: 'pending', message: '' }
    }
  }

  const getAvailableDates = () => {
    const dates = []
    for (let i = 1; i <= 14; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('ar-EG', { weekday: 'short', month: 'short', day: 'numeric' })
      })
    }
    return dates
  }

  const handleCancelAppointment = async () => {
    try {
      const response = await fetch(`${API_URL}/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'cancelled' })
      })

      if (response.ok) {
        setAppointment({ ...appointment, status: 'cancelled' })
        toast.success('تم إلغاء الموعد بنجاح')
      } else {
        toast.error('فشل إلغاء الموعد')
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      toast.error('فشل إلغاء الموعد. يرجى المحاولة مرة أخرى.')
    }
  }

  const confirmCancel = () => {
    if (window.confirm('هل أنت متأكد أنك تريد إلغاء هذا الموعد؟')) {
      handleCancelAppointment()
    }
  }

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime) {
      toast.warning('الرجاء اختيار تاريخ ووقت جديد')
      return
    }

    try {
      const response = await fetch(`${API_URL}/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          date: selectedDate, 
          time: selectedTime,
          status: 'pending'
        })
      })

      if (response.ok) {
        setAppointment({ 
          ...appointment, 
          date: selectedDate, 
          time: selectedTime,
          status: 'pending'
        })
        toast.success('تم إعادة جدولة الموعد بنجاح')
        setShowReschedule(false)
        setSelectedDate('')
        setSelectedTime('')
      } else {
        toast.error('فشل إعادة جدولة الموعد')
      }
    } catch (error) {
      console.error('Error rescheduling appointment:', error)
      toast.error('فشل إعادة جدولة الموعد. يرجى المحاولة مرة أخرى.')
    }
  }

  if (loading) {
    return (
      <div className="appointment-details-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>جاري تحميل تفاصيل الموعد...</p>
        </div>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="appointment-details-page">
        <div className="container">
          <div className="not-found">
            <div className="not-found-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M16 16s-1.5-2-4-2-4 2-4 2"></path>
                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                <line x1="15" y1="9" x2="15.01" y2="9"></line>
              </svg>
            </div>
            <h2>الموعد غير موجود</h2>
            <p>الموعد الذي تبحث عنه غير موجود أو تمت إزالته.</p>
            <Link to="/appointments" className="btn btn-primary">العودة إلى المواعيد</Link>
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(appointment.status)

  return (
    <div className="appointment-details-page">
      {/* Breadcrumb */}
      <div className="breadcrumb-section">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">الرئيسية</Link>
            <span>/</span>
            <Link to="/appointments">المواعيد</Link>
            <span>/</span>
            <span className="current">تفاصيل الموعد</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <section className="details-content">
        <div className="container">
          <div className="details-grid">
            {/* Left Column - Main Info */}
            <div className="main-column">
              {/* Status Card */}
              <div className={`status-card status-${statusInfo.color}`}>
                <div className="status-icon-wrapper">
                  {statusInfo.color === 'confirmed' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  )}
                  {statusInfo.color === 'pending' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  )}
                  {statusInfo.color === 'cancelled' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="15" y1="9" x2="9" y2="15"></line>
                      <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                  )}
                  {statusInfo.color === 'completed' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                    </svg>
                  )}
                </div>
                <div className="status-info">
                  <h3>{statusInfo.label}</h3>
                  <p>{statusInfo.message}</p>
                </div>
                {isUpcoming(appointment.date) && appointment.status !== 'cancelled' && (
                  <div className="countdown-badge">
                    قادم
                  </div>
                )}
              </div>

              {/* Doctor Card */}
              {doctor && (
                <div className="doctor-card">
                  <h3>طبيبك</h3>
                  <div className="doctor-profile">
                    <img src={doctor.image} alt={doctor.name} className="doctor-image" />
                    <div className="doctor-info">
                      <h4>{doctor.name}</h4>
                      <p className="specialty">{doctor.specialty}</p>
                      <div className="doctor-badges">
                        <span className="badge">
                          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" width="14" height="14">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                          </svg>
                          {doctor.rating}
                        </span>
                        <span className="badge">
                          {doctor.experience} سنوات
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link to={`/doctors/${doctor.id}`} className="btn btn-outline-full">
                    عرض ملف الطبيب
                  </Link>
                </div>
              )}

              {/* Appointment Details Card */}
              <div className="info-card">
                <h3>تفاصيل الموعد</h3>
                <div className="info-list">
                  <div className="info-item">
                    <div className="info-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </div>
                    <div className="info-content">
                      <span className="info-label">التاريخ</span>
                      <span className="info-value">{formatDate(appointment.date)}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                    </div>
                    <div className="info-content">
                      <span className="info-label">الوقت</span>
                      <span className="info-value">{formatTime(appointment.time)}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                      </svg>
                    </div>
                    <div className="info-content">
                      <span className="info-label">سبب الزيارة</span>
                      <span className="info-value">{appointment.reason}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </div>
                    <div className="info-content">
                      <span className="info-label">رقم الموعد</span>
                      <span className="info-value">#{appointment.id}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preparation Card */}
              <div className="preparation-card">
                <h3>كيف تستعد</h3>
                <ul className="preparation-list">
                  <li>
                    <span className="check-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                    الوصول قبل 15 دقيقة من الموعد المقرر
                  </li>
                  <li>
                    <span className="check-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                    إحضار هوية سارية وبطاقة التأمين
                  </li>
                  <li>
                    <span className="check-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                    تجهيز قائمة بالأدوية الحالية
                  </li>
                  <li>
                    <span className="check-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                    تحضير أي أسئلة تود طرحها
                  </li>
                  <li>
                    <span className="check-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                    ارتداء ملابس مريحة إذا لزم الأمر
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Column - Actions */}
            <div className="actions-column">
              {/* Actions Card */}
              <div className="actions-card">
                <h3>إجراءات</h3>
                
                {isUpcoming(appointment.date) && 
                 appointment.status !== 'cancelled' && 
                 appointment.status !== 'completed' && (
                  <>
                    <button 
                      className="btn btn-primary btn-full"
                      onClick={() => setShowReschedule(!showReschedule)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M23 4v6h-6"></path>
                        <path d="M1 20v-6h6"></path>
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                      </svg>
                      إعادة جدولة الموعد
                    </button>
                    <button 
                      className="btn btn-danger btn-full"
                      onClick={confirmCancel}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                      </svg>
                      إلغاء الموعد
                    </button>
                  </>
                )}

                <Link to="/doctors" className="btn btn-outline btn-full">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                    <line x1="12" y1="14" x2="12" y2="18"></line>
                    <line x1="10" y1="16" x2="14" y2="16"></line>
                  </svg>
                  حجز موعد آخر
                </Link>
                <Link to="/appointments" className="btn btn-secondary btn-full">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  العودة للمواعيد
                </Link>
              </div>

              {/* Reschedule Card */}
              {showReschedule && (
                <div className="reschedule-card">
                  <h3>إعادة جدولة الموعد</h3>
                  
                  <div className="reschedule-section">
                    <label>اختر تاريخ جديد</label>
                    <div className="date-grid">
                      {getAvailableDates().slice(0, 6).map(date => (
                        <button
                          key={date.value}
                          className={`date-btn ${selectedDate === date.value ? 'selected' : ''}`}
                          onClick={() => setSelectedDate(date.value)}
                        >
                          {date.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="reschedule-section">
                    <label>اختر وقت جديد</label>
                    <div className="time-grid">
                      {timeSlots.map(time => (
                        <button
                          key={time}
                          className={`time-btn ${selectedTime === time ? 'selected' : ''}`}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary btn-full"
                    onClick={handleReschedule}
                    disabled={!selectedDate || !selectedTime}
                  >
                    تأكيد إعادة الجدولة
                  </button>
                </div>
              )}

              {/* Contact Card */}
              <div className="contact-card">
                <h4>هل تحتاج مساعدة؟</h4>
                <p>تواصل مع فريق الدعم للمساعدة</p>
                <a href="tel:+966500000000" className="contact-link">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  +966 50 000 0000
                </a>
                <a href="mailto:support@doctorcare.com" className="contact-link">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                  support@doctorcare.com
                </a>
              </div>

              {/* Location Card */}
              <div className="location-card">
                <h4>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  الموقع
                </h4>
                <p className="address">
                  مركز دكتور كير الطبي<br />
                  طريق الملك فهد<br />
                  الرياض، المملكة العربية السعودية
                </p>
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-full"
                >
                  الحصول على الاتجاهات
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AppointmentDetails
