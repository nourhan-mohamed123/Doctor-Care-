import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-container">
          <div className="footer-brand">
            <Link to="/" className="logo">
              <div className="logo-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <span>دكتور كير</span>
            </Link>
            <p>
              نقدم خدمات رعاية صحية عالية الجودة برحمة وتميز لأكثر من 10 سنوات.
            </p>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-title">روابط سريعة</h4>
            <ul className="footer-links">
              <li><Link to="/">الرئيسية</Link></li>
              <li><Link to="/services">الخدمات</Link></li>
              <li><Link to="/doctors">الأطباء</Link></li>
              <li><Link to="/appointments">المواعيد</Link></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-title">الخدمات</h4>
            <ul className="footer-links">
              <li><Link to="/services">طب القلب</Link></li>
              <li><Link to="/services">الجلدية</Link></li>
              <li><Link to="/services">طب الأعصاب</Link></li>
              <li><Link to="/services">طب الأطفال</Link></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4 className="footer-title">اتصل بنا</h4>
            <ul className="footer-links">
              <li>
                <svg viewBox="0 0 24 24" className="footer-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                <span>الرياض، طريق الملك فهد</span>
              </li>
              <li>
                 <svg viewBox="0 0 24 24" className="footer-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                 <span>+966 50 000 0000</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" className="footer-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                <span>info@doctorcare.sa</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>© 2025 دكتور كير. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
