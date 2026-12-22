import React from 'react';
import {
    Compass,
    Calendar,
    Bookmark,
    ShieldCheck,
    ClipboardList,
    Plus,
    LogOut,
} from 'lucide-react';

export default function Sidebar({
    currentUser,
    activePage,
    onNavigate,
    savedCount,
    onSignOut,
}) {
    const navItemsByRole = {
        STUDENT: [
            { id: 'discover', label: 'Discover events', icon: Compass },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'saved', label: 'Saved events', icon: Bookmark, badge: savedCount },
        ],
        ORG_ADMIN: [
            { id: 'org-events', label: 'My events', icon: ClipboardList },
            { id: 'org-create', label: 'Create event', icon: Plus },
            { id: 'discover', label: 'College events', icon: Calendar },
        ],
        LSG_ADMIN: [
            { id: 'lsg-moderation', label: 'Moderation', icon: ShieldCheck },
            { id: 'lsg-all', label: 'All Listings', icon: Calendar },
        ],
    };

    const links = navItemsByRole[currentUser.role] || [];

    return (
        <aside className="w-full md:w-60 border-b md:border-b-0 md:border-r border-gray-200 bg-white p-4 flex flex-col justify-between shrink-0">
            <div>
                <div className="text-[11px] font-bold tracking-wider text-gray-400 uppercase px-3 mb-3">
                    {currentUser.workspaceLabel}
                </div>

                <nav className="-mx-4 px-4 md:mx-0 md:px-0 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
                    {links.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            activePage === item.id ||
                            (item.id === 'discover' && activePage === 'details');
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer whitespace-nowrap ${isActive
                                    ? 'bg-[#EAF4EE] text-[#185C37] font-semibold'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <Icon className="w-4 h-4" />
                                    {item.label}
                                </span>
                                {typeof item.badge === 'number' && (
                                    <span className="ml-2 text-xs font-semibold text-[#185C37]">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="hidden md:block border-t border-gray-200 my-5" />

                <div className="hidden md:block px-3 text-xs leading-relaxed">
                    <div className="font-semibold text-gray-800">
                        College of Computing and Information Sciences
                    </div>
                    <div className="text-gray-500 mt-1">
                        Main Campus, Ampayon
                        <br />
                        Butuan City
                    </div>
                </div>
            </div>

            <div className="pt-4">
                <button
                    onClick={onSignOut}
                    className="w-full md:w-auto flex items-center gap-2.5 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                    <LogOut className="w-4 h-4" />
                    Sign out
                </button>
            </div>
        </aside>
    );
}