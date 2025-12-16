import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { auth } from "../firebase/config";
import { signOut } from "firebase/auth";
import { useTranslation } from "react-i18next";

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
  };

  const isActive = (path) => {
    return location.pathname === path 
      ? "bg-blue-700 text-white font-semibold" 
      : "text-blue-100 hover:bg-blue-500 hover:text-white";
  };

  return (
    <nav className="bg-blue-600 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-white text-xl font-bold tracking-wide flex items-center gap-2">
              🏗️ {t('brand')} 
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <NavLink to="/" label={t('dashboard')} activeClass={isActive("/")} />
            <NavLink to="/workers" label={t('workers')} activeClass={isActive("/workers")} />
            <NavLink to="/attendance" label={t('attendance')} activeClass={isActive("/attendance")} />
            <NavLink to="/wages" label={t('wages')} activeClass={isActive("/wages")} />
            
            <button 
                onClick={toggleLanguage}
                className="bg-blue-800 text-white px-3 py-1 rounded text-sm hover:bg-blue-900 border border-blue-400"
            >
                {i18n.language === 'en' ? 'हिंदी' : 'English'}
            </button>

            <div className="ml-4 pl-4 border-l border-blue-400">
              <button 
                onClick={handleLogout} 
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
              >
                {t('logout')}
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="text-blue-100 hover:text-white focus:outline-none p-2"
            >
              <span className="sr-only">Open main menu</span>
              {!isOpen ? (
                <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-blue-700 pb-4 shadow-xl">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
             <MobileNavLink to="/" label={t('dashboard')} onClick={() => setIsOpen(false)} active={location.pathname === "/"} />
             <MobileNavLink to="/workers" label={t('workers')} onClick={() => setIsOpen(false)} active={location.pathname === "/workers"} />
             <MobileNavLink to="/attendance" label={t('attendance')} onClick={() => setIsOpen(false)} active={location.pathname === "/attendance"} />
             <MobileNavLink to="/wages" label={t('wages')} onClick={() => setIsOpen(false)} active={location.pathname === "/wages"} />
             
             {/* Divider */}
             <div className="border-t border-blue-500 my-2"></div>

             {/* Mobile Language Toggle */}
             <button 
                onClick={() => {
                    toggleLanguage();
                    setIsOpen(false);
                }} 
                className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-blue-100 hover:bg-blue-600 hover:text-white"
             >
                Change Language to {i18n.language === 'en' ? 'हिंदी' : 'English'}
             </button>

             {/* Mobile Logout Button (Added Here) */}
             <button 
               onClick={() => {
                 setIsOpen(false);
                 handleLogout();
               }} 
               className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-white bg-red-500 hover:bg-red-600 mt-2"
             >
               {t('logout')}
             </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, label, activeClass }) => (
  <Link to={to} className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeClass}`}>
    {label}
  </Link>
);

const MobileNavLink = ({ to, label, onClick, active }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`block px-3 py-2 rounded-md text-base font-medium ${
      active ? "bg-blue-800 text-white" : "text-blue-100 hover:bg-blue-600 hover:text-white"
    }`}
  >
    {label}
  </Link>
);

export default Navbar;