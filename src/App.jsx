import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  Trash2,
  ChevronUp,
  ChevronDown,
  Layout,
  GripVertical,
  Maximize2,
  Minimize2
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

// --- Cursor Component ---
const Cursor = ({ x, y, name, color }) => {
  return (
    <div 
      className="remote-cursor"
      style={{ 
        left: `${x}px`, 
        top: `${y}px`,
        '--cursor-color': color 
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M0 0V11L3 8L6 14L8 13L5 7H10L0 0Z" fill={color} />
      </svg>
      <div className="cursor-label" style={{ backgroundColor: color }}>
        {name}
      </div>
    </div>
  );
};

// --- Document Editor Component (Direct Quill) ---
const DocumentEditor = ({ content, setContent }) => {
  const quillRef = useRef(null);
  const containerRef = useRef(null);
  const [showToolbar, setShowToolbar] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    // Toggle toolbar visibility
    const toolbar = containerRef.current.querySelector('.ql-toolbar');
    if (toolbar) {
      toolbar.style.display = showToolbar ? 'block' : 'none';
    }
  }, [showToolbar]);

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
          [{ 'list': 'ordered' }, { 'list': 'bullet' }],
          ['link', 'image'],
          ['clean']
        ]
      }
    });

    quill.root.innerHTML = content;

    quill.on('text-change', () => {
      // Local sync is handled by Quill internally
      // We don't need to trigger a parent re-render on every keystroke
    });

    // Sync to parent on blur to persist changes
    quill.on('selection-change', (range) => {
      if (!range) {
        setContent(quill.root.innerHTML);
      }
    });

    quillRef.current = quill;

    return () => {
      if (containerRef.current) {
        // Final sync before unmount
        if (quillRef.current) {
          setContent(quillRef.current.root.innerHTML);
        }
        containerRef.current.innerHTML = '';
      }
    };
  }, [setContent]);

  return (
    <div style={{ height: '100%', position: 'relative' }}>
      <button
        className="toolbar-toggle"
        onClick={() => setShowToolbar(!showToolbar)}
        title={showToolbar ? "Hide Toolbar" : "Show Toolbar"}
      >
        {showToolbar ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        <span>{showToolbar ? "Hide Tools" : "Show Tools"}</span>
      </button>
      <div ref={containerRef} style={{ height: '100%' }} />
    </div>
  );
};

// --- Whiteboard Component ---
const Whiteboard = ({ sidebarWidth }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [tool, setTool] = useState('pencil');
  const contextRef = useRef(null);
  
  // Toolbar drag state
  const [toolbarPos, setToolbarPos] = useState({ x: 0, y: 24 }); // y: 1.5rem = 24px
  const [isDraggingToolbar, setIsDraggingToolbar] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Center toolbar horizontally on mount
    const parent = canvasRef.current?.parentElement;
    if (parent) {
      setToolbarPos(prev => ({ ...prev, x: parent.offsetWidth / 2 - 150 })); // Approx half width of toolbar
    }
  }, []);

  const handleToolbarMouseDown = (e) => {
    setIsDraggingToolbar(true);
    dragStartPos.current = {
      x: e.clientX - toolbarPos.x,
      y: e.clientY - toolbarPos.y
    };
  };

  const handleToolbarMouseMove = useCallback((e) => {
    if (!isDraggingToolbar) return;
    
    const newX = e.clientX - dragStartPos.current.x;
    const newY = e.clientY - dragStartPos.current.y;
    
    // Boundary checks
    const parent = canvasRef.current?.parentElement;
    if (parent) {
      const maxX = parent.offsetWidth - 300; // Approx toolbar width
      const maxY = parent.offsetHeight - 60; // Approx toolbar height
      setToolbarPos({
        x: Math.max(10, Math.min(newX, maxX)),
        y: Math.max(10, Math.min(newY, maxY))
      });
    }
  }, [isDraggingToolbar]);

  const handleToolbarMouseUp = useCallback(() => {
    setIsDraggingToolbar(false);
  }, []);

  useEffect(() => {
    if (isDraggingToolbar) {
      window.addEventListener('mousemove', handleToolbarMouseMove);
      window.addEventListener('mouseup', handleToolbarMouseUp);
    } else {
      window.removeEventListener('mousemove', handleToolbarMouseMove);
      window.removeEventListener('mouseup', handleToolbarMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleToolbarMouseMove);
      window.removeEventListener('mouseup', handleToolbarMouseUp);
    };
  }, [isDraggingToolbar, handleToolbarMouseMove, handleToolbarMouseUp]);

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
      context.drawImage(tempCanvas, 0, 0, canvas.width / 2, canvas.height / 2);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, [color, sidebarWidth]); // Re-bind if color or sidebar size changes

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
      <div 
        className="whiteboard-toolbar"
        style={{ 
          top: `${toolbarPos.y}px`, 
          left: `${toolbarPos.x}px`,
          transform: 'none', // Override the default center transform
          cursor: isDraggingToolbar ? 'grabbing' : 'default'
        }}
      >
        <div 
          className="drag-handle" 
          onMouseDown={handleToolbarMouseDown}
          style={{ cursor: 'grab', padding: '0 4px', color: 'var(--text-secondary)' }}
        >
          <GripVertical size={16} />
        </div>
        <div style={{ width: '1px', background: 'var(--border)', margin: '0 5px' }} />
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
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [chatWidth, setChatWidth] = useState(300);
  const [isFullView, setIsFullView] = useState(false);
  const [cursors] = useState([
    { id: 1, name: 'Sarah Chen', color: '#10b981', x: 400, y: 300 },
    { id: 2, name: 'Mike Johnson', color: '#f59e0b', x: 600, y: 450 },
  ]);
  const [activeResizer, setActiveResizer] = useState(null); // 'sidebar' | 'chat' | null

  const startResizingSidebar = useCallback(() => setActiveResizer('sidebar'), []);
  const startResizingChat = useCallback(() => setActiveResizer('chat'), []);
  const stopResizing = useCallback(() => setActiveResizer(null), []);

  const handleMouseMove = useCallback((e) => {
    if (activeResizer === 'sidebar') {
      const newWidth = e.clientX;
      if (newWidth > 150 && newWidth < 600) {
        setSidebarWidth(newWidth);
      }
    } else if (activeResizer === 'chat') {
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth > 200 && newWidth < 600) {
        setChatWidth(newWidth);
      }
    }
  }, [activeResizer]);

  useEffect(() => {
    if (activeResizer) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [activeResizer, handleMouseMove, stopResizing]);

  return (
    <div className={`app-container ${activeResizer ? 'resizing-active' : ''}`}>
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
          <button className="icon-btn" onClick={() => setIsFullView(!isFullView)} title={isFullView ? "Exit Full View" : "Full View"}>
            {isFullView ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
          <button className="icon-btn">
            <Settings size={20} />
          </button>
        </div>
      </nav>

      <main className="main-layout">
        {/* Left Sidebar - Users */}
        {!isFullView && (
          <>
            <aside className="sidebar" style={{ width: `${sidebarWidth}px` }}>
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

            <div
              className={`sidebar-resizer ${activeResizer === 'sidebar' ? 'active' : ''}`}
              onMouseDown={startResizingSidebar}
            />
          </>
        )}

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
              <Whiteboard sidebarWidth={sidebarWidth} />
            )}
          </div>

          {/* Render Remote Cursors */}
          {cursors.map(c => (
            <Cursor key={c.id} {...c} />
          ))}
        </section>

        {/* Right - Chat */}
        {!isFullView && (
          <>
            <div
              className={`sidebar-resizer ${activeResizer === 'chat' ? 'active' : ''}`}
              onMouseDown={startResizingChat}
              style={{ cursor: 'col-resize' }}
            />
            <aside className="chat-panel" style={{ width: `${chatWidth}px` }}>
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
          </>
        )}
      </main>
    </div>
  );
}

export default App;
