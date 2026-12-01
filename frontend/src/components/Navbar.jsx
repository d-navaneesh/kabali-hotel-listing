
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        Kabali
      </Link>

      <div className="navbar-links">
        <Link to="/" className="navbar-link">
          Hotels
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
