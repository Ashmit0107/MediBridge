"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
import { useAuth } from "@/context/AuthContext";
import { db } from '@/lib/firebaseconfig';

export default function UserDashboardHeader() {
  const { user } = useAuth();
  const pathname = usePathname();

  
  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [isFetchingData, setIsFetchingData] = useState(true);

  const navLinks = [
    { name: 'Dashboard', href: '#' },
    { name: 'Events', href: '#' },
    { name: 'Consultation', href: '#' },
  ];

  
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

  return (
    <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-40 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/main/dashboard" className="text-xl font-bold text-gray-800">
            MediBridge
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-semibold relative transition-colors duration-200 ${
                  pathname.startsWith(link.href)
                    ? 'text-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                {link.name}
                {pathname.startsWith(link.href) && (
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-pink-500 rounded-full" />
                )}
              </Link>
            ))}
          </nav>
          
          
          
        </div>
      </div>
    </header>
  );
}