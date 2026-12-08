import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const PORT = 3000;
const STATE_FILE = path.resolve('/tmp/solaia-platform-state.json');
const UPLOAD_DIR = path.resolve('/tmp/solaia-uploads');
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const UPLOAD_MIME_MAP: Record<string, { kind: 'image' | 'video'; ext: string }> = {
  'image/jpeg': { kind: 'image', ext: 'jpg' },
  'image/jpg': { kind: 'image', ext: 'jpg' },
  'image/png': { kind: 'image', ext: 'png' },
  'image/webp': { kind: 'image', ext: 'webp' },
  'image/gif': { kind: 'image', ext: 'gif' },
  'video/mp4': { kind: 'video', ext: 'mp4' },
  'video/webm': { kind: 'video', ext: 'webm' },
  'video/quicktime': { kind: 'video', ext: 'mov' },
  'video/x-m4v': { kind: 'video', ext: 'm4v' },
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  app.post('/api/upload', express.raw({ type: '*/*', limit: '25mb' }), (req, res) => {
    try {
      const contentTypeHeader = String(req.headers['content-type'] || '')
        .toLowerCase()
        .split(';')[0]
        .trim();
      const rawNameHeader = String(req.headers['x-file-name'] || 'upload');
      let originalName = 'upload';
      try {
        originalName = decodeURIComponent(rawNameHeader);
      } catch {
        originalName = rawNameHeader;
      }

      const body = req.body as Buffer;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        return res.status(400).json({ error: 'Uploaded file is empty.' });
      }
      if (body.length > MAX_UPLOAD_BYTES) {
        return res.status(413).json({ error: 'Uploaded file exceeds the 25 MB limit.' });
      }

      let mediaMeta = UPLOAD_MIME_MAP[contentTypeHeader];
      if (!mediaMeta) {
        const extMatch = originalName.toLowerCase().match(/\.([a-z0-9]+)$/);
        const ext = extMatch?.[1];
        if (ext && ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
          mediaMeta = { kind: 'image', ext: ext === 'jpeg' ? 'jpg' : ext };
        } else if (ext && ['mp4', 'webm', 'mov', 'm4v'].includes(ext)) {
          mediaMeta = { kind: 'video', ext };
        }
      }

      if (!mediaMeta) {
        return res.status(400).json({
          error: 'Unsupported media format. Upload JPG, PNG, WebP, GIF, MP4, WebM, or MOV files.',
        });
      }

      const id = crypto.randomUUID();
      const safeFileName = `${id}.${mediaMeta.ext}`;
      const targetPath = path.join(UPLOAD_DIR, safeFileName);
      fs.writeFileSync(targetPath, body);

      const safeDisplayName = path.basename(originalName).slice(0, 120) || safeFileName;
      return res.json({
        id,
        type: mediaMeta.kind,
        url: `/api/uploads/${safeFileName}`,
        name: safeDisplayName,
        mimeType: contentTypeHeader || `${mediaMeta.kind}/${mediaMeta.ext}`,
        sizeBytes: body.length,
      });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Upload failed' });
    }
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|mp4|webm|mov|m4v)$/i.test(filename)) {
      return res.status(400).json({ error: 'Invalid media filename.' });
    }
    const targetPath = path.join(UPLOAD_DIR, filename);
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'Uploaded media not found.' });
    }
    return res.sendFile(targetPath);
  });

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'solaia-platform' });
  });

  app.get('/api/state', (_req, res) => {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, 'utf-8');
        return res.json({ persisted: true, state: JSON.parse(raw) });
      }
      return res.json({ persisted: false, state: null });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load state' });
    }
  });

  app.put('/api/state', (req, res) => {
    try {
      const payload = req.body;
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ error: 'Invalid state payload' });
      }
      fs.writeFileSync(STATE_FILE, JSON.stringify(payload), 'utf-8');
      return res.json({ saved: true });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to persist state' });
    }
  });

  app.delete('/api/state', (_req, res) => {
    try {
      if (fs.existsSync(STATE_FILE)) {
        fs.unlinkSync(STATE_FILE);
      }
      return res.json({ reset: true });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to reset state' });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets. Please attach GEMINI_API_KEY to enable live AI guidance.',
      });
    }

    try {
      const { message, language, contextSummary, imageBase64, imageMimeType } = req.body as {
        message: string;
        language?: 'en' | 'hi';
        contextSummary?: string;
        imageBase64?: string;
        imageMimeType?: string;
      };

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message text is required.' });
      }

      const langInstruction =
        language === 'hi'
          ? 'Respond in warm, clear Hindi (Devanagari script) using everyday skincare and haircare terms.'
          : 'Respond in clear, calm, empathetic English.';

      const systemInstruction = [
        'You are Solaia Unified Life Copilot, supporting Health, Skin & Hair Care, Food & Nutrition, Fitness, Home Environment, Pet Health, Plant Care, Personal Finance, Career Learning, and SME Business Operations.',
        'Never claim to diagnose medical or veterinary diseases or prescribe drugs/investments.',
        'Reference the user profile, active journeys, routine, nutrition, or environment context provided below when giving practical protocol steps.',
        'If severe medical, allergic, or pet emergency symptoms (blistering, swelling, hives, trouble breathing, toxin ingestion, seizures) are described, advise pausing actives and escalating immediately to a licensed clinician or emergency vet.',
        'Keep responses concise (3-5 crisp sentences or short bulleted steps).',
        langInstruction,
        contextSummary ? `User Context:\n${contextSummary}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && imageMimeType) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({ text: message });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction,
        },
      });

      return res.json({
        reply: response.text ?? 'Unable to generate guidance at this moment.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI request failed';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/photo-check', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
    }

    try {
      const { imageBase64, imageMimeType, focusArea } = req.body as {
        imageBase64: string;
        imageMimeType: string;
        focusArea?: string;
      };

      if (!imageBase64 || !imageMimeType) {
        return res.status(400).json({ error: 'Image data and MIME type are required.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: { mimeType: imageMimeType, data: imageBase64 } },
            {
              text: `Evaluate this ${focusArea || 'facial/scalp'} check-in photo for lighting quality, focus sharpness, alignment, and non-diagnostic visual hydration/redness/texture notes.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'Return structured JSON evaluating photo quality and non-diagnostic surface care observations only.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lighting: { type: Type.STRING },
              sharpness: { type: Type.STRING },
              alignment: { type: Type.STRING },
              observation: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Photo check failed' });
    }
  });

  app.post('/api/ai/assessment', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
    }

    try {
      const { profileSummary } = req.body as { profileSummary: string };
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a concise 3-sentence personalized multi-domain wellbeing strategy summary and 2 weekly lifestyle habits based on:\n${profileSummary}`,
        config: {
          systemInstruction:
            'You are a holistic wellbeing, nutrition, home, and care strategist. Keep recommendations grounded, non-medical, and practical.',
        },
      });

      return res.json({ summary: response.text ?? '' });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Assessment synthesis failed' });
    }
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Solaia server listening on http://localhost:${PORT}`);
  });
}

startServer();
