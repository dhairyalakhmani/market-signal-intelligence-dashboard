import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useSignals } from "../hooks/useSignals";
import { useTheme } from "../hooks/useTheme";
import { Sun, Moon, Trash2, Pencil } from "lucide-react";
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend 
} from "recharts";
import SignalModal from "../components/SignalModal";

const COLORS = {
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#3b82f6"
};

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const { signals, isLoading, error, fetchSignals, deleteSignal } = useSignals();
  const { theme, toggleTheme } = useTheme();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSignal, setEditingSignal] = useState(null);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this signal? This action cannot be undone.")) {
      await deleteSignal(id);
    }
  };

  const handleOpenAddModal = () => {
    setEditingSignal(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (signal) => {
    setEditingSignal(signal);
    setIsModalOpen(true);
  };

  const pieChartData = useMemo(() => {
    if (!signals.length) return [];

    const impactCounts = signals.reduce((acc, signal) => {
      const impact = signal.impact_level || "Low"; 
      acc[impact] = (acc[impact] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(impactCounts).map(key => ({
      name: key,
      value: impactCounts[key]
    }));
  }, [signals]);

  return (
    <div className="min-h-screen p-4 transition-colors duration-300 md:p-8 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between p-4 transition-colors duration-300 bg-white shadow dark:bg-slate-800 rounded-xl">
          <h1 className="text-xl font-bold text-gray-800 md:text-2xl dark:text-white">
            Market Intelligence
          </h1>
          
          <div className="flex items-center gap-4 md:gap-6">
            <button 
              onClick={toggleTheme}
              className="p-2 text-gray-500 transition-colors bg-gray-100 rounded-full dark:bg-slate-700 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle Dark Mode"
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <div className="flex items-center pl-4 border-l gap-2 md:gap-4 dark:border-slate-700">
              <span className="hidden text-sm text-gray-600 md:block dark:text-gray-300">
                {currentUser?.email}
              </span>
              <button 
                onClick={logout}
                className="px-3 py-2 text-sm font-medium text-white transition-colors bg-red-500 rounded hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/30 dark:text-red-400 dark:border dark:border-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          <div className="p-6 transition-colors duration-300 bg-white shadow dark:bg-slate-800 rounded-xl lg:col-span-1">
            <h2 className="mb-4 text-lg font-semibold text-gray-700 dark:text-gray-100">
              Signals by Impact
            </h2>
            <div className="h-64">
              {isLoading ? (
                <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">Loading chart...</div>
              ) : signals.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">No data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name] || COLORS.Low} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                        borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                        color: theme === 'dark' ? '#f8fafc' : '#1e293b',
                        borderRadius: '0.5rem'
                      }}
                      itemStyle={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      wrapperStyle={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="p-6 transition-colors duration-300 bg-white shadow dark:bg-slate-800 rounded-xl lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-100">
                Recent Signals
              </h2>
              <button 
                onClick={handleOpenAddModal}
                className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
              >
                + Add Signal
              </button>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-lg dark:border-slate-700">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Date</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Type</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Description</th>
                    <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Impact</th>
                    <th className="px-4 py-3 text-sm font-medium text-right text-gray-500 dark:text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                  {isLoading ? (
                    <tr><td colSpan="5" className="py-8 text-center text-gray-500 dark:text-gray-400">Loading signals...</td></tr>
                  ) : signals.length === 0 ? (
                    <tr><td colSpan="5" className="py-8 text-center text-gray-500 dark:text-gray-400">No signals found. Click 'Add Signal' to start.</td></tr>
                  ) : (
                    signals.map((signal) => (
                      <tr key={signal.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-slate-700/30">
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                          {new Date(signal.date_logged).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-gray-200">
                          {signal.type}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 truncate dark:text-gray-400 max-w-[200px]">
                          {signal.description}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            signal.impact_level === 'High' 
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                            signal.impact_level === 'Medium' 
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {signal.impact_level || 'Low'}
                          </span>
                        </td>
                        <td className="flex justify-end gap-1 px-4 py-3 text-sm text-right">
                          <button 
                            onClick={() => handleOpenEditModal(signal)}
                            className="p-1.5 text-gray-400 transition-colors rounded-md hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            title="Edit Signal"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(signal.id)}
                            className="p-1.5 text-gray-400 transition-colors rounded-md hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 dark:hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                            title="Delete Signal"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      <SignalModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editingSignal}
      />
    </div>
  );
}