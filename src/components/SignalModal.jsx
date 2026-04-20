import { useState, useEffect } from "react";
import { useSignals } from "../hooks/useSignals";
import { X } from "lucide-react";

export default function SignalModal({ isOpen, onClose, initialData }) {
  const { addSignal, updateSignal } = useSignals();
  
  const [type, setType] = useState("Fundraising");
  const [impact, setImpact] = useState("Low");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setImpact(initialData.impact_level || "Low");
      setDescription(initialData.description);
    } else {
      setType("Fundraising");
      setImpact("Low");
      setDescription("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    
    const signalData = {
      type,
      impact_level: impact,
      description,
    };

    let success;
    if (initialData) {
      success = await updateSignal(initialData.id, signalData);
    } else {
      success = await addSignal(signalData);
    }
    
    if (success) {
      onClose();
    } else {
      alert("Failed to save signal. Please try again.");
    }
    
    setIsSubmitting(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md p-6 bg-white shadow-xl dark:bg-slate-800 rounded-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {initialData ? "Edit Market Signal" : "Add Market Signal"}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Signal Type</label>
            <select 
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full p-2 bg-white border border-gray-300 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Fundraising">Fundraising</option>
              <option value="Hiring Surge">Hiring Surge</option>
              <option value="Leadership Change">Leadership Change</option>
              <option value="Product Launch">Product Launch</option>
              <option value="Layoffs">Layoffs</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Impact Level</label>
            <select 
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full p-2 bg-white border border-gray-300 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
            <textarea 
              required
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="E.g., Competitor X just raised $50M in Series B..."
              className="w-full p-2 bg-white border border-gray-300 rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className={`px-4 py-2 text-sm font-medium text-white transition-colors rounded-lg ${
                isSubmitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSubmitting ? "Saving..." : (initialData ? "Update Signal" : "Save Signal")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}