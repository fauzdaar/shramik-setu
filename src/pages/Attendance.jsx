import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, query, where, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";

const Attendance = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  // Daily Attendance States
  const [workers, setWorkers] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0,10));
  const [attendanceData, setAttendanceData] = useState({}); 
  const [existingIds, setExistingIds] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Monthly View States
  const [viewMonth, setViewMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [selectedWorkerForView, setSelectedWorkerForView] = useState("");
  const [monthlyData, setMonthlyData] = useState({}); // { '2023-10-01': 'Present', ... }
  const [loadingMonth, setLoadingMonth] = useState(false);

  // 1. Fetch Workers
  useEffect(() => {
    const fetchWorkers = async () => {
      if (!user) return;
      try {
        const q = query(collection(db, "workers"), where("uid", "==", user.uid));
        const snapshot = await getDocs(q);
        const workerList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setWorkers(workerList);
        // Set default worker for view if available
        if (workerList.length > 0 && !selectedWorkerForView) {
            setSelectedWorkerForView(workerList[0].id);
        }
      } catch (error) {
        console.error("Error fetching workers:", error);
      }
    };
    fetchWorkers();
  }, [user]);

  // 2. Fetch Daily Attendance (Existing Logic)
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const q = query(
          collection(db, "attendance"),
          where("uid", "==", user.uid),
          where("date", "==", attendanceDate)
        );
        const snapshot = await getDocs(q);
        
        const statusMap = {};
        const idMap = {};

        snapshot.docs.forEach(doc => {
          const data = doc.data();
          statusMap[data.workerId] = data.status;
          idMap[data.workerId] = doc.id; 
        });

        setAttendanceData(statusMap);
        setExistingIds(idMap);
      } catch (error) {
        console.error("Error loading daily attendance:", error);
      }
      setLoading(false);
    };
    fetchAttendance();
  }, [attendanceDate, user]);

  // 3. Fetch Monthly Attendance (New Logic)
  useEffect(() => {
    const fetchMonthlyAttendance = async () => {
        if (!user || !selectedWorkerForView || !viewMonth) return;
        setLoadingMonth(true);
        try {
            // Fetch all attendance for this worker
            // Ideally we filter by date range in query, but for simplicity we filter in client 
            // to avoid complex composite index requirement errors for now.
            const q = query(
                collection(db, "attendance"), 
                where("uid", "==", user.uid),
                where("workerId", "==", selectedWorkerForView)
            );
            const snapshot = await getDocs(q);
            
            const monthDataMap = {};
            snapshot.docs.forEach(doc => {
                const data = doc.data();
                // Filter locally for the selected month
                if (data.date.startsWith(viewMonth)) {
                    monthDataMap[data.date] = data.status;
                }
            });
            setMonthlyData(monthDataMap);
        } catch (error) {
            console.error("Error fetching monthly data:", error);
        }
        setLoadingMonth(false);
    };
    fetchMonthlyAttendance();
  }, [viewMonth, selectedWorkerForView, user]);

  // --- Handlers ---

  const handleAttendanceChange = (workerId, status) => {
    setAttendanceData(prev => ({ ...prev, [workerId]: status }));
  };

  const saveAttendance = async () => {
    setSaving(true);
    try {
      let count = 0;
      for (let workerId of Object.keys(attendanceData)) {
        const status = attendanceData[workerId];
        if (!status) continue;

        if (existingIds[workerId]) {
           const docRef = doc(db, "attendance", existingIds[workerId]);
           await updateDoc(docRef, {
             status,
             hoursWorked: status === "Present" ? 8 : 0
           });
           count++;
        } else {
           const newDoc = await addDoc(collection(db, "attendance"), {
             workerId,
             date: attendanceDate,
             status,
             hoursWorked: status === "Present" ? 8 : 0,
             uid: user.uid 
           });
           setExistingIds(prev => ({...prev, [workerId]: newDoc.id}));
           count++;
        }
      }
      alert(t('save') + " Successful!");
      // If we just saved data for the currently viewed worker/month, reload the monthly view
      if (Object.keys(attendanceData).includes(selectedWorkerForView) && attendanceDate.startsWith(viewMonth)) {
          // Trigger a re-fetch by briefly toggling state or calling function (simplified here by dependency array logic)
          window.location.reload(); // Hard refresh to ensure sync (simplest for now)
      }
    } catch (error) {
      console.error("Error saving attendance:", error);
      alert("Error saving attendance");
    }
    setSaving(false);
  };

  const getStatusColor = (status) => {
    switch(status) {
        case "Present": return "bg-green-100 text-green-800 border-green-200";
        case "Absent": return "bg-red-100 text-red-800 border-red-200";
        default: return "bg-gray-100 text-gray-500 border-gray-200";
    }
  };

  // Helper to generate days in a month
  const getDaysInMonth = (yearMonth) => {
      const [year, month] = yearMonth.split('-');
      const date = new Date(year, month, 0);
      const days = date.getDate();
      return Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          return `${year}-${month}-${String(day).padStart(2, '0')}`;
      });
  };

  return (
    <div>
      <Navbar />
      <div className="p-4 max-w-5xl mx-auto space-y-8">
        
        {/* SECTION 1: DAILY MARKING */}
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">{t('attendance')} (Daily)</h1>

            <div className="flex items-center gap-4 mb-6">
                <label className="font-semibold text-gray-700">{t('date')}:</label>
                <input 
                    type="date" 
                    value={attendanceDate} 
                    onChange={e => setAttendanceDate(e.target.value)} 
                    className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {loading && <span className="text-sm text-blue-500 animate-pulse">Loading saved data...</span>}
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                    <tr>
                    <th className="p-3 border-b text-sm font-semibold text-gray-600 uppercase tracking-wider">{t('name')}</th>
                    <th className="p-3 border-b w-1/3 text-sm font-semibold text-gray-600 uppercase tracking-wider">{t('status')}</th>
                    <th className="p-3 border-b text-sm font-semibold text-gray-600 uppercase tracking-wider">{t('action')}</th>
                    </tr>
                </thead>
                <tbody>
                    {workers.length > 0 ? (
                    workers.map(worker => {
                        const currentStatus = attendanceData[worker.id] || "";
                        return (
                        <tr key={worker.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                            <td className="p-3 font-medium text-gray-700">{worker.name}</td>
                            <td className="p-3">
                                <div className={`inline-block px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(currentStatus)}`}>
                                    {currentStatus ? (
                                        currentStatus === "Present" ? t('present') : 
                                        currentStatus === "Absent" ? t('absent') : currentStatus
                                    ) : (
                                        "Not Marked"
                                    )}
                                </div>
                            </td>
                            <td className="p-3">
                            <select 
                                value={currentStatus} 
                                onChange={e => handleAttendanceChange(worker.id, e.target.value)} 
                                className={`border p-2 rounded w-40 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none ${
                                    !currentStatus ? "text-gray-400" : "text-gray-800"
                                }`}
                            >
                                <option value="" className="text-gray-400">{t('status')}</option>
                                <option value="Present" className="text-black">{t('present')}</option>
                                <option value="Absent" className="text-black">{t('absent')}</option>
                            </select>
                            </td>
                        </tr>
                        );
                    })
                    ) : (
                    <tr>
                        <td colSpan="3" className="p-6 text-center text-gray-500 italic">
                        No workers found. Please add workers first.
                        </td>
                    </tr>
                    )}
                </tbody>
                </table>
            </div>

            <div className="mt-6 text-right">
                <button
                onClick={saveAttendance}
                disabled={saving}
                className="bg-blue-600 text-white px-8 py-2.5 rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition shadow-sm font-medium"
                >
                {saving ? t('saving') : t('save')}
                </button>
            </div>
        </div>

        {/* SECTION 2: MONTHLY OVERVIEW */}
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2">📅 Monthly Overview</h2>
            
            <div className="flex flex-wrap gap-6 mb-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">{t('month')}</label>
                    <input 
                        type="month" 
                        value={viewMonth}
                        onChange={e => setViewMonth(e.target.value)}
                        className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">{t('name')}</label>
                    <select
                        value={selectedWorkerForView}
                        onChange={e => setSelectedWorkerForView(e.target.value)}
                        className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        {workers.map(w => (
                            <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loadingMonth ? (
                <div className="text-center py-10 text-gray-500">Loading monthly data...</div>
            ) : (
                <div>
                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-2 mb-4 text-center">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d} className="text-xs font-bold text-gray-400 uppercase">{d}</div>
                        ))}
                        
                        {/* Offset for start of month (Simplified: just listing days for now) */}
                        {/* Note: A full calendar logic requires calculation of starting day index. 
                            For this simple version, we will just list the dates in a responsive grid. */}
                    </div>
                    
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                         {getDaysInMonth(viewMonth).map(dateStr => {
                             const status = monthlyData[dateStr];
                             const dayNum = dateStr.split('-')[2];
                             
                             let bgColor = "bg-gray-50 border-gray-200";
                             let textColor = "text-gray-400";
                             let label = "-";

                             if (status === "Present") {
                                 bgColor = "bg-green-100 border-green-300";
                                 textColor = "text-green-800 font-bold";
                                 label = "P";
                             } else if (status === "Absent") {
                                 bgColor = "bg-red-100 border-red-300";
                                 textColor = "text-red-800 font-bold";
                                 label = "A";
                             }

                             return (
                                 <div key={dateStr} className={`border rounded p-2 flex flex-col items-center justify-center h-20 ${bgColor}`}>
                                     <span className="text-xs text-gray-500 mb-1">{dayNum}</span>
                                     <span className={`text-lg ${textColor}`}>{label}</span>
                                 </div>
                             );
                         })}
                    </div>

                    {/* Summary Stats */}
                    <div className="mt-6 flex gap-4 text-sm">
                        <div className="px-3 py-1 bg-green-100 text-green-800 rounded border border-green-200">
                            Present: <b>{Object.values(monthlyData).filter(s => s === "Present").length}</b>
                        </div>
                        <div className="px-3 py-1 bg-red-100 text-red-800 rounded border border-red-200">
                            Absent: <b>{Object.values(monthlyData).filter(s => s === "Absent").length}</b>
                        </div>
                    </div>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default Attendance;