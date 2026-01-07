// index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { ExpressPeerServer } = require('peer');
const bodyParser = require('body-parser');
const executeProgram = require('./services/compilerAPI');
const initializeEditorSocket = require('./services/EditorService.js');
const { initializeUserSocket } = require('./services/userService.js');
const initializeVideoSocket = require('./services/videoService.js');
const initializeMediaSocket = require('./services/mediaSocket.js');

const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST'],
  credentials: true,
};

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(bodyParser.json());

// Endpoint for code execution
app.post('/execute', async (req, res) => {
  const result = await executeProgram(req.body);
  res.json({ output: result });
});

const io = new Server(server, {
  cors: corsOptions,
});

io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);

  socket.on('message', (data) => {
    console.log('Received message:', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// PeerJS server for WebRTC video calls
const peerServer = ExpressPeerServer(server, {
  debug: true,
  path: '/',
});
app.use('/peerjs', peerServer);

initializeEditorSocket(io);
initializeUserSocket(io);
initializeVideoSocket(io);
initializeMediaSocket(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});