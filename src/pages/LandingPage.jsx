import React from 'react';
import { ArrowRight, FileText, Edit3, MessageSquare } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const MOCK_USERS = [
  { id: 1, name: 'Alex Rivera', color: '#6366f1' },
  { id: 2, name: 'Sarah Chen', color: '#10b981' },
  { id: 3, name: 'Mike Johnson', color: '#f59e0b' },
];

const LandingPage = ({ onStart }) => {
  return (
    <div className="landing-container">
      <Navbar onStart={onStart} />

      <main className="landing-hero">
        <div className="hero-content">
          <div className="badge-new">
            <span className="badge-tag">New</span>
            <span className="badge-text">v2.0 is now live with Whiteboards!</span>
          </div>
          <h1 className="hero-title">
            Collaborate on <span className="text-gradient">Everything</span> in Real-Time
          </h1>
          <p className="hero-subtitle">
            The all-in-one workspace for teams to write, sketch, and chat. 
            Beautifully designed for high-performance creative collaboration.
          </p>
          <div className="hero-cta">
            <button className="btn-primary hero-btn" onClick={onStart}>
              Get Started for Free <ArrowRight size={20} />
            </button>
            <div className="user-proof">
              <div className="avatar-group">
                {MOCK_USERS.map(u => (
                  <div key={u.id} className="proof-avatar" style={{ backgroundColor: u.color }}>{u.name[0]}</div>
                ))}
              </div>
              <span>Joined by 10k+ teams worldwide</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card main-card">
            <div className="card-header">
              <div className="dots"><span/><span/><span/></div>
              <div className="title">Project Roadmap.doc</div>
            </div>
            <div className="card-body">
              <div className="skeleton-line" style={{ width: '80%' }}></div>
              <div className="skeleton-line" style={{ width: '60%' }}></div>
              <div className="skeleton-line" style={{ width: '90%' }}></div>
              <div className="mock-cursor" style={{ top: '40%', left: '30%', '--color': '#6366f1' }}>Alex</div>
            </div>
          </div>
          <div className="visual-card sub-card">
            <Edit3 size={40} color="#10b981" />
          </div>
        </div>
      </main>

      <section className="landing-features" id="features">
        <div className="section-header">
          <h2 className="section-title">Built for the modern team</h2>
          <p className="section-subtitle">Everything you need to move from idea to execution.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
              <FileText size={24} />
            </div>
            <h3>Real-time Editor</h3>
            <p>Write together with low-latency syncing and multi-tab document management.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <Edit3 size={24} />
            </div>
            <h3>Interactive Whiteboards</h3>
            <p>Sketch your ideas visually with a draggable toolbar and shared canvas.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
              <MessageSquare size={24} />
            </div>
            <h3>Team Live Chat</h3>
            <p>Communicate instantly within the same workspace without switching apps.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
