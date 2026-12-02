import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Brand from "./Brand";
import { useAuth } from "../../hooks/useAuth";

/**
 * Header shared by public marketing pages (Landing, Pricing).
 * Styles live in src/pages/LandingPage.css (.site-header, .nav-links, .landing-btn).
 */
export default function MarketingHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isLoggedIn } = useAuth();

  return (
    <header className="page-container site-header">
      <Link to="/" aria-label="Practivo home" style={{ textDecoration: "none" }}>
        <Brand to={null} />
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        <a href="/#how-it-works">How it works</a>
        <a href="/#features">Features</a>
        <Link to="/pricing" aria-current={pathname === "/pricing" ? "page" : undefined}>
          Pricing
        </Link>
        <a href="/#earn">
          Earn with Practivo <ArrowUpRight size={12} style={{ display: "inline" }} />
        </a>
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {isLoggedIn ? (
          <button
            type="button"
            className="landing-btn landing-btn-default"
            onClick={() => navigate("/courses")}
          >
            Dashboard <ArrowRight size={14} />
          </button>
        ) : (
          <>
            <button
              type="button"
              className="landing-btn landing-btn-ghost header-login"
              onClick={() => navigate("/login")}
            >
              Log in
            </button>
            <button
              type="button"
              className="landing-btn landing-btn-default"
              onClick={() => navigate("/login")}
            >
              Get started <ArrowRight size={14} />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
