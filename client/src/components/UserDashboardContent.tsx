"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebaseconfig";
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc, DocumentData } from 'firebase/firestore';
import { FaPlus, FaVideo, FaBookOpen, FaCommentDots } from 'react-icons/fa';
import ChatbotModal from "@/chatmate/ChatbotModal"; 

export default function UserDashboardContent() {
  
  const { user } = useAuth();
  const router = useRouter();

  
  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);


  const [latestEvent, setLatestEvent] = useState<DocumentData | null>(null);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const blogTags = ["Nutrition", "Exercise", "Reproductive Health", "Hygiene", "Mental Well-being"];
  const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-');

  
  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.uid) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data());
        } else {
          console.warn("User data not found for UID:", user.uid);
          setUserData(null);
        }
      }
      
      setIsDataLoading(false);
    };

    fetchUserData();
  }, [user]); 
  useEffect(() => {
    const fetchLatestEvent = async () => {
      try {
        const eventsRef = collection(db, 'events');
        const q = query(eventsRef, where('currentStatus', '==', 'upcoming'), orderBy('date', 'asc'), limit(1));
        const eventSnapshot = await getDocs(q);
        if (!eventSnapshot.empty) {
          const eventDoc = eventSnapshot.docs[0];
          const eventData = eventDoc.data();
          let organizerName = eventData.organisername;
          if (eventData.creatorId) {
            const userRef = doc(db, 'users', eventData.creatorId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              organizerName = userSnap.data().profile?.name || eventData.organisername;
            }
          }
          setLatestEvent({ id: eventDoc.id, ...eventData, organizerDisplayName: organizerName });
        }
      } catch (error) {
        console.error("Error fetching latest event: ", error);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchLatestEvent();
  }, []);

  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hoursNum = parseInt(hours, 10);
    const suffix = hoursNum >= 12 ? 'PM' : 'AM';
    const convertedHours = ((hoursNum + 11) % 12 + 1);
    return `${convertedHours}:${minutes} ${suffix}`;
  };

  
  if (isDataLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-12">
      <h1 className="text-4xl font-bold text-gray-800">
        {/* Uses the locally fetched `userData` state */}
        Welcome back, {userData?.profile?.name || 'User'}
      </h1>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Report New Disease</h2>
          <p className="text-gray-500 mt-2">Report any new symptoms or health concerns...</p>
          <button className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <FaPlus /> Report Disease
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Consult Now with Doctor</h2>
          <p className="text-gray-500 mt-2">Connect with a doctor for a telemedicine consultation.</p>
          <Link href="/main/consultation/schedule" passHref>
            <button className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <FaVideo /> Consult Now
            </button>
          </Link>
        </div>
      </div>

      {/* Read Blogs Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Read Blogs</h2>
        <p className="text-gray-500 mt-2">Explore articles on nutrition, exercise...</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {blogTags.map(tag => (
            <button key={tag} onClick={() => router.push(`/main/blog/${slugify(tag)}`)} className="px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200">
              <FaBookOpen className="inline mr-2" /> {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming Events Table */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Upcoming Events</h2>
        <div className="mt-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          <div className="hidden md:grid grid-cols-6 gap-4 px-4 py-2 text-left text-sm font-semibold text-gray-500">
            <div className="col-span-1">Event</div><div className="col-span-1">Date & Time</div><div className="col-span-1">Organizer</div><div className="col-span-1">Location</div><div className="col-span-1">Type</div><div className="col-span-1">Action</div>
          </div>
          {eventsLoading ? <p className="p-4">Loading event...</p> : (
            latestEvent ? (
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center px-4 py-3 border-t text-gray-800">
                <div className="font-semibold">{latestEvent.eventType}</div>
                <div>{latestEvent.date}, {formatTime(latestEvent.time)}</div>
                <div>{latestEvent.organizerDisplayName}</div>
                <div>{latestEvent.location}</div>
                <div><span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{latestEvent.eventType}</span></div>
                <div><button onClick={() => router.push(`/main/events/${latestEvent.id}`)} className="font-semibold text-blue-600 hover:underline">View Details</button></div>
              </div>
            ) : <p className="p-4 text-gray-500">No upcoming events right now.</p>
          )}
        </div>
      </div>
      
      {/* Floating Action Button for Chatbot */}
      <div className="fixed bottom-5 right-5">
        <button
          className="w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 z-50"
          title="Chat with our AI Assistant"
          onClick={() => setIsChatbotOpen(true)}
        >
          <FaCommentDots size={24} />
        </button>
      </div>

      {}
      {isChatbotOpen && <ChatbotModal onClose={() => setIsChatbotOpen(false)} />}
    </div>
  );
}