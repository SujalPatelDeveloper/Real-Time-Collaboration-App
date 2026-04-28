import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PageWrapper from '../components/layout/PageWrapper';
import { Shield, Zap, Globe } from 'lucide-react';
import './LandingPage.css';

const AboutPage = ({ onStart }) => {
  return (
    <PageWrapper>
      <div className="landing-container">
        <Navbar onStart={onStart} />

        <section className="pricing-header">
          <h1 className="hero-title">Our Mission</h1>
          <p className="hero-subtitle">
            We're on a mission to make collaboration effortless, beautiful, and accessible to everyone.
            Our platform brings together the best tools for modern teams to create, innovate, and grow.
          </p>
        </section>

        <section className="landing-features" style={{ marginTop: '0' }}>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                <Shield size={24} />
              </div>
              <h3>Privacy First</h3>
              <p>Your data is encrypted and secure, ensuring your team's privacy at all times.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                <Zap size={24} />
              </div>
              <h3>Lightning Fast</h3>
              <p>Experience zero-latency collaboration with our optimized real-time engine.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                <Globe size={24} />
              </div>
              <h3>Global Reach</h3>
              <p>Connect with your team anywhere in the world with seamless global syncing.</p>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </PageWrapper>
  );
};

export default AboutPage;
