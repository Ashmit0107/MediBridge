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
        {/* Sidebar */}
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

        {/* Main Content */}
        <main className="flex-1 p-6 bg-white/80 border border-blue-100 rounded-2xl shadow-xl">
          <h1 className="text-3xl font-extrabold mb-6 text-blue-900 drop-shadow">Welcome to your Dashboard</h1>
          {userData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profile Info */}
              <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-blue-800">Profile Information</h2>
                <p className="text-black"><strong>Name:</strong> {userData.name}</p>
                <p className="text-black"><strong>Email:</strong> {userData.email}</p>
                <p className="text-black"><strong>Phone:</strong> {userData.phone}</p>
                <p className="text-black"><strong>Address:</strong> {userData.address}</p>
                <p className="text-black"><strong>Pincode:</strong> {userData.pincode}</p>
              </div>

              {/* Health History */}
              <div className="p-6 bg-blue-50 rounded-xl shadow flex flex-col gap-2">
                <h2 className="text-xl font-semibold mb-4 text-blue-800">Health History</h2>
                <p className="text-black"><strong>Allergies:</strong> {userData.health_history?.allergies || "N/A"}</p>
                <p className="text-black"><strong>Chronic Conditions:</strong> {userData.health_history?.chronic_conditions || "N/A"}</p>
                <p className="text-black"><strong>Medications:</strong> {userData.health_history?.medications || "N/A"}</p>
              </div>
            </div>
          ) : (
            <p>Loading your data...</p>
          )}
        </main>
      </div>
    </div>
  );
}
