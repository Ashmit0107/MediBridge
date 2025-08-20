'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { db } from '@/lib/firebaseconfig';
import { collection, query, where, getDocs, DocumentData } from 'firebase/firestore';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';


async function getCoordsFromPincode(pincode: string): Promise<{ lat: number, lng: number } | null> {
  try {
    
    const response = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&limit=1`);
    if (!response.ok) {
      console.error(`API request failed for pincode ${pincode}`);
      return null;
    }
    const data = await response.json();
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon), 
      };
    }
    console.warn(`No coordinates found for pincode: ${pincode}`);
    return null;
  } catch (error) {
    console.error(`Error fetching coordinates for pincode ${pincode}:`, error);
    return null;
  }
}


const defaultIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
});

export default function DiseaseMap({ onMarkerClick }: { onMarkerClick: (data: DocumentData) => void }) {
  const [markers, setMarkers] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return; 
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const diseasesRef = collection(db, 'diseases');
        const q = query(diseasesRef, where('reportedCase', '>=', 20));
        const querySnapshot = await getDocs(q);
        
        
        const fetchedDataPromises = querySnapshot.docs.map(async (doc) => {
          const data = doc.data();
          
          const coords = await getCoordsFromPincode(data.pincode);
          
          
          return coords ? { ...data, ...coords, id: doc.id } : null;
        });

        
        const fetchedData = (await Promise.all(fetchedDataPromises)).filter(Boolean);

        setMarkers(fetchedData as DocumentData[]);
      } catch (error) {
        console.error("Error fetching disease data for map:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isClient]);

  if (!isClient) {
    return null; 
  }

  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden relative">
      <MapContainer 
        
        center={[20.5937, 78.9629]} 
        zoom={5} 
        scrollWheelZoom={false} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map(marker => (
          <Marker 
            key={marker.id} 
            position={[marker.lat, marker.lng]}
            icon={defaultIcon}
            eventHandlers={{
              click: () => {
                onMarkerClick(marker);
              },
            }}
          >
            <Popup>
              <strong>{marker.disease}</strong><br/>
              Count: {marker.reportedCase}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {loading && <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-[1000]">Loading map data...</div>}
    </div>
  );
}