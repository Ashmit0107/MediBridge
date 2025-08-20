"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebaseconfig";
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc, DocumentData } from "firebase/firestore";
import { FaCalendarCheck, FaClock, FaFileMedical, FaCommentDots } from "react-icons/fa";
import { MdApi } from "react-icons/md";

export default function DoctorDashboardContent() {
  const { user } = useAuth();
  const router = useRouter();

  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const [latestEvent, setLatestEvent] = useState<DocumentData | null>(null);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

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
    const fetchLatestEvent = async () => {
      try {
        const eventsRef = collection(db, "events");
        const q = query(eventsRef, where("currentStatus", "==", "upcoming"), orderBy("date", "asc"), limit(1));
        const eventSnapshot = await getDocs(q);
        if (!eventSnapshot.empty) {
          const eventDoc = eventSnapshot.docs[0];
          const eventData = eventDoc.data();
          let organizerName = eventData.organisername;
          if (eventData.creatorId) {
            const userRef = doc(db, "users", eventData.creatorId);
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
          <h2 className="text-2xl font-semibold text-gray-800">Manage Appointments</h2>
          <p className="text-gray-500 mt-2">View and manage upcoming patient consultations.</p>
          <button
            onClick={() => router.push("/main/doctor/appointments")}
            className="mt-4 px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <FaCalendarCheck /> View Appointments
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
          <h2 className="text-2xl font-semibold text-gray-800">Track OutBreak</h2>
          <p className="text-gray-500 mt-2">Monitor and manage disease outbreaks in your area.</p>
          <button
            onClick={() => router.push("/main/doctor/outbreaks")}
            className="mt-4 px-5 py-2 bg-black text-white font-semibold rounded-lg hover:bg-red-700 flex items-center gap-2"
          >
            <MdApi /> View Outbreaks
          </button>
        </div>
      </div>

      {/* Upcoming Events (same as patients) */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Upcoming Events</h2>
        <div className="mt-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          <div className="hidden md:grid grid-cols-6 gap-4 px-4 py-2 text-left text-sm font-semibold text-gray-500">
            <div className="col-span-1">Event</div>
            <div className="col-span-1">Date & Time</div>
            <div className="col-span-1">Organizer</div>
            <div className="col-span-1">Location</div>
            <div className="col-span-1">Type</div>
            <div className="col-span-1">Action</div>
          </div>
          {eventsLoading ? (
            <p className="p-4">Loading event...</p>
          ) : latestEvent ? (
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center px-4 py-3 border-t text-gray-800">
              <div className="font-semibold">{latestEvent.eventType}</div>
              <div>
                {latestEvent.date}, {formatTime(latestEvent.time)}
              </div>
              <div>{latestEvent.organizerDisplayName}</div>
              <div>{latestEvent.location}</div>
              <div>
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  {latestEvent.eventType}
                </span>
              </div>
              <div>
                <button
                  onClick={() => router.push(`/main/events/${latestEvent.id}`)}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  View Details
                </button>
              </div>
            </div>
          ) : (
            <p className="p-4 text-gray-500">No upcoming events right now.</p>
          )}
        </div>
      </div>

      {/* Floating Chatbot Button
      <div className="fixed bottom-5 right-5">
        <button
          className="w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 z-50"
          title="Chat with our AI Assistant"
          onClick={() => setIsChatbotOpen(true)}
        >
          <FaCommentDots size={24} />
        </button>
      </div>

      {isChatbotOpen && <ChatbotModal onClose={() => setIsChatbotOpen(false)} />} */}
    </div>
  );
}
