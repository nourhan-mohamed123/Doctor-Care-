import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import './ServiceDetails.css'
import { getServiceIcon } from '../components/ServiceIcons'

const API_URL = 'http://localhost:3001'

function ServiceDetails() {
  const { id } = useParams()
  const [service, setService] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [relatedServices, setRelatedServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedFaq, setExpandedFaq] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [serviceRes, doctorsRes, servicesRes] = await Promise.all([
          fetch(`${API_URL}/services/${id}`),
          fetch(`${API_URL}/doctors`),
          fetch(`${API_URL}/services`)
        ])
        
        if (!serviceRes.ok) {
          throw new Error('Service not found')
        }
        
        const serviceData = await serviceRes.json()
        const doctorsData = await doctorsRes.json()
        const servicesData = await servicesRes.json()
        
        setService(serviceData)
        
        const serviceDoctors = doctorsData.filter(doc => 
          serviceData.doctors.includes(doc.id)
        )
        setDoctors(serviceDoctors)
        
        const related = servicesData
          .filter(s => s.id !== parseInt(id))
          .slice(0, 3)
        setRelatedServices(related)
        
        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setLoading(false)
      }
    }

    fetchData()
    window.scrollTo(0, 0)
  }, [id])

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index)
  }

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(0) + 'K+'
    }
    return num.toString()
  }

  if (loading) {
    return (
      <div className="service-details-page">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  if (!service) {
    return (
      <div className="service-details-page">
        <div className="container">
          <div className="not-found">
            <h2>الخدمة غير موجودة</h2>
            <p>الخدمة التي تبحث عنها غير موجودة أو تمت إزالتها.</p>
            <Link to="/services" className="btn btn-primary">← العودة إلى الخدمات</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="service-details-page">
      <div className="breadcrumb-section">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">الرئيسية</Link>
            <span>/</span>
            <Link to="/services">الخدمات</Link>
            <span>/</span>
            <span className="current">{service.name}</span>
          </nav>
        </div>
      </div>

      <section className="service-hero">
        <div className="container">
          <div className="service-hero-content">
            <div className="service-hero-info">
              <div className="service-hero-icon">{getServiceIcon(service.name)}</div>
              <h1>{service.name}</h1>
              <p className="service-hero-description">{service.shortDescription}</p>
              <div className="service-hero-meta">
                <span className="meta-item">
                  {service.priceRange}
                </span>
                <span className="meta-item">
                  {doctors.length} متخصصون
                </span>
                <span className={`availability-badge ${service.available ? 'available' : 'unavailable'}`}>
                  {service.available ? '● متاح' : '● غير متاح'}
                </span>
              </div>
              <div className="service-hero-actions">
                <Link to="/doctors" className="btn btn-primary">حجز موعد</Link>
                <a href="#contact" className="btn btn-secondary">اتصل بنا</a>
              </div>
            </div>
            <div className="service-hero-image">
              <img src={service.image} alt={service.name} />
              <div className="image-badge">
                <span>رعاية خبراء</span>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-wave"></div>
      </section>
      {service.statistics && (
        <section className="statistics-section">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{formatNumber(service.statistics.patientsServed)}</div>
                <div className="stat-label">مريض تم علاجه</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{service.statistics.successRate}%</div>
                <div className="stat-label">معدل النجاح</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{service.statistics.yearsExperience}+</div>
                <div className="stat-label">سنوات الخبرة</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatNumber(service.statistics.proceduresPerYear)}</div>
                <div className="stat-label">إجراء سنوياً</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="service-content">
        <div className="container">
          <div className="content-grid">
            <div className="main-content">
              <div className="tabs">
                <button 
                  className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  نظرة عامة
                </button>
                <button 
                  className={`tab ${activeTab === 'procedures' ? 'active' : ''}`}
                  onClick={() => setActiveTab('procedures')}
                >
                  الإجراءات
                </button>
                <button 
                  className={`tab ${activeTab === 'preparation' ? 'active' : ''}`}
                  onClick={() => setActiveTab('preparation')}
                >
                  التحضير
                </button>
                <button 
                  className={`tab ${activeTab === 'doctors' ? 'active' : ''}`}
                  onClick={() => setActiveTab('doctors')}
                >
                  المتخصصون
                </button>
              </div>

              {/* Tab Content */}
              <div className="tab-content">
                {activeTab === 'overview' && (
                  <div className="overview-content">
                    <div className="content-section">
                      <h3>عن هذه الخدمة</h3>
                      <p className="full-description">{service.fullDescription || service.description}</p>
                    </div>

                    <div className="content-section">
                      <h3>ماذا نقدم</h3>
                      <div className="features-grid">
                        {service.features.map((feature, index) => (
                          <div key={index} className="feature-card">
                            <span className="feature-check">
                              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </span>
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="content-section">
                      <h3>المزايا الرئيسية</h3>
                      <div className="benefits-grid">
                        <div className="benefit-item">
                          <div>
                            <h4>رعاية خبراء</h4>
                            <p>العلاج بواسطة متخصصين ذوي خبرة</p>
                          </div>
                        </div>
                        <div className="benefit-item">
                          <div>
                            <h4>نتائج سريعة</h4>
                            <p>تشخيص سريع وخطط علاج</p>
                          </div>
                        </div>
                        <div className="benefit-item">
                          <div>
                            <h4>اهتمام شخصي</h4>
                            <p>رعاية فردية لكل مريض</p>
                          </div>
                        </div>
                        <div className="benefit-item">
                          <div>
                            <h4>معدات حديثة</h4>
                            <p>أحدث التقنيات الطبية</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="content-section">
                      <h3>كيف يعمل</h3>
                      <div className="process-steps">
                        <div className="step">
                          <div className="step-number">1</div>
                          <h4>حجز موعد</h4>
                          <p>جدولة زيارة مع المتخصصين لدينا</p>
                        </div>
                        <div className="step">
                          <div className="step-number">2</div>
                          <h4>الاستشارة</h4>
                          <p>مناقشة مخاوفك مع الطبيب</p>
                        </div>
                        <div className="step">
                          <div className="step-number">3</div>
                          <h4>التشخيص</h4>
                          <p>الحصول على تشخيص دقيق واختبارات</p>
                        </div>
                        <div className="step">
                          <div className="step-number">4</div>
                          <h4>العلاج</h4>
                          <p>الحصول على خطة علاج شخصية</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'procedures' && (
                  <div className="procedures-content">
                    <div className="content-section">
                      <h3>إجراءاتنا</h3>
                      <p className="section-intro">نقدم مجموعة شاملة من الإجراءات باستخدام أحدث التقنيات والأساليب.</p>
                      
                      {service.procedures && service.procedures.length > 0 ? (
                        <div className="procedures-list">
                          {service.procedures.map((procedure, index) => (
                            <div key={index} className="procedure-card">
                              <div className="procedure-header">
                                <div className="procedure-title">
                                  <h4>{procedure.name}</h4>
                                  <span className="procedure-duration">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> 
                                    {procedure.duration}
                                  </span>
                                </div>
                              </div>
                              <p className="procedure-description">{procedure.description}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="no-data-message">
                          <p>تفاصيل الإجراء ستتوفر قريباً. اتصل بنا لمزيد من المعلومات.</p>
                        </div>
                      )}
                    </div>

                    <div className="content-section">
                      <h3>ماذا تتوقع</h3>
                      <div className="expectations-grid">
                        <div className="expectation-card">
                          <h4>التقييم الأولي</h4>
                          <p>تقييم شامل لحالتك وتاريخك الطبي</p>
                        </div>
                        <div className="expectation-card">
                          <h4>الاختبارات التشخيصية</h4>
                          <p>اختبارات متقدمة باستخدام أحدث التقنيات الطبية</p>
                        </div>
                        <div className="expectation-card">
                          <h4>خطة العلاج</h4>
                          <p>نهج علاج مخصص يناسب احتياجاتك</p>
                        </div>
                        <div className="expectation-card">
                          <h4>رعاية المتابعة</h4>
                          <p>دعم مستمر ومراقبة لتقدمك</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'preparation' && (
                  <div className="preparation-content">
                    <div className="content-section">
                      <h3>كيف تستعد</h3>
                      <p className="section-intro">اتبع هذه الإرشادات لضمان أفضل تجربة ممكنة أثناء زيارتك.</p>
                      
                      {service.preparation && service.preparation.length > 0 ? (
                        <div className="preparation-list">
                          {service.preparation.map((item, index) => (
                            <div key={index} className="preparation-item">
                              <div className="prep-number">{index + 1}</div>
                              <p>{item}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="preparation-list">
                          <div className="preparation-item">
                            <div className="prep-number">1</div>
                            <p>أحضر هويتك ومعلومات التأمين</p>
                          </div>
                          <div className="preparation-item">
                            <div className="prep-number">2</div>
                            <p>قائمة بجميع الأدوية الحالية</p>
                          </div>
                          <div className="preparation-item">
                            <div className="prep-number">3</div>
                            <p>الوصول قبل 15 دقيقة</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="content-section">
                      <h3>ماذا تحضر</h3>
                      <div className="bring-list">
                        <div className="bring-item">
                          <span className="bring-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                          </span>
                          <span>هوية سارية (رخصة قيادة أو جواز سفر)</span>
                        </div>
                        <div className="bring-item">
                          <span>بطاقة التأمين</span>
                        </div>
                        <div className="bring-item">
                          <span>قائمة بالأدوية الحالية</span>
                        </div>
                        <div className="bring-item">
                          <span>السجلات الطبية السابقة (إذا وجدت)</span>
                        </div>
                        <div className="bring-item">
                          <span>قائمة بالأسئلة لطبيبك</span>
                        </div>
                      </div>
                    </div>

                    <div className="content-section important-notice">
                      <div className="notice-header">
                        <h3>ملاحظة مهمة</h3>
                      </div>
                      <p>إذا كنت بحاجة إلى إلغاء أو إعادة جدولة موعدك، يرجى الاتصال بنا قبل 24 ساعة على الأقل. هذا يسمح لنا بتقديم وقت الموعد للمرضى الآخرين الذين قد يحتاجون إلى الرعاية.</p>
                    </div>
                  </div>
                )}

                {activeTab === 'doctors' && (
                  <div className="doctors-content">
                    <div className="content-section">
                      <h3>تعرف على متخصصي {service.name} لدينا</h3>
                      {doctors.length > 0 ? (
                        <div className="specialists-grid">
                          {doctors.map(doctor => (
                            <Link to={`/doctors/${doctor.id}`} key={doctor.id} className="specialist-card">
                              <img src={doctor.image} alt={doctor.name} className="specialist-image" />
                              <div className="specialist-info">
                                <h4>{doctor.name}</h4>
                                <p className="specialist-specialty">{doctor.specialty}</p>
                                <div className="specialist-stats">
                                  <span>
                                    <svg viewBox="0 0 24 24" width="14" height="14" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> 
                                    {doctor.rating}
                                  </span>
                                  <span> {doctor.experience} سنوات</span>
                                </div>
                                <div className="specialist-fee">
                                  <span> {doctor.consultationFee} ريال</span>
                                </div>
                                <span className={`availability ${doctor.available ? 'available' : 'unavailable'}`}>
                                  {doctor.available ? 'متاح الآن' : 'غير متاح حالياً'}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="no-doctors">
                          <div className="no-doctors-icon"></div>
                          <h4>الفريق الطبي العام</h4>
                          <p>يتم التعامل مع هذه الخدمة من قبل فريقنا الطبي العام.</p>
                          <Link to="/doctors" className="btn btn-primary">عرض جميع الأطباء</Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="sidebar">
              <div className="sidebar-card contact-card" id="contact">
                <div className="card-header">
                  <h3>تواصل سريع</h3>
                </div>
                <p>هل لديك أسئلة حول هذه الخدمة؟</p>
                <div className="contact-info">
                  <div className="contact-item">
                    <div>
                      <span className="contact-label">اتصل بنا</span>
                      <a href="tel:+966500000000">+966 50 000 0000</a>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div>
                      <span className="contact-label">البريد الإلكتروني</span>
                      <a href="mailto:info@doctorcare.com">info@doctorcare.com</a>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div>
                      <span className="contact-label">الموقع</span>
                      <span>الرياض، طريق الملك فهد</span>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div>
                      <span className="contact-label">ساعات العمل</span>
                      <span>الاثنين - الجمعة: 8ص - 8م</span>
                    </div>
                  </div>
                </div>
                <Link to="/doctors" className="btn btn-primary full-width">حجز موعد</Link>
              </div>

              <div className="sidebar-card price-card">
                <div className="card-header">
                  <h3>معلومات التسعير</h3>
                </div>
                <div className="price-info">
                  <div className="price-main">
                    <span className="price-label">نطاق السعر</span>
                    <span className="price-value">{service.priceRange}</span>
                  </div>
                  <ul className="price-includes">
                    <li>✓ استشارة أولية</li>
                    <li>✓ فحوصات تشخيصية أساسية</li>
                    <li>✓ خطة علاج</li>
                    <li>✓ زيارة متابعة</li>
                  </ul>
                  <p className="price-note">* التكلفة النهائية تعتمد على احتياجات العلاج الخاصة</p>
                </div>
              </div>

                {service.insurance && service.insurance.length > 0 && (
                <div className="sidebar-card insurance-card">
                  <div className="card-header">
                    <span className="card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    </span>
                    <h3>التأمين المقبول</h3>
                  </div>
                  <div className="insurance-list">
                    {service.insurance.slice(0, 6).map((ins, index) => (
                      <span key={index} className="insurance-tag">{ins}</span>
                    ))}
                    {service.insurance.length > 6 && (
                      <span className="insurance-more">+{service.insurance.length - 6} المزيد</span>
                    )}
                  </div>
                  <p className="insurance-note">اتصل بنا للتحقق من التغطية</p>
                </div>
              )}

              <div className="sidebar-card related-card">
                <div className="card-header">
                  <span className="card-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                  </span>
                  <h3>خدمات ذات صلة</h3>
                </div>
                <div className="related-services">
                  {relatedServices.map(relService => (
                    <Link to={`/services/${relService.id}`} key={relService.id} className="related-service-item">
                      <span className="related-icon">{getServiceIcon(relService.name)}</span>
                      <div>
                        <h4>{relService.name}</h4>
                        <p>{relService.shortDescription}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
      {service.testimonials && service.testimonials.length > 0 && (
        <section className="testimonials-section">
          <div className="container">
            <div className="section-header">
              <span className="section-badge">قصص المرضى</span>
              <h2>ماذا يقول مرضانا</h2>
              <p>تجارب حقيقية من مرضى تلقوا رعاية {service.name}</p>
            </div>
            <div className="testimonials-grid">
              {service.testimonials.map((testimonial, index) => (
                <div key={index} className="testimonial-card">
                  <div className="testimonial-header">
                    <div className="testimonial-avatar">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="testimonial-meta">
                      <h4>{testimonial.name}</h4>
                      <div className="testimonial-rating">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <span key={i} className="star">
                             <svg viewBox="0 0 24 24" width="14" height="14" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="testimonial-text">"{testimonial.comment}"</p>
                  <span className="testimonial-date">
                    {new Date(testimonial.date).toLocaleDateString('ar-EG', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="faq-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">الأسئلة الشائعة</span>
            <h2>أسئلة متكررة</h2>
            <p>أسئلة شائعة حول {service.name}</p>
          </div>

          <div className="faq-list">
            {service.faqs && service.faqs.length > 0 ? (
              service.faqs.map((faq, index) => (
                <div 
                  key={index} 
                  className={`faq-item ${expandedFaq === index ? 'expanded' : ''}`}
                  onClick={() => toggleFaq(index)}
                >
                  <div className="faq-question">
                    <h4>{faq.question}</h4>
                    <span className="faq-toggle">
                      {expandedFaq === index ? (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      )}
                    </span>
                  </div>
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className={`faq-item ${expandedFaq === 0 ? 'expanded' : ''}`} onClick={() => toggleFaq(0)}>
                  <div className="faq-question">
                    <h4>كيف يمكنني حجز موعد؟</h4>
                    <span className="faq-toggle">
                      {expandedFaq === 0 ? (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      )}
                    </span>
                  </div>
                  <div className="faq-answer">
                    <p>يمكنك حجز موعد عبر الإنترنت من خلال موقعنا، أو الاتصال بمكتبنا مباشرة، أو زيارتنا شخصياً خلال ساعات العمل.</p>
                  </div>
                </div>
                <div className={`faq-item ${expandedFaq === 1 ? 'expanded' : ''}`} onClick={() => toggleFaq(1)}>
                  <div className="faq-question">
                    <h4>ماذا يجب أن أحضر لموعدي؟</h4>
                    <span className="faq-toggle">
                      {expandedFaq === 1 ? (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      )}
                    </span>
                  </div>
                  <div className="faq-answer">
                    <p>يرجى إحضار هويتك، بطاقة التأمين، قائمة بالأدوية الحالية، وأي سجلات طبية أو نتائج اختبارات ذات صلة.</p>
                  </div>
                </div>
                <div className={`faq-item ${expandedFaq === 2 ? 'expanded' : ''}`} onClick={() => toggleFaq(2)}>
                  <div className="faq-question">
                    <h4>هل هذه الخدمة مغطاة بالتأمين؟</h4>
                    <span className="faq-toggle">
                      {expandedFaq === 2 ? (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      )}
                    </span>
                  </div>
                  <div className="faq-answer">
                    <p>يتم تغطية معظم الخدمات من قبل مقدمي التأمين الرئيسيين. نوصي بالاتصال بشركة التأمين الخاصة بك للتحقق من التغطية.</p>
                  </div>
                </div>
                <div className={`faq-item ${expandedFaq === 3 ? 'expanded' : ''}`} onClick={() => toggleFaq(3)}>
                  <div className="faq-question">
                    <h4>كم تستغرق الزيارة العادية؟</h4>
                    <span className="faq-toggle">
                      {expandedFaq === 3 ? (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      )}
                    </span>
                  </div>
                  <div className="faq-answer">
                    <p>المشاورات الأولية تستغرق عادة 30-60 دقيقة. زيارات المتابعة عادة ما تكون أقصر، حوالي 15-30 دقيقة.</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="service-cta">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>هل أنت مستعد للبدء؟</h2>
              <p>خذ الخطوة الأولى نحو صحة أفضل. حدد موعد استشارة {service.name} اليوم.</p>
            </div>
            <div className="cta-buttons">
              <Link to="/doctors" className="btn btn-primary btn-lg">اعثر على أخصائي</Link>
              <a href="tel:+966500000000" className="btn btn-secondary-light btn-lg">اتصل الآن: 0500000000</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
export default ServiceDetails
