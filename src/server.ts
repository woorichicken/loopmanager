import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import path from 'path';
import { AgentLoop } from './agent-loop';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize Agent
const apiKey = process.env.LINEAR_API_KEY;
if (!apiKey) {
  console.error('LINEAR_API_KEY is missing in .env');
  process.exit(1);
}

const agent = new AgentLoop(apiKey);

// API Routes
app.get('/api/status', (req, res) => {
  res.json(agent.getStatus());
});

app.get('/api/tasks', async (req, res) => {
  const tasks = await agent.getTasks();
  res.json(tasks);
});

app.post('/api/start', (req, res) => {
  agent.start();
  res.json({ message: 'Agent started' });
});

app.post('/api/stop', (req, res) => {
  agent.stop();
  res.json({ message: 'Agent stopped' });
});

app.get('/api/heartbeat', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Serve frontend in production (after build)
// We assume the vite build output will go to ../ui/dist relative to this file's built location (dist/server.js)
// So valid path from source root: ui/dist
// Valid path from dist/server.js: ../ui/dist works if we just map it correctly from process.cwd()
app.use(express.static(path.join(process.cwd(), 'ui/dist')));

app.get(/(.*)/, (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not Found' });
  }
  res.sendFile(path.join(process.cwd(), 'ui/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
