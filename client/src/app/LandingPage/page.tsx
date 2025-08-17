
"use client"

import React from "react";
import Link from "next/link"

const features = [
    {
        title: "Health Resource Hub",
        desc: "Centralized access to providers, NGOs, and volunteers with shared services and infrastructure.",
        icon: (
            <svg className="w-10 h-10 text-blue-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3v1a3 3 0 006 0v-1c0-1.657-1.343-3-3-3z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19 10v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6" /></svg>
        )
    },
    {
        title: "Community Health Mapping",
        desc: "Real-time illness and outbreak reporting with geo-tagging and heatmaps.",
        icon: (
            <svg className="w-10 h-10 text-green-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A2 2 0 013 15.382V6.618a2 2 0 011.553-1.894L9 2m6 18l5.447-2.724A2 2 0 0021 15.382V6.618a2 2 0 00-1.553-1.894L15 2M9 2v18m6-18v18" /></svg>
        )
    },
    {
        title: "Telemedicine",
        desc: "Virtual consultations with verified doctors and mental health support lines.",
        icon: (
            <svg className="w-10 h-10 text-purple-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 16v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
        )
    },
    {
        title: "Preventive Education",
        desc: "Interactive modules on nutrition, hygiene, exercise, and well-being in multiple languages.",
        icon: (
            <svg className="w-10 h-10 text-yellow-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m0 0H3" /></svg>
        )
    },
    {
        title: "Program Tracker",
        desc: "Dashboards for immunization, health camps, blood donation, and mental health programs.",
        icon: (
            <svg className="w-10 h-10 text-pink-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 17V9a3 3 0 016 0v8" /></svg>
        )
    },
    {
        title: "Feedback & Referral",
        desc: "Rate services, escalate emergencies, and refer patients to nearby facilities.",
        icon: (
            <svg className="w-10 h-10 text-red-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a5 5 0 00-10 0v2a5 5 0 0010 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 17v2m0 0h.01M12 19a2 2 0 01-2-2h4a2 2 0 01-2 2z" /></svg>
        )
    },
]

const steps = [
    {
        step: "1",
        title: "Connect",
        desc: "Citizens, health workers, and NGOs join the platform.",
        color: "from-blue-400 to-blue-600"
    },
    {
        step: "2",
        title: "Report & Educate",
        desc: "Communities share health updates, while learning preventive care.",
        color: "from-green-400 to-green-600"
    },
    {
        step: "3",
        title: "Consult & Act",
        desc: "Access telemedicine, track programs, and respond to emergencies.",
        color: "from-purple-400 to-purple-600"
    },
]

export default function Landing() {
    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            document.documentElement.style.scrollBehavior = 'smooth';
        }
        return () => {
            if (typeof window !== 'undefined') {
                document.documentElement.style.scrollBehavior = '';
            }
        };
    }, []);
    return (
        <div className="relative min-h-screen flex flex-col">
            {/* Full-page background gradient, always covers viewport */}
            <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white via-blue-50 to-blue-100" aria-hidden="true" />
            {/* Navbar */}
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

            {/* Hero Section */}
            <section className="relative flex flex-col items-center justify-center text-center py-32 px-6 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 text-white overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/30 via-blue-400/10 to-transparent pointer-events-none" />
                <h1 className="text-4xl md:text-6xl font-extrabold max-w-4xl leading-tight drop-shadow-lg">
                    Collaborative Digital Ecosystem for <span className="text-blue-200">Inclusive Health</span> & Well-Being
                </h1>
                <p className="mt-8 text-lg md:text-2xl max-w-2xl text-blue-100 font-medium">
                    Bridging communities, healthcare providers, and NGOs to advance <span className="font-bold text-white">Good Health & Well-Being (SDG-3)</span>.
                </p>
                <div className="mt-10 flex gap-4">
                    <a href="#get-started" className="px-8 py-3 rounded-lg bg-white text-blue-800 font-bold shadow hover:bg-blue-100 transition">Get Started</a>
                    <a href="#features" className="px-8 py-3 rounded-lg border border-white font-bold hover:bg-blue-800 hover:text-white transition">Learn More</a>
                </div>
                <div className="mt-16 flex flex-wrap justify-center gap-6">
                    <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Empowering Communities</div>
                    <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Connecting Providers</div>
                    <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Driving Impact</div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-extrabold text-center mb-14 text-blue-900">Platform Features</h2>
                <div className="grid md:grid-cols-3 gap-10">
                    {features.map((f, i) => (
                        <div key={i} className="p-8 border border-blue-100 rounded-2xl shadow-lg hover:shadow-2xl transition bg-white flex flex-col items-center text-center">
                            {f.icon}
                            <h3 className="font-semibold text-xl mb-2 text-blue-800">{f.title}</h3>
                            <p className="text-gray-600 mb-2">{f.desc}</p>
                            <div className="h-1 w-10 bg-gradient-to-r from-blue-400 to-blue-700 rounded-full mt-3" />
                        </div>
                    ))}
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="bg-gradient-to-br from-blue-50 via-white to-blue-100 py-24 px-6">
                <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
                    <div>
                        <h2 className="text-4xl font-extrabold mb-8 text-blue-900">Our Mission</h2>
                        <p className="text-gray-700 leading-relaxed text-lg mb-6">
                            We aim to empower underserved communities with accessible, reliable, and inclusive healthcare solutions. By integrating technology, partnerships, and local participation, we create a system that not only treats but also educates and prevents. Our focus is both on <strong>physical</strong> and <strong>mental well-being</strong>.
                        </p>
                        <ul className="list-disc pl-6 text-blue-700 font-medium space-y-2">
                            <li>Accessible digital health resources for all</li>
                            <li>Real-time community health insights</li>
                            <li>Empowering local health workers & NGOs</li>
                            <li>Focus on prevention, education, and action</li>
                        </ul>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-blue-900 text-white p-12 shadow-xl flex flex-col items-center">
                        <h3 className="text-2xl font-semibold mb-4">Why It Matters?</h3>
                        <p className="text-blue-100 mb-4 text-center">
                            Millions worldwide lack quality healthcare access. A collaborative, data-driven digital ecosystem can bridge the gap and ensure healthier lives for all.
                        </p>
                        <div className="flex gap-4 mt-4">
                            <span className="bg-white/20 px-4 py-2 rounded-lg text-sm font-semibold">Equity</span>
                            <span className="bg-white/20 px-4 py-2 rounded-lg text-sm font-semibold">Inclusion</span>
                            <span className="bg-white/20 px-4 py-2 rounded-lg text-sm font-semibold">Impact</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how" className="py-24 px-6 max-w-6xl mx-auto">
                <h2 className="text-4xl font-extrabold text-center mb-14 text-blue-900">How It Works</h2>
                <div className="grid md:grid-cols-3 gap-10 text-center">
                    {steps.map((s, i) => (
                        <div key={i} className={`p-10 rounded-2xl shadow-xl bg-gradient-to-br ${s.color} text-white flex flex-col items-center`}>
                            <div className="text-5xl font-extrabold mb-4 drop-shadow-lg">{s.step}</div>
                            <h3 className="text-2xl font-semibold mb-3">{s.title}</h3>
                            <p className="text-blue-100 text-lg">{s.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section id="get-started" className="py-24 px-6 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 text-white text-center">
                <h2 className="text-4xl md:text-5xl font-extrabold mb-8">Join the Movement for Inclusive Health</h2>
                <p className="text-blue-100 max-w-2xl mx-auto mb-10 text-lg">
                    Be part of the change. Together, we can improve healthcare outcomes across regions.
                </p>
                <a href="#contact" className="px-8 py-3 rounded-lg bg-white text-blue-800 font-bold shadow hover:bg-blue-100 transition">
                    Get Involved
                </a>
                <div className="mt-12 flex flex-wrap justify-center items-center gap-10 w-full">
                    <div className="bg-white/10 rounded-xl px-5 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur text-center">Volunteer with Us</div>
                    <div className="bg-white/10 rounded-xl px-5 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur text-center">Partner as NGO</div>
                    <div className="bg-white/10 rounded-xl px-5 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur text-center">Support as Provider</div>
                </div>
            </section>

            {/* Footer */}
            <footer id="contact" className="py-6 px-6 border-t border-blue-200 bg-white/80 backdrop-blur">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-blue-800">MediBridge</span>
                        <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-xs text-blue-700 font-semibold">SDG-3</span>
                    </div>
                    <p className="text-blue-500 mt-4 md:mt-0">© {new Date().getFullYear()} All Rights Reserved</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <a href="#" className="text-black hover:text-blue-700 transition">Privacy</a>
                        <a href="#" className="text-black hover:text-blue-700 transition">Terms</a>
                        <a href="#" className="text-black hover:text-blue-700 transition">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    )
}
