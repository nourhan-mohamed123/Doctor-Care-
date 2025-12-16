import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Doctors.css'

const API_URL = 'http://localhost:3001'

function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API_URL}/doctors`)
        const data = await response.json()
        setDoctors(data)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching doctors:', error)
        setLoading(false)
      }
    }

    fetchDoctors()
  }, [])

  // Get unique specialties for filter
  const specialties = [...new Set(doctors.map(d => d.specialty))]

  // Filter doctors based on search and filters
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialty = selectedSpecialty === 'all' || doctor.specialty === selectedSpecialty
    const matchesAvailability = availabilityFilter === 'all' || 
                                 (availabilityFilter === 'available' && doctor.available) ||
                                 (availabilityFilter === 'unavailable' && !doctor.available)
    
    return matchesSearch && matchesSpecialty && matchesAvailability
  })

  return (
    <div className="doctors-page">
      {/* Hero Section */}
      <section className="doctors-hero">
        <div className="container">
          <div className="hero-content">
            <h1>خبراؤنا الطبيون</h1>
            <p>اعثر على الأخصائي المناسب لاحتياجاتك الصحية. فريقنا من المحترفين المعتمدين هنا لتقديم رعاية استثنائية لك.</p>
          </div>
        </div>
        <div className="hero-decoration"></div>
      </section>

      {/* Filters Section */}
      <section className="doctors-filters-section">
        <div className="container">
          <div className="filters-card">
            <div className="search-box">
              <span className="search-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input
                type="text"
                placeholder="ابحث بالاسم أو التخصص..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <select 
                value={selectedSpecialty} 
                onChange={(e) => setSelectedSpecialty(e.target.value)}
              >
                <option value="all">جميع التخصصات</option>
                {specialties.map(specialty => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <select 
                value={availabilityFilter} 
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              >
                <option value="all">جميع الحالات</option>
                <option value="available">متاح الآن</option>
                <option value="unavailable">غير متاح</option>
              </select>
            </div>

            <button 
              className="reset-btn"
              onClick={() => {
                setSearchTerm('')
                setSelectedSpecialty('all')
                setAvailabilityFilter('all')
              }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
               إعادة تعيين
            </button>
          </div>
        </div>
      </section>

      {/* Doctors List */}
      <section className="doctors-list-section">
        <div className="container">
          <div className="results-info">
            <p>عرض <strong>{filteredDoctors.length}</strong> من {doctors.length} طبيب</p>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="no-results">
              <span className="no-results-icon">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <h3>لم يتم العثور على أطباء</h3>
              <p>حاول تعديل معايير البحث أو التصفية</p>
            </div>
          ) : (
            <div className="doctors-grid">
              {filteredDoctors.map((doctor) => (
                <Link to={`/doctors/${doctor.id}`} key={doctor.id} className="doctor-list-card">
                  <div className="doctor-card-image">
                    <img src={doctor.image} alt={doctor.name} />
                    <span className={`availability-badge ${doctor.available ? 'available' : 'unavailable'}`}>
                      <span className="dot">●</span> 
                      {doctor.available ? 'متاح' : 'غير متاح'}
                    </span>
                  </div>
                  
                  <div className="doctor-card-content">
                    <div className="doctor-card-header">
                      <h3>{doctor.name}</h3>
                      <div className="rating">
                        <span className="star">
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        </span>
                        <span>{doctor.rating}</span>
                      </div>
                    </div>
                    
                    <p className="specialty-tag">{doctor.specialty}</p>
                    
                    <div className="doctor-card-stats">
                      <div className="stat">
                        <span className="stat-icon">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        </span>
                        <span>{doctor.experience} سنوات خبرة</span>
                      </div>
                      <div className="stat">
                        <span className="stat-icon">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                        </span>
                        <span>{doctor.consultationFee} ريال</span>
                      </div>
                    </div>
                    
                    <div className="doctor-card-footer">
                      <span className="view-profile">عرض الملف الشخصي ←</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="doctors-cta">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>لا تجد الطبيب المناسب؟</h2>
              <p>اتصل بنا وسنساعدك في العثور على الأخصائي المثالي لاحتياجاتك.</p>
            </div>
            <button className="btn btn-primary">اتصل بالدعم</button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Doctors
