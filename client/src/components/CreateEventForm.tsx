'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebaseconfig'; // Make sure this path is correct
import { collection, addDoc, serverTimestamp, getDoc, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const eventTypes = [
  "Consultation",
  "Immunization Drives",
  "Free Health Checkups",
  "Mental Health Camps",
  "Blood Donation",
  "Wellness Programs",
];

// Interface for the confirmation card data
interface ConfirmationData {
  eventType: string;
  location: string;
  date: string;
  time: string;
  detailsInformation: string;
}

export default function CreateEventForm() {
  const { user } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    eventType: 'Consultation',
    location: '',
    date: '',
    time: '',
    detailsInformation: '',
  });

  // State for the success/failure flow
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmationData, setConfirmationData] = useState<ConfirmationData | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setStatusMessage({ type: 'error', message: "You must be logged in to create an event." });
      return;
    }
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists() || userDoc.data().role !== 'ngo') {
        setStatusMessage({ type: 'error', message: 'Only NGO accounts can create events.' });
        setIsSubmitting(false);
        return;
      }

      await addDoc(collection(db, 'events'), {
        creatorId: user.uid,
        creatorEmail: user.email,
        ...formData,
        currentStatus: 'upcoming',
        createdAt: serverTimestamp(),
      });

      // --- Success Flow ---
      setConfirmationData(formData);
      setIsSubmitted(true);
      setStatusMessage({ type: 'success', message: 'Event created successfully!' });

    } catch (error) {
      // --- Failure Flow ---
      console.error("Error creating event: ", error);
      setStatusMessage({ type: 'error', message: 'Failed to create event. Please try again.' });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setStatusMessage(null), 4000); // Hide toast after 4 seconds
    }
  };

  const handleCreateAnother = () => {
    setIsSubmitted(false);
    setConfirmationData(null);
    setFormData({
      eventType: 'Consultation',
      location: '',
      date: '',
      time: '',
      detailsInformation: '',
    });
  };

  // Consistent styling constants
  const inputStyles = "mt-1 block w-full px-4 py-2 bg-blue-50 border border-blue-200 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800";
  const labelStyles = "block text-sm font-bold text-blue-700";

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-8">
       <button onClick={() => isSubmitted ? handleCreateAnother() : router.back()} className="text-sm font-semibold text-blue-600 hover:text-blue-800 mb-6 flex items-center">
        &larr; Back
      </button>

      {isSubmitted && confirmationData ? (
        // --- Confirmation Postcard ---
        <div className="text-center">
            <h1 className="text-4xl font-extrabold text-blue-700">Event Created!</h1>
            <p className="mt-2 text-blue-500">Your event has been successfully created and is now listed.</p>
            <div className="mt-10 p-8 bg-blue-50 rounded-lg border-2 border-blue-200 text-left space-y-4 shadow-sm">
                <h3 className="text-xl font-bold text-blue-800 border-b pb-2 mb-4">Event Summary</h3>
                <div>
                    <p className={labelStyles}>Event Type</p>
                    <p className="text-gray-800">{confirmationData.eventType}</p>
                </div>
                <div>
                    <p className={labelStyles}>Location</p>
                    <p className="text-gray-800">{confirmationData.location}</p>
                </div>
                <div>
                    <p className={labelStyles}>Date & Time</p>
                    <p className="text-gray-800">{new Date(confirmationData.date).toDateString()} at {confirmationData.time}</p>
                </div>
                 <div>
                    <p className={labelStyles}>Details</p>
                    <p className="text-gray-800">{confirmationData.detailsInformation}</p>
                </div>
            </div>
            <button onClick={handleCreateAnother} className="mt-8 w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-md transition-colors">
                Create Another Event
            </button>
        </div>
      ) : (
        
        <>
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-blue-700">Create a New Event</h1>
                <p className="mt-2 text-blue-500">Provide the details for your community health event</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="eventType" className={labelStyles}>Event Type</label>
                    <select id="eventType" name="eventType" value={formData.eventType} onChange={handleChange} className={inputStyles}>
                        {eventTypes.map((type) => (<option key={type}>{type}</option>))}
                    </select>
                </div>
                <div>
                    <label htmlFor="location" className={labelStyles}>Location</label>
                    <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} placeholder="e.g., City Park Community Center" required className={inputStyles}/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="date" className={labelStyles}>Date</label>
                        <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required className={inputStyles}/>
                    </div>
                    <div>
                        <label htmlFor="time" className={labelStyles}>Time</label>
                        <input type="time" name="time" id="time" value={formData.time} onChange={handleChange} required className={inputStyles}/>
                    </div>
                </div>
                <div>
                    <label htmlFor="detailsInformation" className={labelStyles}>Event Details</label>
                    <textarea id="detailsInformation" name="detailsInformation" rows={4} value={formData.detailsInformation} onChange={handleChange} placeholder="Provide more information about the event..." className={inputStyles}></textarea>
                </div>
                <div>
                    <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 shadow-md transition-colors">
                        {isSubmitting ? 'Submitting...' : 'Create Event'}
                    </button>
                </div>
            </form>
        </>
      )}

      {/* --- Footer Toast Notification --- */}
      {statusMessage && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 p-3 px-6 rounded-full text-sm font-semibold shadow-lg transition-opacity duration-300
          ${statusMessage.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {statusMessage.message}
        </div>
      )}
    </div>
  );
}