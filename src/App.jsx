import React, { useState } from 'react';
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
  const [activePage, setActivePage] = useState('discover');
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [savedIds, setSavedIds] = useState([1, 2, 5]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [moderationRecords, setModerationRecords] = useState(
    INITIAL_MODERATION_RECORDS
  );
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Auth Handlers
  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setActivePage(profile.defaultPage);
    showToast(`Signed in as ${profile.name} (${profile.roleLabel})`);
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setAuthScreen('login');
    setIsAccountModalOpen(false);
    showToast('Signed out.');
  };

  // Student Bookmark Toggle
  const handleToggleSave = (eventId) => {
    setSavedIds((prev) => {
      const exists = prev.includes(eventId);
      showToast(
        exists ? 'Removed from saved events.' : 'Saved to your personal list.'
      );
      return exists
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
    });
  };

  // Open Event Details
  const handleViewDetails = (event) => {
    setSelectedEvent(event);
    setActivePage('details');
  };

  // Org Admin Create / Edit / Cancel
  const handleSubmitOrgEvent = (submittedEvent) => {
    setEvents((prev) => {
      const exists = prev.some((e) => e.id === submittedEvent.id);
      if (exists) {
        return prev.map((e) =>
          e.id === submittedEvent.id ? submittedEvent : e
        );
      }
      return [submittedEvent, ...prev];
    });
    setEditingEvent(null);
    setActivePage('org-events');
    showToast('Listing submitted for LSG Super Admin review.');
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
  const handleApproveEvent = (eventId) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, status: 'Active' } : ev))
    );
    if (target) {
      setModerationRecords((prev) => [
        {
          id: Date.now(),
          timestamp: 'Oct 11, 2026',
          eventTitle: target.title,
          reviewer: `${currentUser?.name || 'Rofe Love'} · LSG Super Admin`,
          reason: 'Schedule and organizer details verified.',
          action: 'Approved',
        },
        ...prev,
      ]);
    }
    showToast('Event approved and published to public feed.');
  };

  const handleRemoveEvent = (eventId, reason) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, status: 'Removed' } : ev
      )
    );
    if (target) {
      setModerationRecords((prev) => [
        {
          id: Date.now(),
          timestamp: 'Oct 11, 2026',
          eventTitle: target.title,
          reviewer: `${currentUser?.name || 'Rofe Love'} · LSG Super Admin`,
          reason,
          action: 'Removed',
        },
        ...prev,
      ]);
    }
    showToast('Listing removed and moderation record saved.');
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
        <main className="flex-1">
          {authScreen === 'login' ? (
            <LoginView
              onLoginSuccess={handleLoginSuccess}
              onSwitchToRegister={() => setAuthScreen('register')}
            />
          ) : (
            <RegisterView
              onRegisterSuccess={handleLoginSuccess}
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

          <main className="flex-1 p-6 sm:p-10 bg-white">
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