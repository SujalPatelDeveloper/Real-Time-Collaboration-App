import React from 'react';
import { Edit3 } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="landing-footer">
      <div className="footer-content">
        <div className="footer-logo">
          <Edit3 size={24} className="logo-icon" />
          <span>CollabFlow</span>
        </div>
        <div className="footer-links">
          <span>© 2026 CollabFlow. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
