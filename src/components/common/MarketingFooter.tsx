import { Link } from "react-router-dom";
import Brand from "./Brand";

/** Footer shared by public marketing pages. Styles live in src/pages/LandingPage.css. */
export default function MarketingFooter() {
  return (
    <footer className="page-container footer">
      <Link to="/" aria-label="Practivo home" style={{ textDecoration: "none" }}>
        <Brand to={null} />
      </Link>
      <span>© {new Date().getFullYear()} Practivo. Built for the way you teach.</span>
      <a className="footer-contact" href="mailto:contact@practivo.net">
        contact@practivo.net
      </a>
    </footer>
  );
}
