import React from "react";

export default function PatientStep({ formData, setFormData, onNext, onBack }: any) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let checked = false;
    if (type === "checkbox") {
      checked = (e.target as HTMLInputElement).checked;
    }
    if (name.startsWith("lifestyle.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, lifestyle: { ...formData.lifestyle, [key]: type === "checkbox" ? checked : value } });
    } else if (name.startsWith("emergency_contact.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, emergency_contact: { ...formData.emergency_contact, [key]: value } });
    } else if (["chronic_conditions", "allergies", "medications", "past_surgeries", "family_history", "focus_areas"].includes(name)) {
      setFormData({ ...formData, [name]: value.split(",").map((v: string) => v.trim()).filter(Boolean) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col items-center border border-blue-100">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">Health History</h2>
        <p className="text-blue-400 text-base mb-6 text-center">Tell us about your health background</p>
        <form className="w-full flex flex-col gap-6" onSubmit={e => { e.preventDefault(); onNext(); }}>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Chronic Conditions</label>
              <input type="text" name="chronic_conditions" value={formData.chronic_conditions.join(", ")}
                onChange={handleChange} placeholder="e.g., diabetes, hypertension" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Allergies</label>
              <input type="text" name="allergies" value={formData.allergies.join(", ")}
                onChange={handleChange} placeholder="e.g., penicillin" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Medications</label>
              <input type="text" name="medications" value={formData.medications.join(", ")}
                onChange={handleChange} placeholder="e.g., metformin, atenolol" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Past Surgeries</label>
              <input type="text" name="past_surgeries" value={formData.past_surgeries.join(", ")}
                onChange={handleChange} placeholder="e.g., appendectomy" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Family History</label>
              <input type="text" name="family_history" value={formData.family_history.join(", ")}
                onChange={handleChange} placeholder="e.g., heart disease" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              <span className="text-xs text-blue-400">Comma separated</span>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Lifestyle - Smoker</label>
              <input type="checkbox" name="lifestyle.smoker" checked={formData.lifestyle.smoker}
                onChange={handleChange} className="ml-2" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Lifestyle - Alcohol</label>
              <input type="text" name="lifestyle.alcohol" value={formData.lifestyle.alcohol}
                onChange={handleChange} placeholder="e.g., occasional" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Lifestyle - Exercise</label>
              <input type="text" name="lifestyle.exercise" value={formData.lifestyle.exercise}
                onChange={handleChange} placeholder="e.g., 3 times/week" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Lifestyle - Diet</label>
              <input type="text" name="lifestyle.diet" value={formData.lifestyle.diet}
                onChange={handleChange} placeholder="e.g., vegetarian" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-blue-700 mb-2">Emergency Contact</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Name</label>
                <input type="text" name="emergency_contact.name" value={formData.emergency_contact.name}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Phone</label>
                <input type="tel" name="emergency_contact.phone" value={formData.emergency_contact.phone}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Relation</label>
                <input type="text" name="emergency_contact.relation" value={formData.emergency_contact.relation}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            {onBack && <button type="button" onClick={onBack} className="px-6 py-2 rounded bg-gray-200 text-blue-700 font-semibold">Back</button>}
            <button type="submit" className="px-8 py-2 rounded bg-blue-700 text-white font-bold shadow hover:bg-blue-800 transition">Next</button>
          </div>
        </form>
      </div>
    </div>
  );
}
