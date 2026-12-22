import React, { useState } from 'react';
import { Calendar, Bookmark, ShieldCheck } from 'lucide-react';

function LeftMarketingColumn() {
    return (
        <div className="flex flex-col justify-center pr-0 lg:pr-12">
            <div className="text-xs font-bold tracking-wider text-[#185C37] uppercase">
                CCIS · CSU MAIN CAMPUS
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-3 leading-tight">
                Your college events,
                <br />
                in one place.
            </h1>

            <p className="text-gray-600 text-base mt-4 leading-relaxed max-w-md">
                A simple way to find what’s happening in the College of Computing and
                Information Sciences.
            </p>

            <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#EAF4EE] text-[#185C37] flex items-center justify-center shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900 text-sm">
                            Browse the college calendar
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                            Academic, sports, organization and social events.
                        </div>
                    </div>
                </div>

                <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#EAF4EE] text-[#185C37] flex items-center justify-center shrink-0 mt-0.5">
                        <Bookmark className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900 text-sm">
                            Keep a personal saved list
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                            Save active events for easy reference.
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-10 text-xs text-gray-500 leading-relaxed">
                Caraga State University Main Campus
                <br />
                Ampayon, Butuan City
            </div>
        </div>
    );
}

export function LoginView({ onLogin, authError, onSwitchToRegister }) {
    const [selectedRole, setSelectedRole] = useState('STUDENT');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const roleOptions = [
        { key: 'STUDENT', label: 'Student', badge: 'Student' },
        { key: 'ORG_ADMIN', label: 'Org Admin', badge: 'Organization Admin' },
        { key: 'LSG_ADMIN', label: 'LSG Super Admin', badge: 'LSG Super Admin' },
    ];

    const handleRoleSelect = (roleKey) => {
        setSelectedRole(roleKey);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }
        setError('');
        await onLogin(email.trim(), password, selectedRole);
    };

    const activeBadge =
        roleOptions.find((r) => r.key === selectedRole)?.badge || 'Student';

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
                <div className="hidden lg:block">
                    <LeftMarketingColumn />
                </div>

                <div className="w-full max-w-md mx-auto lg:mx-0">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Welcome back
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Sign in to browse and save CCIS events.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        {/* Role Selector Tabs */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-2">
                                Select your role
                            </label>
                            <div className="grid grid-cols-3 gap-2.5">
                                {roleOptions.map((option) => {
                                    const active = selectedRole === option.key;
                                    return (
                                        <button
                                            type="button"
                                            key={option.key}
                                            onClick={() => handleRoleSelect(option.key)}
                                            className={`py-2.5 px-3 rounded-lg border text-xs sm:text-sm font-semibold text-left transition cursor-pointer ${active
                                                ? 'border-[#185C37] bg-[#F4F9F6] text-[#185C37]'
                                                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Selected Role Info Box */}
                        <div className="rounded-xl bg-[#F4F6F5] p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-800">
                                    Selected role
                                </span>
                                <span className="bg-[#EAF4EE] text-[#185C37] text-xs font-semibold px-2.5 py-0.5 rounded-md">
                                    {activeBadge}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                                Choosing a role here does not grant privileges. Authentication
                                will validate this selection against your assigned role.
                            </p>
                        </div>

                        {/* Email Input */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                Email address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@carsu.edu.ph"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>

                        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

                        {/* Help Banner */}
                        <div className="rounded-lg bg-[#F4F6F5] px-3.5 py-2.5 text-xs text-gray-500">
                            Need help accessing your account? Contact your CCIS organization
                            administrator.
                        </div>

                        {(error || authError) && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium"
                            >
                                {error || authError}
                            </div>
                        )}

                        {/* Sign In Button */}
                        <button
                            type="submit"
                            className="w-full py-3 rounded-lg bg-[#185C37] hover:bg-[#13492B] text-white font-semibold text-sm transition cursor-pointer"
                        >
                            Sign in
                        </button>

                        <div className="text-center text-xs text-gray-600 pt-1">
                            New to the tracker?{' '}
                            <button
                                type="button"
                                onClick={onSwitchToRegister}
                                className="font-semibold text-[#185C37] hover:underline cursor-pointer"
                            >
                                Create student account
                            </button>
                        </div>

                        <div className="border-t border-gray-200 pt-4 text-xs text-gray-500 leading-relaxed">
                            Students, Organization Admins and LSG Super Admins use this
                            sign-in. Your assigned role determines your workspace.
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export function RegisterView({ onRegister, onSwitchToLogin }) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [studentNumber, setStudentNumber] = useState('');
    const [program, setProgram] = useState('BS Computer Science');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!agreed) {
            setError('Please agree to the acceptable use and privacy policies.');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        await onRegister({
            email: email.trim(),
            password,
            fullName: `${firstName} ${lastName}`.trim(),
            studentNumber: studentNumber.trim(),
            program,
        });
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
                <div className="hidden lg:block">
                    <LeftMarketingColumn />
                </div>

                <div className="w-full max-w-md mx-auto lg:mx-0">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Create student account
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Join the CCIS event tracker with your student details.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        {/* First & Last Name */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    First name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Julius"
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Last name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Reyes"
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                        </div>

                        {/* Student Number & Program */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Student number *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={studentNumber}
                                    onChange={(e) => setStudentNumber(e.target.value)}
                                    placeholder="251-01873"
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    CCIS program *
                                </label>
                                <select
                                    value={program}
                                    onChange={(e) => setProgram(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 bg-white focus:outline-none focus:border-[#185C37]"
                                >
                                    <option value="BS Computer Science">BS Computer Science</option>
                                    <option value="BS Information Technology">
                                        BS Information Technology
                                    </option>
                                    <option value="BS Information Systems">
                                        BS Information Systems
                                    </option>
                                </select>
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                Email address *
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="julius.reyes@carsu.edu.ph"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                            />
                        </div>

                        {/* Passwords */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="At least 8 chars"
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                    Confirm password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Repeat password"
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-[#185C37]"
                                />
                            </div>
                        </div>

                        <p className="text-xs text-gray-500">
                            Use at least 8 characters, including letters and numbers.
                        </p>

                        {/* Role Assurance Box */}
                        <div className="rounded-xl bg-[#EAF4EE] p-4 flex items-start gap-3">
                            <ShieldCheck className="w-5 h-5 text-[#185C37] shrink-0 mt-0.5" />
                            <div>
                                <div className="text-xs font-bold text-[#185C37]">
                                    Your account role: Student
                                </div>
                                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                    Organization and administrator access is assigned by
                                    authorized administrators, not selected during registration.
                                </p>
                            </div>
                        </div>

                        {/* Policy Checkbox */}
                        <label className="flex items-center gap-2.5 text-xs text-gray-600 cursor-pointer pt-1">
                            <input
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) => setAgreed(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 accent-[#185C37]"
                            />
                            <span>
                                I agree to the acceptable use and privacy policies for the CSU
                                CCIS Event Tracker.
                            </span>
                        </label>

                        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

                        <button
                            type="submit"
                            className="w-full py-3 rounded-lg bg-[#185C37] hover:bg-[#13492B] text-white font-semibold text-sm transition cursor-pointer"
                        >
                            Create student account
                        </button>

                        <div className="text-center text-xs text-gray-600 pt-1">
                            Already have an account?{' '}
                            <button
                                type="button"
                                onClick={onSwitchToLogin}
                                className="font-semibold text-[#185C37] hover:underline cursor-pointer"
                            >
                                Sign in
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}