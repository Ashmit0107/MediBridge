"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, signOut } from "firebase/auth";



import { db } from "../../lib/firebaseconfig";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";
import Dock, { DockItemData } from "@/react_bits/Dock";
import { VscHome, VscAccount, VscArchive, VscSettingsGear, VscSignOut, VscNotebook } from "react-icons/vsc";
import UserDashboardHeader from '@/components/UserDashboardHeader';
import UserDashboardContent from '@/components/UserDashboardContent';
import DoctorDashboardHeader from "@/components/DoctorDashboardHeader";
import DoctorDashboardContent from "@/components/DoctorDashboardContent";
import NGODashboardHeader from "@/components/NGODashboardHeader";
import NGODashboardContent from "@/components/NGODashboardContext";
//import SocketHandler from "../pages/api/socket";

import { doc, getDoc, collection, query, where, onSnapshot, DocumentData, Timestamp } from "firebase/firestore";






const formatDateTime = (timestamp: Timestamp) => {
  if (!timestamp) return 'Date not set';
  return timestamp.toDate().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};


export default function Dashboard() {
  const [userData, setUserData] = useState<any>(null);
  const router = useRouter();
  const auth = getAuth();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return; 
    if (!user) {
      router.push("/Login");
      return;
    }
    const fetchData = async () => {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setUserData(userSnap.data());
      }
    };
    fetchData();
  }, [user, loading, router]);


  const [activeView, setActiveView] = useState<string>('dashboard');

  const [appointments, setAppointments] = useState<DocumentData[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);



  useEffect(() => {
    
    if (activeView !== 'appointments' || !user || !userData?.role) {
      return;
    }

    setAppointmentsLoading(true);

    
    const userRoleField = userData.role === 'doctor' ? 'doctorAllottedId' : 'userId';

    
    const q = query(
      collection(db, 'consultations'),
      where(userRoleField, '==', user.uid),
      where('status', '==', 'pending') 
    );

    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointments(docs);
      setAppointmentsLoading(false);
    });

    
    return () => unsubscribe();
  }, [activeView, user, userData]); 


  const handleLogout = async () => {
    await signOut(auth);
    router.push("/Login");
  };

  const handleEditProfile = () => {
    router.push("/EditProfile");
  };

  const handleDeleteProfile = () => {
    router.push("/DeleteProfile");
  };

// Need Implementation
const handleJoinNow = (roomCode: any, router: any) => {
  
  const code = roomCode !== null && roomCode !== undefined ? String(roomCode).trim() : "";
  if (code !== "") {
    router.push(`/meeting/${code}`);
  } else {
    alert("This appointment's meeting room is not yet available. Please contact support.");
  }
};

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

const handleCancelAppointment = async (appointment: any) => {
  // Always allow cancel if button is shown (logic handled in render)
  await import("firebase/firestore").then(({ doc, deleteDoc }) =>
    deleteDoc(doc(db, "consultations", appointment.id))
  );
  setAppointments((prev) => prev.filter((a) => a.id !== appointment.id));
  alert("Appointment cancelled successfully.");
};
  
  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        if (userData?.role === 'doctor') {
          return (
            <div>
              <DoctorDashboardHeader />
              <DoctorDashboardContent />
            </div>
          );
        }
        if (userData?.role === 'ngo') {
          return (
            <div>
              <NGODashboardHeader />
              <NGODashboardContent />
            </div>
          );
        }
        return (
          <div>
            <UserDashboardHeader />
            <UserDashboardContent />
          </div>
        );
      case 'profile':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Profile</h1>
            {userData ? (
              <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-blue-800">Profile Information</h2>
                <p className="text-black"><strong>Name:</strong> {userData.profile?.name}</p>
                <p className="text-black"><strong>Email:</strong> {userData.profile?.email}</p>
                <p className="text-black"><strong>Phone:</strong> {userData.profile?.phone}</p>
                <p className="text-black"><strong>Date of Birth:</strong> {userData.profile?.dob}</p>
                <p className="text-black"><strong>Gender:</strong> {userData.profile?.gender}</p>
                <p className="text-black"><strong>Address:</strong> {userData.profile?.address?.street}, {userData.profile?.address?.city}, {userData.profile?.address?.state}, {userData.profile?.address?.country} - {userData.profile?.address?.pincode}</p>
                <p className="text-black"><strong>Role:</strong> {userData.role}</p>
              </div>
            ) : (
              <p>Loading profile data...</p>
            )}
          </div>
        );
      case 'health-records':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">
              {userData?.role === 'doctor' ? 'Clinic & Professional Info' : 'Health Records'}
            </h1>
            {userData?.role === "patient" && userData.health_history ? (
              <div className="p-6 bg-green-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-green-800">Health History</h2>
                <p className="text-black"><strong>Chronic Conditions:</strong> {userData.health_history.chronic_conditions?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Allergies:</strong> {userData.health_history.allergies?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Medications:</strong> {userData.health_history.medications?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Past Surgeries:</strong> {userData.health_history.past_surgeries?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Family History:</strong> {userData.health_history.family_history?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Lifestyle:</strong> {userData.health_history.lifestyle && Object.entries(userData.health_history.lifestyle).map(([k, v]) => `${k}: ${v}`).join(", ")}</p>
                <p className="text-black"><strong>Emergency Contact:</strong> {userData.health_history.emergency_contact?.name} ({userData.health_history.emergency_contact?.relation}) - {userData.health_history.emergency_contact?.phone}</p>
              </div>
            ) : userData?.role === "doctor" && userData.doctor_details ? (
              <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-blue-800">Doctor Information</h2>
                <p className="text-black"><strong>Specialization:</strong> {userData.doctor_details.specialization?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Qualifications:</strong> {userData.doctor_details.qualifications?.join(", ") || "-"}</p>
                <p className="text-black"><strong>Years of Experience:</strong> {userData.doctor_details.years_of_experience}</p>
                <p className="text-black"><strong>Current Hospital:</strong> {userData.doctor_details.current_hospital}</p>
                <p className="text-black"><strong>Consultation Fee:</strong> ₹{userData.doctor_details.consultation_fee}</p>
                <p className="text-black"><strong>Clinic Address:</strong> {userData.doctor_details.clinic_address?.street}, {userData.doctor_details.clinic_address?.city}, {userData.doctor_details.clinic_address?.state} - {userData.doctor_details.clinic_address?.pincode}</p>
              </div>
            ) : (
              <p className="text-gray-600">This section is not applicable for your role.</p>
            )}
          </div>
        );
      case 'appointments':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Pending Appointments</h1>
            {appointmentsLoading ? (
              <p>Loading your pending appointments...</p>
            ) : appointments.length > 0 ? (
              <div className="space-y-4">
                {appointments.map(app => {
                  const appointmentDate = app.dateTime?.toDate ? app.dateTime.toDate() : new Date(app.dateTime);
                  const now = new Date();
                  // 30 minutes buffer after appointment time
                  const joinBufferEnd = new Date(appointmentDate.getTime() + 30 * 60 * 1000);
                  const isJoinActive = now.getTime() < joinBufferEnd.getTime();
                  // Cancel allowed only if more than 6 hours remain
                  const canCancel = appointmentDate.getTime() - now.getTime() >= SIX_HOURS_MS;
                  return (
                    <div key={app.id} className="p-4 bg-yellow-50 rounded-xl shadow-sm border border-yellow-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-1">
                        <p className="font-bold text-yellow-800">
                          {userData.role === 'doctor' ? `Patient: ${app.userName}` : `Doctor: ${app.doctorAllottedName}`}
                        </p>
                        <p className="text-sm text-gray-600">{formatDateTime(app.dateTime)}</p>
                      </div>
                      <div className="flex flex-row gap-2 items-center">
                        {isJoinActive ? (
                          <>
                            <button
                              onClick={() => handleJoinNow(app.roomCode, router)}
                              disabled={!app.roomCode}
                              className={`w-full md:w-auto px-4 py-2 text-white font-semibold rounded-lg shadow-md transition ${app.roomCode ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer' : 'bg-gray-400 cursor-not-allowed'}`}
                            >
                              Join Now
                            </button>
                            {canCancel && (
                              <button
                                onClick={() => handleCancelAppointment(app)}
                                className="w-full md:w-auto px-4 py-2 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition"
                              >
                                Cancel Appointment
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            <span className="px-4 py-2 font-bold text-red-600 rounded-lg shadow-md">Appointment Expired</span>
                            <button
                              onClick={() => {/* TODO: Implement view report logic */}}
                              className="w-full md:w-auto px-4 py-2 bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 transition ml-2"
                            >
                              View Report
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 bg-blue-50 rounded-xl shadow-sm text-center">
                <p className="text-gray-600">You have no pending appointments.</p>
              </div>
            )}
          </div>
        );
      case 'settings':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Settings</h1>
            <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-4">
              <button
                className="px-6 py-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold shadow hover:from-blue-700 hover:to-blue-900 transition w-fit"
                onClick={handleEditProfile}
              >
                Edit Profile
              </button>
            </div>
            <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-4 mt-4">
              <button
                className="px-6 py-2 rounded-full bg-gradient-to-r from-red-600 to-red-800 text-white font-semibold shadow hover:from-red-700 hover:to-red-900 transition w-fit"
                onClick={handleDeleteProfile} 
              >
                Delete Account
              </button>
            </div>
          </div>
        );
      case 'ngo-details':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-green-900 drop-shadow">NGO Details</h1>
            {userData?.role === "ngo" && userData.ngo_details ? (
              <div className="p-6 bg-green-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-green-800">Organization Information</h2>
                <p className="text-black"><strong>Organization Name:</strong> {userData.ngo_details.organization_name}</p>
                <p className="text-black"><strong>Registration ID:</strong> {userData.ngo_details.registration_id}</p>
                <p className="text-black"><strong>Mission:</strong> {userData.ngo_details.mission}</p>
                <p className="text-black"><strong>Focus Areas:</strong> {userData.ngo_details.focus_areas?.join(", ")}</p>
                <h3 className="text-lg font-semibold mt-4 text-green-800">Contact Person</h3>
                <p className="text-black"><strong>Name:</strong> {userData.ngo_details.contact_person?.name}</p>
                <p className="text-black"><strong>Designation:</strong> {userData.ngo_details.contact_person?.designation}</p>
                <p className="text-black"><strong>Phone:</strong> {userData.ngo_details.contact_person?.phone}</p>
                <p className="text-black"><strong>Email:</strong> {userData.ngo_details.contact_person?.email}</p>
                <h3 className="text-lg font-semibold mt-4 text-green-800">Office Address</h3>
                <p className="text-black">
                  {userData.ngo_details.office_address?.street}, {userData.ngo_details.office_address?.city}, {userData.ngo_details.office_address?.state} - {userData.ngo_details.office_address?.pincode}
                </p>
              </div>
            ) : (
              <p className="text-gray-600">NGO details are only available for NGOs.</p>
            )}
          </div>
        );
      default:
        if (userData?.role === 'doctor') {
          return (
            <div>
              <DoctorDashboardHeader />
              <DoctorDashboardContent />
            </div>
          );
        }
        if (userData?.role === 'ngo') {
          return (
            <div>
              <NGODashboardHeader />
              <NGODashboardContent />
            </div>
          );
        }
        return (
          <div>
            <UserDashboardHeader />
            <UserDashboardContent />
          </div>
        );
    }
  };

  // Dock items for navigation
  const dockItems: DockItemData[] = [
    {
      icon: <VscHome size={24} />, label: 'Dashboard', onClick: () => setActiveView('dashboard'),
      className: activeView === 'dashboard' ? 'ring-2 ring-blue-400 text-black' : ''
    },
    {
      icon: <VscAccount size={24} />, label: 'Profile', onClick: () => setActiveView('profile'),
      className: activeView === 'profile' ? 'ring-2 ring-blue-400 text-black' : ''
    },
    ...((userData?.role === 'patient' || userData?.role === 'doctor') ? [{
      icon: <VscNotebook size={24} />, label: userData?.role === 'doctor' ? 'Clinic Options' : 'Health Records', onClick: () => setActiveView('health-records'),
      className: activeView === 'health-records' ? 'ring-2 ring-blue-400 text-black' : ''
    }] : []),
    ...(userData?.role === 'ngo' ? [{
      icon: <VscArchive size={24} />, label: 'NGO Details', onClick: () => setActiveView('ngo-details'),
      className: activeView === 'ngo-details' ? 'ring-2 ring-green-400 text-black' : ''
    }] : []),
    {
      icon: <VscArchive size={24} />, label: 'Appointments', onClick: () => setActiveView('appointments'),
      className: activeView === 'appointments' ? 'ring-2 ring-blue-400 text-black' : ''
    },
    {
      icon: <VscSettingsGear size={24} />, label: 'Settings', onClick: () => setActiveView('settings'),
      className: activeView === 'settings' ? 'ring-2 ring-blue-400 text-black' : ''
    },
    {
      icon: <VscSignOut size={24} />, label: 'Logout', onClick: handleLogout, className: 'ring-2 ring-red-400'
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-white via-blue-50 to-blue-100">
      {/* Full-page background gradient */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white via-blue-50 to-blue-100" aria-hidden="true" /> 
      <NavBar user={{ name: userData?.name, email: user?.email }} />
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 py-10 gap-8">
        {/* Dock at the bottom center */}
        <div className="fixed bottom-0 left-0 w-full flex justify-center z-50 pointer-events-none">
          <div className="pointer-events-auto">
            <Dock items={dockItems} />
          </div>
        </div>
        {/* Main Content */}
        <main className="flex-1 p-6 bg-white/80 border border-blue-100 rounded-2xl shadow-xl mt-4 mb-24">
          {userData ? (
            renderContent()
          ) : (
            <p>Loading your data...</p>
          )}
          {userData?.activity_log && activeView === 'dashboard' && (
            <div className="mt-8 p-6 bg-gray-50 rounded-xl shadow flex flex-col gap-2">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Recent Activity</h2>
              <ul className="list-disc ml-6">
                {userData.activity_log.slice(0, 5).map((log: any, idx: number) => (
                  <li key={idx} className="text-black">
                    <span className="font-semibold">{log.action}</span> - {log.timestamp}
                    {log.doctor_id && <span> (Doctor: {log.doctor_id})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
