import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { neon } from '@neondatabase/serverless';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 3000;
const DATABASE_URL = process.env.DATABASE_URL;
let sql: any = null;
try {
  if (DATABASE_URL) {
    sql = neon(DATABASE_URL);
  }
} catch (error) {
  console.error('Failed to initialize Neon client:', error);
}

const JWT_SECRET = process.env.JWT_SECRET || 'amms-secret-key-2026';

app.use(express.json());
app.use(cors());

// Database Initialization
async function initDb() {
  if (!sql) {
    console.warn('DATABASE_URL is missing or invalid. Database features will be disabled.');
    return;
  }
  try {
    console.log('Initializing database tables...');
    // ... rest of initDb
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        uid TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        username TEXT,
        signup_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_premium BOOLEAN DEFAULT FALSE,
        role TEXT DEFAULT 'user'
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS campaigns (
        id SERIAL PRIMARY KEY,
        goal TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT NOT NULL,
        variants TEXT,
        seo_strategy TEXT,
        lead_magnets TEXT,
        roi_predictions TEXT,
        conversions TEXT,
        marketing_trends TEXT,
        brand_dna TEXT,
        agent_persona TEXT,
        workflow_nodes TEXT,
        collaborators TEXT[],
        connected_emails TEXT[],
        landing_page TEXT,
        post_mortem TEXT,
        iterations TEXT
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS agent_logs (
        id SERIAL PRIMARY KEY,
        campaign_id INTEGER REFERENCES campaigns(id) ON DELETE CASCADE,
        agent_name TEXT NOT NULL,
        thought_process TEXT NOT NULL,
        action_taken TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS schedules (
        id SERIAL PRIMARY KEY,
        campaign_id INTEGER REFERENCES campaigns(id) ON DELETE CASCADE,
        platform TEXT NOT NULL,
        status TEXT NOT NULL,
        scheduled_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT NOT NULL
      )
    `;
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: sql ? 'configured' : 'missing_config',
    env: {
      DATABASE_URL: !!process.env.DATABASE_URL,
      JWT_SECRET: !!process.env.JWT_SECRET
    }
  });
});

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { email, password, username } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const uid = Math.random().toString(36).substring(2, 15);
    const isPremium = email === 'businesslyfe21@gmail.com';
    const role = isPremium ? 'developer' : 'user';

    const [user] = await sql`
      INSERT INTO users (uid, email, password_hash, username, is_premium, role)
      VALUES (${uid}, ${email}, ${hashedPassword}, ${username}, ${isPremium}, ${role})
      RETURNING uid, email, username, is_premium, role
    `;

    const token = jwt.sign({ uid: user.uid, email: user.email }, JWT_SECRET);
    res.json({ token, user });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { email, password } = req.body;
  try {
    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ uid: user.uid, email: user.email }, JWT_SECRET);
    res.json({ token, user: { uid: user.uid, email: user.email, username: user.username, is_premium: user.is_premium, role: user.role } });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  try {
    const [user] = await sql`SELECT uid, email, username, is_premium, role FROM users WHERE uid = ${req.user.uid}`;
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Campaign Routes
app.get('/api/campaigns', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  try {
    const campaigns = await sql`
      SELECT * FROM campaigns 
      WHERE created_by = ${req.user.uid} 
      OR ${req.user.email} = ANY(collaborators)
      ORDER BY created_at DESC
    `;
    res.json(campaigns);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/campaigns', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { goal } = req.body;
  try {
    const [campaign] = await sql`
      INSERT INTO campaigns (goal, status, created_by)
      VALUES (${goal}, 'planning', ${req.user.uid})
      RETURNING *
    `;
    io.emit('campaign:created', campaign);
    res.json(campaign);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.patch('/api/campaigns/:id', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { id } = req.params;
  const updates = req.body;
  try {
    // Dynamically build update query for Neon
    const keys = Object.keys(updates);
    if (keys.length === 0) return res.json({ message: 'No updates' });

    const [updated] = await sql`
      UPDATE campaigns 
      SET ${sql(updates, ...keys)}
      WHERE id = ${id} AND (created_by = ${req.user.uid} OR ${req.user.email} = ANY(collaborators))
      RETURNING *
    `;
    io.emit('campaign:updated', updated);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Logs Routes
app.get('/api/campaigns/:id/logs', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { id } = req.params;
  try {
    const logs = await sql`
      SELECT * FROM agent_logs 
      WHERE campaign_id = ${id}
      ORDER BY timestamp DESC
      LIMIT 50
    `;
    res.json(logs);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/agent_logs', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { campaignId, agentName, thoughtProcess, actionTaken } = req.body;
  try {
    const [log] = await sql`
      INSERT INTO agent_logs (campaign_id, agent_name, thought_process, action_taken)
      VALUES (${campaignId}, ${agentName}, ${thoughtProcess}, ${actionTaken})
      RETURNING *
    `;
    io.to(`campaign:${campaignId}`).emit('log:created', log);
    res.json(log);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/schedules', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { campaignId, platform, status } = req.body;
  try {
    const [schedule] = await sql`
      INSERT INTO schedules (campaign_id, platform, status, created_by)
      VALUES (${campaignId}, ${platform}, ${status}, ${req.user.uid})
      RETURNING *
    `;
    res.json(schedule);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/user/premium', authenticateToken, async (req: any, res) => {
  if (!sql) return res.status(500).json({ error: 'Database not configured' });
  const { isPremium, plan } = req.body;
  try {
    const [user] = await sql`
      UPDATE users 
      SET is_premium = ${isPremium}, role = ${plan === 'Premium' || plan === 'Pro' ? 'premium' : 'user'}
      WHERE uid = ${req.user.uid}
      RETURNING *
    `;
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Socket.io Rooms
io.on('connection', (socket) => {
  socket.on('join:campaign', (campaignId) => {
    socket.join(`campaign:${campaignId}`);
  });
});

// Vite Integration
async function startServer() {
  console.log('Starting server initialization...');
  await initDb();
  
  if (process.env.NODE_ENV !== 'production') {
    console.log('Starting Vite in middleware mode...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
