import React from "react";

const roles = [
  {
    key: "patient",
    label: "Patient",
    color: "from-blue-500 to-blue-700",
    icon: (
      <svg className="w-8 h-8 mb-2 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-7 8-7s8 3 8 7"/></svg>
    ),
    desc: "Access health services and manage your records."
  },
  {
    key: "doctor",
    label: "Doctor",
    color: "from-green-500 to-green-700",
    icon: (
      <svg className="w-8 h-8 mb-2 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/><path d="M6 20v-2a4 4 0 018 0v2"/><path d="M9 17h6"/></svg>
    ),
    desc: "Provide care and connect with patients."
  },
  {
    key: "ngo",
    label: "NGO",
    color: "from-purple-500 to-purple-700",
    icon: (
      <svg className="w-8 h-8 mb-2 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
    ),
    desc: "Support communities and manage initiatives."
  }
];

export default function RoleStep({ onNext }: { onNext: (role: string) => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-xl flex flex-col items-center border border-blue-100">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">Select Your Role</h2>
        <p className="text-blue-400 text-base mb-8 text-center">Choose how you want to use MediBridge</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {roles.map(role => (
            <button
              key={role.key}
              onClick={() => onNext(role.key)}
              className={`flex flex-col items-center p-6 rounded-2xl shadow-md bg-gradient-to-br ${role.color} text-white font-semibold transition transform hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-300`}
            >
              {role.icon}
              <span className="text-xl font-bold mb-1">{role.label}</span>
              <span className="text-xs text-white/80 mb-2 text-center">{role.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
