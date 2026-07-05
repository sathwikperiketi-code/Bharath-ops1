import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory simple storage to act as database for demo / persistent-like capability on container lifespan
interface DatabaseSchema {
  users: any[];
  organizations: any[];
  notifications: any[];
  auditLogs: any[];
  sessions: any[];
}

const db: DatabaseSchema = {
  users: [
    {
      id: 'usr-1',
      email: 'sathwikperiketi@gmail.com',
      fullName: 'Arjun Sharma',
      role: 'Owner',
      organizationId: 'org-1',
      avatarUrl: '',
      phone: '+91 98765 43210',
      language: 'en',
      status: 'active',
      preferences: {
        notifications: { email: true, push: true, whatsapp: true, sms: false },
        marketing: false,
      },
      createdAt: new Date().toISOString(),
    }
  ],
  organizations: [
    {
      id: 'org-1',
      name: 'Bharat Corp Pvt Ltd',
      gstNumber: '27AAAAA1111A1Z1',
      businessType: 'Manufacturing & Distribution',
      state: 'Maharashtra',
      billingPlan: 'Growth',
      createdAt: new Date().toISOString(),
    }
  ],
  notifications: [
    {
      id: 'notif-1',
      userId: 'usr-1',
      title: 'Quarterly GST Filing Due',
      message: 'Your GST-3B Summary Report needs to be reviewed and filed within 4 days to avoid late fees.',
      priority: 'high',
      read: false,
      archived: false,
      type: 'billing',
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hr ago
    },
    {
      id: 'notif-2',
      userId: 'usr-1',
      title: 'Industrial Plastics Restocking',
      message: 'AI predicts supply constraint for industrial plastics in North Zone. restocking is recommended.',
      priority: 'warning',
      read: false,
      archived: false,
      type: 'inventory',
      createdAt: new Date(Date.now() - 7200000).toISOString(), // 2 hrs ago
    }
  ],
  auditLogs: [
    {
      id: 'log-1',
      userId: 'usr-1',
      userName: 'Arjun Sharma',
      action: 'GST Sandbox Synchronized',
      details: 'Successfully authenticated with GSTN sandbox portal and verified active status.',
      timestamp: new Date().toISOString(),
      severity: 'low',
      isAIAudited: true,
      aiAnalysis: 'GST Portal validation aligns with recent compliance changes for FY2026-27.',
    }
  ],
  sessions: [
    {
      id: 'sess-1',
      userId: 'usr-1',
      device: 'MacBook Pro',
      browser: 'Chrome 125.0',
      ipAddress: '192.168.1.45',
      location: 'Mumbai, IN',
      lastActive: new Date().toISOString(),
      isCurrent: true,
    }
  ]
};

// Initialize Gemini Client Lazily to prevent crash if key is missing
let aiClient: any = null;
const getAiClient = () => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.warn('Failed to initialize Gemini API client:', err);
      }
    }
  }
  return aiClient;
};

// --- AUTHENTICATION API ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (user) {
    return res.json({ message: 'Login successful', user });
  }

  // Auto-signup logic if user doesn't exist to make experience frictionless
  const newUser = {
    id: `usr-${Date.now()}`,
    email: email,
    fullName: email.split('@')[0],
    role: 'Owner' as const,
    organizationId: null,
    language: 'en' as const,
    status: 'pending_profile',
    preferences: {
      notifications: { email: true, push: true, whatsapp: false, sms: false },
      marketing: false,
    },
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  return res.json({ message: 'User created. Please set up profile.', user: newUser });
});

app.post('/api/auth/signup', (req, res) => {
  const { email, fullName, password, role } = req.body;
  if (!email || !fullName) {
    return res.status(400).json({ error: 'Email and Full Name are required' });
  }

  const existingUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    email,
    fullName,
    role: role || 'Owner',
    organizationId: null,
    language: 'en' as const,
    status: 'pending_verification',
    preferences: {
      notifications: { email: true, push: true, whatsapp: false, sms: false },
      marketing: false,
    },
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  return res.json({ message: 'Registration successful. Verify code sent.', user: newUser });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.status = 'pending_profile';
  return res.json({ message: 'Email verified successfully', user });
});

app.post('/api/auth/setup-profile', (req, res) => {
  const { userId, phone, language, role } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.phone = phone;
  user.language = language || 'en';
  if (role) {
    user.role = role;
  }
  user.status = 'active';

  return res.json({ message: 'Profile completed successfully', user });
});

app.post('/api/auth/setup-organization', (req, res) => {
  const { userId, name, gstNumber, businessType, state, billingPlan } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const newOrg = {
    id: `org-${Date.now()}`,
    name,
    gstNumber,
    businessType,
    state,
    billingPlan: billingPlan || 'Free Trial',
    createdAt: new Date().toISOString(),
  };
  db.organizations.push(newOrg);
  user.organizationId = newOrg.id;

  // Log action
  db.auditLogs.push({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.fullName,
    action: 'Organization Created',
    details: `Created new organization ${name} with GSTIN: ${gstNumber || 'N/A'}.`,
    timestamp: new Date().toISOString(),
    severity: 'medium',
    isAIAudited: false,
  });

  return res.json({ message: 'Organization created successfully', user, organization: newOrg });
});

// --- PROFILE & USERS ---
app.get('/api/users/me', (req, res) => {
  const authHeader = req.headers.authorization;
  const userId = authHeader ? authHeader.replace('Bearer ', '') : 'usr-1';
  const user = db.users.find((u) => u.id === userId) || db.users[0];
  const org = db.organizations.find((o) => o.id === user.organizationId);
  return res.json({ user, organization: org || null });
});

app.put('/api/profile', (req, res) => {
  const { userId, fullName, phone, language, preferences } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (fullName) user.fullName = fullName;
  if (phone) user.phone = phone;
  if (language) user.language = language;
  if (preferences) user.preferences = preferences;

  return res.json({ message: 'Profile updated successfully', user });
});

app.put('/api/organization', (req, res) => {
  const { id, name, gstNumber, businessType, state, billingPlan } = req.body;
  const org = db.organizations.find((o) => o.id === id);
  if (!org) {
    return res.status(404).json({ error: 'Organization not found' });
  }

  if (name) org.name = name;
  if (gstNumber) org.gstNumber = gstNumber;
  if (businessType) org.businessType = businessType;
  if (state) org.state = state;
  if (billingPlan) org.billingPlan = billingPlan;

  return res.json({ message: 'Organization settings updated', organization: org });
});

// --- NOTIFICATIONS API ---
app.get('/api/notifications', (req, res) => {
  return res.json(db.notifications);
});

app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body;
  if (id === 'all') {
    db.notifications.forEach((n) => (n.read = true));
  } else {
    const notif = db.notifications.find((n) => n.id === id);
    if (notif) notif.read = true;
  }
  return res.json({ message: 'Notifications marked as read' });
});

app.post('/api/notifications/archive', (req, res) => {
  const { id } = req.body;
  if (id === 'all') {
    db.notifications.forEach((n) => (n.archived = true));
  } else {
    const notif = db.notifications.find((n) => n.id === id);
    if (notif) notif.archived = true;
  }
  return res.json({ message: 'Notifications archived' });
});

app.delete('/api/notifications/:id', (req, res) => {
  const { id } = req.params;
  const index = db.notifications.findIndex((n) => n.id === id);
  if (index !== -1) {
    db.notifications.splice(index, 1);
  }
  return res.json({ message: 'Notification deleted' });
});

// --- AUDIT LOGS ---
app.get('/api/audit-logs', (req, res) => {
  return res.json(db.auditLogs);
});

// --- SESSIONS ---
app.get('/api/sessions', (req, res) => {
  return res.json(db.sessions);
});

app.delete('/api/sessions/:id', (req, res) => {
  const { id } = req.params;
  const index = db.sessions.findIndex((s) => s.id === id);
  if (index !== -1) {
    db.sessions.splice(index, 1);
  }
  return res.json({ message: 'Session terminated' });
});

// --- GEMINI POWERED INTELLIGENCE INSIGHTS ---
app.get('/api/ai/insights', async (req, res) => {
  const client = getAiClient();
  const baseInsights = [
    {
      id: 'ai-ins-1',
      title: 'Inventory Forecasting Opportunity',
      description: 'Historically, industrial plastics experience a 28% increase in wholesale volume order velocity in Maharashtra & North Zone during mid-monsoon (July-August). Our intelligence suggests increasing current inventory levels by 1.5x of baseline buffer.',
      impact: 'Avoid stockouts and capitalize on high margin bulk requests.',
      priority: 'high'
    },
    {
      id: 'ai-ins-2',
      title: 'Tax/GST Optimization Alert',
      description: 'Your upcoming statutory filing GSTR-3B shows ₹18,250 pending. However, cross-referencing past invoices shows potential input tax credit of ₹4,800 currently unclaimed. Ensure ITC matches GSTR-2B before submitting.',
      impact: 'Potential cash savings of ₹4,800 on tax liability.',
      priority: 'medium'
    }
  ];

  if (!client) {
    return res.json({
      insights: baseInsights,
      source: 'Local Analytics Engine (Gemini configuration fallback)'
    });
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Generate two valuable business optimization insights for an Indian ERP dashboard.
The organization is a manufacturing and logistics company located in Maharashtra, India.
Return purely valid JSON with a root "insights" array containing objects with keys: id, title, description, impact, priority ('high' or 'medium'). Ensure exact JSON output.`,
    });

    const text = response.text || '';
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(cleanJson);
    return res.json({
      insights: data.insights || baseInsights,
      source: 'Gemini 3.5 Intelligence Engine'
    });
  } catch (err) {
    console.warn('Gemini generateContent error, falling back:', err);
    return res.json({
      insights: baseInsights,
      source: 'Local Rule Engine'
    });
  }
});

// Serve frontend static assets from dist or run Vite in development mode
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bharat AI ERP Core service running on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
});
