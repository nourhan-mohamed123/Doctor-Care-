import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Services.css'
import { getServiceIcon } from '../components/ServiceIcons'

const API_URL = 'http://localhost:3001'

function Services() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(`${API_URL}/services`)
        const data = await response.json()
        setServices(data)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching services:', error)
        setLoading(false)
      }
    }

    fetchServices()
  }, [])
  const categories = [
    { value: 'all', label: 'جميع الخدمات' },
    { value: 'specialty', label: 'الرعاية المتخصصة' },
    { value: 'emergency', label: 'الطوارئ' },
    { value: 'diagnostic', label: 'التشخيصية' }
  ]
  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          service.shortDescription.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (selectedCategory === 'all') return matchesSearch
    if (selectedCategory === 'emergency') return matchesSearch && service.name.includes('Emergency')
    if (selectedCategory === 'diagnostic') return matchesSearch && service.name.includes('Laboratory')
    if (selectedCategory === 'specialty') return matchesSearch && !service.name.includes('Emergency') && !service.name.includes('Laboratory')
    
    return matchesSearch
  })

  return (
    <div className="services-page">
      <section className="services-hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">خدماتنا</span>
            <h1>خدمات رعاية صحية شاملة</h1>
            <p>اكتشف مجموعتنا الواسعة من الخدمات الطبية المصممة لتلبية جميع احتياجات الرعاية الصحية الخاصة بك برحمة وخبرة وتكنولوجيا متطورة.</p>
          </div>
        </div>
        <div className="hero-decoration"></div>
        <div className="hero-decoration secondary"></div>
      </section>
      <section className="services-filter-section">
        <div className="container">
          <div className="filter-card">
            <div className="search-box">
              <span className="search-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input
                type="text"
                placeholder="بحث في الخدمات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="category-filters">
              {categories.map(category => (
                <button
                  key={category.value}
                  className={`category-btn ${selectedCategory === category.value ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.value)}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="services-grid-section">
        <div className="container">
          <div className="results-info">
            <p>عرض <strong>{filteredServices.length}</strong> من {services.length} خدمة</p>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="no-results">
              <span className="no-results-icon">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <h3>لم يتم العثور على خدمات</h3>
              <p>حاول تعديل معايير البحث أو التصفية</p>
            </div>
          ) : (
            <div className="services-grid">
              {filteredServices.map((service) => (
                <Link to={`/services/${service.id}`} key={service.id} className="service-list-card">
                  <div className="service-card-image">
                    <img src={service.image} alt={service.name} />
                    <div className="service-card-overlay">
                      <span className="service-icon-large">{getServiceIcon(service.name)}</span>
                    </div>
                  </div>
                  
                  <div className="service-card-content">
                    <div className="service-card-header">
                      <span className="service-icon-small">{getServiceIcon(service.name)}</span>
                      <h3>{service.name}</h3>
                    </div>
                    
                    <p className="service-description">{service.shortDescription}</p>
                    
                    <div className="service-card-features">
                      {service.features.slice(0, 3).map((feature, index) => (
                        <span key={index} className="feature-tag">
                           <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                           {feature}
                        </span>
                      ))}
                      {service.features.length > 3 && (
                        <span className="feature-more">+{service.features.length - 3} المزيد</span>
                      )}
                    </div>
                    
                    <div className="service-card-footer">
                      <span className="price-range">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                        {service.priceRange}
                      </span>
                      <span className="view-details">اعرف المزيد ←</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="why-choose-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">لماذا دكتور كير</span>
            <h2>لماذا تختار خدماتنا</h2>
            <p>نحن ملتزمون بتقديم رعاية صحية استثنائية مع نهج يضع المريض أولاً</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
              </div>
              <h3>أطباء خبراء</h3>
              <p>يتكون فريقنا من متخصصين معتمدين لديهم سنوات من الخبرة في مجالات تخصصهم.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </div>
              <h3>مرافق حديثة</h3>
              <p>أحدث المعدات الطبية والمرافق المريحة لتقديم أفضل تجربة للمريض.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
              <h3>توفر 24/7</h3>
              <p>خدمات الطوارئ والدعم متاحة على مدار الساعة لراحة بالك.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              </div>
              <h3>رعاية رحيمة</h3>
              <p>نحن نعامل كل مريض بكرامة واحترام واهتمام شخصي يستحقه.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="services-cta">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>هل أنت مستعد للبدء؟</h2>
              <p>حدد موعدًا اليوم واتخذ الخطوة الأولى نحو صحة أفضل.</p>
            </div>
            <div className="cta-buttons">
              <Link to="/doctors" className="btn btn-primary">اعثر على طبيب</Link>
              <Link to="/register" className="btn btn-secondary-light">أنشئ حساباً</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Services
