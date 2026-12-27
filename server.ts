import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  buildStevenSystemInstruction,
  trimConversationHistory,
  validateChatMessage,
  type ChatTurn,
  type StevenPromptContext,
} from './src/story/stevenPrompt.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/steven', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      history?: unknown;
      context?: unknown;
    };

    const rawMessage = typeof body?.message === 'string' ? body.message : '';
    const validation = validateChatMessage(rawMessage);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to talk with Steven Bish AI.',
      });
      return;
    }

    const rawHistory = Array.isArray(body?.history)
      ? (body.history as ChatTurn[])
      : [];
    const safeHistory = trimConversationHistory(rawHistory);

    const rawContext =
      body?.context && typeof body.context === 'object'
        ? (body.context as Partial<StevenPromptContext>)
        : {};

    const systemInstruction = buildStevenSystemInstruction({
      prismMode: Boolean(rawContext.prismMode),
      currentChapterTitle:
        typeof rawContext.currentChapterTitle === 'string'
          ? rawContext.currentChapterTitle
          : undefined,
      stanceLabel:
        typeof rawContext.stanceLabel === 'string'
          ? rawContext.stanceLabel
          : undefined,
      clarityPercent:
        typeof rawContext.clarityPercent === 'number'
          ? rawContext.clarityPercent
          : undefined,
    });

    const transcriptLines = safeHistory.map((turn) =>
      turn.role === 'user'
        ? `Brother: ${turn.text}`
        : `Steven Bish: ${turn.text}`,
    );
    const composedInput =
      transcriptLines.length > 0
        ? `Recent conversation:\n${transcriptLines.join('\n')}\n\nBrother: ${validation.trimmed}\n\nRespond directly as Steven Bish:`
        : validation.trimmed;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: composedInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error:
            'Steven Bish did not return a text response. Please try asking again.',
        });
        return;
      }

      res.json({
        reply,
        prismMode: Boolean(rawContext.prismMode),
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to reach Gemini API.';
      const status =
        typeof (error as { status?: number })?.status === 'number'
          ? (error as { status: number }).status
          : 500;

      if (status === 400 || status === 403 || /API_KEY|PERMISSION_DENIED/i.test(message)) {
        res.status(status).json({
          error:
            'Gemini API key was rejected. Check your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error:
            'Rate limit reached for the Gemini API. Wait a moment or check quota in Settings > Secrets.',
        });
        return;
      }

      res.status(502).json({
        error: `Unable to reach Steven Bish AI right now: ${message}`,
      });
    }
  });

  if (isProduction) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
