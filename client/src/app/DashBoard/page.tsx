/*

"use client";


import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebaseconfig";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";



export default function Dashboard() {
  const [userData, setUserData] = useState<any>(null);
  const router = useRouter();
  const auth = getAuth();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return; // Wait for auth to resolve
    if (!user) {
      router.push("/SignUp");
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

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/SignUp");
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-white via-blue-50 to-blue-100">
      <NavBar user={{ name: userData?.name, email: user?.email }} />
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 py-10 gap-8">
        
        <aside className="w-full md:w-64 bg-white/80 border border-blue-100 rounded-2xl shadow-lg p-6 mb-8 md:mb-0 md:mr-8">
          <h2 className="text-2xl font-bold mb-8 text-blue-700">HealthHub</h2>
          <nav className="space-y-4">
            <button className="block w-full text-left p-2 rounded hover:bg-blue-100 font-semibold text-blue-700">Dashboard</button>
            <button className="block w-full text-left p-2 rounded hover:bg-blue-100 font-semibold text-blue-700">Profile</button>
            <button className="block w-full text-left p-2 rounded hover:bg-blue-100 font-semibold text-blue-700">Health Records</button>
            <button className="block w-full text-left p-2 rounded hover:bg-blue-100 font-semibold text-blue-700">Appointments</button>
            <button className="block w-full text-left p-2 rounded hover:bg-blue-100 font-semibold text-blue-700">Settings</button>
            <button
              onClick={handleLogout}
              className="block w-full text-left p-2 rounded bg-red-500 text-white hover:bg-red-600 font-semibold mt-4"
            >
              Logout
            </button>
          </nav>
        </aside>

        
        <main className="flex-1 p-6 bg-white/80 border border-blue-100 rounded-2xl shadow-xl">
          <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Welcome to your Dashboard</h1>
          {userData ? (
            <div className="flex flex-col gap-8">
              
              <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-blue-800">Profile</h2>
                <p className="text-black"><strong>Name:</strong> {userData.profile?.name}</p>
                <p className="text-black"><strong>Email:</strong> {userData.profile?.email}</p>
                <p className="text-black"><strong>Phone:</strong> {userData.profile?.phone}</p>
                <p className="text-black"><strong>Date of Birth:</strong> {userData.profile?.dob}</p>
                <p className="text-black"><strong>Gender:</strong> {userData.profile?.gender}</p>
                <p className="text-black"><strong>Address:</strong> {userData.profile?.address?.street}, {userData.profile?.address?.city}, {userData.profile?.address?.state}, {userData.profile?.address?.country} - {userData.profile?.address?.pincode}</p>
                <p className="text-black"><strong>Role:</strong> {userData.role}</p>
              </div>

              
              {userData.role === "patient" && userData.health_history && (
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
              )}

              
              {userData.role === "doctor" && userData.doctor_details && (
                <div className="p-6 bg-purple-50 rounded-xl shadow flex flex-col gap-2">
                  <h2 className="text-xl font-semibold mb-4 text-purple-800">Doctor Details</h2>
                  <p className="text-black"><strong>Specialization:</strong> {userData.doctor_details.specialization?.join(", ") || "-"}</p>
                  <p className="text-black"><strong>Registration #:</strong> {userData.doctor_details.registration_number}</p>
                  <p className="text-black"><strong>Qualifications:</strong> {userData.doctor_details.qualifications?.join(", ") || "-"}</p>
                  <p className="text-black"><strong>Experience:</strong> {userData.doctor_details.years_of_experience} years</p>
                  <p className="text-black"><strong>Current Hospital:</strong> {userData.doctor_details.current_hospital}</p>
                  <p className="text-black"><strong>Clinic Address:</strong> {userData.doctor_details.clinic_address?.street}, {userData.doctor_details.clinic_address?.city}, {userData.doctor_details.clinic_address?.state}, {userData.doctor_details.clinic_address?.pincode}</p>
                  <p className="text-black"><strong>Consultation Fee:</strong> ₹{userData.doctor_details.consultation_fee}</p>
                  <p className="text-black"><strong>Availability:</strong> {userData.doctor_details.availability && Object.entries(userData.doctor_details.availability).map(([day, slots]) => `${day}: ${(slots as string[]).join(" / ")}`).join(", ")}</p>
                  <p className="text-black"><strong>Ratings:</strong> {userData.doctor_details.ratings?.avg_rating} ({userData.doctor_details.ratings?.total_reviews} reviews)</p>
                </div>
              )}

              
              {userData.role === "ngo" && userData.ngo_details && (
                <div className="p-6 bg-yellow-50 rounded-xl shadow flex flex-col gap-2">
                  <h2 className="text-xl font-semibold mb-4 text-yellow-800">NGO Details</h2>
                  <p className="text-black"><strong>Organization Name:</strong> {userData.ngo_details.organization_name}</p>
                  <p className="text-black"><strong>Registration ID:</strong> {userData.ngo_details.registration_id}</p>
                  <p className="text-black"><strong>Mission:</strong> {userData.ngo_details.mission}</p>
                  <p className="text-black"><strong>Focus Areas:</strong> {userData.ngo_details.focus_areas?.join(", ") || "-"}</p>
                  <p className="text-black"><strong>Contact Person:</strong> {userData.ngo_details.contact_person?.name} ({userData.ngo_details.contact_person?.designation}) - {userData.ngo_details.contact_person?.phone}</p>
                  <p className="text-black"><strong>Office Address:</strong> {userData.ngo_details.office_address?.street}, {userData.ngo_details.office_address?.city}, {userData.ngo_details.office_address?.state}, {userData.ngo_details.office_address?.pincode}</p>
                  <p className="text-black"><strong>Active Projects:</strong> {userData.ngo_details.active_projects && userData.ngo_details.active_projects.map((p: any) => `${p.title} (${p.start_date} to ${p.end_date})`).join(", ")}</p>
                  <p className="text-black"><strong>Volunteers:</strong> {userData.ngo_details.volunteers && userData.ngo_details.volunteers.map((v: any) => `${v.name} (${v.role})`).join(", ")}</p>
                </div>
              )}

              
              {userData.activity_log && (
                <div className="p-6 bg-gray-50 rounded-xl shadow flex flex-col gap-2">
                  <h2 className="text-xl font-semibold mb-4 text-gray-800">Activity Log</h2>
                  <ul className="list-disc ml-6">
                    {userData.activity_log.map((log: any, idx: number) => (
                      <li key={idx} className="text-black">
                        <span className="font-semibold">{log.action}</span> - {log.timestamp}
                        {log.doctor_id && <span> (Doctor: {log.doctor_id})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p>Loading your data...</p>
          )}
        </main>
      </div>
    </div>
  );
}

*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebaseconfig";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";
import UserDashboardHeader from '@/components/UserDashboardHeader';
import UserDashboardContent from '@/components/UserDashboardContent';

export default function Dashboard() {
  const [userData, setUserData] = useState<any>(null);
  const router = useRouter();
  const auth = getAuth();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return; 
    if (!user) {
      router.push("/SignUp");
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

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/SignUp");
  };

  const [activeView, setActiveView] = useState<string>('dashboard');

  
  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Welcome to your Dashboard</h1>
            
            <UserDashboardContent userData={userData} />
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
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Health Records</h1>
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
            ) : (
              <p className="text-gray-600">Health records are only available for patients.</p>
            )}
          </div>
        );
      case 'appointments':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Appointments</h1>
            <div className="p-6 bg-blue-50 rounded-xl shadow">
              <p className="text-gray-600">Appointments feature coming soon...</p>
            </div>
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
      case 'appointments':
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Appointments</h1>
            <div className="p-6 bg-blue-50 rounded-xl shadow">
              <p className="text-gray-600">Appointments feature coming soon...</p>
            </div>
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
      default:
        return (
          <div>
            <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Welcome to your Dashboard</h1>
            <UserDashboardContent userData={userData} />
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
            
            <button 
              onClick={() => setActiveView('health-records')}
              className={`block w-full text-left p-2 rounded font-semibold text-blue-700 hover:bg-blue-100 ${activeView === 'health-records' ? 'bg-blue-100' : ''}`}
            >
              Health Records
            </button>
            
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
