'use server';

import { db } from '@/lib/firebaseconfig';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import twilio from 'twilio';


const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

interface EventFormData {
  eventType: string;
  location: string;
  date: string;
  time: string;
  detailsInformation: string;
}

// Validating is number is 10 digit

function isValidPhoneNumber(phone: any): boolean {
  if (typeof phone !== 'string') return false;
  const phoneRegex = /^\d{10}$/; 
  return phoneRegex.test(phone);
}


export async function createEventAndNotifyUsers(formData: EventFormData, creatorId: string, creatorEmail: string | null) {
  
  try {
    const creatorRef = doc(db, 'users', creatorId);
    const creatorSnap = await getDoc(creatorRef);
    if (!creatorSnap.exists() || creatorSnap.data().role !== 'ngo') {
      throw new Error("Unauthorized: Only NGOs can create events.");
    }
  } catch (error) {
    return { success: false, message: (error as Error).message };
  }

  try {
    
    const newEventRef = await addDoc(collection(db, 'events'), {
      creatorId,
      creatorEmail,
      ...formData,
      currentStatus: 'upcoming',
      createdAt: serverTimestamp(),
    });

    
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('role', '==', 'patient')); 
    const usersSnapshot = await getDocs(q);

    if (usersSnapshot.empty) {
      console.log("No users found to notify.");
      return { success: true, message: "Event created, but no users to notify." };
    }

    
    const messageBody = `New Health Event!
Type: ${formData.eventType}
Location: ${formData.location}
Date: ${formData.date}
Time: ${formData.time}`;

    const messagePromises = usersSnapshot.docs.map(userDoc => {
      const userData = userDoc.data();
      const userPhone = userData.profile?.phone;

      // Ensure we have a valid Twilio number and the user has a VALID phone number
      if (twilioPhoneNumber && isValidPhoneNumber(userPhone)) {
        
        const formattedPhoneNumber = `+91${userPhone}`; // Assuming Indian numbers. Adjust country code as needed.

        return client.messages.create({
          body: messageBody,
          from: twilioPhoneNumber,
          to: formattedPhoneNumber,
        }).catch(err => {
            // Optional: Log errors for individual failed messages without stopping others
            console.error(`Failed to send SMS to ${formattedPhoneNumber}:`, err.message);
            return null; // Ensure this failed promise doesn't crash Promise.all
        });
      }
      return null;     // Skip users without a valid phone number
    }).filter(Boolean);   // Filter out any null promises

    // Send all messages concurrently
    await Promise.all(messagePromises);

    return { success: true, message: `Event created and ${messagePromises.length} notifications sent!` };

  } catch (error) {
    console.error("Error in createEventAndNotifyUsers:", error);
    return { success: false, message: "An unexpected error occurred." };
  }
}