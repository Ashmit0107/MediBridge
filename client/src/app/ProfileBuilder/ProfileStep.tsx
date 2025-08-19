import React, { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export default function ProfileStep({ formData, setFormData, onNext, onBack }: any) {
  const { user } = useAuth();

  // Keep formData.email in sync with logged-in user
  useEffect(() => {
    if (user?.email && formData.email !== user.email) {
      setFormData((prev: any) => ({ ...prev, email: user.email }));
    }
  }, [user?.email]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const key = name.split(".")[1];
      setFormData({ ...formData, address: { ...formData.address, [key]: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200 py-10">
      <div className="bg-white/90 p-10 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col items-center border border-blue-100">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">Profile Information</h2>
        <p className="text-blue-400 text-base mb-6 text-center">Enter your basic details</p>
        <form className="w-full flex flex-col gap-6" onSubmit={e => { e.preventDefault(); onNext(); }}>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 text-black transition" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Email</label>
              <input type="email" name="email" value={user?.email || ""} disabled
                className="w-full px-4 py-2 border border-blue-100 rounded-lg bg-gray-100 text-gray-500" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 text-black transition" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Date of Birth</label>
              <input type="date" name="dob" value={formData.dob} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            {/* Removed Profile Image input */}
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Street</label>
              <input type="text" name="address.street" value={formData.address.street} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">City</label>
              <input type="text" name="address.city" value={formData.address.city} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">State</label>
              <input type="text" name="address.state" value={formData.address.state} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Country</label>
              <input type="text" name="address.country" value={formData.address.country} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-1 text-blue-700">Pincode</label>
              <input type="text" name="address.pincode" value={formData.address.pincode} onChange={handleChange}
                className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 text-black transition" required />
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
