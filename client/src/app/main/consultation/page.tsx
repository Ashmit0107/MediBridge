import ScheduleConsultation from '@/components/ScheduleConsultationForm';

export default function SchedulePage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start overflow-x-hidden">
      {/* Full-page background gradient */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-blue-50 via-white to-blue-100 w-screen h-screen" aria-hidden="true" />
      <ScheduleConsultation />
    </div>
  );
}