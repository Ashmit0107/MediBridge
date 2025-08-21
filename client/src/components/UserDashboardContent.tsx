"use client";

import { useEffect, useState } from "react";

import Link from 'next/link';
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebaseconfig";
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc, DocumentData, documentId, Timestamp } from 'firebase/firestore'; // Added Timestamp for type safety

import { FaPlus, FaVideo, FaBookOpen, FaCommentDots, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaInfoCircle, FaUserTie } from 'react-icons/fa'; // Added more icons for the modal
import ChatbotModal from "@/chatmate/ChatbotModal";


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

  
  const eventDate = event?.date && typeof event.date?.toDate === 'function'
    ? event.date.toDate()
    : (event?.date ? new Date(event.date) : null);

  return (
    
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
      onClick={onClose} 
    >
      {/* Modal Content */}
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative transform transition-all duration-300 scale-95 hover:scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl font-bold"
          aria-label="Close"
        >
          &times;
        </button>
        
        {/* Event Header */}
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{event.eventType}</h2>
        <p className="text-sm text-gray-400 mb-6 border-b pb-4">
          Posted on: {formatTimestamp(event.createdAt)}
        </p>

        {/* Event Details Body */}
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

        {/* Modal Footer */}
        <div className="mt-8 pt-4 border-t flex justify-between items-center">
            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                event.currentStatus === 'upcoming' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
                Status: {event.currentStatus}
            </span>
            <button 
                onClick={onClose} 
                className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
}



export default function UserDashboardContent() {
  const { user } = useAuth();
  

  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const [latestEvent, setLatestEvent] = useState<DocumentData | null>(null);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [registeredEvents, setRegisteredEvents] = useState<DocumentData[]>([]);


  const [selectedEvent, setSelectedEvent] = useState<DocumentData | null>(null);
 

  const blogTags = ["Nutrition", "Exercise", "Reproductive Health", "Hygiene", "Mental Well-being"];
  const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-');

  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      if (userData?.eventRegistered && userData.eventRegistered.length > 0) {
        try {
          const eventIds = userData.eventRegistered;
          const eventsRef = collection(db, 'events');
          const q = query(eventsRef, where(documentId(), 'in', eventIds));
          const eventSnapshot = await getDocs(q);

          if (!eventSnapshot.empty) {
            const eventsData = eventSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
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
          <Link href="/main/consultation" passHref>
            <button className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <FaVideo /> Consult Now
            </button>
          </Link>
        </div>
      </div>

      {/* Upcoming Events Table */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">My Registered Events</h2>
        <div className="mt-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          <div className="hidden md:grid grid-cols-5 gap-4 px-4 py-2 text-left text-sm font-semibold text-gray-500">
            <div className="col-span-2">Event Name</div>
            <div>Date & Time</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
          {eventsLoading ? <p className="p-4">Loading your events...</p> : (
            registeredEvents.length > 0 ? (
              registeredEvents.map(event => (
                <div key={event.id} className="grid grid-cols-2 md:grid-cols-5 gap-4 items-center px-4 py-3 border-t text-gray-800">
                  <div className="col-span-2 font-semibold">{event.eventType}</div>
                  <div>{event.date}, {formatTime(event.time)}</div>
                  <div>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      event.currentStatus === 'upcoming' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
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
            ) : <p className="p-4 text-gray-500">You haven't registered for any events yet.</p>
          )}
        </div>
      </div>
      
      
      
      <div className="fixed bottom-5 right-5">
        <button
          className="w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 z-40"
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
      )}
      
    </div>
  );
}