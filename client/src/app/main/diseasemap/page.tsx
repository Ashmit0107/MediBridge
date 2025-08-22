'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { DocumentData } from 'firebase/firestore';


const DiseaseMap = dynamic(() => import('@/components/DiseaseMap'), { 
  ssr: false, 
  
  loading: () => <div className="w-full h-[400px] bg-gray-200 rounded-lg flex items-center justify-center">Loading Map...</div>
});

export default function DiseaseMapPage() {
  const router = useRouter();
  
  
  const [selectedLocation, setSelectedLocation] = useState<DocumentData | null>(null);

  
  const handleMarkerClick = (data: DocumentData) => {
    setSelectedLocation(data);
  };
  
  


  return (
    <div className="min-h-screen w-full relative">
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white via-blue-50 to-blue-100" aria-hidden="true" />

    <div className="max-w-7xl mt-4 mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 bg-white bg-opacity-90 rounded-xl shadow-xl">
      <div>
        <button 
          onClick={() => router.back()} 
          className="text-sm font-semibold text-gray-600 hover:text-gray-900 mb-2"
        >
          &larr; Back
        </button>
        <h1 className="text-4xl font-bold text-gray-900">Disease Tracker</h1>
      </div>

      
      
      {/* Map and Search Section */}
      <div className="relative">
        <div className="absolute top-4 left-4 w-full max-w-xs z-[1000]">
          
        </div>
        {/* The DiseaseMap component is rendered here */}
        <DiseaseMap onMarkerClick={handleMarkerClick} />
      </div>

      {/* Selected Location Details Panel */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Selected Location Details</h2>
        {selectedLocation ? (
          // If a location is selected, display its details
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Pincode</span>
              <span className="font-semibold text-gray-800">{selectedLocation.pincode}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Disease</span>
              <span className="font-semibold text-gray-800">{selectedLocation.disease}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Number Reported</span>
              <span className="font-semibold text-gray-800">{selectedLocation.reportedCase}</span>
            </div>
          </div>
        ) : (
          // If no location is selected, show a placeholder message
          <p className="text-sm text-gray-500">Click a marker on the map to see details.</p>
        )}
      </div>
    </div>
    </div>
  );
}