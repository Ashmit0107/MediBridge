
"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";

import { db } from "../../lib/firebaseconfig";
import { FaPlus, FaVideo, FaBookOpen, FaCommentDots } from 'react-icons/fa';
import { doc, getDoc, collection, query, where, onSnapshot, DocumentData, Timestamp, updateDoc, arrayUnion } from "firebase/firestore";


const healthTips = [
  {
    title: "Stay Hydrated",
    desc: "Drink at least 8 glasses of water daily for optimal health.",
    icon: (
      <svg className="w-10 h-10 text-blue-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    )
  },
  {
    title: "Active Lifestyle",
    desc: "Aim for at least 30 minutes of physical activity every day.",
    icon: (
      <svg className="w-10 h-10 text-green-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
      </svg>
    )
  },
  {
    title: "Mental Wellness",
    desc: "Practice mindfulness and take breaks to reduce stress levels.",
    icon: (
      <svg className="w-10 h-10 text-purple-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    )
  },
  {
    title: "Balanced Diet",
    desc: "Include fruits, vegetables, and proteins in your daily meals.",
    icon: (
      <svg className="w-10 h-10 text-yellow-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
      </svg>
    )
  }
];
const blogTags = ["Nutrition", "Exercise", "Reproductive Health", "Hygiene", "Mental Well-being"];

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [events, setEvents] = useState<DocumentData[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    type: 'register' | 'unregister' | null;
    eventId: string | null;
  }>({ open: false, type: null, eventId: null });

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setUserData(userSnap.data());
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);
  //   useEffect(() => {
  //   const q = query(collection(db, 'events'), where('currentStatus', '==', 'upcoming'));

  //   const unsubscribe = onSnapshot(q, async (snapshot) => {

  //     const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Array<{ id: string; creatorId?: string; creatorEmail?: string; [key: string]: any }>;


  //     const eventsWithOrganizers = await Promise.all(
  //       eventsData.map(async (event) => {
  //         let organizerName = event.creatorEmail || 'Unknown Organizer';
  //         if (event.creatorId) {
  //           const userRef = doc(db, 'users', event.creatorId);
  //           const userSnap = await getDoc(userRef);
  //           if (userSnap.exists()) {

  //             const data = userSnap.data();
  //             organizerName = data.ngo_details?.organization_name || data.profile?.name || organizerName;
  //           }
  //         }
  //         return { ...event, organizerName };
  //       })
  //     );

  //     setEvents(eventsWithOrganizers);
  //     setEventsLoading(false);
  //   });

  //   return () => unsubscribe(); 
  // }, []);

  // const handleRegisterClick = (eventId: string) => {

  //   router.push(`/events/${eventId}`);
  // };

  useEffect(() => {
    const q = query(collection(db, 'events'), where('currentStatus', '==', 'upcoming'));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Array<{ id: string; creatorId?: string; creatorEmail?: string;[key: string]: any }>;
      const eventsWithOrganizers = await Promise.all(
        eventsData.map(async (event) => {
          let organizerName = event.creatorEmail || 'Unknown Organizer';
          if (event.creatorId) {
            const userRef = doc(db, 'users', event.creatorId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              const data = userSnap.data();
              organizerName = data.ngo_details?.organization_name || data.profile?.name || organizerName;
            }
          }
          return { ...event, organizerName };
        })
      );
      setEvents(eventsWithOrganizers);
      setEventsLoading(false);
    });

    return () => unsubscribe();
  }, []);



  // <<< FIXED: Replaced incorrect logic with the correct database update logic

  // Show confirmation modal before actual register/unregister
  const handleRegisterClick = (eventId: string) => {
    setConfirmModal({ open: true, type: 'register', eventId });
  };

  const handleUnregisterClick = (eventId: string) => {
    setConfirmModal({ open: true, type: 'unregister', eventId });
  };

  // Actual register logic
  const confirmRegister = async () => {
    if (!user || !confirmModal.eventId) {
      setToastMessage("Please log in to register for events.");
      setTimeout(() => setToastMessage(null), 3000);
      setConfirmModal({ open: false, type: null, eventId: null });
      return;
    }
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        eventRegistered: arrayUnion(confirmModal.eventId)
      });
      setToastMessage("Successfully registered for the event!");
      setUserData((prev: any) => ({ ...prev, eventRegistered: [...(prev?.eventRegistered || []), confirmModal.eventId] }));
    } catch (error) {
      console.error("Error registering for event:", error);
      setToastMessage("Registration failed. Please try again.");
    } finally {
      setTimeout(() => setToastMessage(null), 3000);
      setConfirmModal({ open: false, type: null, eventId: null });
    }
  };

  // Actual unregister logic
  const confirmUnregister = async () => {
    if (!user || !confirmModal.eventId) {
      setToastMessage("Please log in to unregister for events.");
      setTimeout(() => setToastMessage(null), 3000);
      setConfirmModal({ open: false, type: null, eventId: null });
      return;
    }
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        eventRegistered: (userData?.eventRegistered || []).filter((id: string) => id !== confirmModal.eventId)
      });
      setToastMessage("You have unregistered from the event.");
      setUserData((prev: any) => ({ ...prev, eventRegistered: (prev?.eventRegistered || []).filter((id: string) => id !== confirmModal.eventId) }));
    } catch (error) {
      console.error("Error unregistering for event:", error);
      setToastMessage("Unregistration failed. Please try again.");
    } finally {
      setTimeout(() => setToastMessage(null), 3000);
      setConfirmModal({ open: false, type: null, eventId: null });
    }
  };


  const handleProfileClick = () => {
    router.push("/DashBoard");
  };

  function slugify(tag: string) {

    return encodeURIComponent(
      tag
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[\s\W-]+/g, "-")
        .replace(/^-+|-+$/g, "")
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Full-page background gradient */}
      {/* Background gradient : Use this for full-page background */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white via-blue-50 to-blue-100" aria-hidden="true" /> 

      {/* Navbar */}
      <NavBar user={user ? { name: userData?.name || user.email?.split("@")[0], email: user.email } : undefined} onProfileClick={handleProfileClick} />

      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center text-center py-32 px-6 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/30 via-blue-400/10 to-transparent pointer-events-none" />
        <h1 className="text-4xl md:text-6xl font-extrabold max-w-4xl leading-tight drop-shadow-lg">
          Welcome to your <span className="text-blue-200">Health Hub</span>, {userData?.name || user?.email?.split("@")[0] || "User"} 👋
        </h1>
        <p className="mt-8 text-lg md:text-2xl max-w-2xl text-blue-100 font-medium">
          Your personalized health companion for better well-being.
        </p>
        <div className="mt-10 flex gap-4">
          <button onClick={handleProfileClick} className="px-8 py-3 rounded-lg bg-white text-blue-800 font-bold shadow hover:bg-blue-100 transition">View Dashboard</button>
          <button onClick={() => router.push("/ProfileBuilder")} className="px-8 py-3 rounded-lg border border-white font-bold hover:bg-blue-800 hover:text-white transition">Update Profile</button>
        </div>
        <div className="mt-16 flex flex-wrap justify-center gap-6">
          <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Your Health, Simplified</div>
          <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Personalized Insights</div>
          <div className="bg-white/10 rounded-xl px-6 py-4 text-blue-100 text-sm font-medium shadow backdrop-blur">Secure & Private</div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center mb-14 text-blue-900">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-10">
          <div onClick={handleProfileClick} className="p-8 border border-blue-100 rounded-2xl shadow-lg hover:shadow-2xl transition bg-white flex flex-col items-center text-center cursor-pointer">
            <svg className="w-10 h-10 text-blue-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
            <h3 className="font-semibold text-xl mb-2 text-blue-800">Dashboard</h3>
            <p className="text-gray-600 mb-2">View your health statistics and insights.</p>
            <div className="h-1 w-10 bg-gradient-to-r from-blue-400 to-blue-700 rounded-full mt-3" />
          </div>
          <div onClick={() => router.push("/ProfileBuilder")}
            className="p-8 border border-blue-100 rounded-2xl shadow-lg hover:shadow-2xl transition bg-white flex flex-col items-center text-center cursor-pointer">
            <svg className="w-10 h-10 text-green-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            <h3 className="font-semibold text-xl mb-2 text-blue-800">Edit Profile</h3>
            <p className="text-gray-600 mb-2">Update your personal and health details.</p>
            <div className="h-1 w-10 bg-gradient-to-r from-green-400 to-green-700 rounded-full mt-3" />
          </div>
          <div onClick={() => router.push("/appointments")}
            className="p-8 border border-blue-100 rounded-2xl shadow-lg hover:shadow-2xl transition bg-white flex flex-col items-center text-center cursor-pointer">
            <svg className="w-10 h-10 text-purple-500 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <h3 className="font-semibold text-xl mb-2 text-blue-800">Appointments</h3>
            <p className="text-gray-600 mb-2">Schedule and manage your consultations.</p>
            <div className="h-1 w-10 bg-gradient-to-r from-purple-400 to-purple-700 rounded-full mt-3" />
          </div>
        </div>
      </section>


      <section className="bg-gradient-to-br from-blue-50 via-white to-blue-100 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Section Title */}
          <h2 className="text-4xl font-extrabold text-center mb-14 text-blue-900">Read Blogs</h2>
          <p className="text-gray-600 text-center max-w-2xl mx-auto mb-12">
            Explore articles on nutrition, exercise, mental well-being, and lifestyle tips written by our experts.
          </p>

          {/* Blog Tags Grid */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {blogTags.map((tag) => (
              <div
                key={tag}
                role="button"
                tabIndex={0}
                aria-label={`Read blogs about ${tag}`}
                onClick={() => router.push(`/main/blog/${slugify(tag)}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    router.push(`/main/blog/${slugify(tag)}`);
                  }
                }}
                className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition cursor-pointer flex flex-col items-center text-center"
              >
                <FaBookOpen className="text-blue-700 text-3xl mb-4" />
                <h3 className="font-semibold text-lg text-blue-800">{tag}</h3>
                <p className="text-gray-500 text-sm mt-2 max-w-[12rem] truncate" title={`Discover insights and advice on ${tag.toLowerCase()}`}>
                  Discover insights and advice on {tag.toLowerCase()}.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Registration */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-extrabold text-center mb-14 text-blue-900">Upcoming Events</h2>
          {eventsLoading ? (
            <p className="text-center text-gray-600">Loading events...</p>
          ) : events.length > 0 ? (
            <div className="relative">
              {/* Slider buttons */}
              <button
                type="button"
                aria-label="Scroll left"
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 rounded-full shadow p-2 hover:bg-blue-100 transition hidden md:block"
                onClick={() => {
                  const slider = document.getElementById('events-slider');
                  if (slider) slider.scrollBy({ left: -350, behavior: 'smooth' });
                }}
              >
                <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button
                type="button"
                aria-label="Scroll right"
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 rounded-full shadow p-2 hover:bg-blue-100 transition hidden md:block"
                onClick={() => {
                  const slider = document.getElementById('events-slider');
                  if (slider) slider.scrollBy({ left: 350, behavior: 'smooth' });
                }}
              >
                <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
              {/* Horizontal slider */}
              <div
                id="events-slider"
                className="flex gap-8 overflow-x-auto snap-x snap-mandatory pb-4 px-1 scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-blue-50"
                style={{ scrollBehavior: 'smooth' }}
              >
                {events.map((event) => {
                  const isRegistered = userData?.eventRegistered?.includes(event.id);
                  return (
                    <div
                      key={event.id}
                      className="min-w-[320px] max-w-xs bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col snap-center"
                    >
                      <div className="p-6 flex-grow">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="font-bold text-xl text-blue-800">{event.eventType}</h3>
                          <span className="px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full capitalize">
                            {event.currentStatus}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">
                          <span className="font-semibold">By:</span> {event.organizerName}
                        </p>
                        <p className="text-sm text-gray-500">
                          <span className="font-semibold">When:</span> {new Date(event.date).toDateString()} at {event.time}
                        </p>
                      </div>
                      <div className="p-6 bg-blue-50">
                        {isRegistered ? (
                          <button
                            onClick={() => handleUnregisterClick(event.id)}
                            className="w-full px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 shadow-md transition-colors"
                          >
                            Registered
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRegisterClick(event.id)}
                            className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-md transition-colors"
                          >
                            Register
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-600">No upcoming events at the moment. Please check back later!</p>
          )}
        </div>
      </section>

      {/* Health Tips */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-blue-100 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-extrabold text-center mb-14 text-blue-900">Health Tips For You</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {healthTips.map((tip, i) => (
              <div key={i} className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition flex flex-col items-center text-center">
                {tip.icon}
                <h3 className="font-semibold text-lg mb-2 text-blue-800">{tip.title}</h3>
                <p className="text-gray-600 text-sm">{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Feature CTA */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-500 text-white text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold mb-6">Stay Updated with MediBridge</h2>
        <p className="text-blue-100 max-w-2xl mx-auto mb-8 text-lg">
          We're constantly improving your health experience with new features and updates.
        </p>
        <button className="px-8 py-3 rounded-lg bg-white text-blue-800 font-bold shadow hover:bg-blue-100 transition">
          Explore More Features
        </button>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-blue-200 bg-white/80 backdrop-blur">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-blue-800">MediBridge</span>
            <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-xs text-blue-700 font-semibold">SDG-3</span>
          </div>
          <p className="text-blue-500 mt-4 md:mt-0">© {new Date().getFullYear()} All Rights Reserved</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-black hover:text-blue-700 transition">Help</a>
            <a href="#" className="text-black hover:text-blue-700 transition">Privacy</a>
            <a href="#" className="text-black hover:text-blue-700 transition">Terms</a>
          </div>
        </div>
      </footer>
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 p-3 px-6 rounded-full text-sm font-semibold shadow-lg bg-gray-800 text-white transition-opacity duration-300">
          {toastMessage}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-sm w-full text-center">
            <h3 className="text-xl font-bold mb-4 text-blue-900">
              {confirmModal.type === 'register' ? 'Confirm Registration' : 'Confirm Unregistration'}
            </h3>
            <p className="mb-6 text-gray-700">
              {confirmModal.type === 'register'
                ? 'Are you sure you want to register for this event?'
                : 'Are you sure you want to unregister from this event?'}
            </p>
            <div className="flex gap-4 justify-center">
              <button
                className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
                onClick={confirmModal.type === 'register' ? confirmRegister : confirmUnregister}
              >
                Yes
              </button>
              <button
                className="px-6 py-2 rounded-lg bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 transition"
                onClick={() => setConfirmModal({ open: false, type: null, eventId: null })}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}