import 'dotenv/config';
import { createApp } from './app.js';

const { httpServer } = createApp();
const PORT = process.env.PORT || 3001;

httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Either:`);
    console.error(`  1. Stop the other process: lsof -ti :${PORT} | xargs kill`);
    console.error(`  2. Use a different port: PORT=3002 npm run dev`);
    process.exit(1);
  }
  throw err;
});

httpServer.listen(PORT, () => {
  console.log(`TypeBeat server running on port ${PORT}`);
});
