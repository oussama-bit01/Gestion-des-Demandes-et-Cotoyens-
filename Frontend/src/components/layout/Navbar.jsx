import { useContext, useState, useEffect, useRef } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getNotifications, markAsRead } from "../../services/notification.service";
import {
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
  DocumentTextIcon,
  PlusCircleIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

const adminLinks = [
  { to: "/dashboardAdmin", label: "Dashboard",     icon: HomeIcon           },
  { to: "/manageRequests", label: "Demandes",      icon: DocumentTextIcon   },
  { to: "/manageUser",     label: "Utilisateurs",  icon: UsersIcon          },
];

const citizenLinks = [
  { to: "/dashboard",      label: "Home",            icon: HomeIcon         },
  { to: "/demandes",       label: "Mes Demandes",    icon: DocumentTextIcon },
  { to: "/createDemandes", label: "Nouvelle Demande",icon: PlusCircleIcon   },
];

// رابط الإشعار حسب الـ role
function getNotifLink(notification, role) {
  if (role === "admin") return "/manageRequests";
  return "/demandes";
}

export default function Navbar() {
  const { userData, logout } = useContext(AuthContext);
  const location   = useLocation();
  const navigate   = useNavigate();

  const [showMenu,  setShowMenu]  = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const menuRef  = useRef(null);
  const notifRef = useRef(null);

  const links = userData?.role === "admin" ? adminLinks : citizenLinks;

  // جلب الإشعارات
  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getNotifications(userData.id);
        setNotifications(data);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [userData]);

  // إغلاق الـ dropdowns عند الضغط خارجها
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current  && !menuRef.current.contains(e.target))  setShowMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unread = notifications.filter((n) => !n.isRead).length;

  const handleNotifClick = async (notif) => {
    // تعليم كمقروء إذا ما كانش
    if (!notif.isRead) {
      try {
        await markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
      } catch {}
    }
    // توجيه حسب الـ role
    setShowNotif(false);
    navigate(getNotifLink(notif, userData?.role));
  };

  const handleMarkAllRead = async () => {
    const unreadList = notifications.filter((n) => !n.isRead);
    await Promise.allSettled(unreadList.map((n) => markAsRead(n.id)));
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm">
      {/* Nav links */}
      <ul className="flex items-center gap-6">
        {links.map(({ to, label, icon: Icon }) => {
          const isActive = location.pathname === to;
          return (
            <li key={to}>
              <Link
                to={to}
                className={`flex items-center gap-2 text-sm font-medium transition-colors duration-200 ${
                  isActive ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotif((s) => !s); setShowMenu(false); }}
            className="relative text-gray-600 hover:text-blue-600 transition-colors"
          >
            <BellIcon className="w-6 h-6" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-76 bg-white shadow-lg rounded-xl border border-gray-100 z-50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-700">
                  Notifications
                  {unread > 0 && (
                    <span className="ml-1.5 bg-red-100 text-red-600 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                      {unread}
                    </span>
                  )}
                </p>
                {unread > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Tout marquer lu
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <BellIcon className="w-6 h-6 text-gray-300 mb-2" />
                    <p className="text-xs text-gray-400">Aucune notification</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotifClick(n)}
                      className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors flex gap-3 items-start ${
                        !n.isRead ? "bg-blue-50" : ""
                      }`}
                    >
                      {/* Indicateur non-lu */}
                      <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${!n.isRead ? "bg-blue-500" : "bg-transparent"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-relaxed ${!n.isRead ? "text-gray-800 font-medium" : "text-gray-600"}`}>
                          {n.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(n.createdAt).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => { setShowMenu((s) => !s); setShowNotif(false); }}
            className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors"
          >
            {userData?.citizen?.photo ? (
              <img
                src={userData.citizen.photo}
                alt="profile"
                className="w-8 h-8 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {userData?.username?.[0]?.toUpperCase()}
              </div>
            )}
            <span className="text-sm font-medium">{userData?.username}</span>
            <ChevronDownIcon className={`w-4 h-4 text-gray-400 transition-transform ${showMenu ? "rotate-180" : ""}`} />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-xl border border-gray-100 z-50 overflow-hidden">
              <Link
                to="/settings"
                onClick={() => setShowMenu(false)}
                className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Paramètres
              </Link>
              <button
                onClick={() => { setShowMenu(false); logout(); }}
                className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100"
              >
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}