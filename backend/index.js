import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow connections from all origins (useful for deployment)
    methods: ["GET", "POST"]
  }
});

// Supabase Setup
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase Environment variables are missing. Make sure .env is loaded properly.");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const roomUsers = new Map();

io.on('connection', (socket) => {
  socket.on('join-room', async ({ roomId, username }) => {
    socket.join(roomId);
    
    if (!roomUsers.has(roomId)) {
      roomUsers.set(roomId, []);
    }
    
    const users = roomUsers.get(roomId);
    const user = {
      id: socket.id,
      name: username || `User-${socket.id.substring(0, 4)}`,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      status: 'Online'
    };
    users.push(user);
    
    io.to(roomId).emit('room-users', users);

    try {
      // Load from Supabase
      const { data: savedTabs } = await supabase.from('tabs').select('*').eq('room_id', roomId);
      const { data: savedMessages } = await supabase.from('messages').select('*').eq('room_id', roomId).order('timestamp', { ascending: true });
      const { data: savedPaths } = await supabase.from('drawing_paths').select('*').eq('room_id', roomId);

      // Map keys safely if needed (translating snake_case from DB back to JS objects)
      const mappedTabs = savedTabs ? savedTabs.map(t => ({
        id: t.tab_id,
        type: t.type,
        title: t.title,
        content: t.content,
        language: t.language
      })) : null;

      const mappedMessages = savedMessages ? savedMessages.map(m => ({
        id: m.id,
        user: m.sender,
        text: m.text,
        timestamp: m.timestamp
      })) : [];

      const mappedPaths = savedPaths ? savedPaths.map(p => ({
        prevX: p.prev_x,
        prevY: p.prev_y,
        x: p.x,
        y: p.y,
        color: p.color,
        lineWidth: p.line_width
      })) : [];

      socket.emit('init-state', {
        tabs: mappedTabs && mappedTabs.length > 0 ? mappedTabs : null,
        messages: mappedMessages,
        paths: mappedPaths
      });

    } catch (err) {
      console.error("Error loading initial state from Supabase:", err);
    }
  });

  socket.on('content-change', async ({ roomId, tabId, content }) => {
    try {
      await supabase.from('tabs').upsert({
        id: `${roomId}_${tabId}`,
        room_id: roomId,
        tab_id: tabId,
        content: content
      });
    } catch (err) {
      console.error("Error syncing tab content:", err);
    }
    socket.to(roomId).emit('content-sync', { tabId, content });
  });

  socket.on('draw', async ({ roomId, drawData }) => {
    try {
      await supabase.from('drawing_paths').insert({
        room_id: roomId,
        prev_x: drawData.prevX,
        prev_y: drawData.prevY,
        x: drawData.x,
        y: drawData.y,
        color: drawData.color,
        line_width: drawData.lineWidth
      });
    } catch (err) {
      console.error("Error saving path to Supabase:", err);
    }
    socket.to(roomId).emit('draw-sync', { drawData });
  });

  socket.on('clear-canvas', async ({ roomId }) => {
    try {
      await supabase.from('drawing_paths').delete().eq('room_id', roomId);
    } catch (err) {
      console.error("Error clearing canvas on Supabase:", err);
    }
    socket.to(roomId).emit('clear-canvas-sync');
  });

  socket.on('send-message', async ({ roomId, message }) => {
    const users = roomUsers.get(roomId);
    const sender = users?.find(u => u.id === socket.id)?.name || 'Unknown';
    const newMessage = {
      id: Date.now().toString(),
      user: sender,
      text: message,
      timestamp: Date.now()
    };

    try {
      await supabase.from('messages').insert({
        id: newMessage.id,
        room_id: roomId,
        sender: newMessage.user,
        text: newMessage.text,
        timestamp: newMessage.timestamp
      });
    } catch (err) {
      console.error("Error saving message:", err);
    }
      
    io.to(roomId).emit('new-message', newMessage);
  });

  socket.on('disconnect', () => {
    roomUsers.forEach((users, roomId) => {
      const index = users.findIndex(u => u.id === socket.id);
      if (index !== -1) {
        users.splice(index, 1);
        io.to(roomId).emit('room-users', users);
      }
    });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Supabase-backed Server running on port ${PORT}`);
});
