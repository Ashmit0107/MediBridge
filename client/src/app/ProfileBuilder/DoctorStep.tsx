import React from "react";

export default function DoctorStep({ formData, setFormData, onNext, onBack }: any) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.startsWith("clinic_address.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, clinic_address: { ...formData.clinic_address, [key]: value } });
    } else if (name.startsWith("availability.")) {
      // Not implemented: availability as a complex object (could use a modal or custom UI)
    } else if (["specialization", "qualifications"].includes(name)) {
      setFormData({ ...formData, [name]: value.split(",").map((v: string) => v.trim()).filter(Boolean) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col items-center border border-blue-100">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">Doctor Details</h2>
        <p className="text-blue-400 text-base mb-6 text-center">Enter your professional details</p>
        <form className="w-full flex flex-col gap-6" onSubmit={e => { e.preventDefault(); onNext(); }}>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Specialization(s)</label>
              <input type="text" name="specialization" value={formData.specialization.join(", ")}
                onChange={handleChange} placeholder="e.g., Cardiology, Internal Medicine" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Registration Number</label>
              <input type="text" name="registration_number" value={formData.registration_number}
                onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Qualifications</label>
              <input type="text" name="qualifications" value={formData.qualifications.join(", ")}
                onChange={handleChange} placeholder="e.g., MBBS, MD" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Years of Experience</label>
              <input type="number" name="years_of_experience" value={formData.years_of_experience}
                onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" min={0} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Current Hospital</label>
              <input type="text" name="current_hospital" value={formData.current_hospital}
                onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Consultation Fee</label>
              <input type="number" name="consultation_fee" value={formData.consultation_fee}
                onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" min={0} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Clinic Address - Street</label>
              <input type="text" name="clinic_address.street" value={formData.clinic_address.street} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Clinic Address - City</label>
              <input type="text" name="clinic_address.city" value={formData.clinic_address.city} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Clinic Address - State</label>
              <input type="text" name="clinic_address.state" value={formData.clinic_address.state} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Clinic Address - Pincode</label>
              <input type="text" name="clinic_address.pincode" value={formData.clinic_address.pincode} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          {/* Availability and Ratings are not implemented in detail for brevity */}
          <div className="flex justify-between mt-6">
            {onBack && <button type="button" onClick={onBack} className="px-6 py-2 rounded bg-gray-200 text-blue-700 font-semibold">Back</button>}
            <button type="submit" className="px-8 py-2 rounded bg-blue-700 text-white font-bold shadow hover:bg-blue-800 transition">Next</button>
          </div>
        </form>
      </div>
    </div>
  );
}
