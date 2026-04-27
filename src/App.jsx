import React, { useState, useRef, useEffect } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { 
  Users, 
  MessageSquare, 
  Share2, 
  FileText, 
  Edit3,
  Send, 
  Settings,
  MoreVertical,
  Circle,
  Pencil,
  Eraser,
  Download,
  Trash2
} from 'lucide-react';

const MOCK_USERS = [
  { id: 1, name: 'Alex Rivera', color: '#6366f1', status: 'Typing...' },
  { id: 2, name: 'Sarah Chen', color: '#10b981', status: 'Online' },
  { id: 3, name: 'Mike Johnson', color: '#f59e0b', status: 'Idle' },
];

const MOCK_MESSAGES = [
  { id: 1, user: 'Sarah Chen', text: 'Hey team, I just added the new project outline.' },
  { id: 2, user: 'Alex Rivera', text: 'Looks great! Checking it out now.' },
];

// --- Document Editor Component (Direct Quill) ---
const DocumentEditor = ({ content, setContent }) => {
  const quillRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear the container to prevent duplicate editors/toolbars in StrictMode
    containerRef.current.innerHTML = '';
    
    // Create a dedicated wrapper for the editor to contain the toolbar
    const editorWrapper = document.createElement('div');
    containerRef.current.appendChild(editorWrapper);
    
    const quill = new Quill(editorWrapper, {
      theme: 'snow',
      placeholder: 'Start writing something amazing...',
      modules: {
        toolbar: [
          [{ 'header': [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          ['link', 'image'],
          ['clean']
        ]
      }
    });

    quill.root.innerHTML = content;
    
    quill.on('text-change', () => {
      setContent(quill.root.innerHTML);
    });

    quillRef.current = quill;

    return () => {
      // When the component unmounts, we clear the container
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  return <div ref={containerRef} style={{ height: '100%' }} />;
};

// --- Whiteboard Component ---
const Whiteboard = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [tool, setTool] = useState('pencil');
  const contextRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;

    const resizeCanvas = () => {
      // Save current drawing
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCtx.drawImage(canvas, 0, 0);

      // Resize
      canvas.width = parent.offsetWidth * 2;
      canvas.height = parent.offsetHeight * 2;
      canvas.style.width = `${parent.offsetWidth}px`;
      canvas.style.height = `${parent.offsetHeight}px`;

      const context = canvas.getContext('2d');
      context.scale(2, 2);
      context.lineCap = 'round';
      context.strokeStyle = color;
      context.lineWidth = 3;
      contextRef.current = context;

      // Restore drawing
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(tempCanvas, 0, 0, canvas.width/2, canvas.height/2);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, [color]); // Re-bind if color changes for convenience

  const startDrawing = ({ nativeEvent }) => {
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    contextRef.current.lineWidth = tool === 'eraser' ? 20 : 3;
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="whiteboard-container">
      <div className="whiteboard-toolbar">
        <button 
          className={`tool-btn ${tool === 'pencil' ? 'active' : ''}`}
          onClick={() => setTool('pencil')}
        >
          <Pencil size={18} />
        </button>
        <button 
          className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
          onClick={() => setTool('eraser')}
        >
          <Eraser size={18} />
        </button>
        <div style={{ width: '1px', background: 'var(--border)', margin: '0 5px' }} />
        {['#000000', '#ef4444', '#3b82f6', '#10b981'].map(c => (
          <div 
            key={c}
            className={`color-swatch ${color === c ? 'active' : ''}`}
            style={{ backgroundColor: c }}
            onClick={() => { setColor(c); setTool('pencil'); }}
          />
        ))}
        <div style={{ width: '1px', background: 'var(--border)', margin: '0 5px' }} />
        <button className="tool-btn" onClick={clearCanvas}>
          <Trash2 size={18} />
        </button>
      </div>
      <canvas
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        ref={canvasRef}
      />
    </div>
  );
};

// --- Main App ---
function App() {
  const [activeTab, setActiveTab] = useState('document');
  const [docContent, setDocContent] = useState('<h1>Collaborative App</h1><p>Welcome to our shared document. Feel free to start typing!</p>');
  const [message, setMessage] = useState('');

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo-section">
          <Edit3 size={28} className="logo-icon" />
          <h1 className="logo-text">Collaborative App</h1>
        </div>
        
        <div className="nav-actions">
          <div className="room-badge">
            <Circle size={10} fill="currentColor" className="status-dot" />
            <span>Room ID: <strong style={{ color: 'var(--accent)' }}>COLLAB-HQ</strong></span>
          </div>
          <button className="btn-primary">
            <Share2 size={18} />
            <span>Share</span>
          </button>
          <button className="icon-btn">
            <Settings size={20} />
          </button>
        </div>
      </nav>

      <main className="main-layout">
        {/* Left Sidebar - Users */}
        <aside className="sidebar">
          <div className="sidebar-header">Collaborators</div>
          <div className="user-list">
            {MOCK_USERS.map(user => (
              <div key={user.id} className="user-item">
                <div 
                  className="avatar" 
                  style={{ backgroundColor: `${user.color}20`, color: user.color, border: `1px solid ${user.color}40` }}
                >
                  {user.name.charAt(0)}
                </div>
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-status" style={{ color: user.status === 'Typing...' ? 'var(--accent)' : 'inherit' }}>
                    {user.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center - Workspace */}
        <section className="editor-workspace">
          <div className="workspace-tabs">
            <button 
              className={`tab-btn ${activeTab === 'document' ? 'active' : ''}`}
              onClick={() => setActiveTab('document')}
            >
              <FileText size={18} />
              <span>Text Document</span>
            </button>
            <button 
              className={`tab-btn ${activeTab === 'scribble' ? 'active' : ''}`}
              onClick={() => setActiveTab('scribble')}
            >
              <Edit3 size={18} />
              <span>Scribble Board</span>
            </button>
          </div>

          <div className="content-area">
            {activeTab === 'document' && (
              <DocumentEditor content={docContent} setContent={setDocContent} />
            )}
            {activeTab === 'scribble' && (
              <Whiteboard />
            )}
          </div>
        </section>

        {/* Right - Chat */}
        <aside className="chat-panel">
          <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Live Chat</span>
            <MoreVertical size={16} />
          </div>
          
          <div className="chat-messages">
            {MOCK_MESSAGES.map(msg => (
              <div key={msg.id} className="message">
                <span className="message-user">{msg.user}</span>
                <div className="message-text">{msg.text}</div>
              </div>
            ))}
          </div>

          <div className="chat-input-container">
            <div className="chat-input-wrapper">
              <input 
                type="text" 
                className="chat-input" 
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="icon-btn" style={{ color: 'var(--accent)' }}>
                <Send size={18} />
              </button>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
