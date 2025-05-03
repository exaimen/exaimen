import FocusTimer from "@/components/FocusTimer";

export default function FocusMode() {
  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">Focus Mode</h1>
      </div>
      
      <FocusTimer />
    </div>
  );
}
