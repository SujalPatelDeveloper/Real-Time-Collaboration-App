import React from 'react';
import { Edit3 } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

import ThemeToggle from './ThemeToggle';
import './Navbar.css';

const Navbar = ({ onStart }) => {
  return (
    <header className="landing-navbar-wrapper">
      <nav className="landing-nav">
      <Link to="/" className="logo-section" style={{ textDecoration: 'none' }}>
        <Edit3 size={32} className="logo-icon" />
        <h1 className="logo-text" style={{ fontSize: '1.5rem' }}>CollabFlow</h1>
      </Link>
      <div className="nav-links">
        <NavLink end to="/">Home</NavLink>
        <NavLink to="/features">Features</NavLink>
        <NavLink to="/pricing">Pricing</NavLink>
        <NavLink to="/about">About</NavLink>
        <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Login</Link>
        <ThemeToggle />
        <button className="btn-primary" onClick={onStart}>Get Started</button>
      </div>
    </nav>
    </header>
  );
};

export default Navbar;
