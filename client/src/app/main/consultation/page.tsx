import ScheduleConsultation from '@/components/ScheduleConsultationForm';

export default function SchedulePage() {
  return (
  <div className="w-screen h-screen p-8 bg-white">
    <h1 className="text-3xl font-bold mb-6 text-blue-600">
        Schedule a New Consultation
    </h1>
    <ScheduleConsultation />
  </div>
);

}