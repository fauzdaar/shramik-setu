import { useState, useEffect } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore"; 
import { db } from "../firebase/config";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next"; // Import Translation Hook

const Workers = () => {
    const { t } = useTranslation(); // Initialize Hook
    const { user } = useAuth();
    const [name, setName] = useState("");
    const [contact, setContact] = useState("");
    const [dailyWage, setDailyWage] = useState("");
    const [workersList, setWorkersList] = useState([]);

    const fetchWorkers = async () => {
        if (!user) return;
        const q = query(collection(db, "workers"), where("uid", "==", user.uid));
        const snapshot = await getDocs(q);
        setWorkersList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const addWorker = async () => {
        if (!name || !contact || !dailyWage) return alert("Please fill all fields");
        if (!/^[a-zA-Z\s]+$/.test(name)) return alert("Name can only contain letters and spaces");
        if (!/^\d{10}$/.test(contact)) return alert("Contact must be a 10-digit number");
        if (isNaN(dailyWage) || dailyWage <= 0) return alert("Daily wage must be a positive number");

        try {
            await addDoc(collection(db, "workers"), {
                name,
                contact,
                dailyWage: Number(dailyWage),
                joiningDate: new Date().toISOString(),
                uid: user.uid 
            });
            alert("Worker added successfully!");
            setName(""); setContact(""); setDailyWage("");
            fetchWorkers();
        } catch (error) {
            console.error("Error adding worker:", error);
        }
    };

    const deleteWorker = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await deleteDoc(doc(db, "workers", id));
            fetchWorkers();
        } catch(error) {
            console.error("Error deleting worker:", error);
        }
    };

    useEffect(() => { fetchWorkers(); }, [user]); 

    return (
        <div>
            <Navbar />
            <div className="p-4 max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">{t('workers')}</h1>
                
                {/* Form Section */}
                <div className="bg-white p-4 rounded shadow mb-8 flex gap-4 flex-wrap items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm text-gray-600 mb-1">{t('name')}</label>
                        <input
                            type="text"
                            placeholder={t('name')}
                            value={name}
                            onChange={e => setName(e.target.value.replace(/[^a-zA-Z\s]/g, ""))}
                            className="border p-2 rounded w-full"
                        />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm text-gray-600 mb-1">{t('contact')}</label>
                        <input
                            type="text"
                            placeholder={t('contact')}
                            value={contact}
                            onChange={e => setContact(e.target.value.replace(/\D/g, ""))}
                            maxLength={10}
                            className="border p-2 rounded w-full"
                        />
                    </div>
                    <div className="w-32">
                        <label className="block text-sm text-gray-600 mb-1">{t('daily_wage')}</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                            <input
                                type="number"
                                placeholder="0"
                                value={dailyWage}
                                onChange={e => setDailyWage(e.target.value.replace(/\D/g, ""))}
                                className="border p-2 pl-8 rounded w-full"
                            />
                        </div>
                    </div>
                    <button onClick={addWorker} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition">
                        {t('add_worker')}
                    </button>
                </div>

                {/* List Section */}
                <h2 className="text-xl font-semibold mb-4 text-gray-700">{t('total_workers')}</h2>
                <div className="bg-white shadow rounded overflow-hidden">
                    <ul className="divide-y">
                        {workersList.map(worker => (
                            <li key={worker.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                                <div>
                                    <p className="font-semibold text-lg">{worker.name}</p>
                                    <p className="text-sm text-gray-500">{t('contact')}: {worker.contact}</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className="font-medium text-gray-700">₹{worker.dailyWage}/day</span>
                                    <button onClick={() => deleteWorker(worker.id)} className="text-red-500 hover:text-red-700 font-medium">
                                        {t('delete')}
                                    </button>
                                </div>
                            </li>
                        ))}
                        {workersList.length === 0 && <li className="p-4 text-center text-gray-500">No workers found.</li>}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Workers;