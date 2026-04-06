import { NavLink, useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/frontend/logo.svg";
import "./Navbar.css";

function Navbar() {

  const navigate = useNavigate();
  const location = useLocation();

  // Hide navbar for admin pages
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  // Check if user logged in
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <nav className="navbar">

      {/* Logo */}
      <div className="logo" onClick={() => navigate("/")}>
        <img src={logo} alt="Logo" className="logo-img" />
      </div>

      {/* Center Links */}
      <ul className="nav-links">
        <li>
          <NavLink to="/" className="nav-item">
            HOME
          </NavLink>
        </li>

        <li>
          <NavLink to="/alldoctors" className="nav-item">
            ALL DOCTORS
          </NavLink>
        </li>

        <li>
          <NavLink to="/about" className="nav-item">
            ABOUT
          </NavLink>
        </li>

        {token && (
          <>
            <li>
              <NavLink to="/prescriptions" className="nav-item">
                PRESCRIPTIONS
              </NavLink>
            </li>
            <li>
              <NavLink to="/reminders" className="nav-item">
                REMINDERS
              </NavLink>
            </li>
          </>
        )}
      </ul>

      {/* Right Side */}
      {token ? (
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          
          <button
            className="create-btn"
            onClick={() => navigate("/myprofile")}
          >
            My Profile
          </button>

          <button
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              border: "1px solid #ccc",
              background: "white",
              cursor: "pointer"
            }}
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      ) : (

        <button
          className="create-btn"
          onClick={() => navigate("/register")}
        >
          Create Account
        </button>

      )}

    </nav>
  );
}

export default Navbar;
