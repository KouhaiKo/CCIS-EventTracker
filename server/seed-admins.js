import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { pool } from './db.js';

const PASSWORD = process.env.SEED_PASSWORD || 'Password123!';

const ORG_ACCOUNTS = [
    { orgName: 'SITEs', email: 'sites.ccis@carsu.edu.ph', fullName: 'Karl Palomo' },
    { orgName: 'ISS', email: 'iss.ccis@carsu.edu.ph', fullName: 'Marco Dizon' },
    { orgName: 'CSS', email: 'css.ccis@carsu.edu.ph', fullName: 'Lia Santos' },
];

const LSG_ACCOUNTS = [
    { email: 'lsg.ccis@carsu.edu.ph', fullName: 'Rofe Love' },
];

async function upsertProfile({ email, fullName, role, organizationId }) {
    const hash = await bcrypt.hash(PASSWORD, 10);
    const id = crypto.randomUUID();

    // If email exists, update role/org/password; otherwise insert.
    const { rows } = await pool.query(
        `INSERT INTO profiles (id, email, full_name, role, student_number, program, organization_id, password_hash)
     VALUES ($1, $2, $3, $4, NULL, NULL, $5, $6)
     ON CONFLICT (email) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       role = EXCLUDED.role,
       organization_id = EXCLUDED.organization_id,
       password_hash = EXCLUDED.password_hash
     RETURNING email, role, organization_id`,
        [id, email.toLowerCase(), fullName, role, organizationId, hash]
    );
    console.log('✔', rows[0]);
}

async function main() {
    // Look up orgs by name (don't assume ids)
    for (const acc of ORG_ACCOUNTS) {
        const { rows } = await pool.query(
            `SELECT id FROM organizations WHERE name = $1`,
            [acc.orgName]
        );
        if (!rows[0]) {
            console.error(`✘ Organization "${acc.orgName}" not found in organizations table`);
            continue;
        }
        await upsertProfile({
            email: acc.email,
            fullName: acc.fullName,
            role: 'ORG_ADMIN',
            organizationId: rows[0].id,
        });
    }

    for (const acc of LSG_ACCOUNTS) {
        await upsertProfile({
            email: acc.email,
            fullName: acc.fullName,
            role: 'LSG_ADMIN',
            organizationId: null,
        });
    }

    await pool.end();
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});