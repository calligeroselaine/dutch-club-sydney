import { sql } from '@vercel/postgres';

let bootstrapped = false;

// Creates the table (if missing) and seeds a few demo events (only if the table is brand new).
// Runs once per warm serverless instance — safe to call on every request.
async function ensureSchema() {
  if (bootstrapped) return;

  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      date DATE NOT NULL,
      time TEXT,
      location TEXT,
      description TEXT,
      members_only BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;

  const { rows } = await sql`SELECT COUNT(*)::int AS count FROM events;`;
  if (rows[0].count === 0) {
    await sql`
      INSERT INTO events (title, date, time, location, description, members_only) VALUES
      ('Thursday Trivia Night', CURRENT_DATE + INTERVAL '3 days', '19:00', 'The Borrel Lounge',
        'Test your knowledge over Dutch snacks and a drink. All welcome.', false),
      ('Friday Borrel Night', CURRENT_DATE + INTERVAL '6 days', '17:30', 'The Borrel Lounge',
        'Bitterballen, a cold Dutch beer, and good company to end the week. This is a sample event — try editing or deleting it from the Dashboard to see how it updates the site.', false),
      ('Sinterklaas Arrival Party', CURRENT_DATE + INTERVAL '20 days', '14:00', 'Grand Clubhouse',
        'A magical afternoon welcoming Sint and his helpers, with traditional songs and pepernoten for the little ones.', false);
    `;
  }

  bootstrapped = true;
}

function toClientShape(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : row.date,
    time: row.time || '',
    location: row.location || '',
    description: row.description || '',
    membersOnly: !!row.members_only
  };
}

export default async function handler(req, res) {
  try {
    await ensureSchema();

    if (req.method === 'GET') {
      const { rows } = await sql`SELECT * FROM events ORDER BY date ASC, time ASC NULLS LAST;`;
      return res.status(200).json(rows.map(toClientShape));
    }

    if (req.method === 'POST') {
      const { title, date, time, location, description, membersOnly } = req.body || {};
      if (!title || !date) {
        return res.status(400).json({ error: 'Title and date are required.' });
      }
      const { rows } = await sql`
        INSERT INTO events (title, date, time, location, description, members_only)
        VALUES (${title}, ${date}, ${time || null}, ${location || ''}, ${description || ''}, ${!!membersOnly})
        RETURNING *;
      `;
      return res.status(201).json(toClientShape(rows[0]));
    }

    if (req.method === 'PUT') {
      const { id, title, date, time, location, description, membersOnly } = req.body || {};
      if (!id) return res.status(400).json({ error: 'Missing event id.' });
      const { rows } = await sql`
        UPDATE events
        SET title = ${title}, date = ${date}, time = ${time || null},
            location = ${location || ''}, description = ${description || ''},
            members_only = ${!!membersOnly}
        WHERE id = ${id}
        RETURNING *;
      `;
      if (rows.length === 0) return res.status(404).json({ error: 'Event not found.' });
      return res.status(200).json(toClientShape(rows[0]));
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) return res.status(400).json({ error: 'Missing event id.' });
      await sql`DELETE FROM events WHERE id = ${id};`;
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('events api error:', err);
    return res.status(500).json({ error: 'Something went wrong reaching the database.' });
  }
}
