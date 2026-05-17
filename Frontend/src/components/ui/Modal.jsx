import { useContext, useState, useEffect, useRef } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getNotifications, markAsRead } from "../../services/notification.service";
import Modal from "../common/Modal";
import {
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
  DocumentTextIcon,
  PlusCircleIcon,
  UsersIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const adminLinks = [
  { to: "/dashboardAdmin", label: "Dashboard",    icon: HomeIcon         },
  { to: "/manageRequests", label: "Demandes",     icon: DocumentTextIcon },
  { to: "/manageUser",     label: "Utilisateurs", icon: UsersIcon        },
];

const citizenLinks = [
  { to: "/dashboard",      label: "Home",             icon: HomeIcon         },
  { to: "/demandes",       label: "Mes Demandes",     icon: DocumentTextIcon },
  { to: "/createDemandes", label: "Nouvelle Demande", icon: PlusCircleIcon   },
];

function getNotifLink(role) {
  return role === "admin" ? "/manageRequests" : "/demandes";
}

export default function Navbar() {
  const { userData, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [showMenu,  setShowMenu]  = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const [modal, setModal] = useState({
    isOpen: false,
    type: null,
  });

  const menuRef  = useRef(null);
  const notifRef = useRef(null);

  const links = userData?.role === "admin" ? adminLinks : citizenLinks;

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const data = await getNotifications(userData.id);
        setNotifications(data);
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [userData]);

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
    if (!notif.isRead) {
      try {
        await markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
      } catch {}
    }
    setShowNotif(false);
    navigate(getNotifLink(userData?.role));
  };

  const handleModalConfirm = async () => {
    if (modal.type === "markAll") {
      const unreadList = notifications.filter((n) => !n.isRead);
      await Promise.allSettled(unreadList.map((n) => markAsRead(n.id)));
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
    if (modal.type === "logout") {
      logout();
    }
    setModal({ isOpen: false, type: null });
  };

  const closeModal = () => setModal({ isOpen: false, type: null });

  const modalContent = {
    markAll: {
      title: "Marquer tout comme lu",
      message: `Voulez-vous marquer les ${unread} notification(s) comme lues ?`,
      confirmText: "Marquer lu",
      variant: "primary",
    },
    logout: {
      title: "Déconnexion",
      message: "Êtes-vous sûr de vouloir vous déconnecter ?",
      confirmText: "Déconnecter",
      variant: "danger",
    },
  }[modal.type] ?? {};

  return (
    <>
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
              <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-xl border border-gray-100 z-50 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-800">Notifications</p>
                    {unread > 0 && (
                      <span className="bg-red-100 text-red-600 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                        {unread}
                      </span>
                    )}
                  </div>
                  {unread > 0 && (
                    <button
                      onClick={() => setModal({ isOpen: true, type: "markAll" })}
                      title="Tout marquer comme lu"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <CheckCircleIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {/* List */}
                <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <BellIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-500">Aucune notification</p>
                      <p className="text-xs text-gray-400 mt-1">Vous êtes à jour !</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotifClick(n)}
                        className={`px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors flex gap-3 items-start ${
                          !n.isRead ? "bg-blue-50 hover:bg-blue-100" : ""
                        }`}
                      >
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
              <ChevronDownIcon className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${showMenu ? "rotate-180" : ""}`} />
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
                  onClick={() => { setShowMenu(false); setModal({ isOpen: true, type: "logout" }); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100"
                >
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        onConfirm={handleModalConfirm}
        title={modalContent.title}
        message={modalContent.message}
        confirmText={modalContent.confirmText}
        variant={modalContent.variant}
      />
    </>
  );
}