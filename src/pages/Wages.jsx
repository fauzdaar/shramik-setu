import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import Navbar from "../components/Navbar";
import { formatINR } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next"; // Import Translation Hook

const Wages = () => {
  const { t } = useTranslation(); // Initialize Hook
  const { user } = useAuth();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [data, setData] = useState({});
  const [payInput, setPayInput] = useState({});
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const workersQ = query(collection(db, "workers"), where("uid", "==", user.uid));
      const workersSnap = await getDocs(workersQ);

      const attendanceQ = query(collection(db, "attendance"), where("uid", "==", user.uid));
      const attendanceSnap = await getDocs(attendanceQ);

      const paymentsQ = query(collection(db, "payments"), where("uid", "==", user.uid));
      const paymentsSnap = await getDocs(paymentsQ);

      const result = {};

      workersSnap.docs.forEach((w) => {
        const presentDays = attendanceSnap.docs.filter(
          (a) =>
            a.data().workerId === w.id &&
            a.data().status === "Present" &&
            a.data().date.startsWith(month)
        ).length;

        const total = presentDays * w.data().dailyWage;

        const paid = paymentsSnap.docs
          .filter((p) => p.data().workerId === w.id && p.data().month === month)
          .reduce((s, p) => s + p.data().amount, 0);

        result[w.id] = {
          name: w.data().name,
          presentDays,
          total,
          paid,
          remaining: total - paid,
        };
      });

      setData(result);
    } catch (error) {
      console.error("Error loading wages:", error);
    }
    setLoading(false);
  };

  const pay = async (id) => {
    const amt = Number(payInput[id]);
    if (!amt || amt <= 0) return alert("Invalid amount");
    if (amt > data[id].remaining) return alert("Exceeds remaining amount");

    try {
      await addDoc(collection(db, "payments"), {
        workerId: id,
        amount: amt,
        month,
        date: new Date().toISOString().slice(0, 10),
        note: "Manual Payment",
        uid: user.uid,
      });

      setPayInput({ ...payInput, [id]: "" });
      load();
      alert("Payment recorded!");
    } catch (e) {
      console.error(e);
      alert("Payment failed");
    }
  };

  useEffect(() => { load(); }, [month, user]);

  return (
    <div>
      <Navbar />
      <div className="p-4 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">{t('wages')}</h1>

        <div className="flex gap-4 mb-6 items-center bg-white p-3 rounded shadow w-fit">
          <label className="font-semibold">{t('month')}:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border p-1 rounded"
          />
          {loading && <span className="text-blue-500 text-sm ml-2">Loading...</span>}
        </div>

        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 border-b">{t('name')}</th>
                <th className="p-3 border-b">{t('days_present')}</th>
                <th className="p-3 border-b">{t('total_earned')}</th>
                <th className="p-3 border-b">{t('already_paid')}</th>
                <th className="p-3 border-b">{t('remaining')}</th>
                <th className="p-3 border-b">{t('action')}</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(data).length > 0 ? (
                Object.entries(data).map(([id, w]) => (
                  <tr key={id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{w.name}</td>
                    <td className="p-3">{w.presentDays}</td>
                    <td className="p-3">{formatINR(w.total)}</td>
                    <td className="p-3 text-green-600 font-medium">{formatINR(w.paid)}</td>
                    <td className="p-3 text-red-600 font-bold">{formatINR(w.remaining)}</td>
                    <td className="p-3">
                      {w.remaining > 0 ? (
                        <div className="flex gap-2 items-center">
                          <span className="text-gray-500">₹</span>
                          <input
                            value={payInput[id] || ""}
                            onChange={(e) =>
                              setPayInput({ ...payInput, [id]: e.target.value.replace(/\D/g, "") })
                            }
                            className="border p-1 rounded w-24"
                            placeholder="0"
                          />
                          <button
                            onClick={() => pay(id)}
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                          >
                            {t('pay')}
                          </button>
                        </div>
                      ) : (
                        <span className="text-green-500 text-sm font-semibold">Settled</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-500">
                    {loading ? "Loading..." : "No workers found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Wages;