import React from 'react';
import { ArrowRight, FileText, Edit3, MessageSquare } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './LandingPage.css';

const MOCK_USERS = [
  { id: 1, name: 'Alex Rivera', color: '#6366f1' },
  { id: 2, name: 'Sarah Chen', color: '#10b981' },
  { id: 3, name: 'Mike Johnson', color: '#f59e0b' },
];

const LandingPage = ({ onStart }) => {
  return (
    <div className="landing-container">
      <div className="blur-blob blob-1"></div>
      <div className="blur-blob blob-2"></div>
      <Navbar onStart={onStart} />

      <main className="landing-hero">
        <div className="hero-content">
          <div className="badge-new">
            <span className="badge-tag">New</span>
            <span className="badge-text">v2.0 is now live with Whiteboards!</span>
          </div>
          <h1 className="hero-title">
            Collaborate, Create & Code <br /> <span className="text-gradient">in Real-Time</span>
          </h1>
          <p className="hero-subtitle">
            Say goodbye to scattered apps. CollabFlow brings your dynamic text editors, live shared sketches, and core communications into a single unified workflow.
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
              <div className="dots"><span /><span /><span /></div>
              <div className="title">Project Roadmap.doc</div>
            </div>
            <div className="card-body">
              <div className="mock-h1">Project Roadmap</div>
              <div className="mock-p">Building the next generation of remote work tools. Seamlessly transition between typing text and sketching ideas.</div>
              <div className="mock-p">Key Objectives:</div>
              <div className="mock-li"><span>✓</span> Dynamic layouts and views</div>
              <div className="mock-li"><span>✓</span> Real-time synchronization</div>

              <div className="mock-cursor" style={{ top: '20%', left: '70%', '--color': '#8b5cf6' }}>Alex</div>
              <div className="mock-cursor" style={{ top: '75%', left: '60%', '--color': '#10b981' }}>Sarah</div>
            </div>
          </div>
          <div className="visual-card sub-card">
            <Edit3 size={40} color="var(--accent)" />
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
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <FileText size={24} />
            </div>
            <h3>Real-time Editor</h3>
            <p>Write together with low-latency syncing and multi-tab document management.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <Edit3 size={24} />
            </div>
            <h3>Interactive Whiteboards</h3>
            <p>Sketch your ideas visually with a draggable toolbar and shared canvas.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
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
