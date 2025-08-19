"use client"
import React, { useState, useEffect } from "react"
import { auth, db } from "../../lib/firebaseconfig"
import { doc, setDoc } from "firebase/firestore"
import { useRouter } from "next/navigation"
import { useAuth } from "../../context/AuthContext"
import NavBar from "../../components/NavBar"

export default function ProfileBuilder() {
  const router = useRouter()
  const user = auth.currentUser
  const { user: authUser } = useAuth()
  
  useEffect(() => {
    if (!user && !authUser) {
      router.push("/Login")
    }
  }, [user, authUser, router])

  const [formData, setFormData] = useState({
    name: "",
    email: user?.email || "",
    phone: "",
    address: "",
    pincode: "",
    health_history: {
      chronic_conditions: "",
      medications: "",
      allergies: "",
    },
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleHealthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      health_history: {
        ...formData.health_history,
        [e.target.name]: e.target.value,
      },
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return alert("User not authenticated")

    setLoading(true)
    try {
      await setDoc(doc(db, "users", user.uid), {
        ...formData,
        uid: user.uid,
        createdAt: new Date(),
      })
      alert("Profile saved successfully!")
      router.push("/Home") // redirect to Home after profile setup
    } catch (error) {
      console.error("Error saving profile:", error)
      alert("Something went wrong!")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200">
      {/* NavBar */}
      <NavBar user={user ? { name: formData.name || user.email?.split("@")[0], email: user.email } : undefined} />
      
      <div className="flex-1 flex items-center justify-center px-4 py-10 overflow-hidden">
        {/* Animated background shape */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/30 via-blue-200/20 to-blue-100/0 rounded-full blur-3xl z-0 animate-pulse" />
        <div className="relative z-10 w-full max-w-2xl">
          <div className="bg-white/80 backdrop-blur-lg border border-blue-100 shadow-2xl rounded-3xl px-10 py-12 flex flex-col items-center">
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center mb-3 shadow-lg">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3v1a3 3 0 006 0v-1c0-1.657-1.343-3-3-3z"/><path strokeLinecap="round" strokeLinejoin="round" d="M19 10v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6"/></svg>
              </div>
              <h2 className="text-4xl font-extrabold text-blue-800 tracking-tight text-center drop-shadow-lg">Complete Your Profile</h2>
              <p className="text-blue-400 text-base mt-2 text-center">Help us personalize your MediBridge experience</p>
            </div>
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Full Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Email</label>
                  <input type="email" name="email" value={formData.email} disabled
                    className="w-full px-4 py-2 border border-blue-100 rounded-lg bg-gray-100 text-gray-500" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Address</label>
                  <input type="text" name="address" value={formData.address} onChange={handleChange}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" required />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Pincode</label>
                  <input type="text" name="pincode" value={formData.pincode} onChange={handleChange}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" required />
                </div>
              </div>
              {/* Divider */}
              <div className="flex items-center gap-3 my-2">
                <div className="flex-grow h-px bg-blue-200" />
                <span className="text-blue-400 text-sm font-semibold">Health History</span>
                <div className="flex-grow h-px bg-blue-200" />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Chronic Conditions</label>
                  <input type="text" name="chronic_conditions" value={formData.health_history.chronic_conditions} onChange={handleHealthChange}
                    placeholder="e.g., Diabetes, Hypertension"
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1 text-blue-700">Medications</label>
                  <input type="text" name="medications" value={formData.health_history.medications} onChange={handleHealthChange}
                    placeholder="e.g., Insulin, BP meds"
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-blue-700">Allergies / Special Notes</label>
                <input type="text" name="allergies" value={formData.health_history.allergies} onChange={handleHealthChange}
                  placeholder="e.g., Penicillin allergy"
                  className="w-full px-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50 placeholder-gray-400 focus:placeholder-transparent text-black transition" />
              </div>
              {/* Submit */}
              <button type="submit"
                disabled={loading}
                className="w-full py-3 mt-4 rounded-lg bg-gradient-to-r from-blue-700 to-blue-500 text-white font-bold shadow-lg hover:from-blue-800 hover:to-blue-600 transition disabled:bg-blue-300 disabled:cursor-not-allowed text-lg">
                {loading ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
