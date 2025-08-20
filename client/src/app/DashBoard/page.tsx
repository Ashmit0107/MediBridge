"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, signOut } from "firebase/auth";
//import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebaseconfig";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";
import UserDashboardHeader from '@/components/UserDashboardHeader';
import UserDashboardContent from '@/components/UserDashboardContent';
import DoctorDashboardHeader from "@/components/DoctorDashboardHeader";
import DoctorDashboardContent from "@/components/DoctorDashboardContent";
import NGODashboardHeader from "@/components/NGODashboardHeader";
import NGODashboardContent from "@/components/NGODashboardContext";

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

   const handleJoinNow = (roomCode: string) => {
    if (roomCode) {
      
      router.push(`/meeting/${roomCode}`);
    } else {
      
      alert("This appointment is still pending approval. A meeting room is not yet available.");
    }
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
                {appointments.map(app => (
                  <div key={app.id} className="p-4 bg-yellow-50 rounded-xl shadow-sm border border-yellow-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <p className="font-bold text-yellow-800">
                        {/* Show patient or doctor name depending on role */}
                        {userData.role === 'doctor' ? `Patient: ${app.userName}` : `Doctor: ${app.doctorAllottedName}`}
                      </p>
                      <p className="text-sm text-gray-600">{formatDateTime(app.dateTime)}</p>
                    </div>
                    {/* The "Join Now" button is present, but will be disabled as 'roomCode' is null for pending items */}
                    <button 
                      onClick={() => handleJoinNow(app.roomCode)}
                      disabled={!app.roomCode}
                      className="w-full md:w-auto px-4 py-2 bg-gray-400 text-white font-semibold rounded-lg cursor-not-allowed shadow-md"
                    >
                      Join Now
                    </button>
                  </div>
                ))}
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
            <div className="p-6 bg-blue-50 rounded-xl shadow">
              <p className="text-gray-600">Settings panel coming soon...</p>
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

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-white via-blue-50 to-blue-100">
      <NavBar user={{ name: userData?.name, email: user?.email }} />
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 py-10 gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-white/80 border border-blue-100 rounded-2xl shadow-lg p-6 mb-8 md:mb-0 md:mr-8">
          <h2 className="text-2xl font-bold mb-8 text-blue-700">HealthHub</h2>
          <nav className="space-y-4">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'dashboard' ? 'bg-blue-100' : ''}`}
            >
              Dashboard
            </button>
            
            <button 
              onClick={() => setActiveView('profile')}
              className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'profile' ? 'bg-blue-100' : ''}`}
            >
              Profile
            </button>
            
            {(userData?.role === 'patient' || userData?.role === 'doctor') && (
              <button
                onClick={() => setActiveView('health-records')}
                className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'health-records' ? 'bg-blue-100' : ''}`}
              >
                {userData.role === 'doctor' ? 'Clinic Options' : 'Health Records'}
              </button>
            )}

            {userData?.role === 'ngo' && (
              <button
                onClick={() => setActiveView('ngo-details')}
                className={`block w-full text-left p-2 rounded font-semibold text-green-700 hover:bg-green-100 ${activeView === 'ngo-details' ? 'bg-green-100' : ''}`}
              >
                NGO Details
              </button>
            )}
            
            <button 
              onClick={() => setActiveView('appointments')}
              className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'appointments' ? 'bg-blue-100' : ''}`}
            >
              Appointments
            </button>
            
            <button 
              onClick={() => setActiveView('settings')}
              className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'settings' ? 'bg-blue-100' : ''}`}
            >
              Settings
            </button>
            
            <button
              onClick={handleLogout}
              className="block w-full text-left p-2 rounded bg-red-500 text-white hover:bg-red-600 font-semibold mt-4"
            >
              Logout
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 bg-white/80 border border-blue-100 rounded-2xl shadow-xl">
          {userData ? (
            renderContent()
          ) : (
            <p>Loading your data...</p>
          )}

          {/* Activity Log - Always show at bottom if it exists */}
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
