import jwt from 'jsonwebtoken';

let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  // Socket authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        socket.user = decoded;
      } catch (err) {
        // Allow unauthenticated connection for public spectator streams
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    // If authenticated, join user private room
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
      if (socket.user.role === 'admin') {
        socket.join('admin');
      }
    }

    // Join contest room
    socket.on('join:contest', (contestId) => {
      socket.join(`contest:${contestId}`);
    });

    socket.on('leave:contest', (contestId) => {
      socket.leave(`contest:${contestId}`);
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });

  return io;
};

export const getIO = () => {
  return ioInstance;
};

export const emitToUser = (userId, event, data) => {
  if (ioInstance) {
    ioInstance.to(`user:${userId}`).emit(event, data);
  }
};

export const emitToContest = (contestId, event, data) => {
  if (ioInstance) {
    ioInstance.to(`contest:${contestId}`).emit(event, data);
  }
};

export const emitToAdmin = (event, data) => {
  if (ioInstance) {
    ioInstance.to('admin').emit(event, data);
  }
};

export const emitGlobal = (event, data) => {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
};
