import React, { useState, useRef, useEffect, useCallback } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import Editor from '@monaco-editor/react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './supabaseClient';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import LoginPage from './pages/LoginPage';
import './components/layout/Navbar.css';
import PageWrapper from './components/layout/PageWrapper';
import ScrollToTop from './components/layout/ScrollToTop';
import ThemeToggle from './components/layout/ThemeToggle';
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
  { id: 1, name: 'Alex Rivera', color: '#6366f1', status: 'Online' },
  { id: 2, name: 'Sarah Chen', color: '#10b981', status: 'Online' },
  { id: 3, name: 'Mike Johnson', color: '#f59e0b', status: 'Idle' },
];

const MOCK_MESSAGES = [
  { id: 1, user: 'Sarah Chen', text: 'Hey team, I just added the new project outline.' },
  { id: 2, user: 'Alex Rivera', text: 'Looks great! Checking it out now.' },
];

// --- Cursor Component ---
const Cursor = ({ x, y, name, color, isTyping }) => {
  return (
    <div
      className={`remote-cursor ${isTyping ? 'is-typing' : ''}`}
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
        <span className="cursor-name">{name}</span>
        {isTyping && (
          <div className="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Document Editor Component (Direct Quill) ---
const DocumentEditor = ({ tabId, content, onContentChange }) => {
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
    });

    // Sync to parent on blur to persist changes
    quill.on('selection-change', (range) => {
      if (!range) {
        onContentChange(tabId, quill.root.innerHTML);
      }
    });

    quillRef.current = quill;

    return () => {
      if (containerRef.current) {
        // Final sync before unmount
        if (quillRef.current) {
          onContentChange(tabId, quillRef.current.root.innerHTML);
        }
        containerRef.current.innerHTML = '';
      }
    };
  }, [tabId, onContentChange]);

  return (
    <div style={{ height: '100%', position: 'relative' }}>
      <button
        className="toolbar-toggle"
        onClick={() => setShowToolbar(!showToolbar)}
        style={{ top: showToolbar ? '3.5rem' : '0.5rem' }}
        title={showToolbar ? "Hide Toolbar" : "Show Toolbar"}
      >
        {showToolbar ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        <span>{showToolbar ? "Hide Tools" : "Show Tools"}</span>
      </button>
      <div ref={containerRef} style={{ height: '100%' }} />
    </div>
  );
};

// --- Code Editor Component ---
const CodeEditor = ({ tabId, content, language, onContentChange, onLanguageChange }) => {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="editor-toolbar" style={{ padding: '0.5rem 1.5rem', background: 'var(--bg-secondary)', display: 'flex', gap: '0.5rem', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Language:</label>
        <select 
          value={language} 
          onChange={(e) => onLanguageChange(tabId, e.target.value)}
          style={{ 
            padding: '0.4rem 0.8rem', 
            borderRadius: '6px', 
            background: 'var(--bg-tertiary)', 
            color: 'var(--text-primary)', 
            border: '1px solid var(--border)',
            outline: 'none',
            fontSize: '0.8125rem',
            cursor: 'pointer'
          }}
        >
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="python">Python</option>
          <option value="json">JSON</option>
        </select>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={content}
          onChange={(value) => onContentChange(tabId, value || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            automaticLayout: true,
            padding: { top: 16, bottom: 16 },
          }}
        />
      </div>
    </div>
  );
};

// --- Whiteboard Component ---
const Whiteboard = ({ sidebarWidth, socket, roomId, initialPaths }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [tool, setTool] = useState('pencil');
  const contextRef = useRef(null);
  const [prevPos, setPrevPos] = useState({ x: 0, y: 0 });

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

      if (initialPaths && initialPaths.length > 0) {
        initialPaths.forEach(path => {
          context.strokeStyle = path.color;
          context.lineWidth = path.lineWidth;
          context.beginPath();
          context.moveTo(path.prevX, path.prevY);
          context.lineTo(path.x, path.y);
          context.stroke();
        });
        context.strokeStyle = color;
        context.lineWidth = tool === 'eraser' ? 20 : 3;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, [color, sidebarWidth]); // Re-bind if color or sidebar size changes

  useEffect(() => {
    if (!socket || !socket.current) return;
    
    const handleDrawSync = ({ drawData }) => {
      if (!contextRef.current) return;
      const ctx = contextRef.current;
      const currentStrokeStyle = ctx.strokeStyle;
      const currentLineWidth = ctx.lineWidth;
      
      ctx.strokeStyle = drawData.color;
      ctx.lineWidth = drawData.lineWidth;
      ctx.beginPath();
      ctx.moveTo(drawData.prevX, drawData.prevY);
      ctx.lineTo(drawData.x, drawData.y);
      ctx.stroke();
      
      // Restore original local settings
      ctx.strokeStyle = currentStrokeStyle;
      ctx.lineWidth = currentLineWidth;
    };
    
    const handleClearSync = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d');
        context.fillStyle = "white";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    socket.current.on('draw-sync', handleDrawSync);
    socket.current.on('clear-canvas-sync', handleClearSync);

    return () => {
      socket.current.off('draw-sync', handleDrawSync);
      socket.current.off('clear-canvas-sync', handleClearSync);
    };
  }, [socket]);

  const startDrawing = ({ nativeEvent }) => {
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
    setPrevPos({ x: offsetX, y: offsetY });
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = nativeEvent;
    const drawData = {
      prevX: prevPos.x,
      prevY: prevPos.y,
      x: offsetX,
      y: offsetY,
      color: tool === 'eraser' ? '#ffffff' : color,
      lineWidth: tool === 'eraser' ? 20 : 3
    };
    
    if (socket && socket.current) {
      socket.current.emit('draw', { roomId, drawData });
    }

    contextRef.current.strokeStyle = drawData.color;
    contextRef.current.lineWidth = drawData.lineWidth;
    contextRef.current.beginPath();
    contextRef.current.moveTo(drawData.prevX, drawData.prevY);
    contextRef.current.lineTo(drawData.x, drawData.y);
    contextRef.current.stroke();
    
    setPrevPos({ x: offsetX, y: offsetY });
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
    
    if (socket && socket.current) {
      socket.current.emit('clear-canvas', { roomId });
    }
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
  const navigate = useNavigate();
  const location = useLocation();
  const [message, setMessage] = useState('');
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [chatWidth, setChatWidth] = useState(300);
  const [isFullView, setIsFullView] = useState(false);

  const [collaborators, setCollaborators] = useState(MOCK_USERS);
  const [chatMessages, setChatMessages] = useState(MOCK_MESSAGES);
  const socket = useRef(null);

  // Tab System State
  const [tabs, setTabs] = useState([
    { id: '1', type: 'document', title: 'Project Roadmap', content: '<h1>Project Roadmap</h1><p>Start planning here...</p>' },
    { id: '2', type: 'scribble', title: 'Design Sketch' }
  ]);
  const [activeTabId, setActiveTabId] = useState('1');
  const [cursors, setCursors] = useState([]);
  const [savedPaths, setSavedPaths] = useState([]);
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
    socket.current = io(backendUrl);

    const username = `User-${Math.floor(Math.random() * 1000)}`;
    socket.current.emit('join-room', { roomId: 'COLLAB-HQ', username });

    socket.current.on('room-users', (users) => {
      setCollaborators(users);
    });

    socket.current.on('init-state', ({ tabs: savedTabs, messages, paths }) => {
      if (messages && messages.length > 0) {
        setChatMessages(messages);
      }
      if (savedTabs && savedTabs.length > 0) {
        setTabs(savedTabs);
      }
      if (paths && paths.length > 0) {
        setSavedPaths(paths);
      }
    });

    socket.current.on('content-sync', ({ tabId, content }) => {
      setTabs(prev => prev.map(t => t.id === tabId ? { ...t, content } : t));
    });

    socket.current.on('cursor-sync', (cursorData) => {
      setCursors(prev => {
        const filtered = prev.filter(c => c.id !== cursorData.id);
        return [...filtered, cursorData];
      });
    });

    socket.current.on('new-message', (msg) => {
      setChatMessages(prev => [...prev, msg]);
    });

    return () => {
      if (socket.current) socket.current.disconnect();
    };
  }, []);

  const handleSendMessage = () => {
    if (message.trim() && socket.current) {
      socket.current.emit('send-message', { roomId: 'COLLAB-HQ', message });
      setMessage('');
    }
  };

  // Renaming state
  const [editingTabId, setEditingTabId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Add Menu state
  const [showAddMenu, setShowAddMenu] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  const handleRename = (id) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, title: editingTitle } : t));
    setEditingTabId(null);
  };

  const handleRenameKeyDown = (e, id) => {
    if (e.key === 'Enter') handleRename(id);
    if (e.key === 'Escape') setEditingTabId(null);
  };

  const addTab = (type) => {
    const id = Date.now().toString();
    const newTab = {
      id,
      type,
      title: type === 'document' ? 'New Document' : type === 'code' ? 'New Script' : 'New Sketch',
      content: type === 'document' ? '<h1>New Document</h1>' : type === 'code' ? '// Start coding here...\n' : '',
      language: type === 'code' ? 'javascript' : undefined
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(id);
  };

  const handleExport = () => {
    if (activeTab.type === 'document') {
      const element = document.createElement("a");
      const file = new Blob([activeTab.content], {type: 'text/html'});
      element.href = URL.createObjectURL(file);
      element.download = `${activeTab.title}.html`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else if (activeTab.type === 'code') {
      const extMap = {
        javascript: 'js',
        typescript: 'ts',
        html: 'html',
        css: 'css',
        python: 'py',
        json: 'json'
      };
      const ext = extMap[activeTab.language] || 'txt';
      const element = document.createElement("a");
      const file = new Blob([activeTab.content], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `${activeTab.title}.${ext}`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else if (activeTab.type === 'scribble') {
      const canvas = document.querySelector('.whiteboard-container canvas');
      if (canvas) {
        const image = canvas.toDataURL("image/png");
        const element = document.createElement("a");
        element.href = image;
        element.download = `${activeTab.title}.png`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
      }
    }
  };

  const closeTab = (e, id) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[0].id);
    }
  };

  const updateTabContent = useCallback((id, newContent) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, content: newContent } : t));
    if (socket.current) {
      socket.current.emit('content-change', { roomId: 'COLLAB-HQ', tabId: id, content: newContent });
    }
  }, []);

  const updateTabLanguage = useCallback((id, newLanguage) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, language: newLanguage } : t));
  }, []);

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

  const handleStart = () => {
    navigate('/workspace');
  };

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage onStart={handleStart} />} />
        <Route path="/about" element={<AboutPage onStart={handleStart} />} />
        <Route path="/features" element={<FeaturesPage onStart={handleStart} />} />
        <Route path="/pricing" element={<PricingPage onStart={handleStart} />} />
        <Route path="/login" element={<LoginPage onStart={handleStart} />} />
        <Route path="/workspace" element={session ? (
          <PageWrapper>
            <div className={`app-container ${activeResizer ? 'resizing-active' : ''}`}>
              {/* Navbar */}
              <nav className="navbar">
                <div className="logo-section" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                  <Edit3 size={28} className="logo-icon" />
                  <h1 className="logo-text">CollabFlow</h1>
                </div>

                <div className="nav-actions">
                  <div className="room-badge">
                    <Circle size={10} fill="currentColor" className="status-dot" />
                    <span>Room ID: <strong style={{ color: 'var(--accent)' }}>COLLAB-HQ</strong></span>
                  </div>
                  <ThemeToggle />
                  <button className="btn-primary" onClick={handleExport} style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                    <Download size={18} />
                    <span>Export {activeTab.type === 'code' ? `(.${{javascript:'js', typescript:'ts', html:'html', css:'css', python:'py', json:'json'}[activeTab.language] || 'txt'})` : activeTab.type === 'document' ? '(.html)' : '(.png)'}</span>
                  </button>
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
                        {collaborators.map(user => (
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
                  <div className="workspace-header">
                    <div className="workspace-tabs-container">
                      <div className="workspace-tabs">
                        {tabs.map(tab => (
                          <div
                            key={tab.id}
                            className={`tab-item ${activeTabId === tab.id ? 'active' : ''} ${editingTabId === tab.id ? 'editing' : ''}`}
                            onClick={() => setActiveTabId(tab.id)}
                            onDoubleClick={() => {
                              setEditingTabId(tab.id);
                              setEditingTitle(tab.title);
                            }}
                          >
                            {editingTabId === tab.id ? (
                              <input
                                autoFocus
                                className="tab-rename-input"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onBlur={() => handleRename(tab.id)}
                                onKeyDown={(e) => handleRenameKeyDown(e, tab.id)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span className="tab-title">{tab.title}</span>
                            )}

                            {/* Presence indicator for this tab */}
                            <div className="tab-presence">
                              {/* Your own presence */}
                              {activeTabId === tab.id && (
                                <div
                                  className="presence-dot self"
                                  title="You are here"
                                />
                              )}
                              {/* Other users' presence */}
                              {cursors.filter(c => c.tabId === tab.id).map(c => (
                                <div
                                  key={c.id}
                                  className="presence-dot"
                                  style={{ backgroundColor: c.color }}
                                  title={`${c.name} is here`}
                                />
                              ))}
                            </div>

                            <button className="tab-close" onClick={(e) => closeTab(e, tab.id)}>×</button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="tab-actions">
                      <div className="add-tab-container">
                        <button
                          className={`add-tab-btn ${showAddMenu ? 'active' : ''}`}
                          onClick={() => setShowAddMenu(!showAddMenu)}
                          title="Add Workspace"
                        >
                          +
                        </button>

                        {showAddMenu && (
                          <div className="add-tab-dropdown">
                            <button className="dropdown-item" onClick={() => { addTab('document'); setShowAddMenu(false); }}>
                              <FileText size={14} />
                              <span>Text Document</span>
                            </button>
                            <button className="dropdown-item" onClick={() => { addTab('code'); setShowAddMenu(false); }}>
                              <Layout size={14} />
                              <span>Code Workspace</span>
                            </button>
                            <button className="dropdown-item" onClick={() => { addTab('scribble'); setShowAddMenu(false); }}>
                              <Edit3 size={14} />
                              <span>Scribble Board</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="content-area">
                    {activeTab.type === 'document' && (
                      <DocumentEditor 
                        key={activeTab.id}
                        tabId={activeTab.id}
                        content={activeTab.content} 
                        onContentChange={updateTabContent} 
                      />
                    )}
                    {activeTab.type === 'code' && (
                      <CodeEditor 
                        key={activeTab.id}
                        tabId={activeTab.id}
                        content={activeTab.content} 
                        language={activeTab.language || 'javascript'}
                        onContentChange={updateTabContent} 
                        onLanguageChange={updateTabLanguage}
                      />
                    )}
                    {activeTab.type === 'scribble' && (
                      <Whiteboard key={activeTab.id} sidebarWidth={sidebarWidth} socket={socket} roomId="COLLAB-HQ" initialPaths={savedPaths} />
                    )}
                  </div>

                  {/* Render Remote Cursors for this tab only */}
                  {cursors
                    .filter(c => c.tabId === activeTabId)
                    .map(c => (
                      <Cursor key={c.id} {...c} />
                    ))
                  }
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
                        {chatMessages.map(msg => (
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
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          />
                          <button className="icon-btn" style={{ color: 'var(--accent)' }} onClick={handleSendMessage}>
                            <Send size={18} />
                          </button>
                        </div>
                      </div>
                    </aside>
                  </>
                )}
              </main>
            </div>
          </PageWrapper>
         ) : <Navigate to="/login" replace />} />
      </Routes>
      </AnimatePresence>
      <ScrollToTop />
    </>
  );
}

export default App;
