import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PageWrapper from '../components/layout/PageWrapper';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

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
        
        <section className="landing-hero" style={{ minHeight: '300px', textAlign: 'center', flexDirection: 'column' }}>
          <h1 className="hero-title">Simple <span className="text-gradient">Pricing</span></h1>
          <p className="hero-subtitle">Choose the plan that's right for your team.</p>
        </section>

        <section className="landing-features" style={{ marginTop: '0' }}>
          <div className="features-grid">
            {plans.map((p, i) => (
              <motion.div 
                key={i} 
                className={`feature-card ${p.popular ? 'active' : ''}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                style={{ border: p.popular ? '2px solid var(--accent)' : '1px solid var(--border)', position: 'relative' }}
              >
                {p.popular && <span style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--accent)', color: 'white', padding: '2px 12px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: '700' }}>MOST POPULAR</span>}
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>{p.name}</h3>
                <div style={{ fontSize: '3rem', fontWeight: '800', margin: '1.5rem 0' }}>{p.price}<span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>/mo</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                  {p.features.map((f, fi) => (
                    <div key={fi} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem' }}>
                      <Check size={16} color="var(--success)" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <button className={p.popular ? 'btn-primary' : 'btn-secondary'} style={{ width: '100%', padding: '0.875rem' }} onClick={onStart}>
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
