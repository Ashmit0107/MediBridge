"use client";
import React, { useState } from "react";
import RoleStep from "./RoleStep";
import ProfileStep from "./ProfileStep";
import PatientStep from "./PatientStep";
import DoctorStep from "./DoctorStep";
import NGOStep from "./NGOStep";
import ReviewStep from "./ReviewStep";
import { useRouter } from "next/navigation";
import { setDoc, doc } from "firebase/firestore";
import { db, auth } from "../../lib/firebaseconfig";
import { useAuth } from "../../context/AuthContext";
import NavBar from "../../components/NavBar";

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  address: {
    street: "",
    city: "",
    state: "",
    country: "",
    pincode: ""
  },
  dob: "",
  gender: "",
  profileImage: ""
};

const initialHealthHistory = {
  chronic_conditions: [],
  allergies: [],
  medications: [],
  past_surgeries: [],
  family_history: [],
  lifestyle: {
    smoker: false,
    alcohol: "",
    exercise: "",
    diet: ""
  },
  emergency_contact: {
    name: "",
    phone: "",
    relation: ""
  }
};

const initialDoctorDetails = {
  specialization: [],
  registration_number: "",
  qualifications: [],
  years_of_experience: 0,
  current_hospital: "",
  clinic_address: {
    street: "",
    city: "",
    state: "",
    pincode: ""
  },
  consultation_fee: 0,
  availability: {},
  ratings: {
    avg_rating: 0,
    total_reviews: 0
  }
};

const initialNGODetails = {
  organization_name: "",
  registration_id: "",
  mission: "",
  focus_areas: [],
  contact_person: {
    name: "",
    designation: "",
    phone: "",
    email: ""
  },
  office_address: {
    street: "",
    city: "",
    state: "",
    pincode: ""
  },
  active_projects: [],
  volunteers: []
};

export default function ProfileBuilder() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState("");
  const [profile, setProfile] = useState(initialProfile);
  const [healthHistory, setHealthHistory] = useState(initialHealthHistory);
  const [doctorDetails, setDoctorDetails] = useState(initialDoctorDetails);
  const [ngoDetails, setNGODetails] = useState(initialNGODetails);
  const [loading, setLoading] = useState(false);

  const handleNext = (data?: any) => {
    if (step === 0 && data) setRole(data);
    setStep((prev) => prev + 1);
  };
  const handleBack = () => setStep((prev) => prev - 1);

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const docData: any = {
        role,
        profile,
        activity_log: [{ action: "profile_update", timestamp: new Date().toISOString() }],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      if (role === "patient") docData.health_history = healthHistory;
      if (role === "doctor") docData.doctor_details = doctorDetails;
      if (role === "ngo") docData.ngo_details = ngoDetails;
      await setDoc(doc(db, "users", user.uid), docData);
      router.push("/Home");
    } catch (e) {
      alert("Error saving profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <NavBar user={user ? { name: profile.name || user.email?.split("@")[0], email: user.email } : undefined} />
      {step === 0 && <RoleStep onNext={handleNext} />}
      {step === 1 && <ProfileStep formData={profile} setFormData={setProfile} onNext={handleNext} onBack={handleBack} />}
      {step === 2 && role === "patient" && <PatientStep formData={healthHistory} setFormData={setHealthHistory} onNext={handleNext} onBack={handleBack} />}
      {step === 2 && role === "doctor" && <DoctorStep formData={doctorDetails} setFormData={setDoctorDetails} onNext={handleNext} onBack={handleBack} />}
      {step === 2 && role === "ngo" && <NGOStep formData={ngoDetails} setFormData={setNGODetails} onNext={handleNext} onBack={handleBack} />}
      {step === 3 && <ReviewStep formData={{ role, profile, healthHistory, doctorDetails, ngoDetails }} onSubmit={handleSubmit} onBack={handleBack} loading={loading} />}
    </div>
  );
}
