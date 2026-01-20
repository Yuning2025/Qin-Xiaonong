import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile, spawn } from 'child_process';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '12mb' }));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
}

const supabase = createClient(supabaseUrl, supabaseKey);
const graphRoot = process.env.GRAPHRAG_ROOT || '/Users/kevin/website/data/graphrag';
const graphMethod = process.env.GRAPHRAG_METHOD || 'local';
const graphBin = process.env.GRAPHRAG_BIN || 'graphrag';
const deepseekBaseUrl = process.env.DEEPSEEK_API_BASE || 'https://api.deepseek.com';
const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
const deepseekModel = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const diagnoseModelPath =
  process.env.DIAGNOSE_MODEL_PATH ||
  path.resolve(process.cwd(), 'model', 'apple_disease_finetuned.keras');
const diagnoseModelH5Path = process.env.DIAGNOSE_MODEL_H5 || '';
const diagnoseWeightsPath = process.env.DIAGNOSE_WEIGHTS_PATH || '';
const diagnoseLabelsPath = process.env.DIAGNOSE_LABELS_PATH || '';
const diagnosePython = process.env.DIAGNOSE_PYTHON || 'python3';
const diagnoseScript = path.resolve(process.cwd(), 'server', 'diagnose_local.py');

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/sessions', async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: 'email is required' });
  }

  const { data, error } = await supabase
    .from('chat_sessions')
    .select('id, email, title, messages, timestamp')
    .eq('email', email)
    .order('timestamp', { ascending: false })
    .limit(20);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.json({ sessions: data || [] });
});

app.post('/api/sessions', async (req, res) => {
  const { email, session } = req.body || {};
  if (!email || !session?.id) {
    return res.status(400).json({ error: 'email and session are required' });
  }

  const payload = {
    id: session.id,
    email,
    title: session.title,
    messages: session.messages,
    timestamp: session.timestamp,
  };

  const { error } = await supabase
    .from('chat_sessions')
    .upsert(payload, { onConflict: 'id' });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.json({ ok: true });
});

const runGraphRag = (method, query, responseType) =>
  new Promise((resolve) => {
    const args = ['query', '--root', graphRoot, '--method', method, '--query', query];
    if (responseType) {
      args.push('--response-type', responseType);
    }
    execFile(
      graphBin,
      args,
      { cwd: graphRoot, timeout: 120000, maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const logPrefix = `[graphrag:${method}]`;
        console.log(`${logPrefix} query="${query}"`);
        if (err) {
          console.log(`${logPrefix} error: ${err.message}`);
        }
        console.log(`${logPrefix} stdout length=${(stdout || '').length}`);
        console.log(`${logPrefix} stderr length=${(stderr || '').length}`);
        if (stdout) {
          console.log(`${logPrefix} stdout preview:\n${stdout.slice(0, 2000)}`);
        }
        if (stderr) {
          console.log(`${logPrefix} stderr preview:\n${stderr.slice(0, 2000)}`);
        }
        resolve({
          err,
          answer: (stdout || '').trim(),
          warning: (stderr || '').trim(),
          combined: [stdout, stderr].filter(Boolean).join('\n').trim(),
        });
      }
    );
  });

const runLocalDiagnosis = (imageBase64) =>
  new Promise((resolve, reject) => {
    const modelPath = diagnoseModelH5Path || diagnoseModelPath;
    const args = [diagnoseScript, '--model', modelPath];
    const defaultWeightsPath = diagnoseModelPath.endsWith('.keras')
      ? diagnoseModelPath.replace(/\.keras$/, '.weights.h5')
      : '';
    const weightsPath = diagnoseWeightsPath || (defaultWeightsPath && fs.existsSync(defaultWeightsPath) ? defaultWeightsPath : '');
    if (weightsPath) {
      args.push('--weights', weightsPath);
    }
    if (diagnoseLabelsPath) {
      args.push('--labels', diagnoseLabelsPath);
    }
    const env = {
      ...process.env,
      TF_CPP_MIN_LOG_LEVEL: '2',
      TF_NUM_INTRAOP_THREADS: '1',
      TF_NUM_INTEROP_THREADS: '1',
      OMP_NUM_THREADS: '1',
      MKL_NUM_THREADS: '1',
      KMP_DUPLICATE_LIB_OK: 'TRUE',
      TF_ENABLE_ONEDNN_OPTS: '0',
      TF_USE_LEGACY_KERAS: '1',
      PYTHONUNBUFFERED: '1',
    };
    const child = spawn(diagnosePython, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.stdin.on('error', (err) => {
      if (err && err.code === 'EPIPE') {
        return;
      }
      stderr += err ? err.message : 'stdin error';
    });
    child.on('error', (err) => {
      reject(err);
    });
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `diagnose script exited with code ${code}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        resolve(parsed);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('invalid diagnose output'));
      }
    });
    if (child.stdin.writable) {
      child.stdin.write(JSON.stringify({ image_base64: imageBase64 }));
      child.stdin.end();
    } else {
      reject(new Error('diagnose stdin not writable'));
    }
  });

const normalizeGraphRagAnswer = (raw) => {
  if (!raw) return '';
  const responseMarker = 'SUCCESS:';
  let text = raw;
  if (text.includes(responseMarker)) {
    const idx = text.lastIndexOf(responseMarker);
    text = text.slice(idx);
  }
  text = text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      if (
        trimmed.startsWith('INFO:') ||
        trimmed.startsWith('creating ') ||
        trimmed.startsWith('SUCCESS:') ||
        trimmed.startsWith('Warning:')
      ) {
        return false;
      }
      return true;
    })
    .join('\n');
  // Remove bracketed citations and markdown emphasis for cleaner UI text.
  text = text.replace(/\s*\[[^\]]+\]\s*/g, ' ');
  text = text.replace(/\*\*/g, '');
  text = text.replace(/\s{2,}/g, ' ');
  return text.trim();
};

const extractGraphRagBody = (raw) => {
  if (!raw) return '';
  const marker = 'SUCCESS:';
  let text = raw;
  if (text.includes(marker)) {
    const idx = text.lastIndexOf(marker);
    text = text.slice(idx);
  }
  return normalizeGraphRagAnswer(text);
};

const isGraphRagFallbackText = (text) => {
  if (!text) return true;
  const normalized = text.replace(/\s+/g, '').toLowerCase();
  const patterns = [
    '没有关于',
    '没有相关信息',
    '未找到',
    '无法基于现有数据',
    '不在图谱中',
    '图谱中未列出',
    '没有在图数据库中',
    '没有在知识图谱中',
    '无法提供相关解答',
    '没有直接对应的信息',
    '并未出现',
    '未出现名为',
    '数据中提及的机构',
    '如果您想了解',
    'iamsorry',
    'iamsorrybut',
    'unabletoanswer',
    'unabletoanswerthisquestion',
    'givenprovideddata',
    'cannotanswer',
    'cannotanswerthisquestion',
    'noinformation',
    'norelevantinformation',
    'notfound',
  ];
  return patterns.some((pattern) => normalized.includes(pattern));
};

app.post('/api/graphrag/query', async (req, res) => {
  const { query, method, responseType } = req.body || {};
  if (!query) {
    return res.status(400).json({ error: 'query is required' });
  }

  const primaryMethod = method || graphMethod;
  const preferredResponseType = responseType || 'List of 7-12 Points';
  const primary = await runGraphRag(primaryMethod, query, preferredResponseType);

  const warningHasNoCommunities =
    primary.warning.includes('Warning: No community records added') ||
    primary.warning.includes('No community records added');

  const cleanedPrimary = extractGraphRagBody(primary.answer);
  const cleanedCombined =
    cleanedPrimary.length > 0 ? cleanedPrimary : extractGraphRagBody(primary.combined || '');
  if (cleanedCombined.length > 0 && !isGraphRagFallbackText(cleanedCombined)) {
    return res.json({ found: true, answer: cleanedCombined, warning: primary.warning });
  }

  if (warningHasNoCommunities) {
    const globalFallback = await runGraphRag('global', query, preferredResponseType);
    const cleanedGlobal = normalizeGraphRagAnswer(globalFallback.answer || '');
    const cleanedGlobalCombined =
      cleanedGlobal.length > 0 ? cleanedGlobal : normalizeGraphRagAnswer(globalFallback.combined || '');
    if (cleanedGlobalCombined.length > 0 && !isGraphRagFallbackText(cleanedGlobalCombined)) {
      return res.json({
        found: true,
        answer: cleanedGlobalCombined,
        warning: [primary.warning, globalFallback.warning].filter(Boolean).join(' | '),
        method: 'global',
      });
    }
    return res.json({ found: false, answer: '', warning: primary.warning });
  }

  if (primary.err) {
    const message = primary.warning || primary.err.message || 'graphrag failed';
    return res.status(500).json({ error: message });
  }

  return res.json({ found: false, answer: '', warning: primary.warning });
});

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, originalHash] = storedHash.split(':');
  if (!salt || !originalHash) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, 'hex');
  if (originalBuffer.length !== hashBuffer.length) return false;
  return crypto.timingSafeEqual(originalBuffer, hashBuffer);
};

app.post('/api/register', async (req, res) => {
  const { email, name, password } = req.body || {};
  if (!email || !name || !password) {
    return res.status(400).json({ error: 'email, name, password are required' });
  }

  const passwordHash = hashPassword(password);

  const { error } = await supabase.from('users').insert({
    email,
    name,
    password_hash: passwordHash,
  });

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'email already exists' });
    }
    return res.status(500).json({ error: error.message });
  }

  return res.json({ ok: true });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('email, password_hash')
    .eq('email', email)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  if (!data || !verifyPassword(password, data.password_hash)) {
    return res.status(401).json({ error: 'invalid credentials' });
  }

  return res.json({ ok: true, email: data.email });
});

const getUsageDate = () => new Date().toISOString().slice(0, 10);

const incrementUsage = async (email) => {
  const usageDate = getUsageDate();
  const { data, error } = await supabase
    .from('ai_usage')
    .select('count')
    .eq('email', email)
    .eq('usage_date', usageDate)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const currentCount = data?.count || 0;
  if (currentCount >= 3) {
    return { allowed: false, remaining: 0 };
  }

  const nextCount = currentCount + 1;
  const { error: upsertError } = await supabase
    .from('ai_usage')
    .upsert({ email, usage_date: usageDate, count: nextCount }, { onConflict: 'email,usage_date' });

  if (upsertError) {
    throw new Error(upsertError.message);
  }

  return { allowed: true, remaining: Math.max(0, 3 - nextCount) };
};

const getRemainingUsage = async (email) => {
  const usageDate = getUsageDate();
  const { data, error } = await supabase
    .from('ai_usage')
    .select('count')
    .eq('email', email)
    .eq('usage_date', usageDate)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const currentCount = data?.count || 0;
  return Math.max(0, 3 - currentCount);
};

app.get('/api/ai/remaining', async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: 'email is required' });
  }

  try {
    const remaining = await getRemainingUsage(email);
    return res.json({ remaining });
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'usage lookup failed';
    return res.status(500).json({ error: messageText });
  }
});

app.post('/api/ai/answer', async (req, res) => {
  const { email, message, history = [] } = req.body || {};
  if (!email || !message) {
    return res.status(400).json({ error: 'email and message are required' });
  }
  if (!deepseekApiKey) {
    return res.status(503).json({ error: 'DEEPSEEK_API_KEY is missing' });
  }

  try {
    const usage = await incrementUsage(email);
    if (!usage.allowed) {
      return res.status(429).json({ error: 'daily quota exceeded', remaining: 0 });
    }

    const messages = [
      { role: 'system', content: systemInstruction },
      ...history.map((item) => ({
        role: item.role === 'user' ? 'user' : 'assistant',
        content: item.text,
      })),
      { role: 'user', content: message },
    ];

    const response = await fetch(`${deepseekBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${deepseekApiKey}`,
      },
      body: JSON.stringify({
        model: deepseekModel,
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(500).json({ error: text || 'deepseek failed' });
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';
    return res.json({ text, remaining: usage.remaining });
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'deepseek failed';
    return res.status(500).json({ error: messageText });
  }
});

app.post('/api/diagnose', async (req, res) => {
  const { imageBase64, email } = req.body || {};
  if (!imageBase64) {
    return res.status(400).json({ error: 'imageBase64 is required' });
  }

  try {
    let diagnosis;
    if (fs.existsSync(diagnoseModelPath)) {
      diagnosis = await runLocalDiagnosis(imageBase64);
    } else {
      return res.status(503).json({ error: 'Local model not found for diagnosis.' });
    }

    if (email) {
      await supabase.from('diagnoses').insert({
        email,
        disease_name: diagnosis.diseaseName,
        confidence: diagnosis.confidence,
        symptoms: diagnosis.symptoms,
        recommendations: diagnosis.recommendations,
        prevention: diagnosis.prevention,
        created_at: new Date().toISOString(),
      });
    }

    res.json({ diagnosis });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'diagnosis failed';
    console.error('Diagnosis error:', message);
    res.status(500).json({ error: message });
  }
});

const port = process.env.PORT || 5174;
app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
