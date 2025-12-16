import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import './DoctorDetails.css'

const API_URL = 'http://localhost:3001'

function DoctorDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('about')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [user, setUser] = useState(null)

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ]

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }

    const fetchDoctor = async () => {
      try {
        const response = await fetch(`${API_URL}/doctors/${id}`)
        if (!response.ok) {
          throw new Error('Doctor not found')
        }
        const data = await response.json()
        setDoctor(data)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching doctor:', error)
        setLoading(false)
      }
    }

    fetchDoctor()
  }, [id])

  const handleBooking = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    if (!selectedDate || !selectedTime) {
      alert('الرجاء اختيار التاريخ والوقت')
      return
    }

    try {
      const newAppointment = {
        patientId: user.id,
        doctorId: parseInt(id),
        date: selectedDate,
        time: selectedTime,
        status: 'pending',
        reason: 'استشارة'
      }

      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newAppointment)
      })

      if (response.ok) {
        setBookingSuccess(true)
        setTimeout(() => {
          setBookingSuccess(false)
          setSelectedDate('')
          setSelectedTime('')
        }, 3000)
      }
    } catch (error) {
      console.error('Error booking appointment:', error)
    }
  }

  const getAvailableDates = () => {
    const dates = []
    for (let i = 1; i <= 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('ar-EG', { weekday: 'short', month: 'short', day: 'numeric' })
      })
    }
    return dates
  }

  if (loading) {
    return (
      <div className="doctor-details-page">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div className="doctor-details-page">
        <div className="container">
          <div className="not-found">
            <h2>لم يتم العثور على الطبيب</h2>
            <p>الطبيب الذي تبحث عنه غير موجود أو تمت إزالته.</p>
            <Link to="/doctors" className="btn btn-primary">← العودة إلى الأطباء</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="doctor-details-page">
      <div className="breadcrumb-section">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">الرئيسية</Link>
            <span>/</span>
            <Link to="/doctors">الأطباء</Link>
            <span>/</span>
            <span className="current">{doctor.name}</span>
          </nav>
        </div>
      </div>

      {/* Doctor Profile Header */}
      <section className="doctor-profile-header">
        <div className="container">
          <div className="profile-card">
            <div className="profile-image">
              <img src={doctor.image} alt={doctor.name} />
              <span className={`status-indicator ${doctor.available ? 'online' : 'offline'}`}></span>
            </div>
            
            <div className="profile-info">
              <div className="profile-main">
                <h1>{doctor.name}</h1>
                <p className="specialty">{doctor.specialty}</p>
                <div className="profile-badges">
                  <span className="badge verified">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    موثق
                  </span>
                  <span className="badge experience">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    {doctor.experience} سنوات خبرة
                  </span>
                  <span className={`badge ${doctor.available ? 'available' : 'unavailable'}`}>
                    <span className="dot">●</span> 
                    {doctor.available ? 'متاح' : 'غير متاح'}
                  </span>
                </div>
                <p className="profile-short-bio">
                  أخصائي معتمد يتمتع بخبرة واسعة في تقديم رعاية طبية شاملة. يركز على التشخيص الدقيق ووضع خطط علاجية فعالة تناسب احتياجات كل مريض، مع الالتزام بأعلى معايير الجودة والسلامة.
                </p>
              </div>
              
              <div className="profile-stats">
                <div className="stat-box">
                  <div className="stat-value">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    {doctor.rating}
                  </div>
                  <div className="stat-label">التقييم</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{doctor.experience}+</div>
                  <div className="stat-label">سنوات</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">500+</div>
                  <div className="stat-label">مرضى</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{doctor.consultationFee} ريال</div>
                  <div className="stat-label">للزيارة</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="doctor-content">
        <div className="container">
          <div className="content-grid">
            {/* Left Column - Details */}
            <div className="details-column">
              {/* Tabs */}
              <div className="tabs">
                <button 
                  className={`tab ${activeTab === 'about' ? 'active' : ''}`}
                  onClick={() => setActiveTab('about')}
                >
                  نبذة عن
                </button>
                <button 
                  className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reviews')}
                >
                  التقييمات
                </button>
                <button 
                  className={`tab ${activeTab === 'location' ? 'active' : ''}`}
                  onClick={() => setActiveTab('location')}
                >
                  الموقع
                </button>
              </div>

              {/* Tab Content */}
              <div className="tab-content">
                {activeTab === 'about' && (
                  <div className="about-content">
                    <div className="content-section">
                      <h3>نبذة عن {doctor.name}</h3>
                      <p>
                        {doctor.name} هو أخصائي {doctor.specialty} ذو خبرة عالية تزيد عن {doctor.experience} سنوات
                        من الخبرة السريرية. وهو مكرس لتقديم رعاية شاملة وخطط علاج شخصية
                        لكل مريض.
                      </p>
                      <p>
                        مع نهج يركز على المريض، يركز {doctor.name} على فهم الأسباب الجذرية للمشاكل الصحية
                         وتطوير استراتيجيات علاج فعالة تؤدي إلى العافية على المدى الطويل.
                      </p>
                    </div>

                    <div className="content-section">
                      <h3>التخصصات</h3>
                      <div className="specializations-list">
                        <span className="spec-tag">{doctor.specialty}</span>
                        <span className="spec-tag">الرعاية الوقائية</span>
                        <span className="spec-tag">التشخيص</span>
                        <span className="spec-tag">تخطيط العلاج</span>
                      </div>
                    </div>

                    <div className="content-section">
                      <h3>التعليم والمؤهلات</h3>
                      <ul className="qualifications-list">
                        <li>
                          <div>
                            <strong>{doctor.name}</strong>
                            <p>{doctor.university}</p>
                          </div>
                        </li>
                        <li>
                          <div>
                            <strong>معتمد من المجلس</strong>
                            <p>المجلس الأمريكي لـ {doctor.specialty}</p>
                          </div>
                        </li>
                        <li>
                          <div>
                            <strong>زمالة</strong>
                            <p>مايو كلينك ({doctor.specialty})</p>
                          </div>
                        </li>
                      </ul>
                    </div>

                    <div className="content-section">
                      <h3>ساعات العمل</h3>
                      <div className="working-hours">
                        <div className="hour-row">
                          <span>الاثنين - الجمعة</span>
                          <span>9:00 ص - 5:00 م</span>
                        </div>
                        <div className="hour-row">
                          <span>السبت</span>
                          <span>9:00 ص - 1:00 م</span>
                        </div>
                        <div className="hour-row closed">
                          <span>الأحد</span>
                          <span>مغلق</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="reviews-content">
                    <div className="reviews-summary">
                      <div className="overall-rating">
                        <span className="big-rating">{doctor.rating}</span>
                        <div className="stars">
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        </div>
                        <p>بناءً على 127 تقييم</p>
                      </div>
                    </div>

                    <div className="reviews-list">
                      {[
                        { name: 'أحمد م.', rating: 5, date: 'منذ أسبوعين', text: 'طبيب ممتاز! دقيق جداً وأخذ الوقت لشرح كل شيء بوضوح.' },
                        { name: 'سارة أ.', rating: 5, date: 'منذ شهر', text: 'أوصي به بشدة! محترف، يهتم، ولديه معرفة واسعة.' },
                        { name: 'محمد ر.', rating: 4, date: 'منذ شهرين', text: 'تجربة رائعة بشكل عام. وقت الانتظار كان طويلاً قليلاً ولكن الاستشارة كانت تستحق.' }
                      ].map((review, index) => (
                        <div key={index} className="review-card">
                          <div className="review-header">
                            <div className="reviewer-info">
                              <div className="reviewer-avatar">{review.name[0]}</div>
                              <div>
                                <h4>{review.name}</h4>
                                <span className="review-date">{review.date}</span>
                              </div>
                            </div>
                            <div className="review-rating">
                              {Array.from({ length: review.rating }).map((_, i) => (
                                <svg key={i} viewBox="0 0 24 24" width="14" height="14" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                              ))}
                            </div>
                          </div>
                          <p className="review-text">{review.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'location' && (
                  <div className="location-content">
                    <div className="location-info">
                      <div className="location-card">
                        <div>
                          <h4>العيادة الرئيسية</h4>
                          <p>طريق الملك فهد، المركز الطبي</p>
                          <p>الرياض، المملكة العربية السعودية</p>
                        </div>
                      </div>
                      <div className="location-card">
                        <span className="location-icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                        </span>
                        <div>
                          <h4>اتصل بنا</h4>
                          <p>+966 50 000 0000</p>
                          <p>doctor@doctorcare.com</p>
                        </div>
                      </div>
                    </div>
                    <div className="map-placeholder">
                      <p>سيتم عرض الخريطة هنا</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Booking */}
            <div className="booking-column">
              <div className="booking-card">
                <h3>حجز موعد</h3>
                
                {bookingSuccess && (
                  <div className="booking-success">
                    <p>تم حجز الموعد بنجاح!</p>
                  </div>
                )}

                {!doctor.available ? (
                  <div className="unavailable-notice">
                    <p>هذا الطبيب غير متاح للمواعيد حالياً.</p>
                  </div>
                ) : (
                  <>
                    <div className="booking-section">
                      <label>اختر التاريخ</label>
                      <div className="date-grid">
                        {getAvailableDates().map(date => (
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

                    <div className="booking-section">
                      <label>اختر الوقت</label>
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

                    <div className="booking-summary">
                      <div className="summary-row">
                        <span>رسوم الاستشارة</span>
                        <span>{doctor.consultationFee} ريال</span>
                      </div>
                      <div className="summary-row">
                        <span>رسوم الخدمة</span>
                        <span>5 ريال</span>
                      </div>
                      <div className="summary-row total">
                        <span>الإجمالي</span>
                        <span>{doctor.consultationFee + 5} ريال</span>
                      </div>
                    </div>

                    <button 
                      className="btn btn-primary book-btn"
                      onClick={handleBooking}
                      disabled={!selectedDate || !selectedTime}
                    >
                      {user ? 'تأكيد الحجز' : 'تسجيل الدخول للحجز'}
                    </button>
                  </>
                )}
              </div>

              {/* Quick Contact */}
              <div className="quick-contact-card">
                <h4>هل تحتاج مساعدة؟</h4>
                <p>تواصل مع فريق الدعم</p>
                <a href="tel:+15551234567" className="contact-btn">
                   <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                   +966 50 000 0000
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default DoctorDetails
