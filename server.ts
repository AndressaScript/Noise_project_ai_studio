import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { ALBUMS, TRACKS } from './src/data/catalog.ts';
import { filterAlbums, filterTracks } from './src/utils/catalogLogic.ts';
import {
  validateLoginInput,
  validatePlaylistName,
  validateRegisterInput,
} from './src/utils/authValidation.ts';
import type { GenreFilter, OriginFilter, Playlist, UserProfile } from './src/types/music.ts';

dotenv.config();

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  likedTrackIds: string[];
  playlists: Playlist[];
  createdAt: string;
}

interface DatabaseSchema {
  sessionSecret: string;
  users: StoredUser[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'noise-db.json');
const COOKIE_NAME = 'noise_session';

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function ensureDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && Array.isArray(parsed.users) && parsed.sessionSecret) {
        return parsed;
      }
    } catch {
      // Recreate clean DB if corrupted
    }
  }

  const demoCreds = hashPassword('Noise2026!');
  const initialDb: DatabaseSchema = {
    sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    users: [
      {
        id: 'usr-demo',
        name: 'MC Convidado',
        email: 'demo@noise.br',
        passwordSalt: demoCreds.salt,
        passwordHash: demoCreds.hash,
        likedTrackIds: ['trk-01', 'trk-02', 'trk-03'],
        playlists: [
          {
            id: 'pl-demo-1',
            name: 'Madrugada Brutal',
            trackIds: ['trk-01', 'trk-04', 'trk-06'],
            createdAt: new Date().toISOString(),
          },
        ],
        createdAt: new Date().toISOString(),
      },
    ],
  };

  fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
  return initialDb;
}

let db = ensureDatabase();

function persistDb() {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function signToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', db.sessionSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', db.sessionSecret)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid: string;
      exp: number;
    };
    if (!decoded.uid || decoded.exp < Date.now()) return null;
    return decoded.uid;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function toPublicUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    likedTrackIds: user.likedTrackIds,
    playlists: user.playlists,
  };
}

function getAuthenticatedUser(req: express.Request): StoredUser | null {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const token = cookies[COOKIE_NAME] || bearerToken;
  if (!token) return null;
  const uid = verifyToken(token);
  if (!uid) return null;
  return db.users.find((u) => u.id === uid) || null;
}

function setSessionCookie(res: express.Response, userId: string) {
  const token = signToken(userId);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'noise-streaming' });
  });

  app.get('/api/catalog', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const genre = (typeof req.query.genre === 'string' ? req.query.genre : 'TUDO') as GenreFilter;
    const origin = (typeof req.query.origin === 'string' ? req.query.origin : 'Todos') as OriginFilter;

    res.json({
      albums: filterAlbums(ALBUMS, genre, origin, q),
      tracks: filterTracks(TRACKS, genre, origin, q),
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.json({ user: null });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name : '';
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const validation = validateRegisterInput(name, email, password);
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0] || 'Dados inválidos.';
      res.status(400).json({ error: firstError, errors: validation.errors });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'Já existe uma conta cadastrada com esse e-mail.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordSalt: salt,
      passwordHash: hash,
      likedTrackIds: [],
      playlists: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    persistDb();
    setSessionCookie(res, newUser.id);
    res.status(201).json({ user: toPublicUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const validation = validateLoginInput(email, password);
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0] || 'Credenciais inválidas.';
      res.status(400).json({ error: firstError, errors: validation.errors });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    setSessionCookie(res, user.id);
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  });

  app.post('/api/library/likes/toggle', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Faça login para curtir músicas.' });
      return;
    }

    const trackId = typeof req.body?.trackId === 'string' ? req.body.trackId : '';
    const exists = TRACKS.some((t) => t.id === trackId);
    if (!exists) {
      res.status(404).json({ error: 'Faixa não encontrada.' });
      return;
    }

    const alreadyLiked = user.likedTrackIds.includes(trackId);
    if (alreadyLiked) {
      user.likedTrackIds = user.likedTrackIds.filter((id) => id !== trackId);
    } else {
      user.likedTrackIds = [trackId, ...user.likedTrackIds];
    }

    persistDb();
    res.json({ likedTrackIds: user.likedTrackIds, liked: !alreadyLiked });
  });

  app.post('/api/library/playlists', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Faça login para criar playlists.' });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name : '';
    const initialTrackId =
      typeof req.body?.initialTrackId === 'string' ? req.body.initialTrackId : null;

    const nameError = validatePlaylistName(name);
    if (nameError) {
      res.status(400).json({ error: nameError });
      return;
    }

    const trackIds =
      initialTrackId && TRACKS.some((t) => t.id === initialTrackId) ? [initialTrackId] : [];

    const playlist: Playlist = {
      id: `pl-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      trackIds,
      createdAt: new Date().toISOString(),
    };

    user.playlists = [playlist, ...user.playlists];
    persistDb();
    res.status(201).json({ playlists: user.playlists, playlist });
  });

  app.post('/api/library/playlists/:id/tracks', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Faça login para editar playlists.' });
      return;
    }

    const playlist = user.playlists.find((p) => p.id === req.params.id);
    if (!playlist) {
      res.status(404).json({ error: 'Playlist não encontrada.' });
      return;
    }

    const trackId = typeof req.body?.trackId === 'string' ? req.body.trackId : '';
    if (!TRACKS.some((t) => t.id === trackId)) {
      res.status(404).json({ error: 'Faixa não encontrada.' });
      return;
    }

    if (playlist.trackIds.includes(trackId)) {
      playlist.trackIds = playlist.trackIds.filter((id) => id !== trackId);
    } else {
      playlist.trackIds.push(trackId);
    }

    persistDb();
    res.json({ playlists: user.playlists, playlist });
  });

  app.delete('/api/library/playlists/:id', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Não autenticado.' });
      return;
    }

    user.playlists = user.playlists.filter((p) => p.id !== req.params.id);
    persistDb();
    res.json({ playlists: user.playlists });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NOISE server listening on http://localhost:${port}`);
  });
}

startServer();
