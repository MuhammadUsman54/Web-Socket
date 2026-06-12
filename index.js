const express = require('express');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { Server } = require('socket.io');

const app = express();
const server = createServer(app);
const io = new Server(server);

app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Notify other users
  socket.broadcast.emit(
    'chat message',
    `🟢 User ${socket.id} joined the chat`
  );

  // Receive message
  socket.on('chat message', (msg) => {
    console.log(`Message: ${msg}`);

    // Show message to sender
    socket.emit('chat message', `You: ${msg}`);

    // Broadcast to everyone except sender
    socket.broadcast.emit(
      'chat message',
      `${socket.id}: ${msg}`
    );
  });

  // Disconnect event
  socket.on('disconnect', () => {
    console.log(`User Disconnected: ${socket.id}`);

    socket.broadcast.emit(
      'chat message',
      `🔴 User ${socket.id} left the chat`
    );
  });
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});