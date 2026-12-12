import React from 'react';

export default function AccountModal({
    isOpen,
    currentUser,
    onMyWorkspace,
    onSignOut,
    onClose,
}) {
    if (!isOpen || !currentUser) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-xs p-6">
                <h2 className="text-xl font-bold text-gray-900">Your account</h2>
                <p className="text-sm text-gray-600 mt-1">{currentUser.roleLabel}</p>

                <div className="mt-5 flex flex-col gap-3">
                    <button
                        onClick={onMyWorkspace}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#185C37] hover:bg-[#13492B] text-white font-semibold text-sm transition cursor-pointer"
                    >
                        My workspace
                    </button>
                    <button
                        onClick={onSignOut}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#EFF3F0] hover:bg-gray-200 text-gray-900 font-semibold text-sm transition cursor-pointer"
                    >
                        Sign out
                    </button>
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#EFF3F0] hover:bg-gray-200 text-gray-900 font-semibold text-sm transition cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}