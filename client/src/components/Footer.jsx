import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-in">
        <div className="footer-cols">
          <section aria-labelledby="hours-h">
            <h2 id="hours-h">Hours</h2>
            <p>Mon–Fri 6:30am – 7pm<br />Sat–Sun 8am – 5pm</p>
          </section>
          <section aria-labelledby="visit-h">
            <h2 id="visit-h">Visit</h2>
            <address>Drip Co. Coffee<br />Greensboro, NC</address>
          </section>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/menu">Menu</Link></li>
              <li><Link to="/about">About This Project</Link></li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="copyrights">
        <p>Designed by Adrian Macarayan · © {new Date().getFullYear()} Drip Co.</p>
      </div>
    </footer>
  );
}
