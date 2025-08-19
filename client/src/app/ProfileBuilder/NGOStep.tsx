import React from "react";

export default function NGOStep({ formData, setFormData, onNext, onBack }: any) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.startsWith("contact_person.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, contact_person: { ...formData.contact_person, [key]: value } });
    } else if (name.startsWith("office_address.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, office_address: { ...formData.office_address, [key]: value } });
    } else if (["focus_areas"].includes(name)) {
      setFormData({ ...formData, [name]: value.split(",").map((v: string) => v.trim()).filter(Boolean) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // For simplicity, active_projects and volunteers are not implemented as dynamic lists here

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col items-center border border-blue-100">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">NGO Details</h2>
        <p className="text-blue-400 text-base mb-6 text-center">Enter your organization details</p>
        <form className="w-full flex flex-col gap-6" onSubmit={e => { e.preventDefault(); onNext(); }}>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Organization Name</label>
              <input type="text" name="organization_name" value={formData.organization_name} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Registration ID</label>
              <input type="text" name="registration_id" value={formData.registration_id} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-blue-700">Mission</label>
            <input type="text" name="mission" value={formData.mission} onChange={handleChange}
              className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-blue-700">Focus Areas</label>
            <input type="text" name="focus_areas" value={formData.focus_areas.join(", ")}
              onChange={handleChange} placeholder="e.g., TB Awareness, Child Nutrition" className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
            <span className="text-xs text-blue-400">Comma separated</span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-blue-700 mb-2">Contact Person</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Name</label>
                <input type="text" name="contact_person.name" value={formData.contact_person.name}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Designation</label>
                <input type="text" name="contact_person.designation" value={formData.contact_person.designation}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Phone</label>
                <input type="tel" name="contact_person.phone" value={formData.contact_person.phone}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Email</label>
                <input type="email" name="contact_person.email" value={formData.contact_person.email}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-blue-700 mb-2">Office Address</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Street</label>
                <input type="text" name="office_address.street" value={formData.office_address.street}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">City</label>
                <input type="text" name="office_address.city" value={formData.office_address.city}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">State</label>
                <input type="text" name="office_address.state" value={formData.office_address.state}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Pincode</label>
                <input type="text" name="office_address.pincode" value={formData.office_address.pincode}
                  onChange={handleChange} className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-blue-50 text-black" />
              </div>
            </div>
          </div>
          {/* Active Projects and Volunteers can be added as advanced features */}
          <div className="flex justify-between mt-6">
            {onBack && <button type="button" onClick={onBack} className="px-6 py-2 rounded bg-gray-200 text-blue-700 font-semibold">Back</button>}
            <button type="submit" className="px-8 py-2 rounded bg-blue-700 text-white font-bold shadow hover:bg-blue-800 transition">Next</button>
          </div>
        </form>
      </div>
    </div>
  );
}
