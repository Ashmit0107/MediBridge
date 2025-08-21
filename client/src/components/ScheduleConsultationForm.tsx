'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebaseconfig';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

interface Doctor {
  id: string;
  name: string;
  specializations: string[];
}
interface ConfirmationData {
  patientName: string;
  doctorName: string;
  dateTime: string;
  symptoms: string;
}

export default function ScheduleConsultationForm() {
  const router = useRouter();
  const { user} = useAuth();
  const [userData, setUserData] = useState<any>(null);


  const [formData, setFormData] = useState({
    patientName: '', 
    symptoms: '',
    dateTime: '',
    selectedDoctorId: '',
  });

  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmationData, setConfirmationData] = useState<ConfirmationData | null>(null);
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  
  useEffect(() => {
    if (userData?.profile?.name) {
      setFormData(prev => ({ ...prev, patientName: userData.profile.name }));
    }
  }, [userData]);

  useEffect(() => {
    
    const fetchDoctors = async () => {
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('role', '==', 'doctor'));
        const querySnapshot = await getDocs(q);
        const fetchedDoctors: Doctor[] = querySnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().profile.name,
          specializations: doc.data().doctor_details.specialization || [],
        }));
        setDoctors(fetchedDoctors);
        const allSpecializations = new Set<string>();
        fetchedDoctors.forEach(doctor => doctor.specializations.forEach(spec => allSpecializations.add(spec)));
        setSpecializations(Array.from(allSpecializations).sort());
      } catch (error) { console.error("Error fetching doctors:", error); }
    };
    fetchDoctors();
  }, []);

  const handleSpecializationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const spec = e.target.value;
    setSelectedSpecialization(spec);
    const filtered = spec ? doctors.filter(doc => doc.specializations.includes(spec)) : [];
    setFilteredDoctors(filtered);
    setFormData(prev => ({ ...prev, selectedDoctorId: '' }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.patientName) return;
    if (!formData.selectedDoctorId) {
        setStatusMessage({ type: 'error', message: "Please select a doctor." });
        return;
    }
    setLoading(true);
    setStatusMessage(null);

    const selectedDoctor = doctors.find(doc => doc.id === formData.selectedDoctorId);

    try {
      await addDoc(collection(db, 'consultations'), {
        userId: user.uid,
        userName: formData.patientName, 
        doctorAllottedId: formData.selectedDoctorId,
        doctorAllottedName: selectedDoctor?.name || null,
        symptoms: formData.symptoms,
        dateTime: new Date(formData.dateTime),
        roomCode: null,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      
      setStatusMessage({ type: 'success', message: "Your consultation request has been submitted!" });
      setConfirmationData({
        patientName: formData.patientName,
        doctorName: selectedDoctor?.name || 'N/A',
        dateTime: new Date(formData.dateTime).toLocaleString(),
        symptoms: formData.symptoms,
      });
      setIsSubmitted(true); 

    } catch (error) {
      
      console.error("Error submitting request:", error);
      setStatusMessage({ type: 'error', message: "Failed to submit. Please check your details and try again." });
      
    } finally {
      setLoading(false);
      setTimeout(() => setStatusMessage(null), 4000); 
    }
  };
  
  
  const handleScheduleAnother = () => {
    setIsSubmitted(false);
    setConfirmationData(null);
    setFormData({
      patientName: userData?.profile?.name || '',
      symptoms: '',
      dateTime: '',
      selectedDoctorId: '',
    });
    setSelectedSpecialization('');
    setFilteredDoctors([]);
  };

  const inputStyles = "mt-1 block w-full px-4 py-2 bg-blue-50 border border-blue-200 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800";
  const labelStyles = "block text-sm font-bold text-blue-700";

  return (
    <div className="max-w-3xl mx-auto p-4 mt-4 sm:p-8 bg-white rounded-lg shadow-none border-0">
      <button onClick={() => isSubmitted ? handleScheduleAnother() : router.back()} className="text-sm font-semibold text-blue-600 hover:text-blue-800 mb-6 flex items-center">
        &larr; Back
      </button>

      
      {isSubmitted && confirmationData ? (
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-blue-700">Request Submitted!</h1>
          <p className="mt-2 text-blue-500">Your consultation request has been sent for approval.</p>
          <div className="mt-10 p-8 bg-blue-50 rounded-lg border border-blue-200 text-left space-y-4">
            <h3 className="text-xl font-bold text-blue-800 border-b pb-2 mb-4">Appointment Details</h3>
            <div>
              <p className={labelStyles}>Patient Name</p>
              <p className="text-gray-800">{confirmationData.patientName}</p>
            </div>
            <div>
              <p className={labelStyles}>Requested Doctor</p>
              <p className="text-gray-800">{confirmationData.doctorName}</p>
            </div>
            <div>
              <p className={labelStyles}>Requested Date & Time</p>
              <p className="text-gray-800">{confirmationData.dateTime}</p>
            </div>
            <div>
              <p className={labelStyles}>Symptoms</p>
              <p className="text-gray-800">{confirmationData.symptoms}</p>
            </div>
          </div>
          <button onClick={handleScheduleAnother} className="mt-8 w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-md transition-colors">
            Schedule Another Appointment
          </button>
        </div>
      ) : (
        
        <>
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-blue-700">Schedule a Consultation</h1>
            <p className="mt-2 text-blue-500">Fill in the details below to request an appointment</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="patientName" className={labelStyles}>Full Name</label>
              <input 
                id="patientName" type="text" name="patientName"
                value={formData.patientName} onChange={handleChange}
                required className={inputStyles}
              />
            </div>
            <div className="grid md:grid-cols-2 md:gap-6">
              <div>
                <label htmlFor="specialization" className={labelStyles}>Specialization</label>
                <select id="specialization" name="specialization" value={selectedSpecialization} onChange={handleSpecializationChange} required className={inputStyles}>
                  <option value="">Select</option>
                  {specializations.map(spec => (<option key={spec} value={spec}>{spec}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="selectedDoctorId" className={labelStyles}>Doctor</label>
                <select id="selectedDoctorId" name="selectedDoctorId" value={formData.selectedDoctorId} onChange={handleChange} required disabled={!selectedSpecialization || filteredDoctors.length === 0} className={`${inputStyles} disabled:bg-blue-100 disabled:cursor-not-allowed`}>
                  <option value="">Select</option>
                  {filteredDoctors.map(doctor => (<option key={doctor.id} value={doctor.id}>{doctor.name}</option>))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="symptoms" className={labelStyles}>Symptoms</label>
              <textarea id="symptoms" name="symptoms" value={formData.symptoms} onChange={handleChange} rows={4} placeholder="Describe your symptoms in detail" required className={inputStyles} />
            </div>
            <div>
              <label htmlFor="dateTime" className={labelStyles}>Preferred Date and Time</label>
              <input id="dateTime" type="datetime-local" name="dateTime" value={formData.dateTime} onChange={handleChange} required className={inputStyles} />
            </div>
            <div className="pt-4">
              <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 shadow-md transition-colors">
                {loading ? "Submitting..." : "Submit Consultation Request"}
              </button>
            </div>
          </form>
        </>
      )}

      
      {statusMessage && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 p-3 px-6 rounded-full text-sm font-semibold transition-opacity duration-300
          ${statusMessage.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {statusMessage.message}
        </div>
      )}
    </div>
  );
}