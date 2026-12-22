import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { pool } from './db.js';
import { requireAuth, requireRole } from './middleware/auth.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.post('/api/auth/register', async (req, res) => {
    const { email, password, fullName, studentNumber, program } = req.body;
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const id = crypto.randomUUID();

        const { rows } = await pool.query(
            `INSERT INTO profiles (id, email, full_name, role, student_number, program, organization_id, password_hash)
       VALUES ($1, $2, $3, 'STUDENT', $4, $5, NULL, $6)
       RETURNING id, email, full_name, role, student_number, program, organization_id`,
            [id, email.toLowerCase(), fullName, studentNumber, program, passwordHash]
        );

        const user = rows[0];
        const token = jwt.sign(
            { id: user.id, role: user.role, orgId: user.organization_id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({ token, user });
    } catch (err) {
        console.error('POST /api/auth/register error:', err);
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email already registered.' });
        }
        res.status(500).json({ error: 'Registration failed.', detail: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password, role } = req.body;
    try {
        const { rows } = await pool.query(
            `SELECT p.*, o.name AS org_name
       FROM profiles p
       LEFT JOIN organizations o ON o.id = p.organization_id
       WHERE LOWER(p.email) = LOWER($1)`,
            [email]
        );

        const user = rows[0];
        if (!user || !user.password_hash) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid || (role && user.role !== role)) {
            return res.status(401).json({ error: 'Role or credentials mismatch.' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, orgId: user.organization_id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        delete user.password_hash;
        res.json({ token, user });
    } catch (err) {
        console.error('POST /api/auth/login error:', err);
        res.status(500).json({ error: 'Login failed.' });
    }
});

app.get('/api/events', async (req, res) => {
    try {
        const { rows } = await pool.query(`
      SELECT
        e.*,
        COALESCE(o.name, 'Unassigned') AS organizer,
        COALESCE(
          json_agg(ec.description ORDER BY ec.position) FILTER (WHERE ec.id IS NOT NULL),
          '[]'
        ) AS covers
      FROM events e
      LEFT JOIN organizations o ON o.id = e.organizer_id
      LEFT JOIN event_covers ec ON ec.event_id = e.id
      GROUP BY e.id, o.name
      ORDER BY e.event_date ASC NULLS LAST, e.id ASC
    `);
        res.json(rows);
    } catch (err) {
        console.error('GET /api/events error:', err);
        res.status(500).json({ error: 'Failed to load events.', detail: err.message });
    }
});

app.post('/api/events', requireAuth, requireRole('ORG_ADMIN'), async (req, res) => {
    const {
        title, subtitle, category, eventDate, startTime, endTime,
        venue, description, notes, contactPerson, contactRole, contactEmail,
    } = req.body;

    try {
        const { rows } = await pool.query(
            `INSERT INTO events (
        title, subtitle, category, organizer_id, status, event_date, start_time, end_time,
        venue, description, notes, submitted_at, contact_person, contact_role, contact_email,
        last_updated_at, created_by
      ) VALUES ($1,$2,$3,$4,'Pending Request',$5,$6,$7,$8,$9,$10,CURRENT_DATE,$11,$12,$13,CURRENT_DATE,$14)
      RETURNING *`,
            [
                title, subtitle || '', category, req.user.orgId, eventDate, startTime, endTime,
                venue, description, notes || '', contactPerson, contactRole || 'Organization Admin',
                contactEmail, req.user.id,
            ]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error('POST /api/events error:', err);
        res.status(500).json({ error: 'Failed to create event.', detail: err.message });
    }
});

app.patch('/api/events/:id', requireAuth, requireRole('ORG_ADMIN'), async (req, res) => {
    const eventId = Number(req.params.id);
    const {
        title,
        subtitle,
        category,
        eventDate,
        startTime,
        endTime,
        venue,
        description,
        notes,
        status,
        cancelNote,
        contactPerson,
        contactRole,
        contactEmail,
    } = req.body;

    try {
        const existing = await pool.query(
            `SELECT * FROM events WHERE id = $1 AND organizer_id = $2`,
            [eventId, req.user.orgId]
        );

        if (!existing.rows[0]) {
            return res.status(404).json({ error: 'Event not found for your organization.' });
        }

        const current = existing.rows[0];
        const nextStatus = status || current.status;
        const nextCancelNote = cancelNote !== undefined ? cancelNote : current.cancel_note;

        const { rows } = await pool.query(
            `UPDATE events
       SET
         title = $1,
         subtitle = $2,
         category = $3,
         event_date = $4,
         start_time = $5,
         end_time = $6,
         venue = $7,
         description = $8,
         notes = $9,
         status = $10,
         cancel_note = $11,
         contact_person = $12,
         contact_role = $13,
         contact_email = $14,
         last_updated_at = CURRENT_DATE,
         updated_at = now()
       WHERE id = $15 AND organizer_id = $16
       RETURNING *`,
            [
                title ?? current.title,
                subtitle ?? current.subtitle,
                category ?? current.category,
                eventDate ?? current.event_date,
                startTime ?? current.start_time,
                endTime ?? current.end_time,
                venue ?? current.venue,
                description ?? current.description,
                notes ?? current.notes,
                nextStatus,
                nextCancelNote,
                contactPerson ?? current.contact_person,
                contactRole ?? current.contact_role,
                contactEmail ?? current.contact_email,
                eventId,
                req.user.orgId,
            ]
        );

        res.json(rows[0]);
    } catch (err) {
        console.error('PATCH /api/events/:id error:', err);
        res.status(500).json({ error: 'Failed to update event.', detail: err.message });
    }
});

app.patch(
    '/api/events/:id/moderate',
    requireAuth,
    requireRole('LSG_ADMIN'),
    async (req, res) => {
        const eventId = Number(req.params.id);
        const { action, reason } = req.body;
        const nextStatus = action === 'Approved' ? 'Active' : 'Removed';

        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const { rows } = await client.query(
                `UPDATE events SET status = $1, updated_at = now() WHERE id = $2 RETURNING *`,
                [nextStatus, eventId]
            );
            if (!rows[0]) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Event not found.' });
            }

            const reviewerRes = await client.query(
                `SELECT full_name FROM profiles WHERE id = $1`,
                [req.user.id]
            );
            const reviewerName = `${reviewerRes.rows[0]?.full_name || 'LSG Admin'} · LSG Super Admin`;

            await client.query(
                `INSERT INTO moderation_records (event_id, event_title, reviewer_id, reviewer_name, action, reason, reviewed_at)
         VALUES ($1, $2, $3, $4, $5, $6, now())`,
                [eventId, rows[0].title, req.user.id, reviewerName, action, reason || '']
            );

            await client.query('COMMIT');
            res.json(rows[0]);
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('PATCH /api/events/:id/moderate error:', err);
            res.status(500).json({ error: 'Moderation update failed.', detail: err.message });
        } finally {
            client.release();
        }
    }
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));