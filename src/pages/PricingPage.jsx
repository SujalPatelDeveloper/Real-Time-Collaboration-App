import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PageWrapper from '../components/layout/PageWrapper';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import './LandingPage.css';

const plans = [
  { name: "Starter", price: "$0", features: ["Up to 3 projects", "Standard editor", "Basic whiteboards", "Public sharing"] },
  { name: "Pro", price: "$12", features: ["Unlimited projects", "Rich text editor", "Advanced whiteboards", "Private rooms", "Version history"], popular: true },
  { name: "Team", price: "$49", features: ["Everything in Pro", "Priority support", "Admin console", "Custom branding", "API access"] }
];

const PricingPage = ({ onStart }) => {
  return (
    <PageWrapper>
      <div className="landing-container">
        <Navbar onStart={onStart} />
        
        <section className="pricing-header">
          <h1 className="hero-title">Flexible Plans for <br /> <span className="text-gradient">Every Team</span></h1>
          <p className="hero-subtitle">Get started for free, scale up whenever your workflows grow. No hidden commitments or setup friction.</p>
        </section>

        <section className="pricing-section">
          <div className="pricing-grid">
            {plans.map((p, i) => (
              <motion.div 
                key={i} 
                className={`pricing-card ${p.popular ? 'popular' : ''}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                {p.popular && <span className="popular-badge">MOST POPULAR</span>}
                <h3 className="pricing-name">{p.name}</h3>
                <div className="pricing-price">
                  {p.price}
                  <span>/mo</span>
                </div>
                <div className="pricing-features">
                  {p.features.map((f, fi) => (
                    <div key={fi} className="pricing-feature-item">
                      <Check size={16} color="var(--success)" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <button className={`pricing-btn ${p.popular ? 'btn-primary' : 'btn-secondary'}`} onClick={onStart}>
                  Choose {p.name}
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        <Footer />
      </div>
    </PageWrapper>
  );
};

export default PricingPage;
