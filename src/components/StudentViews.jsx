import React, { useState } from 'react';
import {
    Search,
    Bookmark,
    ArrowRight,
    ArrowLeft,
    Calendar as CalendarIcon,
    MapPin,
    List,
    ChevronLeft,
    ChevronRight,
    Compass,
} from 'lucide-react';

function StatusBadge({ status }) {
    if (status === 'Active') {
        return (
            <span className="bg-[#EAF4EE] text-[#185C37] text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Active
            </span>
        );
    }
    if (status === 'Cancelled') {
        return (
            <span className="bg-red-50 text-red-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                Cancelled
            </span>
        );
    }
    return (
        <span className="bg-amber-50 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded-md">
            {status}
        </span>
    );
}

/* 1. DISCOVER CCIS EVENTS VIEW */
export function DiscoverEventsView({
    events,
    savedIds,
    onToggleSave,
    onViewDetails,
    onSwitchToCalendar,
    isStudent = true,
}) {
    const [searchInput, setSearchInput] = useState('');
    const [categoryInput, setCategoryInput] = useState('All categories');
    const [orgInput, setOrgInput] = useState('All organizations');
    const [fromInput, setFromInput] = useState('Oct 1, 2026');
    const [toInput, setToInput] = useState('Oct 31, 2026');

    const [appliedFilters, setAppliedFilters] = useState({
        search: '',
        category: 'All categories',
        org: 'All organizations',
        from: 'Oct 1, 2026',
        to: 'Oct 31, 2026',
    });

    // Public student feed shows Active and Cancelled listings
    const publicEvents = events.filter(
        (e) => e.status === 'Active' || e.status === 'Cancelled'
    );

    const filteredEvents = publicEvents.filter((ev) => {
        const q = (searchInput || appliedFilters.search).toLowerCase();
        const matchesSearch =
            ev.title.toLowerCase().includes(q) ||
            ev.venue.toLowerCase().includes(q) ||
            ev.organizer.toLowerCase().includes(q);
        const matchesCat =
            appliedFilters.category === 'All categories' ||
            ev.category === appliedFilters.category;
        const matchesOrg =
            appliedFilters.org === 'All organizations' ||
            ev.organizer === appliedFilters.org;
        return matchesSearch && matchesCat && matchesOrg;
    });

    const handleApplyFilters = () => {
        setAppliedFilters({
            search: searchInput,
            category: categoryInput,
            org: orgInput,
            from: fromInput,
            to: toInput,
        });
    };

    const handleClearFilters = () => {
        setSearchInput('');
        setCategoryInput('All categories');
        setOrgInput('All organizations');
        setFromInput('Oct 1, 2026');
        setToInput('Oct 31, 2026');
        setAppliedFilters({
            search: '',
            category: 'All categories',
            org: 'All organizations',
            from: 'Oct 1, 2026',
            to: 'Oct 31, 2026',
        });
    };

    return (
        <div className="max-w-4xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Discover CCIS events
            </h1>
            <p className="text-sm text-gray-500 mt-1">
                Find your next learning session, campus activity or organization
                gathering.
            </p>

            {/* Search Bar */}
            <div className="mt-6 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search event titles, venues or organizers"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                />
            </div>

            {/* Filter Controls */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                <div className="lg:col-span-3">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Category
                    </label>
                    <select
                        value={categoryInput}
                        onChange={(e) => setCategoryInput(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>All categories</option>
                        <option>Academic</option>
                        <option>Sports</option>
                        <option>Org-specific</option>
                        <option>Social</option>
                    </select>
                </div>

                <div className="lg:col-span-3">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Organization
                    </label>
                    <select
                        value={orgInput}
                        onChange={(e) => setOrgInput(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>All organizations</option>
                        <option>SITEs</option>
                        <option>ISS</option>
                        <option>CSS</option>
                    </select>
                </div>

                <div className="lg:col-span-2">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        From
                    </label>
                    <select
                        value={fromInput}
                        onChange={(e) => setFromInput(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>Oct 1, 2026</option>
                        <option>Oct 15, 2026</option>
                    </select>
                </div>

                <div className="lg:col-span-2">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        To
                    </label>
                    <select
                        value={toInput}
                        onChange={(e) => setToInput(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>Oct 31, 2026</option>
                        <option>Nov 30, 2026</option>
                    </select>
                </div>

                <div className="lg:col-span-2">
                    <button
                        type="button"
                        onClick={handleApplyFilters}
                        className="w-full py-2.5 px-3 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-[#185C37] transition cursor-pointer"
                    >
                        Apply filters
                    </button>
                </div>
            </div>

            {/* Results Subheader & List/Calendar Switcher */}
            <div className="mt-7 flex items-center justify-between">
                <div className="text-sm font-bold text-gray-900">
                    {filteredEvents.length} events in October 2026
                </div>

                <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-white">
                    <button
                        type="button"
                        className="px-3 py-1 rounded-md text-xs font-semibold bg-[#EAF4EE] text-[#185C37] cursor-pointer"
                    >
                        List
                    </button>
                    <button
                        type="button"
                        onClick={onSwitchToCalendar}
                        className="px-3 py-1 rounded-md text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
                    >
                        Calendar
                    </button>
                </div>
            </div>

            {/* Event Rows */}
            <div className="mt-4 divide-y divide-gray-200 border-t border-b border-gray-200">
                {filteredEvents.map((ev) => {
                    const isSaved = savedIds.includes(ev.id);
                    const isCancelled = ev.status === 'Cancelled';

                    return (
                        <div
                            key={ev.id}
                            className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="flex items-start gap-4">
                                {/* Date Badge Box */}
                                <div className="w-14 h-16 rounded-xl bg-[#F4F6F5] flex flex-col items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold tracking-wider text-[#185C37] uppercase">
                                        {ev.month}
                                    </span>
                                    <span className="text-lg font-extrabold text-gray-900 leading-tight">
                                        {ev.day}
                                    </span>
                                    <span className="text-[11px] text-gray-500">{ev.weekday}</span>
                                </div>

                                {/* Main Event Info */}
                                <div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span>
                                            {ev.category} · {ev.organizer}
                                        </span>
                                        <StatusBadge status={ev.status} />
                                    </div>

                                    <h3
                                        onClick={() => onViewDetails(ev)}
                                        className="text-base font-bold text-gray-900 mt-1 hover:text-[#185C37] cursor-pointer"
                                    >
                                        {ev.title}
                                    </h3>

                                    <div className="text-xs text-gray-500 mt-1">
                                        {ev.startTime} – {ev.endTime} · {ev.venue}
                                    </div>

                                    {isCancelled && ev.cancelNote && (
                                        <div className="text-xs text-red-700 mt-1.5">
                                            {ev.cancelNote}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Actions */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 shrink-0">
                                {!isCancelled && isStudent && (
                                    <button
                                        type="button"
                                        onClick={() => onToggleSave(ev.id)}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${isSaved
                                            ? 'border border-gray-300 bg-white text-[#185C37] hover:bg-gray-50'
                                            : 'bg-[#185C37] text-white hover:bg-[#13492B]'
                                            }`}
                                    >
                                        <Bookmark className="w-3.5 h-3.5" />
                                        {isSaved ? 'Saved' : 'Save event'}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => onViewDetails(ev)}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#185C37] hover:underline cursor-pointer"
                                >
                                    View details <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Footer Summary */}
            <div className="mt-5 flex items-center justify-between text-xs text-gray-500">
                <span>
                    Showing all {filteredEvents.length} public listings · Sorted by event
                    date
                </span>
                <button
                    type="button"
                    onClick={handleClearFilters}
                    className="font-semibold text-[#185C37] hover:underline cursor-pointer"
                >
                    Clear filters
                </button>
            </div>
        </div>
    );
}

/* 2. COLLEGE CALENDAR VIEW */
export function CalendarView({
    events,
    onViewDetails,
    onSwitchToList,
}) {
    const [categoryFilter, setCategoryFilter] = useState('All categories');
    const [orgFilter, setOrgFilter] = useState('All organizations');
    const [selectedDay, setSelectedDay] = useState(14);

    const publicEvents = events.filter((ev) => {
        if (ev.status !== 'Active' && ev.status !== 'Cancelled') return false;
        const catOk =
            categoryFilter === 'All categories' || ev.category === categoryFilter;
        const orgOk = orgFilter === 'All organizations' || ev.organizer === orgFilter;
        return catOk && orgOk;
    });

    // October 2026 starts on Thursday (Sep 28, 29, 30 lead-in)
    const calendarCells = [
        { day: 28, muted: true },
        { day: 29, muted: true },
        { day: 30, muted: true },
        ...Array.from({ length: 31 }, (_, i) => ({ day: i + 1, muted: false })),
        ...Array.from({ length: 8 }, (_, i) => ({ day: i + 1, muted: true })),
    ];

    const getEventsForDay = (dayNum, isMuted) => {
        if (isMuted) return [];
        return publicEvents.filter((ev) => Number(ev.day) === dayNum);
    };

    const selectedDayEvents = getEventsForDay(selectedDay, false);
    const previewEvent =
        selectedDayEvents[0] ||
        publicEvents.find((e) => Number(e.day) === 14) ||
        publicEvents[0];

    return (
        <div className="max-w-4xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                College calendar
            </h1>
            <p className="text-sm text-gray-500 mt-1">
                A month-at-a-glance view of public CCIS event listings.
            </p>

            {/* Filter Bar */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Category
                    </label>
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>All categories</option>
                        <option>Academic</option>
                        <option>Sports</option>
                        <option>Org-specific</option>
                        <option>Social</option>
                    </select>
                </div>

                <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Organization
                    </label>
                    <select
                        value={orgFilter}
                        onChange={(e) => setOrgFilter(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                    >
                        <option>All organizations</option>
                        <option>SITEs</option>
                        <option>ISS</option>
                        <option>CSS</option>
                    </select>
                </div>

                <div className="sm:col-span-2">
                    <button
                        type="button"
                        className="w-full py-2.5 px-3 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#185C37] cursor-pointer"
                    >
                        Apply filters
                    </button>
                </div>

                <div className="sm:col-span-2">
                    <button
                        type="button"
                        onClick={onSwitchToList}
                        className="w-full py-2.5 px-3 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-gray-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                        <List className="w-3.5 h-3.5" /> List view
                    </button>
                </div>
            </div>

            {/* Month Header */}
            <div className="mt-7 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <ChevronLeft className="w-4 h-4 text-gray-500 cursor-pointer" />
                    <span className="text-lg font-bold text-gray-900">October 2026</span>
                    <ChevronRight className="w-4 h-4 text-gray-500 cursor-pointer" />
                </div>

                <button
                    type="button"
                    onClick={() => setSelectedDay(11)}
                    className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                >
                    Today · Oct 11
                </button>
            </div>

            {/* Calendar Grid */}
            <div className="mt-4 border border-gray-200 rounded-xl overflow-hidden">
                <div className="grid grid-cols-7 bg-[#F4F6F5] border-b border-gray-200 text-center text-xs font-semibold text-gray-600 py-2.5">
                    <div>Mon</div>
                    <div>Tue</div>
                    <div>Wed</div>
                    <div>Thu</div>
                    <div>Fri</div>
                    <div>Sat</div>
                    <div>Sun</div>
                </div>

                <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
                    {calendarCells.map((cell, idx) => {
                        const dayEvents = getEventsForDay(cell.day, cell.muted);
                        const isSelected = !cell.muted && selectedDay === cell.day;
                        const isToday = !cell.muted && cell.day === 11;

                        return (
                            <div
                                key={idx}
                                onClick={() => !cell.muted && setSelectedDay(cell.day)}
                                className={`min-h-[88px] sm:min-h-[100px] p-2 transition cursor-pointer ${cell.muted ? 'bg-gray-50/70 text-gray-400' : 'bg-white'
                                    } ${isSelected
                                        ? 'ring-2 ring-inset ring-[#185C37] bg-[#F4F9F6]'
                                        : ''
                                    }`}
                            >
                                <div
                                    className={`text-xs font-semibold ${isToday ? 'text-[#185C37]' : ''
                                        }`}
                                >
                                    {cell.day}
                                    {isToday && ' · Today'}
                                </div>

                                <div className="mt-1.5 space-y-1">
                                    {dayEvents.map((ev) => {
                                        const cancelled = ev.status === 'Cancelled';
                                        return (
                                            <div
                                                key={ev.id}
                                                className={`rounded-md px-2 py-1 text-[11px] leading-tight ${cancelled
                                                    ? 'bg-red-50 text-red-700'
                                                    : 'bg-[#EAF4EE] text-[#185C37]'
                                                    }`}
                                            >
                                                <div className="font-semibold truncate">
                                                    {ev.title.split(':')[0]}
                                                </div>
                                                <div className="text-[10px] opacity-80 mt-0.5">
                                                    {cancelled ? 'Cancelled' : ev.startTime}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Selected Day Footer Bar */}
            {previewEvent && (
                <div className="mt-6 pt-5 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div className="text-[11px] font-bold tracking-wider text-[#185C37] uppercase">
                            {previewEvent.fullDate.replace(', 2026', '')}
                        </div>
                        <div className="text-base font-bold text-gray-900 mt-0.5">
                            {previewEvent.title}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                            {previewEvent.startTime} – {previewEvent.endTime} ·{' '}
                            {previewEvent.venue} · {previewEvent.organizer}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <StatusBadge status={previewEvent.status} />
                        <button
                            type="button"
                            onClick={() => onViewDetails(previewEvent)}
                            className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                        >
                            View details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* 3. SAVED EVENTS VIEW */
export function SavedEventsView({
    events,
    savedIds,
    onToggleSave,
    onViewDetails,
    onSwitchToDiscover,
}) {
    const savedEvents = events.filter((ev) => savedIds.includes(ev.id));

    return (
        <div className="max-w-4xl">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Saved events
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Your personal list of events to come back to.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onSwitchToDiscover}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-xs sm:text-sm font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                >
                    <Compass className="w-4 h-4 text-[#185C37]" />
                    Discover events
                </button>
            </div>

            {/* Info Banner */}
            <div className="mt-6 rounded-xl bg-[#EAF4EE] px-4 py-3.5 flex items-center gap-2.5 text-xs text-[#185C37] font-medium">
                <Bookmark className="w-4 h-4 shrink-0" />
                <span>
                    {savedEvents.length} saved events · Bookmarks are private to your
                    account. Saving an event does not register attendance.
                </span>
            </div>

            <div className="mt-6 flex items-center justify-between">
                <h2 className="text-sm font-bold text-gray-900">Upcoming in October</h2>
                <span className="text-xs text-gray-500">Soonest first</span>
            </div>

            {savedEvents.length === 0 ? (
                <div className="mt-4 border border-dashed border-gray-300 rounded-xl p-8 text-center text-sm text-gray-500">
                    You haven’t saved any events yet. Browse Discover events to bookmark
                    sessions.
                </div>
            ) : (
                <div className="mt-3 divide-y divide-gray-200 border-t border-b border-gray-200">
                    {savedEvents.map((ev) => (
                        <div
                            key={ev.id}
                            className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-14 h-16 rounded-xl bg-[#F4F6F5] flex flex-col items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold tracking-wider text-[#185C37] uppercase">
                                        {ev.month}
                                    </span>
                                    <span className="text-lg font-extrabold text-gray-900 leading-tight">
                                        {ev.day}
                                    </span>
                                    <span className="text-[11px] text-gray-500">{ev.weekday}</span>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span>
                                            {ev.category} · {ev.organizer}
                                        </span>
                                        <StatusBadge status={ev.status} />
                                    </div>
                                    <h3
                                        onClick={() => onViewDetails(ev)}
                                        className="text-base font-bold text-gray-900 mt-1 hover:text-[#185C37] cursor-pointer"
                                    >
                                        {ev.title}
                                    </h3>
                                    <div className="text-xs text-gray-500 mt-1">
                                        {ev.startTime} – {ev.endTime} · {ev.venue}
                                    </div>
                                </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => onToggleSave(ev.id)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-[#185C37] hover:bg-gray-50 cursor-pointer"
                                >
                                    <Bookmark className="w-3.5 h-3.5" />
                                    Remove
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onViewDetails(ev)}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#185C37] hover:underline cursor-pointer"
                                >
                                    View details <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-6">
                <div className="text-xs font-bold text-gray-800">
                    Keeping your list up to date
                </div>
                <p className="text-xs text-gray-500 mt-1">
                    Use Remove to take an event out of this list. Open its details to
                    check the latest schedule or organizer information.
                </p>
            </div>
        </div>
    );
}

/* 4. EVENT DETAILS VIEW */
export function EventDetailsView({
    event,
    isSaved,
    onToggleSave,
    onBack,
    isStudent = true,
}) {
    if (!event) return null;

    return (
        <div className="max-w-4xl">
            <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#185C37] hover:underline cursor-pointer"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to events
            </button>

            <div className="mt-4 flex items-center gap-2.5 text-xs text-gray-500">
                <StatusBadge status={event.status} />
                <span>
                    {event.category} · Organized by {event.organizer}
                </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                {event.title}
            </h1>
            <p className="text-sm text-gray-600 mt-2">{event.subtitle}</p>

            {/* Two-Column Body */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Left Description Column */}
                <div className="lg:col-span-7">
                    <h2 className="text-base font-bold text-gray-900">
                        About this event
                    </h2>
                    <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                        {event.description}
                    </p>

                    {event.covers && event.covers.length > 0 && (
                        <>
                            <h3 className="text-sm font-bold text-gray-900 mt-6">
                                What we’ll cover
                            </h3>
                            <ul className="mt-2.5 space-y-2 text-sm text-gray-600 list-disc pl-5">
                                {event.covers.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>
                        </>
                    )}

                    <div className="border-t border-gray-200 my-6" />

                    <p className="text-xs text-gray-500 leading-relaxed">{event.notes}</p>

                    {/* Organizer Details */}
                    <h2 className="text-base font-bold text-gray-900 mt-8">
                        Organizer details
                    </h2>
                    <div className="mt-3 flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#EAF4EE] text-[#185C37] font-bold text-xs flex items-center justify-center shrink-0">
                            {event.organizer}
                        </div>
                        <div>
                            <div className="text-sm font-bold text-gray-900">
                                {event.organizer}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                                {event.contactPerson} · {event.contactRole}
                            </div>
                            <div className="text-xs text-[#185C37] mt-0.5">
                                {event.contactEmail}
                            </div>
                        </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-4">
                        For event questions, contact the organizer. Contact details are
                        illustrative.
                    </p>
                </div>

                {/* Right When & Where Sidebar */}
                <div className="lg:col-span-5">
                    <h2 className="text-base font-bold text-gray-900">When & where</h2>

                    <div className="mt-4 space-y-4">
                        <div className="flex items-start gap-3">
                            <CalendarIcon className="w-4 h-4 text-[#185C37] shrink-0 mt-0.5" />
                            <div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {event.fullDate}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    {event.startTime} – {event.endTime} · PhST
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <MapPin className="w-4 h-4 text-[#185C37] shrink-0 mt-0.5" />
                            <div>
                                <div className="text-sm font-semibold text-gray-900">
                                    {event.venue}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    CSU Main Campus, Ampayon
                                    <br />
                                    Butuan City
                                </div>
                            </div>
                        </div>
                    </div>

                    {isStudent && event.status === 'Active' && (
                        <div className="mt-6">
                            <button
                                type="button"
                                onClick={() => onToggleSave(event.id)}
                                className={`w-full py-3 px-4 rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer ${isSaved
                                    ? 'bg-[#185C37] text-white hover:bg-[#13492B]'
                                    : 'border border-[#185C37] text-[#185C37] hover:bg-[#EAF4EE]'
                                    }`}
                            >
                                <Bookmark className="w-4 h-4" />
                                {isSaved ? 'Saved to your list' : 'Save event'}
                            </button>
                            <p className="text-xs text-gray-500 text-center mt-2.5 leading-relaxed">
                                Saving keeps this event in your personal list. It does not
                                register attendance.
                            </p>
                        </div>
                    )}

                    <div className="border-t border-gray-200 my-6" />

                    <div className="text-xs text-gray-500 space-y-1">
                        <div>Last updated {event.lastUpdated}</div>
                        <div>Illustrative campus event</div>
                    </div>
                </div>
            </div>
        </div>
    );
}