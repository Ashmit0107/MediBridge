import React from "react";

function ProfileCard({ profile }: any) {
  return (
    <div className="bg-blue-100 rounded-xl p-4 mb-4 shadow w-full">
      <h3 className="text-lg font-bold text-blue-700 mb-2">Profile Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
        <div><span className="font-semibold text-black">Name:</span> <span className="text-gray-600 font-bold">{profile?.name}</span></div>
        <div><span className="font-semibold text-black">Email:</span> <span className="text-gray-600 font-bold">{profile?.email}</span></div>
        <div><span className="font-semibold text-black">Phone:</span> <span className="text-gray-600 font-bold">{profile?.phone}</span></div>
        <div><span className="font-semibold text-black">DOB:</span> <span className="text-gray-600 font-bold">{profile?.dob}</span></div>
        <div><span className="font-semibold text-black">Gender:</span> <span className="text-gray-600 font-bold">{profile?.gender}</span></div>
  {/* Removed Profile Image display */}
        <div className="col-span-2"><span className="font-semibold text-black">Address:</span> <span className="text-gray-900 font-bold">{profile?.address?.street}, {profile?.address?.city}, {profile?.address?.state}, {profile?.address?.zip}</span></div>
      </div>
    </div>
  );
}

function PatientCard({ healthHistory }: any) {
  return (
    <div className="bg-green-100 rounded-xl p-4 mb-4 shadow w-full">
      <h3 className="text-lg font-bold text-green-700 mb-2">Health History</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
        <div><span className="font-semibold text-black">Chronic Conditions:</span> <span className="text-gray-600 font-bold">{healthHistory?.chronic_conditions?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Allergies:</span> <span className="text-gray-600 font-bold">{healthHistory?.allergies?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Medications:</span> <span className="text-gray-600 font-bold">{healthHistory?.medications?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Past Surgeries:</span> <span className="text-gray-600 font-bold">{healthHistory?.past_surgeries?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Family History:</span> <span className="text-gray-600 font-bold">{healthHistory?.family_history?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Emergency Contact:</span> <span className="text-gray-600 font-bold">{healthHistory?.emergency_contact?.name} ({healthHistory?.emergency_contact?.relation}) - {healthHistory?.emergency_contact?.phone}</span></div>
        <div><span className="font-semibold text-black">Lifestyle:</span> <span className="text-gray-600 font-bold">{Object.entries(healthHistory?.lifestyle || {}).map(([k, v]) => `${k}: ${v ? "Yes" : "No"}`).join(", ")}</span></div>
      </div>
    </div>
  );
}

function DoctorCard({ doctorDetails }: any) {
  return (
    <div className="bg-purple-100 rounded-xl p-4 mb-4 shadow w-full">
      <h3 className="text-lg font-bold text-purple-700 mb-2">Doctor Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
        <div><span className="font-semibold text-black">Specialization:</span> <span className="text-gray-600 font-bold">{doctorDetails?.specialization?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Qualifications:</span> <span className="text-gray-600 font-bold">{doctorDetails?.qualifications?.join(", ") || "-"}</span></div>
        <div><span className="font-semibold text-black">Registration #:</span> <span className="text-gray-600 font-bold">{doctorDetails?.registration_number}</span></div>
        <div><span className="font-semibold text-black">Experience:</span> <span className="text-gray-600 font-bold">{doctorDetails?.years_of_experience} years</span></div>
        <div><span className="font-semibold text-black">Current Hospital:</span> <span className="text-gray-600 font-bold">{doctorDetails?.current_hospital}</span></div>
        <div><span className="font-semibold text-black">Consultation Fee:</span> <span className="text-gray-600 font-bold">₹{doctorDetails?.consultation_fee}</span></div>
        <div className="col-span-2"><span className="font-semibold text-black">Clinic Address:</span> <span className="text-gray-600 font-bold">{doctorDetails?.clinic_address?.street}, {doctorDetails?.clinic_address?.city}, {doctorDetails?.clinic_address?.state}, {doctorDetails?.clinic_address?.zip}</span></div>
      </div>
    </div>
  );
}

function NGOCard({ ngoDetails }: any) {
  return (
    <div className="bg-yellow-100 rounded-xl p-4 mb-4 shadow w-full">
      <h3 className="text-lg font-bold text-yellow-700 mb-2">NGO Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
        <div><span className="font-semibold text-black">Organization Name:</span> <span className="text-gray-600 font-bold">{ngoDetails?.organization_name}</span></div>
        <div><span className="font-semibold text-black">Registration ID:</span> <span className="text-gray-600 font-bold">{ngoDetails?.registration_id}</span></div>
        <div><span className="font-semibold text-black">Mission:</span> <span className="text-gray-600 font-bold">{ngoDetails?.mission}</span></div>
        <div><span className="font-semibold text-black">Focus Areas:</span> <span className="text-gray-600 font-bold">{ngoDetails?.focus_areas?.join(", ") || "-"}</span></div>
        <div className="col-span-2"><span className="font-semibold text-black">Office Address:</span> <span className="text-gray-600 font-bold">{ngoDetails?.office_address?.street}, {ngoDetails?.office_address?.city}, {ngoDetails?.office_address?.state}, {ngoDetails?.office_address?.zip}</span></div>
        <div className="col-span-2"><span className="font-semibold text-black">Contact Person:</span> <span className="text-gray-600 font-bold">{ngoDetails?.contact_person?.name} ({ngoDetails?.contact_person?.designation}) - {ngoDetails?.contact_person?.phone}</span></div>
      </div>
    </div>
  );
}

export default function ReviewStep({ formData, onSubmit, onBack, loading }: any) {
  const { role, profile, healthHistory, doctorDetails, ngoDetails } = formData;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col items-center border border-blue-100">
        <h2 className="text-4xl font-extrabold text-blue-800 mb-4 tracking-tight drop-shadow">Review & Submit</h2>
        <p className="text-blue-500 text-lg mb-8 text-center font-medium">Please review your details before submitting</p>
        <div className="w-full flex flex-col gap-6 text-left">
          <div className="mb-2">
            <span className="font-bold text-blue-700 text-lg">Role:</span> <span className="capitalize text-blue-800 font-semibold">{role}</span>
          </div>
          <ProfileCard profile={profile} />
          {role === "patient" && <PatientCard healthHistory={healthHistory} />}
          {role === "doctor" && <DoctorCard doctorDetails={doctorDetails} />}
          {role === "ngo" && <NGOCard ngoDetails={ngoDetails} />}
        </div>
        <div className="flex justify-between mt-10 w-full">
          {onBack && <button type="button" onClick={onBack} className="px-6 py-2 rounded bg-gray-200 text-blue-700 font-semibold shadow hover:bg-gray-300">Back</button>}
          <button type="button" onClick={onSubmit} disabled={loading} className="px-8 py-2 rounded bg-blue-700 text-white font-bold shadow hover:bg-blue-800 transition disabled:bg-blue-300 disabled:cursor-not-allowed text-lg">
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
