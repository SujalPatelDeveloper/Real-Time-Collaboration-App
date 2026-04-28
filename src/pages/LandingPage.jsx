import React, { useState, useEffect } from 'react';
import { ArrowRight, FileText, Edit3, MessageSquare, Video, Shield, Zap } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './LandingPage.css';

const MOCK_USERS = [
  { id: 1, name: 'Alex Rivera', color: '#6366f1' },
  { id: 2, name: 'Sarah Chen', color: '#10b981' },
  { id: 3, name: 'Mike Johnson', color: '#f59e0b' },
];

const LandingPage = ({ onStart }) => {
  const text1 = "Project Roadmap";
  const text2 = "Dynamic layouts and views";

  const [typedText1, setTypedText1] = useState('');
  const [typedText2, setTypedText2] = useState('');
  const [isTyping1, setIsTyping1] = useState(true);
  const [isTyping2, setIsTyping2] = useState(false);

  useEffect(() => {
    let timeout;
    let i = 0;
    const typeText1 = () => {
      if (i < text1.length) {
        setTypedText1(text1.substring(0, i + 1));
        i++;
        timeout = setTimeout(typeText1, 80);
      } else {
        setIsTyping1(false);
        setIsTyping2(true);
        typeText2();
      }
    };

    let i2 = 0;
    const typeText2 = () => {
      if (i2 < text2.length) {
        setTypedText2(text2.substring(0, i2 + 1));
        i2++;
        timeout = setTimeout(typeText2, 80);
      } else {
        setIsTyping2(false);
      }
    };

    const delay = setTimeout(typeText1, 800);

    return () => {
      clearTimeout(delay);
      clearTimeout(timeout);
    };
  }, []);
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
            Collaborate, Create & Code <br /> 
            <span className="text-gradient">in Real-Time</span>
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
              <div className="mock-h1">
                {typedText1}
                {isTyping1 && (
                  <div className="mock-cursor" style={{ '--color': '#3b82f6' }}>
                    Alex
                    <div className="typing-dots"><span></span><span></span><span></span></div>
                  </div>
                )}
              </div>
              <div className="mock-p">Building the next generation of remote work tools. Seamlessly transition between typing text and sketching ideas.</div>
              <div className="mock-p">Key Objectives:</div>
              <div className="mock-li">
                <span>✓</span> {typedText2}
                {isTyping2 && (
                  <div className="mock-cursor" style={{ '--color': '#10b981' }}>
                    Sarah
                    <div className="typing-dots"><span></span><span></span><span></span></div>
                  </div>
                )}
              </div>
              <div className="mock-li"><span>✓</span> Real-time synchronization</div>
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
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <Video size={24} />
            </div>
            <h3>Live Video Bubbles</h3>
            <p>Connect face-to-face instantly with low-overhead real-time meeting overlays.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <Shield size={24} />
            </div>
            <h3>Secure Vault Access</h3>
            <p>Protect business workflows through reliable, continuous encryption backups.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <Zap size={24} />
            </div>
            <h3>Infinite Automation</h3>
            <p>Trigger cross-functional productivity automations intuitively.</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="landing-stats">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-number">10M+</div>
            <div className="stat-label">Real-time Syncs Daily</div>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <div className="stat-number">99.9%</div>
            <div className="stat-label">Uptime Guarantee</div>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <div className="stat-number">50k+</div>
            <div className="stat-label">Active Collaborators</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="cta-card">
          <h2>Transform the way your team builds together.</h2>
          <p>Join thousands of fast-moving teams creating, brainstorming, and executing all in one place.</p>
          <button className="btn-primary cta-btn" onClick={onStart}>Start Collaborating Now</button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
