import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      // Navbar
      "brand": "Shramik Setu",
      "dashboard": "Dashboard",
      "workers": "Workers",
      "attendance": "Attendance",
      "wages": "Wages",
      "logout": "Logout",
      
      // Dashboard Stats
      "total_workers": "Total Workers",
      "total_payable": "Total Payable",
      "total_paid": "Total Paid",
      "remaining": "Remaining",

      // Buttons & Common
      "save": "Save",
      "saving": "Saving...",
      "delete": "Delete",
      "add_worker": "Add Worker",
      "pay": "Pay",
      "date": "Select Date",
      "month": "Select Month",
      
      // Table Headers
      "name": "Name",
      "contact": "Contact",
      "daily_wage": "Daily Wage",
      "status": "Status",
      "days_present": "Days Present",
      "total_earned": "Total Earned",
      "already_paid": "Already Paid",
      "action": "Action",
      
      // Status options
      "present": "Present",
      "absent": "Absent",
      "leave": "Leave",
    }
  },
  hi: {
    translation: {
      // Navbar
      "brand": "श्रमिक सेतु",
      "dashboard": "डैशबोर्ड",
      "workers": "कामगार",
      "attendance": "हाज़िरी",
      "wages": "मज़दूरी",
      "logout": "लॉग आउट",
      
      // Dashboard Stats
      "total_workers": "कुल कामगार",
      "total_payable": "कुल देय राशि",
      "total_paid": "कुल भुगतान",
      "remaining": "बकाया राशि",

      // Buttons & Common
      "save": "सेव करें",
      "saving": "सेव हो रहा है...",
      "delete": "हटाएं",
      "add_worker": "कामगार जोड़ें",
      "pay": "भुगतान करें",
      "date": "तारीख चुनें",
      "month": " महीना चुनें",

      // Table Headers
      "name": "नाम",
      "contact": "मोबाइल",
      "daily_wage": "दैनिक वेतन",
      "status": "स्थिति",
      "days_present": "उपस्थित दिन",
      "total_earned": "कुल कमाई",
      "already_paid": "भुगतान किया",
      "action": "कार्रवाई",

      // Status options
      "present": "उपस्थित",
      "absent": "अनुपस्थित",
      "leave": "छुट्टी",
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // Default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;