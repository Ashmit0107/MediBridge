import React from "react";
import Link from "next/link";

interface NavBarProps {
    user?: { name?: string; email?: string | null } | null;
    onProfileClick?: () => void;
}

export default function NavBar({ user, onProfileClick }: NavBarProps) {
    return (
        <header className="w-full border-b border-gray-200 bg-white/80 backdrop-blur sticky top-0 z-50 shadow-sm">
            <nav className="max-w-8xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold tracking-tight text-blue-700">MediBridge</span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-xs text-blue-700 font-semibold">SDG-3</span>
                </div>
                {/* Nav Links */}
                <ul className="hidden md:flex space-x-8 font-medium">
                    <li><a href="#features" className="text-black hover:text-blue-600 transition">Features</a></li>
                    <li><a href="#about" className="text-black hover:text-blue-600 transition">About</a></li>
                    <li><a href="#how" className="text-black hover:text-blue-600 transition">How It Works</a></li>
                    <li><a href="#contact" className="text-black hover:text-blue-600 transition">Contact</a></li>
                </ul>
                {/* Profile or Auth Buttons */}
                <div className="hidden md:flex flex-row items-center">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={onProfileClick}
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-blue-800 font-semibold shadow hover:bg-blue-100 transition"
                                style={{ cursor: onProfileClick ? "pointer" : "default" }}
                            >
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M16 20v-2a4 4 0 00-8 0v2"/></svg>
                                <span>{user.name || user.email || "Profile"}</span>
                            </button>
                        </div>
                    ) : (
                        <>
                            <Link href="/Login" className="px-6 py-2 rounded-full border-2 border-blue-700 text-blue-700 bg-transparent font-semibold shadow hover:bg-blue-50 transition">Login</Link>
                            <Link href="/SignUp" className="px-6 py-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold shadow hover:from-blue-700 hover:to-blue-900 transition ml-2">Sign Up</Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}