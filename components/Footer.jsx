// Footer.jsx -- editorial multi-column footer with mega wordmark
const Footer = () => (
  <footer className="od-footer" data-screen-label="Footer">
    <div className="od-inner">
      <div className="od-footer-cols">
        <div className="od-footer-col">
          <div className="od-footer-heading">Book</div>
          <a href="intake.html">Book a performer</a>
          <a href="services.html">Acts</a>
          <a href="packages.html">Packages</a>
          <a href="divas.html">DwarfDivas show</a>
          <a href="roster.html">Full roster</a>
        </div>
        <div className="od-footer-col">
          <div className="od-footer-heading">Talent</div>
          <a href="talent.html">Apply to the roster</a>
                    <a href="performer-login.html">Performer login</a>
        </div>
        <div className="od-footer-col">
          <div className="od-footer-heading">Clients</div>
          <a href="client.html">Create a profile</a>
          <a href="intake.html">Book an event</a>
          <a href="client.html">Track my booking</a>
          <a href="faq.html">FAQ</a>
        </div>
        <div className="od-footer-col">
          <div className="od-footer-heading">Follow</div>
          <a href="https://www.tiktok.com/@onlydwarfs" target="_blank" rel="noopener noreferrer">TikTok</a>
          <a href="mailto:ryderwarbrick0@gmail.com">Contact us</a>
        </div>
      </div>

      <div className="od-footer-mega" aria-hidden="true">
        <img src="assets/OnlyDwarfsLOGOText.svg" alt="" className="od-footer-mega-logo" />
      </div>

      <div className="od-footer-legal">
        <span>(c) 2026 OnlyDwarfs Entertainment LLC  -  Las Vegas, NV</span>
        <span className="od-footer-legal-links">
          <a href="privacy.html">Privacy</a>
          <a href="terms.html">Terms</a>
          <a href="hub.html" style={{ opacity: 0.55 }}>Staff </a>
        </span>
      </div>
    </div>
  </footer>
);

window.Footer = Footer;
