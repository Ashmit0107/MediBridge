"use client"
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "../../lib/firebaseconfig";
import NavBar from "../../components/NavBar";

// Initialize Firebase app if not already initialized
try { initializeApp(firebaseConfig); } catch (e) {}


export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();


  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const auth = getAuth();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.push("/ProfileBuilder");
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Redirecting to Login...");
        setTimeout(() => router.push("/Login"), 2000);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError("");
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const isNewUser = (result as any).additionalUserInfo?.isNewUser;
      if (isNewUser) {
        router.push("/ProfileBuilder");
      } else {
        setError("An account with this email already exists. Please login from the Login page.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-100 to-blue-300">
      <NavBar />
      <div className="flex-1 flex items-center justify-center">
        <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-md flex flex-col items-center border border-blue-100">
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center mb-2">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3v1a3 3 0 006 0v-1c0-1.657-1.343-3-3-3z"/><path strokeLinecap="round" strokeLinejoin="round" d="M19 10v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6"/></svg>
            </div>
            <h2 className="text-3xl font-extrabold text-blue-700 tracking-tight">Sign Up</h2>
            <p className="text-blue-400 text-sm mt-1">Create your MediBridge account</p>
          </div>
          <form onSubmit={handleSignUp} className="w-full flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black"
              required
            />
            {error && <div className="text-red-500 text-sm text-center">{error}</div>}
            <button
              type="submit"
              className="w-full bg-blue-700 text-white py-2 rounded font-semibold hover:bg-blue-800 transition mb-1 shadow"
              disabled={loading}
            >
              {loading ? "Signing up..." : "Sign Up"}
            </button>
            <div className="flex items-center my-2">
              <div className="flex-grow h-px bg-blue-200" />
              <span className="mx-2 text-xs text-blue-400">or</span>
              <div className="flex-grow h-px bg-blue-200" />
            </div>
            <button
              type="button"
              onClick={handleGoogleSignUp}
              className="w-full flex items-center justify-center gap-2 border border-blue-700 text-blue-700 py-2 rounded font-semibold hover:bg-blue-50 transition shadow"
              disabled={loading}
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.85-6.85C36.68 2.68 30.77 0 24 0 14.82 0 6.71 5.48 2.69 13.44l7.98 6.2C12.13 13.13 17.62 9.5 24 9.5z"/><path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.02l7.19 5.59C43.93 37.13 46.1 31.3 46.1 24.55z"/><path fill="#FBBC05" d="M10.67 28.65A14.5 14.5 0 019.5 24c0-1.62.28-3.19.77-4.65l-7.98-6.2A23.93 23.93 0 000 24c0 3.77.9 7.34 2.49 10.49l8.18-5.84z"/><path fill="#EA4335" d="M24 48c6.48 0 11.92-2.14 15.89-5.81l-7.19-5.59c-2 1.36-4.56 2.17-8.7 2.17-6.38 0-11.87-3.63-13.33-8.85l-8.18 5.84C6.71 42.52 14.82 48 24 48z"/></g></svg>
              Continue with Google
            </button>
          </form>
          <div className="mt-6 text-center flex flex-col gap-2">
            <Link href="/" className="text-blue-700 hover:underline text-sm">Back to Home</Link>
            <Link href="/Login" className="text-blue-700 hover:underline text-sm">Already have an account? Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
