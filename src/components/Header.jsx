import React from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

export default function Header({ currentUser, onOpenAccountModal, onLogoClick }) {
    return (
        <header className="h-16 border-b border-gray-200 bg-white px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
            <div
                onClick={onLogoClick}
                className="flex items-center gap-3 cursor-pointer"
            >
                <div className="w-9 h-9 rounded-lg bg-[#185C37] text-white flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                </div>
                <div>
                    <div className="font-bold text-[15px] text-gray-900 leading-tight">
                        CSU CCIS Event Tracker
                    </div>
                    <div className="text-[11px] text-gray-500">
                        Caraga State University · Main Campus
                    </div>
                </div>
            </div>

            {!currentUser ? (
                <div className="text-xs sm:text-sm text-gray-500">
                    For the CCIS community
                </div>
            ) : (
                <button
                    onClick={onOpenAccountModal}
                    className="flex items-center gap-2.5 hover:bg-gray-50 px-2 py-1.5 rounded-lg transition cursor-pointer"
                >
                    <span className="hidden sm:inline-block bg-[#EAF4EE] text-[#185C37] text-xs font-semibold px-2.5 py-1 rounded-md">
                        {currentUser.roleLabel}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#EAF4EE] text-[#185C37] font-bold text-xs flex items-center justify-center">
                        {currentUser.initials}
                    </span>
                    <span className="text-sm font-medium text-gray-800">
                        {currentUser.name}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                </button>
            )}
        </header>
    );
}