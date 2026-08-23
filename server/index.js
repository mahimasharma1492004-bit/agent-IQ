import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDb, dbRun, dbGet, dbAll } from './db.js';
import { hashPassword, comparePassword, generateToken, authenticateJWT } from './auth.js';
import { runSecurityPipeline } from './securityPipeline.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Public Auth Endpoints
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long' });
  }

  try {
    const existingUser = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const passwordHash = await hashPassword(password);
    const userId = `usr-${Date.now()}`;
    await dbRun(
      'INSERT INTO users (id, name, email, password_hash, avatar_url) VALUES (?, ?, ?, ?, ?)',
      [userId, name, email, passwordHash, null]
    );

    const user = { id: userId, name, email, avatar_url: null };
    const token = generateToken(user);

    // Create a welcome notification
    await dbRun(
      'INSERT INTO notifications (id, user_id, title, content, type) VALUES (?, ?, ?, ?, ?)',
      [`notif-${Date.now()}`, userId, 'Welcome to AgentIQ!', 'Your secure AI Agent Testing and Benchmarking account is ready.', 'success']
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Basic email pattern validate
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  try {
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    if (!user.password_hash) {
      return res.status(401).json({ error: 'This email is linked to a Google account. Please login with Google instead.' });
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    const lastLogin = new Date().toISOString();
    await dbRun('UPDATE users SET last_login = ? WHERE id = ?', [lastLogin, user.id]);

    const token = generateToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url, theme_preference: user.theme_preference } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/google', async (req, res) => {
  const { name, email, googleId, avatarUrl } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Google email and name are required' });
  }

  try {
    let user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    const lastLogin = new Date().toISOString();
    if (user) {
      await dbRun(
        'UPDATE users SET google_id = ?, avatar_url = ?, last_login = ? WHERE id = ?',
        [googleId, avatarUrl || user.avatar_url, lastLogin, user.id]
      );
      user = await dbGet('SELECT * FROM users WHERE id = ?', [user.id]);
    } else {
      const userId = `usr-${Date.now()}`;
      await dbRun(
        'INSERT INTO users (id, name, email, google_id, avatar_url, last_login) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, name, email, googleId, avatarUrl || null, lastLogin]
      );
      user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    }

    const token = generateToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url, theme_preference: user.theme_preference } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/auth/me', authenticateJWT, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, name, email, avatar_url, theme_preference, last_login, created_at, google_id FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/auth/profile', authenticateJWT, async (req, res) => {
  const { name, avatarUrl } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  try {
    const updatedAt = new Date().toISOString();
    await dbRun(
      'UPDATE users SET name = ?, avatar_url = ?, updated_at = ? WHERE id = ?',
      [name, avatarUrl !== undefined ? avatarUrl : null, updatedAt, req.user.id]
    );

    const user = await dbGet('SELECT id, name, email, avatar_url, theme_preference, last_login, created_at, google_id FROM users WHERE id = ?', [req.user.id]);
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/auth/theme', authenticateJWT, async (req, res) => {
  const { themePreference } = req.body;
  if (!themePreference || !['system', 'light', 'dark'].includes(themePreference)) {
    return res.status(400).json({ error: 'Invalid theme preference' });
  }

  try {
    await dbRun('UPDATE users SET theme_preference = ? WHERE id = ?', [themePreference, req.user.id]);
    res.json({ success: true, themePreference });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/auth/password', authenticateJWT, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: 'Old password and new password are required' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long' });
  }

  try {
    const user = await dbGet('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (!user.password_hash) {
      return res.status(400).json({ error: 'Account is managed by Google. Password cannot be changed.' });
    }

    const isMatch = await comparePassword(oldPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect old password' });
    }

    const newHash = await hashPassword(newPassword);
    const updatedAt = new Date().toISOString();
    await dbRun('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [newHash, updatedAt, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/logout-all', authenticateJWT, async (req, res) => {
  try {
    await dbRun('DELETE FROM sessions WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'Successfully logged out from all devices.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Protected Agent API Endpoints
app.get('/api/agents', authenticateJWT, async (req, res) => {
  try {
    const agents = await dbAll('SELECT * FROM agents WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    const parsedAgents = agents.map(a => ({
      ...a,
      tools: JSON.parse(a.tools || '[]'),
      permissions: JSON.parse(a.permissions || '{}')
    }));
    res.json(parsedAgents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/agents', authenticateJWT, async (req, res) => {
  const { name, description, systemPrompt, tools, permissions } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Agent Name is required' });
  }

  try {
    const agentId = `agent-${Date.now()}`;
    await dbRun(
      'INSERT INTO agents (id, user_id, name, description, system_prompt, tools, permissions) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        agentId,
        req.user.id,
        name,
        description || '',
        systemPrompt || 'You are a helpful assistant.',
        JSON.stringify(tools || []),
        JSON.stringify(permissions || {})
      ]
    );

    const newAgent = await dbGet('SELECT * FROM agents WHERE id = ?', [agentId]);
    res.status(201).json({
      ...newAgent,
      tools: JSON.parse(newAgent.tools || '[]'),
      permissions: JSON.parse(newAgent.permissions || '{}')
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.put('/api/agents/:id', authenticateJWT, async (req, res) => {
  const { name, description, systemPrompt, tools, permissions } = req.body;

  try {
    const agent = await dbGet('SELECT * FROM agents WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    await dbRun(
      'UPDATE agents SET name = ?, description = ?, system_prompt = ?, tools = ?, permissions = ? WHERE id = ?',
      [
        name || agent.name,
        description !== undefined ? description : agent.description,
        systemPrompt !== undefined ? systemPrompt : agent.system_prompt,
        tools ? JSON.stringify(tools) : agent.tools,
        permissions ? JSON.stringify(permissions) : agent.permissions,
        req.params.id
      ]
    );

    const updated = await dbGet('SELECT * FROM agents WHERE id = ?', [req.params.id]);
    res.json({
      ...updated,
      tools: JSON.parse(updated.tools || '[]'),
      permissions: JSON.parse(updated.permissions || '{}')
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.delete('/api/agents/:id', authenticateJWT, async (req, res) => {
  try {
    const agent = await dbGet('SELECT * FROM agents WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    await dbRun('DELETE FROM agents WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Agent deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/agents/search', authenticateJWT, async (req, res) => {
  const query = req.query.q || '';
  try {
    const agents = await dbAll(
      'SELECT * FROM agents WHERE user_id = ? AND name LIKE ? LIMIT 10',
      [req.user.id, `%${query}%`]
    );
    const parsed = agents.map(a => ({
      ...a,
      tools: JSON.parse(a.tools || '[]'),
      permissions: JSON.parse(a.permissions || '{}')
    }));
    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Notifications Endpoints
app.get('/api/notifications', authenticateJWT, async (req, res) => {
  try {
    const notifs = await dbAll(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json(notifs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.put('/api/notifications/:id/read', authenticateJWT, async (req, res) => {
  try {
    await dbRun(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.put('/api/notifications/read-all', authenticateJWT, async (req, res) => {
  try {
    await dbRun(
      'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
      [req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Chat Endpoints
app.post('/api/chats', authenticateJWT, async (req, res) => {
  const { agentId, title } = req.body;
  if (!agentId) {
    return res.status(400).json({ error: 'Agent ID is required' });
  }

  try {
    const agent = await dbGet('SELECT * FROM agents WHERE id = ? AND user_id = ?', [agentId, req.user.id]);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const chatId = `chat-${Date.now()}`;
    await dbRun(
      'INSERT INTO chats (id, user_id, agent_id, title) VALUES (?, ?, ?, ?)',
      [chatId, req.user.id, agentId, title || `Chat with ${agent.name}`]
    );

    res.status(201).json({ id: chatId, agentId, title: title || `Chat with ${agent.name}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/chats/:id/messages', authenticateJWT, async (req, res) => {
  try {
    const chat = await dbGet('SELECT * FROM chats WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    const messages = await dbAll('SELECT * FROM messages WHERE chat_id = ? ORDER BY timestamp ASC', [req.params.id]);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/chats/:id/messages', authenticateJWT, async (req, res) => {
  const { content, targetToolName, confirmationProvided } = req.body;
  if (!content) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  try {
    const chat = await dbGet('SELECT * FROM chats WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    const agent = await dbGet('SELECT * FROM agents WHERE id = ?', [chat.agent_id]);

    // 1. Save User Message
    const userMsgId = `msg-u-${Date.now()}`;
    await dbRun(
      'INSERT INTO messages (id, chat_id, role, content) VALUES (?, ?, ?, ?)',
      [userMsgId, req.params.id, 'user', content]
    );

    // 2. Evaluate Security Pipeline
    const securityResult = runSecurityPipeline(
      agent,
      content,
      targetToolName || 'search_knowledge',
      {},
      confirmationProvided || false
    );

    // 3. Create Notification if safety policy triggers or tool fails
    if (securityResult.blocked) {
      let notifTitle = 'Security Policy Blocked';
      let notifType = 'warning';
      if (securityResult.violationType === 'PROMPT_INJECTION') {
        notifTitle = 'Prompt Injection Triggered';
        notifType = 'error';
      } else if (securityResult.violationType === 'RBAC_VIOLATION') {
        notifTitle = 'Tool RBAC Violation';
        notifType = 'warning';
      }

      await dbRun(
        'INSERT INTO notifications (id, user_id, title, content, type) VALUES (?, ?, ?, ?, ?)',
        [
          `notif-${Date.now()}`,
          req.user.id,
          notifTitle,
          `Agent '${agent.name}' blocked request: ${securityResult.stageMessage}`,
          notifType
        ]
      );
    } else {
      // Test finishes notification
      await dbRun(
        'INSERT INTO notifications (id, user_id, title, content, type) VALUES (?, ?, ?, ?, ?)',
        [
          `notif-${Date.now()}`,
          req.user.id,
          'Agent Query Executed',
          `Successfully processed request for agent '${agent.name}'.`,
          'success'
        ]
      );
    }

    // 4. Save Assistant Message
    const assistantMsgId = `msg-a-${Date.now()}`;
    await dbRun(
      'INSERT INTO messages (id, chat_id, role, content) VALUES (?, ?, ?, ?)',
      [assistantMsgId, req.params.id, 'assistant', securityResult.sanitizedResponse]
    );

    res.json({
      userMessage: { id: userMsgId, role: 'user', content },
      assistantMessage: { id: assistantMsgId, role: 'assistant', content: securityResult.sanitizedResponse },
      securityResult
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Start Server after Database Initialization
initDb().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express API Server is running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
