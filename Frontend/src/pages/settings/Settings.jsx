import ChangePassword from "../../features/auth/ChangePassword";
import ProfileInfo from "../auth/ProfileInfo";
import { AuthContext } from "../../features/auth/AuthContext";
import { useContext, useState } from "react";
import ChangeProfile from "../admin/ChangeProfile";
import {
  UserCircleIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";

const TABS = [
  { key: "profile",  label: "Général",  icon: UserCircleIcon },
  { key: "password", label: "Sécurité", icon: LockClosedIcon },
];

export default function Settings() {
  const { userData } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");

  const current = TABS.find((t) => t.key === activeTab);

  return (
    <div className="p-6 w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Paramètres</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gérez vos informations personnelles et la sécurité de votre compte.
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-48 shrink-0">
          <nav className="flex flex-col gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-blue-600" : "text-gray-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {/* Section header */}
          <div className="mb-6 pb-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = current.icon;
                return <Icon className="w-5 h-5 text-blue-600" />;
              })()}
              <h2 className="text-sm font-semibold text-gray-900">
                {activeTab === "profile"
                  ? "Informations personnelles"
                  : "Changer le mot de passe"}
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1 ml-7">
              {activeTab === "profile"
                ? "Mettez à jour vos informations de profil."
                : "Assurez-vous d'utiliser un mot de passe fort."}
            </p>
          </div>

          {/* Tab content */}
          {activeTab === "profile" && (
            userData?.role === "admin" ? <ChangeProfile /> : <ProfileInfo />
          )}
          {activeTab === "password" && <ChangePassword />}
        </div>
      </div>
    </div>
  );
}