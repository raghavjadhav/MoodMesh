import cors from 'cors';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express from 'express';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
app.use(express.json({ limit: '512kb' }));

const PORT = Number(process.env.PORT || 5000);
const MIN_K_ANON = 10;
const CORS_ORIGIN_ALLOWLIST = new Set(
  (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);
const COUNSELOR_EMAIL_ALLOWLIST = (process.env.COUNSELOR_EMAIL_ALLOWLIST || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const SUPABASE_PROJECT_ID = process.env.SUPABASE_PROJECT_ID;
const SUPABASE_URL = process.env.SUPABASE_URL || (SUPABASE_PROJECT_ID ? `https://${SUPABASE_PROJECT_ID}.supabase.co` : undefined);
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

const isPrivateNetworkHost = (host: string) =>
  /^(localhost|127\.0\.0\.1)$/i.test(host) ||
  host.startsWith('10.') ||
  host.startsWith('192.168.') ||
  /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
  /\.local$/i.test(host);

const isOriginAllowed = (origin?: string) => {
  if (!origin) return true;
  if (CORS_ORIGIN_ALLOWLIST.has('*')) return true;
  if (CORS_ORIGIN_ALLOWLIST.has(origin)) return true;

  // Allow local/frontend dev servers on private network hosts and localhost.
  try {
    const parsed = new URL(origin);
    if (isPrivateNetworkHost(parsed.hostname)) return true;
  } catch {
    return false;
  }

  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }

      return callback(new Error('CORS origin is not allowed'));
    },
  })
);

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error(
    'Missing Supabase config. Set SUPABASE_URL (or SUPABASE_PROJECT_ID) and SUPABASE_SERVICE_ROLE_KEY in backend/.env'
  );
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

type AuthedRequest = express.Request & {
  counselorUser?: {
    id: string;
    email: string | null;
  };
};

type CheckinRecord = {
  id: string;
  mood_score: number;
  batch: string;
  hostel: string;
  note_keywords: string[] | null;
  created_at: string;
};

type AlertSeverity = 'critical' | 'warning';

const SAFE_STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'from', 'had', 'has', 'have', 'i', 'if', 'in',
  'is', 'it', 'its', 'me', 'my', 'no', 'not', 'of', 'on', 'or', 'our', 'so', 'the', 'their', 'them', 'there',
  'they', 'this', 'to', 'too', 'very', 'was', 'we', 'were', 'with', 'you', 'your', 'im', 'its', 'cant', 'dont',
]);

const DEFAULT_BATCHES = ['FY BTech', 'SY BTech', 'TY BTech', 'LY BTech', 'MCA FY', 'MCA SY', 'MBA FY'];
const DEFAULT_HOSTELS = ['Hostel A (Boys)', 'Hostel B (Boys)', 'Hostel C (Girls)', 'Hostel D (Girls)', 'Day Scholar'];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const mean = (values: number[]) => {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const standardDeviation = (values: number[]) => {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - m) ** 2, 0) / values.length;
  return Math.sqrt(variance);
};

const dayKey = (isoTimestamp: string) => new Date(isoTimestamp).toISOString().slice(0, 10);

const labelDate = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

const inferKeywords = (note: string) => {
  if (!note?.trim()) return [];

  const tokens = note
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3 && token.length <= 24 && !SAFE_STOPWORDS.has(token));

  return [...new Set(tokens)].slice(0, 10);
};

const startOfNDaysAgo = (daysAgo: number) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date;
};

const getDropSeverity = (dropInStdDevs: number): AlertSeverity | null => {
  if (dropInStdDevs >= 2) return 'critical';
  if (dropInStdDevs >= 1.5) return 'warning';
  return null;
};

const buildAlertMessage = (severity: AlertSeverity) =>
  severity === 'critical'
    ? 'Mood dropped significantly below 30-day baseline'
    : 'Declining trend detected over last 3 days';

function deriveSeverityFromSignals(input: {
  dropInStdDevs: number;
  rollingAvg3Day: number;
  previous3Scores: number[];
  last7Scores: number[];
}): AlertSeverity | null {
  const primarySeverity = getDropSeverity(input.dropInStdDevs);
  if (primarySeverity) return primarySeverity;

  const previous3Avg = input.previous3Scores.length > 0 ? mean(input.previous3Scores) : null;
  const sevenDayAvg = input.last7Scores.length > 0 ? mean(input.last7Scores) : null;

  if (previous3Avg !== null && input.rollingAvg3Day <= previous3Avg - 0.8) {
    return 'critical';
  }

  if (previous3Avg !== null && input.rollingAvg3Day <= previous3Avg - 0.5) {
    return 'warning';
  }

  if (sevenDayAvg !== null && input.rollingAvg3Day <= 2.4) {
    return 'critical';
  }

  if (sevenDayAvg !== null && input.rollingAvg3Day <= 2.8) {
    return 'warning';
  }

  return null;
}

function createBatchAnalytics(records: CheckinRecord[]) {
  const byBatch = new Map<string, CheckinRecord[]>();

  for (const record of records) {
    const current = byBatch.get(record.batch) || [];
    current.push(record);
    byBatch.set(record.batch, current);
  }

  const batchData: Array<{
    batch: string;
    avgMood: number;
    responses: number;
    trend: 'stable' | 'warning' | 'critical';
  }> = [];

  const alerts: Array<{
    id: string;
    batch: string;
    severity: AlertSeverity;
    message: string;
    triggeredAt: string;
    rollingAvg3Day: number;
    baseline30Day: number;
    stdDev: number;
    dropInStdDevs: number;
    threshold: number;
    responses: number;
  }> = [];

  const sevenDaysAgo = startOfNDaysAgo(6).toISOString();

  for (const [batch, batchRecords] of byBatch.entries()) {
    const sorted = [...batchRecords].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    const last7Records = sorted.filter((r) => r.created_at >= sevenDaysAgo);
    const last7Scores = last7Records.map((r) => r.mood_score);

    const recent3WindowStart = startOfNDaysAgo(2);
    const recent3Records = sorted.filter((r) => new Date(r.created_at) >= recent3WindowStart);
    const recent3Scores = recent3Records.map((r) => r.mood_score);

    const baselineRecords = sorted
      .filter((r) => new Date(r.created_at) < recent3WindowStart)
      .slice(-90);
    const baselineScores = baselineRecords.map((r) => r.mood_score);

    const previous3WindowStart = startOfNDaysAgo(5);
    const previous3Records = sorted.filter(
      (r) => new Date(r.created_at) >= previous3WindowStart && new Date(r.created_at) < recent3WindowStart
    );
    const previous3Scores = previous3Records.map((r) => r.mood_score);

    const rollingAvg3Day = recent3Scores.length ? mean(recent3Scores) : mean(last7Records.map((r) => r.mood_score));
    const baseline30Day = baselineScores.length ? mean(baselineScores) : rollingAvg3Day;
    const stdDev = baselineScores.length > 1 ? standardDeviation(baselineScores) : 0.35;
    const dropInStdDevs = stdDev > 0 ? clamp((baseline30Day - rollingAvg3Day) / stdDev, 0, 10) : 0;
    const severity = deriveSeverityFromSignals({
      dropInStdDevs,
      rollingAvg3Day,
      previous3Scores,
      last7Scores,
    });

    batchData.push({
      batch,
      avgMood: Number((mean(last7Scores) || rollingAvg3Day || baseline30Day).toFixed(1)),
      responses: last7Records.length,
      trend: severity || 'stable',
    });

    if (severity && recent3Records.length >= MIN_K_ANON) {
      alerts.push({
        id: `alert-${batch.toLowerCase().replaceAll(/\s+/g, '-')}`,
        batch,
        severity,
        message: buildAlertMessage(severity),
        triggeredAt: 'Latest 3-day window',
        rollingAvg3Day: Number(rollingAvg3Day.toFixed(2)),
        baseline30Day: Number(baseline30Day.toFixed(2)),
        stdDev: Number(stdDev.toFixed(2)),
        dropInStdDevs: Number(dropInStdDevs.toFixed(2)),
        threshold: 1.5,
        responses: recent3Records.length,
      });
    }
  }

  batchData.sort((a, b) => a.batch.localeCompare(b.batch));
  alerts.sort((a, b) => b.dropInStdDevs - a.dropInStdDevs);

  return { batchData, alerts };
}

async function fetchCheckins(days = 60, batch?: string) {
  const since = startOfNDaysAgo(days);

  let query = supabase
    .from('checkins')
    .select('id,mood_score,batch,hostel,note_keywords,created_at')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true });

  if (batch) {
    query = query.eq('batch', batch);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Supabase query failed: ${error.message}`);
  }

  return (data || []) as CheckinRecord[];
}

async function ensureDimensionValue(table: 'batches' | 'hostels', value: string) {
  const normalized = value.trim();
  if (!normalized) return;

  const { error } = await supabase
    .from(table)
    .upsert({ name: normalized }, { onConflict: 'name', ignoreDuplicates: true });

  // If master tables are not created yet, skip silently and keep checkins persistent.
  const isMissingMasterTableError =
    !!error &&
    (/relation .* does not exist/i.test(error.message) ||
      /could not find the table .* in the schema cache/i.test(error.message));

  if (error && !isMissingMasterTableError) {
    throw new Error(`Unable to persist ${table} value: ${error.message}`);
  }
}

async function getMasterOptions() {
  const batchesFromMaster = await supabase
    .from('batches')
    .select('name')
    .eq('is_active', true)
    .order('name', { ascending: true });

  const hostelsFromMaster = await supabase
    .from('hostels')
    .select('name')
    .eq('is_active', true)
    .order('name', { ascending: true });

  let batches: string[] = [];
  let hostels: string[] = [];

  if (!batchesFromMaster.error) {
    batches = (batchesFromMaster.data || []).map((item) => item.name as string);
  }

  if (!hostelsFromMaster.error) {
    hostels = (hostelsFromMaster.data || []).map((item) => item.name as string);
  }

  // Fallback to discovered values from checkins when master tables are empty or missing.
  if (batches.length === 0 || hostels.length === 0) {
    const records = await fetchCheckins(3650);
    if (batches.length === 0) {
      batches = [...new Set(records.map((record) => record.batch))].sort((a, b) => a.localeCompare(b));
    }
    if (hostels.length === 0) {
      hostels = [...new Set(records.map((record) => record.hostel))].sort((a, b) => a.localeCompare(b));
    }
  }

  if (batches.length === 0) {
    batches = [...DEFAULT_BATCHES];
  }

  if (hostels.length === 0) {
    hostels = [...DEFAULT_HOSTELS];
  }

  return { batches, hostels };
}

async function seedMasterOptions() {
  const batchSeed = await supabase
    .from('batches')
    .upsert(DEFAULT_BATCHES.map((name) => ({ name })), { onConflict: 'name', ignoreDuplicates: true });

  const hostelSeed = await supabase
    .from('hostels')
    .upsert(DEFAULT_HOSTELS.map((name) => ({ name })), { onConflict: 'name', ignoreDuplicates: true });

  const isMissingBatchesTable =
    !!batchSeed.error &&
    (/relation .* does not exist/i.test(batchSeed.error.message) ||
      /could not find the table .* in the schema cache/i.test(batchSeed.error.message));

  const isMissingHostelsTable =
    !!hostelSeed.error &&
    (/relation .* does not exist/i.test(hostelSeed.error.message) ||
      /could not find the table .* in the schema cache/i.test(hostelSeed.error.message));

  if (batchSeed.error && !isMissingBatchesTable) {
    throw new Error(`Failed to seed batches: ${batchSeed.error.message}`);
  }

  if (hostelSeed.error && !isMissingHostelsTable) {
    throw new Error(`Failed to seed hostels: ${hostelSeed.error.message}`);
  }
}

async function requireCounselorAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.toLowerCase().startsWith('bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired auth token' });
  }

  const email = data.user.email?.toLowerCase() || null;
  if (COUNSELOR_EMAIL_ALLOWLIST.length > 0 && (!email || !COUNSELOR_EMAIL_ALLOWLIST.includes(email))) {
    return res.status(403).json({ error: 'User not allowed for counselor analytics' });
  }

  req.counselorUser = {
    id: data.user.id,
    email,
  };

  return next();
}

app.get('/', (_req, res) => {
  res.send('MoodMesh Backend is LIVE with Supabase');
});

app.get('/health', async (_req, res) => {
  const { error } = await supabase.from('checkins').select('id', { count: 'exact', head: true });
  if (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
  return res.json({ ok: true, message: 'Supabase connected' });
});

app.get('/api/dashboard', requireCounselorAuth, async (_req, res) => {
  try {
    const records = await fetchCheckins(60);

    const byDay = new Map<string, { moodTotal: number; responses: number }>();
    for (const record of records) {
      const key = dayKey(record.created_at);
      const entry = byDay.get(key) || { moodTotal: 0, responses: 0 };
      entry.moodTotal += record.mood_score;
      entry.responses += 1;
      byDay.set(key, entry);
    }

    const dailyMoods = [...byDay.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, entry]) => ({
        date: labelDate(date),
        avgMood: Number((entry.moodTotal / entry.responses).toFixed(1)),
        responses: entry.responses,
      }));

    const sevenDaysAgo = startOfNDaysAgo(6).toISOString();
    const hostelsMap = new Map<string, { moodTotal: number; responses: number }>();
    for (const record of records.filter((r) => r.created_at >= sevenDaysAgo)) {
      const entry = hostelsMap.get(record.hostel) || { moodTotal: 0, responses: 0 };
      entry.moodTotal += record.mood_score;
      entry.responses += 1;
      hostelsMap.set(record.hostel, entry);
    }

    const hostelData = [...hostelsMap.entries()]
      .map(([hostel, entry]) => ({
        hostel,
        avgMood: Number((entry.moodTotal / entry.responses).toFixed(1)),
        responses: entry.responses,
      }))
      .sort((a, b) => a.hostel.localeCompare(b.hostel));

    const { batchData, alerts } = createBatchAnalytics(records);

    return res.json({
      dailyMoods,
      batchData,
      hostelData,
      alerts,
      meta: {
        totalResponsesLast60Days: records.length,
        minKAnonymity: MIN_K_ANON,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/alerts', requireCounselorAuth, async (_req, res) => {
  try {
    const records = await fetchCheckins(60);
    const { alerts } = createBatchAnalytics(records);
    return res.json({ alerts });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/insight', requireCounselorAuth, async (req, res) => {
  try {
    const batch = String(req.query.batch || '').trim();
    if (!batch) {
      return res.status(400).json({ error: 'Missing batch query param' });
    }

    const records = await fetchCheckins(60, batch);
    const { alerts } = createBatchAnalytics(records);
    const alert = alerts.find((item) => item.batch === batch) || null;

    const byDayMood = new Map<string, number[]>();
    for (const record of records) {
      const key = dayKey(record.created_at);
      const bucket = byDayMood.get(key) || [];
      bucket.push(record.mood_score);
      byDayMood.set(key, bucket);
    }

    const fallbackMood = records.length ? mean(records.map((r) => r.mood_score)) : 3;
    let carryMood = fallbackMood;

    const trend = [30, 27, 24, 21, 18, 15, 12, 9, 6, 3, 0].map((daysAgo) => {
      const date = startOfNDaysAgo(daysAgo).toISOString().slice(0, 10);
      const moods = byDayMood.get(date);
      const mood = moods?.length ? mean(moods) : carryMood;
      carryMood = mood;

      return {
        date: daysAgo === 0 ? 'Today' : `D-${daysAgo}`,
        mood: Number(mood.toFixed(2)),
      };
    });

    const keywordCounts = new Map<string, number>();
    for (const record of records) {
      const keywords = record.note_keywords || [];
      for (const keyword of keywords) {
        keywordCounts.set(keyword, (keywordCounts.get(keyword) || 0) + 1);
      }
    }

    const keywordFrequency = [...keywordCounts.entries()]
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    return res.json({
      batch,
      trend,
      keywordFrequency,
      alert,
    });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.post('/api/checkins', async (req, res) => {
  try {
    const { mood, batch, hostel, note, sessionToken } = req.body as {
      mood?: number;
      batch?: string;
      hostel?: string;
      note?: string;
      sessionToken?: string;
    };

    if (!Number.isInteger(mood) || (mood as number) < 1 || (mood as number) > 5) {
      return res.status(400).json({ error: 'mood must be an integer from 1 to 5' });
    }

    if (!batch?.trim() || !hostel?.trim()) {
      return res.status(400).json({ error: 'batch and hostel are required' });
    }

    const normalizedBatch = batch.trim();
    const normalizedHostel = hostel.trim();

    await ensureDimensionValue('batches', normalizedBatch);
    await ensureDimensionValue('hostels', normalizedHostel);

    const noteKeywords = inferKeywords(note || '');
    const sessionHash = sessionToken?.trim()
      ? crypto.createHash('sha256').update(sessionToken.trim()).digest('hex')
      : null;

    const { data, error } = await supabase
      .from('checkins')
      .insert({
        mood_score: mood,
        batch: normalizedBatch,
        hostel: normalizedHostel,
        note_keywords: noteKeywords,
        session_hash: sessionHash,
      })
      .select('id,created_at')
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      ok: true,
      checkinId: data.id,
      createdAt: data.created_at,
      privacyReceipt: {
        stored: ['mood score', 'batch', 'hostel', 'time window', 'keyword frequency only'],
        notStored: ['name', 'email', 'phone', 'raw note text', 'IP address', 'session token'],
      },
    });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/metadata', requireCounselorAuth, async (_req, res) => {
  try {
    const { batches, hostels } = await getMasterOptions();
    return res.json({ batches, hostels, minKAnonymity: MIN_K_ANON });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/options', async (_req, res) => {
  try {
    const { batches, hostels } = await getMasterOptions();
    return res.json({ batches, hostels, minKAnonymity: MIN_K_ANON });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/checkins', requireCounselorAuth, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize || 20)));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from('checkins')
      .select('id,mood_score,batch,hostel,note_keywords,created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    const batch = String(req.query.batch || '').trim();
    if (batch) query = query.eq('batch', batch);

    const hostel = String(req.query.hostel || '').trim();
    if (hostel) query = query.eq('hostel', hostel);

    const { data, error, count } = await query;
    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({
      page,
      pageSize,
      total: count || 0,
      items: data || [],
    });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.get('/api/checkins/:id', requireCounselorAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('checkins')
      .select('id,mood_score,batch,hostel,note_keywords,created_at')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    if (!data) {
      return res.status(404).json({ error: 'Checkin not found' });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.patch('/api/checkins/:id', requireCounselorAuth, async (req, res) => {
  try {
    const updates: Record<string, unknown> = {};
    const mood = req.body?.mood;
    const batch = req.body?.batch;
    const hostel = req.body?.hostel;
    const note = req.body?.note;

    if (mood !== undefined) {
      if (!Number.isInteger(mood) || mood < 1 || mood > 5) {
        return res.status(400).json({ error: 'mood must be an integer from 1 to 5' });
      }
      updates.mood_score = mood;
    }

    if (typeof batch === 'string' && batch.trim()) {
      const normalizedBatch = batch.trim();
      updates.batch = normalizedBatch;
      await ensureDimensionValue('batches', normalizedBatch);
    }

    if (typeof hostel === 'string' && hostel.trim()) {
      const normalizedHostel = hostel.trim();
      updates.hostel = normalizedHostel;
      await ensureDimensionValue('hostels', normalizedHostel);
    }

    if (typeof note === 'string') {
      updates.note_keywords = inferKeywords(note);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const { data, error } = await supabase
      .from('checkins')
      .update(updates)
      .eq('id', req.params.id)
      .select('id,mood_score,batch,hostel,note_keywords,created_at')
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    if (!data) {
      return res.status(404).json({ error: 'Checkin not found' });
    }

    return res.json({ ok: true, item: data });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.delete('/api/checkins/:id', requireCounselorAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('checkins')
      .delete()
      .eq('id', req.params.id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

app.listen(PORT, () => {
  console.log(`MoodMesh backend running on http://localhost:${PORT}`);

  seedMasterOptions()
    .then(() => {
      console.log('Master options seed check completed');
    })
    .catch((error) => {
      console.error('Master options seed failed:', (error as Error).message);
    });
});