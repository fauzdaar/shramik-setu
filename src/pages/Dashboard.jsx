import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { formatINR } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next"; // 1. Import

const Dashboard = () => {
  const { t } = useTranslation(); // 2. Hook
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    workers: 0,
    payable: 0,
    paid: 0,
    remaining: 0
  });

  useEffect(() => {
    // ... (Your existing logic for loading data remains EXACTLY the same)
    // Just copying the logic wrapper for context:
    const load = async () => {
        if (!user) return;
        const workersQ = query(collection(db, "workers"), where("uid", "==", user.uid));
        const attendanceQ = query(collection(db, "attendance"), where("uid", "==", user.uid));
        const paymentsQ = query(collection(db, "payments"), where("uid", "==", user.uid));
  
        const [workers, attendance, payments] = await Promise.all([
          getDocs(workersQ),
          getDocs(attendanceQ),
          getDocs(paymentsQ)
        ]);
  
        let payable = 0;
        let paid = 0;
  
        workers.docs.forEach(w => {
          const days = attendance.docs.filter(
            a => a.data().workerId === w.id && a.data().status === "Present"
          ).length;
          payable += days * w.data().dailyWage;
        });
  
        payments.docs.forEach(p => paid += p.data().amount);
  
        setSummary({
          workers: workers.size,
          payable,
          paid,
          remaining: payable - paid
        });
    };
    load();
  }, [user]);

  return (
    <div>
      <Navbar />
      <div className="p-8 max-w-6xl mx-auto">
        {/* 3. Replace hardcoded text with t('key') */}
        <h1 className="text-3xl font-bold mb-6 text-gray-800">{t('dashboard')}</h1>
        <div className="grid md:grid-cols-4 gap-6">
          <Card title={t('total_workers')} value={summary.workers} color="border-blue-500" />
          <Card title={t('total_payable')} value={formatINR(summary.payable)} color="border-yellow-500" />
          <Card title={t('total_paid')} value={formatINR(summary.paid)} color="border-green-500" />
          <Card title={t('remaining')} value={formatINR(summary.remaining)} color="border-red-500" />
        </div>
      </div>
    </div>
  );
};

const Card = ({ title, value, color }) => (
  <div className={`bg-white shadow-md rounded-lg p-6 border-l-4 ${color}`}>
    <h3 className="text-gray-500 text-sm uppercase font-semibold">{title}</h3>
    <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
  </div>
);

export default Dashboard;