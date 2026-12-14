import { neon } from '../lib/db.js';
import { requireUser } from '../lib/auth.js';
import timeVoiceHandler from '../lib/time-voice-handler.js';
const can = (p) =>
  p.role !== 'technician' && (p.role === 'admin' || (p.permissions?.useAI ?? p.role === 'coordinator'));
export default async function handler(req, res) {
  if (req.query?.timeVoice === '1') return timeVoiceHandler(req, res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'Methode nicht erlaubt' });
  if (!process.env.DATABASE_URL) return res.status(500).json({ error: 'DATABASE_URL fehlt' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'KI ist noch nicht konfiguriert.' });
  const sql = neon(process.env.DATABASE_URL),
    a = await requireUser(req, res, sql, { profileOnly: true });
  if (!a) return;
  if (!can(a.profile)) return res.status(403).json({ error: 'KI-Funktion nicht freigeschaltet.' });
  const task = req.body?.task,
    image = req.body?.image;
  if (
    !['room_plan', 'inventory'].includes(task) ||
    typeof image !== 'string' ||
    !image.startsWith('data:image/') ||
    image.length > 11000000
  )
    return res.status(400).json({ error: 'Ungültiges Bild oder Aufgabe.' });
  const room = task === 'room_plan',
    instruction = room
      ? 'Analysiere das Foto eines Raums. Liefere Raumname, Etage falls erkennbar, Raumtyp, kurze Hinweise und \
sinnvolle Reinigungsaufgaben mit Intervall (daily, weekly, biweekly, monthly, quarterly, semiannual, annual, asneeded, afteruse, afterevent). Keine Behauptungen über Unsichtbares.'
      : 'Analysiere den abgebildeten Inventargegenstand. Liefere Bezeichnung, Kategorie, Hersteller, Modell, \
Seriennummer nur wenn lesbar, Standort falls erkennbar, Menge, Einheit und Hinweise. Keine Daten erfinden.';
  const schema = room
    ? {
        type: 'object',
        additionalProperties: false,
        properties: {
          name: { type: 'string' },
          floor: { type: 'string' },
          type: { type: 'string' },
          notes: { type: 'string' },
          tasks: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: { title: { type: 'string' }, interval: { type: 'string' } },
              required: ['title', 'interval'],
            },
          },
          confidence: { type: 'number' },
        },
        required: ['name', 'floor', 'type', 'notes', 'tasks', 'confidence'],
      }
    : {
        type: 'object',
        additionalProperties: false,
        properties: {
          name: { type: 'string' },
          category: { type: 'string' },
          manufacturer: { type: 'string' },
          model: { type: 'string' },
          serialNumber: { type: 'string' },
          location: { type: 'string' },
          quantity: { type: 'number' },
          unit: { type: 'string' },
          notes: { type: 'string' },
          confidence: { type: 'number' },
        },
        required: [
          'name',
          'category',
          'manufacturer',
          'model',
          'serialNumber',
          'location',
          'quantity',
          'unit',
          'notes',
          'confidence',
        ],
      };
  const r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5.6-luna',
        input: [
          {
            role: 'user',
            content: [
              { type: 'input_text', text: instruction },
              { type: 'input_image', image_url: image },
            ],
          },
        ],
        text: { format: { type: 'json_schema', name: room ? 'room_plan' : 'inventory', strict: true, schema } },
      }),
    }),
    body = await r.json();
  if (!r.ok) return res.status(502).json({ error: body?.error?.message || 'KI-Auswertung fehlgeschlagen.' });
  const text =
    body.output_text || body.output?.flatMap((x) => x.content || []).find((x) => x.type === 'output_text')?.text;
  try {
    return res.status(200).json({ result: JSON.parse(text) });
  } catch {
    return res.status(502).json({ error: 'KI-Antwort konnte nicht verarbeitet werden.' });
  }
}
