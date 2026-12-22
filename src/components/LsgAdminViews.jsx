import React, { useState } from 'react';
import { Check, ShieldCheck, Search, ArrowRight } from 'lucide-react';

/* 1. LSG EVENT MODERATION PANEL */
export function LsgModerationView({
    events,
    moderationRecords,
    onApproveEvent,
    onRemoveEvent,
    onSwitchToAllListings,
}) {
    const [orgFilter, setOrgFilter] = useState('All organizations');
    const [removalReason, setRemovalReason] = useState(
        'Duplicate listing; organizer already submitted this session.'
    );

    const pendingEvents = events.filter((ev) => {
        if (ev.status !== 'Pending Request') return false;
        if (orgFilter === 'All organizations') return true;
        return ev.organizer === orgFilter;
    });

    const activeCount = events.filter((e) => e.status === 'Active').length;
    const cancelledCount = events.filter((e) => e.status === 'Cancelled').length;

    const [selectedId, setSelectedId] = useState(pendingEvents[0]?.id || null);

    const selectedEvent =
        pendingEvents.find((e) => e.id === selectedId) || pendingEvents[0] || null;

    const handleConfirmRemoval = () => {
        if (!selectedEvent || !removalReason.trim()) return;
        onRemoveEvent(selectedEvent.id, removalReason.trim());
        setRemovalReason('');
    };

    return (
        <div className="max-w-5xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Event moderation
            </h1>
            <p className="text-sm text-gray-500 mt-1">
                Review submissions across SITEs, ISS and CSS. Every review and removal
                is recorded.
            </p>

            {/* Top 3 Summary Cards */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-gray-200 rounded-xl p-4 bg-white">
                    <div className="text-2xl font-extrabold text-gray-900">
                        {pendingEvents.length}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Pending review</div>
                </div>
                <div className="border border-gray-200 rounded-xl p-4 bg-white">
                    <div className="text-2xl font-extrabold text-gray-900">
                        {activeCount}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Active listings</div>
                </div>
                <div className="border border-gray-200 rounded-xl p-4 bg-white">
                    <div className="text-2xl font-extrabold text-gray-900">
                        {cancelledCount}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Cancelled listing</div>
                </div>
            </div>

            {/* Main Two-Column Moderation Workspace */}
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                {/* Left Queue Column */}
                <div className="lg:col-span-6">
                    <div className="flex items-center gap-5 border-b border-gray-200 pb-2.5 text-xs overflow-x-auto whitespace-nowrap">
                        <span className="font-bold text-[#185C37] shrink-0">
                            Pending review ({pendingEvents.length})
                        </span>
                        <button
                            type="button"
                            onClick={onSwitchToAllListings}
                            className="text-gray-500 hover:text-gray-900 cursor-pointer shrink-0"
                        >
                            All listings ({events.length})
                        </button>
                    </div>

                    <div className="mt-4">
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Filter by organization
                        </label>
                        <select
                            value={orgFilter}
                            onChange={(e) => setOrgFilter(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-[#185C37]"
                        >
                            <option>All organizations</option>
                            <option>SITEs</option>
                            <option>ISS</option>
                            <option>CSS</option>
                        </select>
                    </div>

                    {/* Pending Submission Cards */}
                    <div className="mt-4 space-y-3">
                        {pendingEvents.length === 0 ? (
                            <div className="border border-dashed border-gray-300 rounded-xl p-6 text-center text-xs text-gray-500">
                                No pending event submissions to review.
                            </div>
                        ) : (
                            pendingEvents.map((ev) => {
                                const isSelected = selectedEvent?.id === ev.id;
                                return (
                                    <div
                                        key={ev.id}
                                        onClick={() => {
                                            setSelectedId(ev.id);
                                            if (window.innerWidth < 1024) {
                                                requestAnimationFrame(() => {
                                                    document
                                                        .getElementById('review-card')
                                                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                                });
                                            }
                                        }}
                                        className={`rounded-xl border p-4 transition cursor-pointer ${isSelected
                                            ? 'border-[#185C37] bg-[#F4F9F6]'
                                            : 'border-gray-200 bg-white hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-gray-500">
                                                {ev.organizer} · {ev.category}
                                            </span>
                                            <span className="bg-amber-50 text-amber-800 font-semibold px-2.5 py-0.5 rounded-md shrink-0">
                                                Pending Request
                                            </span>
                                        </div>

                                        <div className="text-base font-bold text-gray-900 mt-1.5">
                                            {ev.title}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            {ev.weekday}
                                            {(ev.shortDate || ev.event_date) &&
                                                `, ${(ev.shortDate || ev.event_date).replace(', 2026', '')}`}
                                            {(ev.startTime || ev.endTime) && ' · '}
                                            {ev.startTime}
                                            {ev.endTime && ` – ${ev.endTime}`}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            {ev.venue}
                                        </div>

                                        <div className="mt-3 flex items-center justify-between text-xs">
                                            <span className="text-gray-400">
                                                Submitted {ev.submittedDate || ev.submitted_at || 'Oct 10, 2026'}
                                            </span>
                                            <span className="font-semibold text-[#185C37] inline-flex items-center gap-1">
                                                {isSelected ? (
                                                    'Selected for review'
                                                ) : (
                                                    <>
                                                        Review <ArrowRight className="w-3.5 h-3.5" />
                                                    </>
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="mt-5 flex items-start gap-2.5 text-xs text-gray-500">
                        <ShieldCheck className="w-4 h-4 text-[#185C37] shrink-0 mt-0.5" />
                        <span>
                            Moderation is restricted to LSG Super Admins and authorized System
                            Developers.
                        </span>
                    </div>
                </div>

                {/* Right Review & Action Card */}
                <div id="review-card" className="lg:col-span-6">
                    {selectedEvent ? (
                        <div className="border border-gray-200 rounded-xl p-5 bg-white">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-900">
                                    Review listing
                                </span>
                                <span className="bg-amber-50 text-amber-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                                    Pending review
                                </span>
                            </div>

                            <h2 className="text-xl font-bold text-gray-900 mt-2">
                                {selectedEvent.title}
                            </h2>
                            <div className="text-xs text-gray-500 mt-1 space-y-0.5">
                                <div>
                                    {selectedEvent.category} · {selectedEvent.organizer}
                                </div>
                                <div>
                                    {selectedEvent.fullDate || selectedEvent.event_date}
                                    {(selectedEvent.startTime || selectedEvent.endTime) && ' · '}
                                    {selectedEvent.startTime}
                                    {selectedEvent.endTime && ` – ${selectedEvent.endTime}`}
                                </div>
                                <div>{selectedEvent.venue}</div>
                            </div>

                            <p className="text-xs text-gray-600 mt-4 leading-relaxed">
                                {selectedEvent.description}
                            </p>

                            <div className="text-xs text-gray-500 mt-4">
                                <div>
                                    Organizer: {selectedEvent.organizer} ·{' '}
                                    {selectedEvent.contactPerson || selectedEvent.contact_person}
                                </div>
                                <div>{selectedEvent.contactEmail || selectedEvent.contact_email} · Sample contact</div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="button"
                                    onClick={() => onApproveEvent(selectedEvent.id)}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-[#EAF4EE] text-xs font-semibold text-[#185C37] cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    Approve listing
                                </button>
                            </div>

                            <div className="border-t border-gray-200 my-5" />

                            {/* Removal Form */}
                            <div>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-red-700">
                                    <span className="w-4 h-4 rounded-full border border-red-700 text-[10px] flex items-center justify-center">
                                        !
                                    </span>
                                    Remove this listing?
                                </div>
                                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                                    The listing will be removed from browsing. Its review record,
                                    reason and reviewer details will be retained. No action has
                                    been applied yet.
                                </p>

                                <div className="mt-3">
                                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                        Removal reason *
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={removalReason}
                                        onChange={(e) => setRemovalReason(e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs text-gray-900 focus:outline-none focus:border-[#185C37]"
                                    />
                                </div>

                                <div className="mt-3 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleConfirmRemoval}
                                        className="px-4 py-2 rounded-lg bg-[#A8322D] hover:bg-[#8E2824] text-white text-xs font-semibold cursor-pointer"
                                    >
                                        Confirm removal
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="border border-gray-200 rounded-xl p-8 text-center text-xs text-gray-500">
                            Select a pending listing on the left to review or moderate.
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Moderation Records */}
            <div className="mt-8 border border-gray-200 rounded-xl p-5 bg-white">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">
                        Recent moderation records
                    </h3>
                    <span className="text-xs text-gray-400">
                        Review and removal history
                    </span>
                </div>

                <div className="mt-4 divide-y divide-gray-200">
                    {moderationRecords.map((rec) => (
                        <div
                            key={rec.id}
                            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-8">
                                <div className="text-xs text-gray-400 sm:w-32 shrink-0">
                                    {rec.timestamp}
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-gray-900">
                                        {rec.eventTitle}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                        {rec.reviewer}
                                    </div>
                                    <div className="text-xs text-gray-500">{rec.reason}</div>
                                </div>
                            </div>

                            <span
                                className={`self-start sm:self-center text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${rec.action === 'Approved'
                                    ? 'bg-[#EAF4EE] text-[#185C37]'
                                    : 'bg-red-50 text-red-700'
                                    }`}
                            >
                                {rec.action}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* 2. LSG ALL LISTINGS VIEW */
export function LsgAllListingsView({
    events,
    onApproveEvent,
    onRemoveEvent,
    onViewDetails,
    onGoToModeration,
}) {
    const [searchInput, setSearchInput] = useState('');
    const [orgFilter, setOrgFilter] = useState('All organizations');
    const [statusFilter, setStatusFilter] = useState('All statuses');

    const getDisplayStatus = (status) =>
        status === 'Active' ? 'Ongoing' : status;

    const filteredEvents = events.filter((ev) => {
        const matchesSearch = (ev.title || '')
            .toLowerCase()
            .includes(searchInput.toLowerCase());
        const matchesOrg =
            orgFilter === 'All organizations' || ev.organizer === orgFilter;
        const displayStatus = getDisplayStatus(ev.status);
        const matchesStatus =
            statusFilter === 'All statuses' || displayStatus === statusFilter;
        return matchesSearch && matchesOrg && matchesStatus;
    });

    const statusTabs = [
        { key: 'All statuses', label: `All statuses (${events.length})` },
        {
            key: 'Ongoing',
            label: `Ongoing (${events.filter((e) => e.status === 'Active').length})`,
        },
        {
            key: 'Finished',
            label: `Finished (${events.filter((e) => e.status === 'Finished').length})`,
        },
        {
            key: 'Removed',
            label: `Removed (${events.filter((e) => e.status === 'Removed').length})`,
        },
        {
            key: 'Pending Request',
            label: `Pending Request (${events.filter((e) => e.status === 'Pending Request').length
                })`,
        },
        {
            key: 'Cancelled',
            label: `Cancelled (${events.filter((e) => e.status === 'Cancelled').length
                })`,
        },
    ];

    const badgeStyle = (displayStatus) => {
        if (displayStatus === 'Ongoing') return 'bg-[#EAF4EE] text-[#185C37]';
        if (displayStatus === 'Pending Request')
            return 'bg-amber-50 text-amber-800';
        if (displayStatus === 'Removed') return 'bg-red-50 text-red-700';
        return 'bg-gray-100 text-gray-600';
    };

    return (
        <div className="max-w-5xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                All Listings
            </h1>
            <p className="text-sm text-gray-500 mt-1">
                View events across SITEs, ISS and CSS. Review requests and keep past
                records in one place.
            </p>

            <div className="mt-5">
                <div className="text-xs font-bold text-gray-900">
                    {filteredEvents.length} displayed rows
                </div>
            </div>

            {/* Search & Organization Filter */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-7">
                    <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                        Search events
                    </label>
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by event title"
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                        />
                    </div>
                </div>

                <div className="sm:col-span-3">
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
                        className="w-full py-2.5 px-3 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-[#185C37] cursor-pointer"
                    >
                        Apply
                    </button>
                </div>
            </div>

            {/* Event Status Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-gray-800 mr-1">Event Status</span>
                {statusTabs.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => setStatusFilter(tab.key)}
                        className={`px-3 py-1.5 rounded-md transition cursor-pointer ${statusFilter === tab.key
                            ? 'bg-[#EAF4EE] text-[#185C37] font-semibold'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <p className="text-[11px] text-gray-400 mt-3">
                Ongoing = approved/active, including upcoming events. Pending Request =
                awaiting moderation review.
            </p>

            {/* Mobile cards */}
            <div className="mt-4 sm:hidden space-y-3">
                {filteredEvents.length === 0 ? (
                    <div className="border border-dashed border-gray-300 rounded-xl p-6 text-center text-xs text-gray-500">
                        No listings match your filters.
                    </div>
                ) : (
                    filteredEvents.map((ev) => {
                        const displayStatus = getDisplayStatus(ev.status);
                        return (
                            <div key={ev.id} className="border border-gray-200 rounded-xl p-4 bg-white">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="font-bold text-gray-900 text-sm">{ev.title}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">{ev.venue}</div>
                                        {ev.cancelNote && (
                                            <div className="text-xs text-gray-400 mt-0.5">{ev.cancelNote}</div>
                                        )}
                                    </div>
                                    <span
                                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md shrink-0 ${badgeStyle(displayStatus)}`}
                                    >
                                        {displayStatus}
                                    </span>
                                </div>

                                <div className="text-xs text-gray-500 mt-2">
                                    <div className="font-medium text-gray-800">
                                        {ev.organizer}
                                        {ev.category && ev.category !== 'Not recorded' ? ` · ${ev.category}` : ''}
                                    </div>
                                    <div className="mt-0.5">
                                        {ev.shortDate || ev.event_date || 'Date not set'}
                                        {ev.startTime ? ` · ${ev.startTime}–${ev.endTime}` : ' · Archived record'}
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    {ev.status === 'Pending Request' ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={onGoToModeration}
                                                className="flex-1 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-[#185C37] cursor-pointer"
                                            >
                                                Review
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onApproveEvent(ev.id)}
                                                className="flex-1 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-800 cursor-pointer"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveEvent(ev.id, 'Removed from All Listings.')}
                                                className="flex-1 py-2 rounded-lg border border-red-200 text-xs font-semibold text-red-700 cursor-pointer"
                                            >
                                                Remove
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => onViewDetails(ev)}
                                                className="flex-1 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-[#185C37] cursor-pointer"
                                            >
                                                View record
                                            </button>
                                            {ev.status === 'Active' && (
                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveEvent(ev.id, 'Removed by LSG Super Admin.')}
                                                    className="flex-1 py-2 rounded-lg border border-red-200 text-xs font-semibold text-red-700 cursor-pointer"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block mt-4 border-b border-gray-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[#F4F6F5] text-[11px] font-bold tracking-wider text-gray-500 uppercase">
                            <th className="py-3 px-4">Event Title / Venue</th>
                            <th className="py-3 px-4">Org.</th>
                            <th className="py-3 px-4">Schedule</th>
                            <th className="py-3 px-4">Event Status</th>
                            <th className="py-3 px-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm">
                        {filteredEvents.map((ev) => {
                            const displayStatus = getDisplayStatus(ev.status);
                            return (
                                <tr key={ev.id}>
                                    <td className="py-4 px-4">
                                        <div className="font-bold text-gray-900">{ev.title}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            {ev.venue}
                                        </div>
                                        {ev.cancelNote && (
                                            <div className="text-xs text-gray-400 mt-0.5">
                                                {ev.cancelNote}
                                            </div>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <div className="text-xs font-medium text-gray-800">
                                            {ev.organizer}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {ev.category !== 'Not recorded' ? ev.category : ''}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <div className="text-xs font-medium text-gray-800">
                                            {ev.shortDate}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {ev.startTime
                                                ? `${ev.startTime}–${ev.endTime}`
                                                : 'Archived record'}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <span
                                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${badgeStyle(
                                                displayStatus
                                            )}`}
                                        >
                                            {displayStatus}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <div className="flex flex-col items-start gap-1.5 text-xs">
                                            {ev.status === 'Pending Request' ? (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={onGoToModeration}
                                                            className="font-semibold text-[#185C37] hover:underline cursor-pointer"
                                                        >
                                                            Review
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onApproveEvent(ev.id)}
                                                            className="px-2.5 py-0.5 rounded border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                                                        >
                                                            Approve
                                                        </button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onRemoveEvent(ev.id, 'Removed from All Listings.')
                                                        }
                                                        className="font-semibold text-red-700 hover:underline cursor-pointer"
                                                    >
                                                        Remove
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => onViewDetails(ev)}
                                                        className="font-semibold text-[#185C37] hover:underline cursor-pointer"
                                                    >
                                                        View record
                                                    </button>
                                                    {ev.status === 'Active' && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onRemoveEvent(
                                                                    ev.id,
                                                                    'Removed by LSG Super Admin.'
                                                                )
                                                            }
                                                            className="font-semibold text-red-700 hover:underline cursor-pointer"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}