"use client";

import { useEffect, useState } from 'react';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
import { useAuth } from "@/context/AuthContext";
import { db } from '@/lib/firebaseconfig';
import { FaHandHoldingHeart } from 'react-icons/fa';

export default function NGODashboardHeader() {
  const { user } = useAuth();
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

  const ngoDetails = userData?.ngo_details;
  const profile = userData?.profile;

  return (
    <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-40 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <FaHandHoldingHeart className="text-green-600 text-2xl" />
            <span className="text-xl font-bold text-gray-800">MediBridge NGO Portal</span>
          </div>
          <div className="flex items-center gap-4">
            {isFetchingData ? (
                <div className="text-right animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-40"></div>
                </div>
            ) : ngoDetails && profile && (
              <div className="text-right">
                <div className="font-semibold text-green-800">{ngoDetails.organization_name}</div>
                <div className="text-xs text-gray-500">{profile.email}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
