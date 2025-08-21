"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebaseconfig";
import { MdApi } from "react-icons/md";
import { collection, query, where, getDocs, doc, getDoc, DocumentData, Timestamp, documentId } from 'firebase/firestore';
import { FaVideo, FaCommentDots, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaInfoCircle, FaUserTie, FaFileMedical } from 'react-icons/fa';
import ChatbotModal from "@/chatmate/ChatbotModal";
import { FaCalendarCheck } from "react-icons/fa6";


interface EventDetailsModalProps {
  event: DocumentData;
  onClose: () => void;
  formatTime: (time: string) => string;
}

function EventDetailsModal({ event, onClose, formatTime }: EventDetailsModalProps) {
  if (!event) return null;

  const formatTimestamp = (timestamp: Timestamp) => {
    if (!timestamp || typeof timestamp.toDate !== 'function') {
      return 'Not available';
    }
    return timestamp.toDate().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative transform transition-all duration-300 scale-95 hover:scale-100" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl font-bold" aria-label="Close">&times;</button>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{event.eventType}</h2>
        <p className="text-sm text-gray-400 mb-6 border-b pb-4">Posted on: {formatTimestamp(event.createdAt)}</p>
        <div className="space-y-4 text-gray-700">
          <div className="flex items-start gap-3">
            <FaInfoCircle className="text-blue-500 mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-semibold">Details</h3>
              <p>{event.detailsInformation}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FaMapMarkerAlt className="text-blue-500 mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-semibold">Location</h3>
              <p>{event.location}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <FaCalendarAlt className="text-blue-500 flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Date</h3>
                <p>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FaClock className="text-blue-500 flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Time</h3>
                <p>{formatTime(event.time)}</p>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FaUserTie className="text-blue-500 mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-semibold">Organizer Email</h3>
              <p>{event.creatorEmail}</p>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-4 border-t flex justify-between items-center">
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${event.currentStatus === 'upcoming' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>Status: {event.currentStatus}</span>
          <button onClick={onClose} className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Close</button>
        </div>
      </div>
    </div>
  );
}


export default function DoctorDashboardContent() {
  const { user } = useAuth();
  const router = useRouter();

  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  
  const [eventsLoading, setEventsLoading] = useState(true);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  
  const [registeredEvents, setRegisteredEvents] = useState<DocumentData[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<DocumentData | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.uid) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data());
        } else {
          console.warn("Doctor data not found for UID:", user.uid);
          setUserData(null);
        }
      }
      setIsDataLoading(false);
    };
    fetchUserData();
  }, [user]);

  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      if (userData?.eventRegistered && userData.eventRegistered.length > 0) {
        try {
          const eventIds = userData.eventRegistered;
          const eventsRef = collection(db, 'events');

          const q = query(
            eventsRef, 
            where(documentId(), 'in', eventIds),
            where("currentStatus", "==", "upcoming") 
          );
          
          const eventSnapshot = await getDocs(q);

          if (!eventSnapshot.empty) {
            const eventsData = eventSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Array<{ id: string; date: string; [key: string]: any }>;
            eventsData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setRegisteredEvents(eventsData);
          } else {
            setRegisteredEvents([]);
          }
        } catch (error) {
          console.error("Error fetching registered events: ", error);
        } finally {
          setEventsLoading(false);
        }
      } else {
        setRegisteredEvents([]);
        setEventsLoading(false);
      }
    };

    if (!isDataLoading) {
      fetchRegisteredEvents();
    }
  }, [userData, isDataLoading]);

  const formatTime = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(":");
    const hoursNum = parseInt(hours, 10);
    const suffix = hoursNum >= 12 ? "PM" : "AM";
    const convertedHours = ((hoursNum + 11) % 12) + 1;
    return `${convertedHours}:${minutes} ${suffix}`;
  };

  if (isDataLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
        <p>Loading your doctor dashboard...</p>
      </div>
    );
  }

  const doctorDetails = userData?.doctor_details;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-12">
      <h1 className="text-4xl font-bold text-gray-800">
        Welcome back, Dr. {userData?.profile?.name || "Doctor"}
      </h1>

      {/* Quick Info */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-2xl font-semibold text-gray-800">Your Profile Summary</h2>
        <p className="text-gray-600 mt-2">
          Specialization: <span className="font-semibold">{doctorDetails?.specialization?.join(", ") || "N/A"}</span>
        </p>
        <p className="text-gray-600">
          Experience: <span className="font-semibold">{doctorDetails?.years_of_experience} years</span>
        </p>
        <p className="text-gray-600">
          Current Hospital: <span className="font-semibold">{doctorDetails?.current_hospital || "N/A"}</span>
        </p>
        <p className="text-gray-600">
          Average Rating: ⭐ {doctorDetails?.ratings?.avg_rating || "0"} ({doctorDetails?.ratings?.total_reviews || 0} reviews)
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Create Blogs</h2>
          <p className="text-gray-500 mt-2">Share your knowledge by writing health-related blogs.</p>
          <button
            onClick={() => router.push("/main/create-post")}
            className="mt-4 px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <FaCalendarCheck /> Create Blogs
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Set Availability</h2>
          <p className="text-gray-500 mt-2">Update your available consultation slots.</p>
          <button
            onClick={() => router.push("/main/doctor/availability")}
            className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <FaClock /> Update Availability
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Patient Reports</h2>
          <p className="text-gray-500 mt-2">Review patient-submitted disease reports.</p>
          <button
            onClick={() => router.push("/main/doctor/reports")}
            className="mt-4 px-5 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 flex items-center gap-2"
          >
            <FaFileMedical /> View Reports
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Track Outbreak</h2>
          <p className="text-gray-500 mt-2">Monitor and manage disease outbreaks in your area.</p>
          <button
            onClick={() => router.push("/main/diseasemap")}
            className="mt-4 px-5 py-2 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 flex items-center gap-2"
          >
            <MdApi /> View Outbreaks
          </button>
        </div>
      </div>

      {/* My Registered Events Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">My Registered Events</h2>
        <div className="mt-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          <div className="hidden md:grid grid-cols-5 gap-4 px-4 py-2 text-left text-sm font-semibold text-gray-500">
            <div className="col-span-2">Event Name</div>
            <div>Date & Time</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
          {eventsLoading ? (
            <p className="p-4">Loading your events...</p>
          ) : registeredEvents.length > 0 ? (
            registeredEvents.map((event) => (
              <div key={event.id} className="grid grid-cols-2 md:grid-cols-5 gap-4 items-center px-4 py-3 border-t text-gray-800">
                <div className="col-span-2 font-semibold">{event.eventType}</div>
                <div>
                  {event.date}, {formatTime(event.time)}
                </div>
                <div>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800`}>
                        {event.currentStatus}
                    </span>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => setSelectedEvent(event)}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="p-4 text-gray-500">You haven't registered for any upcoming events yet.</p>
          )}
        </div>
      </div>

      {/* Floating Action Button for Chatbot */}
      {/* <div className="fixed bottom-5 right-5">
        <button
          className="w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 z-50"
          title="Chat with our AI Assistant"
          onClick={() => setIsChatbotOpen(true)}
        >
          <FaCommentDots size={24} />
        </button>
      </div>

      {isChatbotOpen && <ChatbotModal onClose={() => setIsChatbotOpen(false)} />}
      
      {selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          formatTime={formatTime}
        />
      )} */}
    </div>
  );
}