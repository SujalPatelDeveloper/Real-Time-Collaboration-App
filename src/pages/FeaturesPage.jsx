import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PageWrapper from '../components/layout/PageWrapper';
import { motion } from 'framer-motion';
import { FileText, Edit3, MessageSquare, Zap, Shield, Globe } from 'lucide-react';
import './LandingPage.css';

const features = [
  { icon: <FileText size={32} />, title: "Collaborative Editing", desc: "Write together in real-time with rich text support and multi-tab management." },
  { icon: <Edit3 size={32} />, title: "Infinite Whiteboards", desc: "Sketch ideas visually on an infinite canvas with shared drawing tools." },
  { icon: <MessageSquare size={32} />, title: "Team Chat", desc: "Contextual discussions right alongside your documents and sketches." },
  { icon: <Zap size={32} />, title: "Instant Sync", desc: "Powered by a high-performance engine for sub-100ms synchronization." },
  { icon: <Shield size={32} />, title: "Enterprise Security", desc: "Advanced encryption and granular permissions for total data control." },
  { icon: <Globe size={32} />, title: "Global Scale", desc: "Collaborate with teammates around the world with edge-optimized infra." }
];

const FeaturesPage = ({ onStart }) => {
  return (
    <PageWrapper>
      <div className="landing-container">
        <Navbar onStart={onStart} />
        
        <section className="landing-hero" style={{ minHeight: '300px', textAlign: 'center', flexDirection: 'column', margin: '4rem auto' }}>
          <motion.h1 
            className="hero-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Powerful Features for <span className="text-gradient">Modern Teams</span>
          </motion.h1>
          <motion.p 
            className="hero-subtitle"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Everything you need to boost your team's productivity in one single place.
          </motion.p>
        </section>

        <section className="landing-features" style={{ marginTop: '0' }}>
          <div className="features-grid">
            {features.map((f, i) => (
              <motion.div 
                key={i} 
                className="feature-card"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
                  {f.icon}
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <Footer />
      </div>
    </PageWrapper>
  );
};

export default FeaturesPage;
