import React, { useState } from 'react';
import { Plus, WifiOff, Send, Lock } from 'lucide-react';

function StatusBadge({ status }) {
    if (status === 'Active') {
        return (
            <span className="bg-[#EAF4EE] text-[#185C37] text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                Active
            </span>
        );
    }
    if (status === 'Cancelled') {
        return (
            <span className="bg-red-50 text-red-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                Cancelled
            </span>
        );
    }
    return (
        <span className="bg-amber-50 text-amber-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
            {status === 'Pending Request' ? 'Pending review' : status}
        </span>
    );
}

/* 1. MY ORGANIZATION'S EVENTS VIEW */
export function OrgEventsView({
    events,
    orgName = 'SITEs',
    onOpenCreate,
    onOpenEdit,
    onConfirmCancel,
}) {
    const [searchInput, setSearchInput] = useState('');
    const [statusInput, setStatusInput] = useState('All statuses');
    const [appliedStatus, setAppliedStatus] = useState('All statuses');

    const [cancellingEvent, setCancellingEvent] = useState(null);
    const [cancelReason, setCancelReason] = useState(
        'Venue no longer available.'
    );

    const orgEvents = events.filter((ev) => ev.organizer === orgName);

    const activeCount = orgEvents.filter((e) => e.status === 'Active').length;
    const pendingCount = orgEvents.filter(
        (e) => e.status === 'Pending Request' || e.status === 'Pending review'
    ).length;

    const filteredEvents = orgEvents.filter((ev) => {
        const matchesSearch = (ev.title || '')
            .toLowerCase()
            .includes(searchInput.toLowerCase());
        const normalizedStatus =
            ev.status === 'Pending Request' ? 'Pending review' : ev.status;
        const matchesStatus =
            appliedStatus === 'All statuses' || normalizedStatus === appliedStatus;
        return matchesSearch && matchesStatus;
    });

    const handleTriggerCancel = (ev) => {
        setCancellingEvent(ev);
        setCancelReason('Venue no longer available.');
    };

    const handleConfirmCancellation = () => {
        if (!cancellingEvent || !cancelReason.trim()) return;
        onConfirmCancel(cancellingEvent.id, cancelReason.trim());
        setCancellingEvent(null);
    };

    return (
        <div className="max-w-4xl">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        My organization’s events
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage listings submitted by {orgName}. You can only edit your own
                        organization’s events.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onOpenCreate}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#185C37] hover:bg-[#13492B] text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Create event
                </button>
            </div>

            {/* Stat Counters */}
            <div className="mt-7 grid grid-cols-3 gap-6 max-w-xl">
                <div>
                    <div className="text-2xl font-extrabold text-gray-900">
                        {orgEvents.length}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Total listings</div>
                </div>
                <div>
                    <div className="text-2xl font-extrabold text-gray-900">
                        {activeCount}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Active</div>
                </div>
                <div>
                    <div className="text-2xl font-extrabold text-gray-900">
                        {pendingCount}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Pending review</div>
                </div>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-7">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Search own events
                    </label>
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by title"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                    />
                </div>

                <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Status
                    </label>
                    <select
                        value={statusInput}
                        onChange={(e) => setStatusInput(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>All statuses</option>
                        <option>Active</option>
                        <option>Pending review</option>
                        <option>Cancelled</option>
                    </select>
                </div>

                <div className="sm:col-span-2">
                    <button
                        type="button"
                        onClick={() => setAppliedStatus(statusInput)}
                        className="w-full py-2.5 px-3 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-[#185C37] cursor-pointer"
                    >
                        Apply
                    </button>
                </div>
            </div>

            {/* Mobile cards */}
            <div className="mt-5 sm:hidden space-y-3">
                {filteredEvents.length === 0 ? (
                    <div className="border border-dashed border-gray-300 rounded-xl p-6 text-center text-xs text-gray-500">
                        No events match your filters.
                    </div>
                ) : (
                    filteredEvents.map((ev) => (
                        <div key={ev.id} className="border border-gray-200 rounded-xl p-4 bg-white">
                            <div className="flex items-start justify-between gap-3">
                                <div className="font-bold text-gray-900 text-sm">{ev.title}</div>
                                <StatusBadge status={ev.status} />
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                {ev.category} · {ev.venue}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                {ev.shortDate || ev.event_date || 'Date not set'}
                                {(ev.startTime || ev.endTime) && ' · '}
                                {ev.startTime}
                                {ev.endTime && ` – ${ev.endTime}`}
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onOpenEdit(ev)}
                                    className="flex-1 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 cursor-pointer"
                                >
                                    Edit
                                </button>
                                {ev.status !== 'Cancelled' && (
                                    <button
                                        type="button"
                                        onClick={() => handleTriggerCancel(ev)}
                                        className="flex-1 py-2 rounded-lg border border-red-200 text-xs font-semibold text-red-700 cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block mt-5 border-b border-gray-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[#F4F6F5] text-[11px] font-bold tracking-wider text-gray-500 uppercase">
                            <th className="py-3 px-4">Event</th>
                            <th className="py-3 px-4">Date / Time</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm">
                        {filteredEvents.map((ev) => (
                            <tr key={ev.id}>
                                <td className="py-4 px-4">
                                    <div className="font-bold text-gray-900">{ev.title}</div>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                        {ev.category} · {ev.venue}
                                    </div>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                    <div className="text-xs font-medium text-gray-800">
                                        {ev.shortDate}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                        {ev.startTime} – {ev.endTime}
                                    </div>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                    <StatusBadge status={ev.status} />
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => onOpenEdit(ev)}
                                            className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                                        >
                                            Edit
                                        </button>
                                        {ev.status !== 'Cancelled' && (
                                            <button
                                                type="button"
                                                onClick={() => handleTriggerCancel(ev)}
                                                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Inline Cancel Confirmation */}
            {cancellingEvent && (
                <div className="mt-7 pt-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                        <span className="w-4 h-4 rounded-full border border-red-700 text-red-700 text-[11px] flex items-center justify-center font-bold">
                            !
                        </span>
                        Cancel “{cancellingEvent.title}”?
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5">
                        This active listing will be marked Cancelled and kept visible with
                        its cancellation status. No change is applied until you confirm.
                    </p>

                    <div className="mt-4">
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Cancellation reason *
                        </label>
                        <input
                            type="text"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                        />
                    </div>

                    <div className="mt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setCancellingEvent(null)}
                            className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                        >
                            Keep event
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmCancellation}
                            className="px-4 py-2 rounded-lg bg-[#A8322D] hover:bg-[#8E2824] text-white text-xs font-semibold cursor-pointer"
                        >
                            Confirm cancellation
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* 2. CREATE / EDIT EVENT FORM VIEW */
export function CreateEditEventView({
    editingEvent,
    orgName = 'SITEs',
    onSubmitEvent,
    onDiscard,
}) {
    const [title, setTitle] = useState(
        editingEvent ? editingEvent.title : 'Web development workshop'
    );
    const [category, setCategory] = useState(
        editingEvent ? editingEvent.category : 'Academic'
    );
    const [shortDate, setShortDate] = useState(
        editingEvent ? editingEvent.shortDate : 'Oct 30, 2026'
    );
    const [startTime, setStartTime] = useState(
        editingEvent ? editingEvent.startTime : '9:00 AM'
    );
    const [endTime, setEndTime] = useState(
        editingEvent ? editingEvent.endTime : '12:00 PM'
    );
    const [venue, setVenue] = useState(
        editingEvent ? editingEvent.venue : 'CCIS Computer Laboratory 1'
    );
    const [description, setDescription] = useState(
        editingEvent
            ? editingEvent.description
            : 'Learn the foundations of HTML, CSS and responsive page layouts in a hands-on session led by SITEs facilitators. Open to CCIS students. Bring a notebook; laboratory computers will be available.'
    );
    const [contactPerson, setContactPerson] = useState(
        editingEvent ? editingEvent.contactPerson : 'Alex Ramos'
    );
    const [contactEmail, setContactEmail] = useState(
        editingEvent ? editingEvent.contactEmail : 'sites.ccis@example.edu'
    );

    const [showConnectionAlert, setShowConnectionAlert] = useState(true);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmitEvent({
            id: editingEvent ? editingEvent.id : Date.now(),
            title,
            subtitle: `${title} hosted by ${orgName}.`,
            category,
            organizer: orgName,
            status: 'Pending Request',
            submittedDate: 'Oct 11, 2026',
            month: 'OCT',
            day: shortDate.match(/\d+/)?.[0] || '30',
            weekday: 'Fri',
            fullDate: `Friday, ${shortDate}`,
            shortDate,
            startTime,
            endTime,
            venue,
            description,
            covers: ['Hands-on guided activities', 'Open Q&A with facilitators'],
            notes: 'Open to all CCIS students.',
            contactPerson,
            contactRole: 'Organization Admin',
            contactEmail,
            lastUpdated: 'October 11, 2026',
        });
    };

    return (
        <div className="max-w-4xl">
            <div className="text-xs font-semibold text-[#185C37]">
                My events / {editingEvent ? 'Edit listing' : 'New listing'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {editingEvent ? 'Edit event' : 'Create event'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
                Enter the event details, then submit your organization’s listing for
                review.
            </p>

            {showConnectionAlert && (
                <div className="mt-5 rounded-xl bg-[#FDF5E6] border border-[#F3DFB9] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <WifiOff className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                        <div>
                            <div className="text-xs font-bold text-amber-900">
                                Connection interrupted — your entries are still here.
                            </div>
                            <div className="text-xs text-amber-800 mt-0.5">
                                Nothing has been submitted. Reconnect, then retry without
                                retyping the form.
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowConnectionAlert(false)}
                        className="px-3.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-[#185C37] hover:bg-gray-50 cursor-pointer"
                    >
                        Retry connection
                    </button>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
                <div className="lg:col-span-8 space-y-5">
                    <div>
                        <h2 className="text-base font-bold text-gray-900">
                            Event information
                        </h2>
                        <p className="text-xs text-gray-400 mt-0.5">* Required fields</p>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Event title *
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Category *
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-900 focus:outline-none focus:border-[#185C37]"
                        >
                            <option value="Academic">Academic</option>
                            <option value="Sports">Sports</option>
                            <option value="Org-specific">Org-specific</option>
                            <option value="Social">Social</option>
                        </select>
                        <p className="text-[11px] text-gray-400 mt-1">
                            Academic · Sports · Org-specific · Social
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                Event date *
                            </label>
                            <input
                                type="text"
                                required
                                value={shortDate}
                                onChange={(e) => setShortDate(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                Start time *
                            </label>
                            <input
                                type="text"
                                required
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                End time *
                            </label>
                            <input
                                type="text"
                                required
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>
                    </div>

                    <p className="text-[11px] text-gray-400 -mt-2">
                        Friday · All times Philippine Standard Time (UTC+8)
                    </p>

                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Venue *
                        </label>
                        <input
                            type="text"
                            required
                            value={venue}
                            onChange={(e) => setVenue(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                            CSU Main Campus, Ampayon, Butuan City
                        </p>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Description *
                        </label>
                        <textarea
                            rows={4}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                        />
                    </div>

                    <div className="pt-3">
                        <h2 className="text-base font-bold text-gray-900">
                            Organizer details
                        </h2>
                        <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="font-bold text-gray-800">
                                Organization: {orgName}
                            </span>
                            <span className="text-gray-400 inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Assigned to your account
                            </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Contact person *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={contactPerson}
                                    onChange={(e) => setContactPerson(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Contact email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={contactEmail}
                                    onChange={(e) => setContactEmail(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                        </div>

                        <p className="text-[11px] text-gray-400 mt-2">
                            These details appear on the public listing after approval. Sample
                            contact address.
                        </p>
                    </div>

                    <div className="pt-3 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onDiscard}
                            className="px-4 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm font-semibold text-[#185C37] hover:bg-gray-50 cursor-pointer"
                        >
                            Discard changes
                        </button>
                        <button
                            type="submit"
                            className="px-5 py-2.5 rounded-lg bg-[#185C37] hover:bg-[#13492B] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                        >
                            <Send className="w-3.5 h-3.5" />
                            Submit for review
                        </button>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Before you submit
                        </h3>
                        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                            LSG Super Admins or authorized System Developers review submitted
                            listings before students can see them.
                        </p>

                        <div className="border-t border-gray-200 my-4" />

                        <div className="text-xs font-semibold text-gray-700">
                            Check your:
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs text-gray-600 list-disc pl-4">
                            <li>Event date and time</li>
                            <li>Campus venue</li>
                            <li>Clear, complete description</li>
                            <li>Organizer contact details</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-gray-900">Listing status</h3>
                        <div className="text-xs font-bold text-gray-800 mt-1.5">
                            {editingEvent ? editingEvent.status : 'Draft · Not submitted'}
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                            After submission, the listing becomes Pending review. Only
                            approved, active events can be saved by students.
                        </p>
                    </div>

                    <div className="border-t border-gray-200 pt-4 text-xs text-gray-500 leading-relaxed">
                        Editing an existing listing uses these same fields. Only events
                        owned by {orgName} are editable in your workspace.
                    </div>
                </div>
            </form>
        </div>
    );
}