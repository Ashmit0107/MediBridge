"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebaseconfig";
//import { doc, getDoc, DocumentData } from "firebase/firestore";
import { FaBullhorn, FaTasks, FaUsers } from "react-icons/fa";
import { collection, query, where, getDocs, doc, getDoc, DocumentData, Timestamp } from 'firebase/firestore';

export default function NGODashboardContent() {
  const { user } = useAuth();
  const router = useRouter();

  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [registeredEvents, setRegisteredEvents] = useState<DocumentData[]>([]);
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
          console.warn("NGO data not found for UID:", user.uid);
          setUserData(null);
        }
      }
      setIsDataLoading(false);
    };
    fetchUserData();
  }, [user]);
useEffect(() => {
    // This function will only run if we have userData and it contains registered event IDs
    if (!userData || !userData.eventRegistered || userData.eventRegistered.length === 0) {
      setEventsLoading(false);
      setRegisteredEvents([]); // Ensure the list is empty if no events are registered
      return;
    }

    const fetchRegisteredEvents = async () => {
      try {
        const eventsRef = collection(db, 'events');
        // Use the 'in' query to fetch all documents whose ID is in the user's eventRegistered array
        const q = query(eventsRef, where('__name__', 'in', userData.eventRegistered));
        
        const eventSnapshot = await getDocs(q);
        
        if (!eventSnapshot.empty) {
          const eventsData = eventSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setRegisteredEvents(eventsData);
        }
      } catch (error) {
        console.error("Error fetching registered events: ", error);
      } finally {
        setEventsLoading(false);
      }
    };

    fetchRegisteredEvents();
  }, [userData]);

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
        <p>Loading your NGO dashboard...</p>
      </div>
    );
  }

  const ngoDetails = userData?.ngo_details;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-12">
      <h1 className="text-4xl font-bold text-gray-800">
        Welcome, {ngoDetails?.organization_name || "NGO"}
      </h1>

      {/* Quick Info */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-2xl font-semibold text-gray-800">Organization Overview</h2>
        <p className="text-gray-600 mt-2">
          Mission: <span className="font-semibold">{ngoDetails?.mission || "N/A"}</span>
        </p>
        <p className="text-gray-600">
          Focus Areas: <span className="font-semibold">{ngoDetails?.focus_areas?.join(", ") || "N/A"}</span>
        </p>
        <p className="text-gray-600">
          Contact: <span className="font-semibold">{ngoDetails?.contact_person?.name} ({ngoDetails?.contact_person?.designation})</span>
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Manage Events</h2>
          <p className="text-gray-500 mt-2">Create and manage health camps and awareness drives.</p>
          <button
            onClick={() => router.push("/main/create-event")}
            className="mt-4 px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <FaBullhorn /> Manage Events
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Active Projects</h2>
          <p className="text-gray-500 mt-2">Track and update your ongoing community projects.</p>
          <button
            onClick={() => router.push("/main/ngo/projects")}
            className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <FaTasks /> Manage Projects
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Volunteers</h2>
          <p className="text-gray-500 mt-2">Manage your team of dedicated volunteers.</p>
          <button
            onClick={() => router.push("/main/ngo/volunteers")}
            className="mt-4 px-5 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 flex items-center gap-2"
          >
            <FaUsers /> View Volunteers
          </button>
        </div>
      </div>

      {/* Active Projects List */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Current Projects</h2>
        <div className="mt-4 bg-white rounded-lg shadow-md p-4 border border-gray-200">
          {ngoDetails?.active_projects && ngoDetails.active_projects.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {ngoDetails.active_projects.map((project: any) => (
                <li key={project.project_id} className="py-4">
                  <h3 className="font-semibold text-lg">{project.title}</h3>
                  <p className="text-sm text-gray-500">Ends on: {project.end_date}</p>
                  <p className="text-sm">Beneficiaries: {project.beneficiaries}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-gray-500">No active projects at the moment.</p>
          )}
        </div>
      </div>
    </div>
  );
}
