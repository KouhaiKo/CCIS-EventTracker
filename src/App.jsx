import React, { useState, useEffect } from 'react';
import { apiFetch, setToken } from './lib/api';
import { normalizeEvent } from './lib/normalize';
import {
  INITIAL_EVENTS,
  INITIAL_MODERATION_RECORDS,
} from './data/mockData';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import AccountModal from './components/AccountModal';
import { LoginView, RegisterView } from './components/AuthViews';
import {
  DiscoverEventsView,
  CalendarView,
  SavedEventsView,
  EventDetailsView,
} from './components/StudentViews';
import {
  OrgEventsView,
  CreateEditEventView,
} from './components/OrgAdminViews';
import {
  LsgModerationView,
  LsgAllListingsView,
} from './components/LsgAdminViews';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'register'
  const [authError, setAuthError] = useState('');
  const [activePage, setActivePage] = useState('discover');
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [events, setEvents] = useState(INITIAL_EVENTS.map(normalizeEvent));
  const [savedIds, setSavedIds] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [moderationRecords, setModerationRecords] = useState(
    INITIAL_MODERATION_RECORDS
  );
  const [toast, setToast] = useState('');

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await apiFetch('/events');
        setEvents(data.map(normalizeEvent));
      } catch (err) {
        console.error('Failed to load events:', err.message);
      }
    }
    loadEvents();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Auth Handlers
  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setActivePage(profile.defaultPage || 'discover');
    showToast(
      `Signed in as ${profile.name || profile.full_name} (${profile.roleLabel || profile.role
      })`
    );
  };

  const handleLogin = async (email, password, role) => {
    setAuthError('');
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role }),
      });
      setToken(data.token);
      const fullName = data.user.full_name || data.user.name || '';
      const initials = fullName
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      const orgName = data.user.org_name || data.user.orgName || undefined;
      const workspaceLabel =
        data.user.role === 'ORG_ADMIN'
          ? `${orgName || 'ORG'} WORKSPACE`
          : data.user.role === 'LSG_ADMIN'
            ? 'COLLEGE ADMINISTRATION'
            : 'STUDENT WORKSPACE';

      handleLoginSuccess({
        ...data.user,
        name: fullName,
        initials,
        roleLabel: data.user.role,
        orgName,
        workspaceLabel,
        defaultPage:
          data.user.role === 'LSG_ADMIN'
            ? 'lsg-moderation'
            : data.user.role === 'ORG_ADMIN'
              ? 'org-events'
              : 'discover',
      });
    } catch (err) {
      const message =
        err.message === 'Invalid credentials.'
          ? 'Incorrect email or password.'
          : err.message || 'Incorrect email or password.';
      setAuthError(message);
      showToast(message);
    }
  };

  const handleRegister = async ({
    email,
    password,
    fullName,
    studentNumber,
    program,
  }) => {
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          fullName,
          studentNumber,
          program,
        }),
      });
      setToken(data.token);
      const name = data.user.full_name || data.user.name || '';
      const initials = name
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      handleLoginSuccess({
        ...data.user,
        name,
        initials,
        roleLabel: data.user.role,
        orgName: data.user.org_name || data.user.orgName || undefined,
        workspaceLabel: 'STUDENT WORKSPACE',
        defaultPage: 'discover',
      });
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSignOut = () => {
    setToken(null);
    setCurrentUser(null);
    setAuthScreen('login');
    setIsAccountModalOpen(false);
    showToast('Signed out.');
  };

  // Student Bookmark Toggle
  const handleToggleSave = (eventId) => {
    const currentlySaved = savedIds.includes(eventId);
    setSavedIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
    showToast(
      currentlySaved
        ? 'Removed from saved events.'
        : 'Saved to your personal list.'
    );
  };

  // Open Event Details
  const handleViewDetails = (event) => {
    setSelectedEvent(event);
    setActivePage('details');
  };

  // Org Admin Create / Edit / Cancel
  const handleSubmitOrgEvent = async (submittedEvent) => {
    try {
      const saved = normalizeEvent(
        await apiFetch('/events', {
          method: 'POST',
          body: JSON.stringify({
            title: submittedEvent.title,
            subtitle: submittedEvent.subtitle || '',
            category: submittedEvent.category,
            eventDate:
              submittedEvent.date ||
              submittedEvent.eventDate ||
              submittedEvent.event_date,
            startTime: submittedEvent.startTime || submittedEvent.start_time,
            endTime: submittedEvent.endTime || submittedEvent.end_time,
            venue: submittedEvent.venue,
            description: submittedEvent.description,
            notes: submittedEvent.notes || '',
            contactPerson:
              submittedEvent.contactPerson ||
              submittedEvent.contact_person ||
              currentUser?.name ||
              '',
            contactRole:
              submittedEvent.contactRole ||
              submittedEvent.contact_role ||
              'Organization Admin',
            contactEmail:
              submittedEvent.contactEmail ||
              submittedEvent.contact_email ||
              currentUser?.email ||
              '',
          }),
        })
      );

      setEvents((prev) => {
        const exists = prev.some((e) => e.id === saved.id);
        if (exists) {
          return prev.map((e) => (e.id === saved.id ? saved : e));
        }
        return [saved, ...prev];
      });
      setEditingEvent(null);
      setActivePage('org-events');
      showToast('Listing submitted for LSG Super Admin review.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCancelOrgEvent = (eventId, reason) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
            ...ev,
            status: 'Cancelled',
            cancelNote: `Cancelled by organizer · ${reason}`,
          }
          : ev
      )
    );
    showToast('Event marked as Cancelled.');
  };

  // LSG Super Admin Approve / Remove
  const handleApproveEvent = async (eventId) => {
    try {
      const updated = normalizeEvent(
        await apiFetch(`/events/${eventId}/moderate`, {
          method: 'PATCH',
          body: JSON.stringify({
            action: 'Approved',
            reason: 'Schedule and organizer details verified.',
          }),
        })
      );

      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? { ...ev, ...updated } : ev))
      );
      setModerationRecords((prev) => [
        {
          id: Date.now(),
          timestamp: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          eventTitle: updated.title,
          reviewer: `${currentUser?.name || currentUser?.full_name || 'Rofe Love'} · LSG Super Admin`,
          reason: 'Schedule and organizer details verified.',
          action: 'Approved',
        },
        ...prev,
      ]);
      showToast('Event approved and published to public feed.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRemoveEvent = async (eventId, reason) => {
    try {
      const updated = normalizeEvent(
        await apiFetch(`/events/${eventId}/moderate`, {
          method: 'PATCH',
          body: JSON.stringify({
            action: 'Removed',
            reason,
          }),
        })
      );

      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? { ...ev, ...updated } : ev))
      );
      setModerationRecords((prev) => [
        {
          id: Date.now(),
          timestamp: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          eventTitle: updated.title,
          reviewer: `${currentUser?.name || currentUser?.full_name || 'Rofe Love'} · LSG Super Admin`,
          reason,
          action: 'Removed',
        },
        ...prev,
      ]);
      showToast('Listing removed and moderation record saved.');
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#185C37] text-white px-4 py-2.5 rounded-lg shadow-lg text-xs font-semibold">
          {toast}
        </div>
      )}

      <Header
        currentUser={currentUser}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onLogoClick={() => {
          if (currentUser) setActivePage(currentUser.defaultPage);
        }}
      />

      {!currentUser ? (
        <main className="flex-1 min-w-0">
          {authScreen === 'login' ? (
            <LoginView
              onLogin={handleLogin}
              authError={authError}
              onSwitchToRegister={() => {
                setAuthError('');
                setAuthScreen('register');
              }}
            />
          ) : (
            <RegisterView
              onRegister={handleRegister}
              onSwitchToLogin={() => setAuthScreen('login')}
            />
          )}
        </main>
      ) : (
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar
            currentUser={currentUser}
            activePage={activePage}
            onNavigate={(page) => {
              if (page === 'org-create') setEditingEvent(null);
              setActivePage(page);
            }}
            savedCount={savedIds.length}
            onSignOut={handleSignOut}
          />

          <main className="flex-1 p-4 sm:p-6 md:p-10 bg-white min-w-0">
            {activePage === 'discover' && (
              <DiscoverEventsView
                events={events}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onViewDetails={handleViewDetails}
                onSwitchToCalendar={() => setActivePage('calendar')}
                isStudent={currentUser.role === 'STUDENT'}
              />
            )}

            {activePage === 'calendar' && (
              <CalendarView
                events={events}
                onViewDetails={handleViewDetails}
                onSwitchToList={() => setActivePage('discover')}
              />
            )}

            {activePage === 'saved' && (
              <SavedEventsView
                events={events}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onViewDetails={handleViewDetails}
                onSwitchToDiscover={() => setActivePage('discover')}
              />
            )}

            {activePage === 'details' && (
              <EventDetailsView
                event={selectedEvent}
                isSaved={savedIds.includes(selectedEvent?.id)}
                onToggleSave={handleToggleSave}
                onBack={() =>
                  setActivePage(
                    currentUser.role === 'LSG_ADMIN' ? 'lsg-all' : 'discover'
                  )
                }
                isStudent={currentUser.role === 'STUDENT'}
              />
            )}

            {activePage === 'org-events' && (
              <OrgEventsView
                events={events}
                orgName={currentUser.orgName || 'SITEs'}
                onOpenCreate={() => {
                  setEditingEvent(null);
                  setActivePage('org-create');
                }}
                onOpenEdit={(ev) => {
                  setEditingEvent(ev);
                  setActivePage('org-create');
                }}
                onConfirmCancel={handleCancelOrgEvent}
              />
            )}

            {activePage === 'org-create' && (
              <CreateEditEventView
                editingEvent={editingEvent}
                orgName={currentUser.orgName || 'SITEs'}
                onSubmitEvent={handleSubmitOrgEvent}
                onDiscard={() => {
                  setEditingEvent(null);
                  setActivePage('org-events');
                }}
              />
            )}

            {activePage === 'lsg-moderation' && (
              <LsgModerationView
                events={events}
                moderationRecords={moderationRecords}
                onApproveEvent={handleApproveEvent}
                onRemoveEvent={handleRemoveEvent}
                onSwitchToAllListings={() => setActivePage('lsg-all')}
              />
            )}

            {activePage === 'lsg-all' && (
              <LsgAllListingsView
                events={events}
                onApproveEvent={handleApproveEvent}
                onRemoveEvent={handleRemoveEvent}
                onViewDetails={handleViewDetails}
                onGoToModeration={() => setActivePage('lsg-moderation')}
              />
            )}
          </main>
        </div>
      )}

      <AccountModal
        isOpen={isAccountModalOpen}
        currentUser={currentUser}
        onMyWorkspace={() => {
          setActivePage(currentUser.defaultPage);
          setIsAccountModalOpen(false);
        }}
        onSignOut={handleSignOut}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </div>
  );
}