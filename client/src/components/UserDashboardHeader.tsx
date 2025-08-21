"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
import { useAuth } from "@/context/AuthContext";
import { db } from '@/lib/firebaseconfig';
import { FaUserMd } from 'react-icons/fa';


export default function UserDashboardHeader() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isFetchingData, setIsFetchingData] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.uid) {
        setIsFetchingData(true);
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data());
        } else {
          setUserData(null);
        }
        setIsFetchingData(false);
      } else {
        setIsFetchingData(false);
      }
    };
    fetchUserData();
  }, [user]);

  const profile = userData?.profile;

  return (
    <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-40 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            {/* You can use a different icon for Patient if desired */}
            <span className="text-blue-600 text-2xl">🧑‍⚕️</span>
            <span className="text-xl font-bold text-gray-800">MediBridge Patient Portal</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            {/* Add patient-specific navigation here if needed */}
          </nav>
          <div className="flex items-center gap-4">
            {profile && (
              <div className="text-right">
                <div className="font-semibold text-blue-800">{profile.name}</div>
                <div className="text-xs text-gray-500">{profile.email}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}