import { useContext } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { Link, useLocation } from "react-router-dom";
import {
  HomeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  UsersIcon,
  Cog6ToothIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";

export default function Sidebar() {
  const { userData } = useContext(AuthContext);
  const location = useLocation();

  const adminLinks = [
    { to: "/dashboardAdmin", label: "Dashboard", icon: HomeIcon },
    { to: "/manageRequests", label: "Demandes", icon: DocumentTextIcon },
    { to: "/reports", label: "Reports", icon: ChartBarIcon },
    { to: "/manageUser", label: "Utilisateurs", icon: UsersIcon },
    { to: "/settings", label: "Settings", icon: Cog6ToothIcon },
  ];

  const citizenLinks = [
    { to: "/dashboard", label: "Dashboard", icon: HomeIcon },
    { to: "/demandes", label: "Mes Demandes", icon: DocumentTextIcon },
    { to: "/createDemandes", label: "Nouvelle Demande", icon: PlusCircleIcon },
    { to: "/settings", label: "Settings", icon: Cog6ToothIcon },
  ];

  const links = userData?.role === "admin" ? adminLinks : citizenLinks;

  return (
    <nav className="bg-[#0F172A] text-white h-screen w-64 flex flex-col p-6">
      <h1 className="text-xl font-bold text-[#2563EB] mb-8">SGDC</h1>
      <ul className="flex flex-col gap-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <li key={link.to}>
              <Link
                to={link.to}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 ${
                  location.pathname === link.to
                    ? "bg-blue-600 text-white"
                    : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}