/* =========================================================
   NEON STRIKE MERGED — Express + Socket.io Server
   ========================================================= */
const path = require('path');
const os = require('os');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const RoomManager = require('./server/roomManager');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use(express.static(path.join(__dirname, 'public')));
app.use('/shared', express.static(path.join(__dirname, 'shared')));

const roomManager = new RoomManager(io);

io.on('connection', (socket) => {
  socket.on('create_room', (payload) => roomManager.createRoom(socket, payload));
  socket.on('join_room', (payload) => roomManager.joinRoom(socket, payload));
  socket.on('lobby_update_settings', (payload) => roomManager.updateLobbySettings(socket, payload));
  socket.on('leave_room', () => roomManager.leaveRoom(socket));
  socket.on('start_solo', (payload) => roomManager.startSolo(socket, payload));
  socket.on('start_match', () => roomManager.startMatch(socket));
  socket.on('player_input', (input) => roomManager.handleInput(socket, input));
  socket.on('player_action', (action) => roomManager.handleAction(socket, action));
  socket.on('quick_chat', (msg) => roomManager.handleQuickChat(socket, msg));
  socket.on('get_hall_of_fame', () => socket.emit('hall_of_fame_data', roomManager.getHallOfFame()));
  socket.on('disconnect', () => roomManager.handleDisconnect(socket));
});

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('==============================================');
  console.log('  NEON STRIKE MERGED — 3D + MULTIPLAYER');
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Wi-Fi:   http://${getLocalIP()}:${PORT}`);
  console.log('==============================================');
});
