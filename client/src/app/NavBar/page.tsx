import React from "react";
import Link from "next/link";

export default function NavBar() {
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
                {/* CTA Buttons Grouped */}
                <div className="hidden md:flex flex-row items-center">
                    <Link href="/Login" className="px-6 py-2 rounded-full border-2 border-blue-700 text-blue-700 bg-transparent font-semibold shadow hover:bg-blue-50 transition">Login</Link>
                    <Link href="/SignUp" className="px-6 py-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold shadow hover:from-blue-700 hover:to-blue-900 transition ml-2">Sign Up</Link>
                </div>
            </nav>
        </header>
    );
}