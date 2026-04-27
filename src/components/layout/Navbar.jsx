import React from 'react';
import { Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ onStart }) => {
  return (
    <nav className="landing-nav">
      <Link to="/" className="logo-section" style={{ textDecoration: 'none' }}>
        <Edit3 size={32} className="logo-icon" />
        <h1 className="logo-text" style={{ fontSize: '1.5rem' }}>CollabFlow</h1>
      </Link>
      <div className="nav-links">
        <Link to="/features">Features</Link>
        <Link to="/pricing">Pricing</Link>
        <Link to="/about">About</Link>
        <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Login</Link>
        <button className="btn-primary" onClick={onStart}>Get Started</button>
      </div>
    </nav>
  );
};

export default Navbar;
