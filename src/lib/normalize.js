const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseDate(raw) {
    if (!raw) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(raw));
    if (!m) return null;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
}

function fmtTime(raw) {
    if (!raw) return '';
    const m = /^(\d{1,2}):(\d{2})/.exec(String(raw));
    if (!m) return raw;
    let h = +m[1];
    const min = m[2];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${min} ${ampm}`;
}

export function normalizeEvent(ev) {
    if (!ev) return ev;
    const d = parseDate(ev.event_date ?? ev.eventDate ?? ev.date);
    const shortDate = d
        ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
        : ev.shortDate || '';
    const fullDate = d
        ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
        : ev.fullDate || '';
    return {
        ...ev,
        month: ev.month || (d ? MONTHS[d.getUTCMonth()] : ''),
        day: ev.day != null ? String(ev.day) : (d ? String(d.getUTCDate()) : ''),
        weekday: ev.weekday || (d ? WEEKDAYS[d.getUTCDay()] : ''),
        shortDate,
        fullDate,
        startTime: ev.startTime || fmtTime(ev.start_time),
        endTime: ev.endTime || fmtTime(ev.end_time),
        contactPerson: ev.contactPerson || ev.contact_person || '',
        contactRole: ev.contactRole || ev.contact_role || 'Organization Admin',
        contactEmail: ev.contactEmail || ev.contact_email || '',
        notes: ev.notes || '',
        subtitle: ev.subtitle || '',
        lastUpdated: ev.lastUpdated || (ev.last_updated_at ? String(ev.last_updated_at).slice(0, 10) : ''),
        cancelNote: ev.cancelNote ?? ev.cancel_note ?? undefined,
        organizer: ev.organizer || 'Unassigned',
        covers: Array.isArray(ev.covers) ? ev.covers : [],
    };
}