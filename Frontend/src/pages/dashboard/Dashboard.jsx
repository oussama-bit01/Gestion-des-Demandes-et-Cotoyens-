import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { getDemandeByIdCitizen } from "../../services/request.service";
import { Link } from "react-router-dom";
import RequestList from "../requests/RequestsList";
import {
  PlusIcon,
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

const StatCard = ({ label, value, icon: Icon, iconBg, valueColor, loading }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 flex items-start justify-between">
    <div>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${valueColor || "text-gray-800"}`}>
        {loading ? "—" : value}
      </p>
    </div>
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
      <Icon className="w-5 h-5" />
    </div>
  </div>
);

export default function Dashboard() {
  const { userData } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  useEffect(() => {
    const fetchData = async () => {
      if (!userData?.citizen) return;
      try {
        const data = await getDemandeByIdCitizen(userData.citizen.id);
        setRequests(data);
      } catch {
        // silently fail — RequestList handles its own error
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userData]);

  const total    = requests.length;
  const pending  = requests.filter((r) => r.statustype === "Encours").length;
  const approved = requests.filter((r) => r.statustype === "Accepte").length;
  const rejected = requests.filter((r) => r.statustype === "Refuse").length;

  return (
    <div className="p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {greeting},{" "}
            <span className="text-blue-600">{userData.username}</span> 
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Suivez et gérez vos demandes depuis votre espace personnel.
          </p>
        </div>
        <Link
          to="/demandes/create"
          className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-150 shrink-0"
        >
          <PlusIcon className="w-4 h-4" />
          Nouvelle demande
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Total"
          value={total}
          icon={DocumentTextIcon}
          iconBg="bg-gray-100 text-gray-500"
          valueColor="text-gray-800"
          loading={loading}
        />
        <StatCard
          label="En cours"
          value={pending}
          icon={ClockIcon}
          iconBg="bg-yellow-50 text-yellow-500"
          valueColor="text-yellow-500"
          loading={loading}
        />
        <StatCard
          label="Approuvées"
          value={approved}
          icon={CheckCircleIcon}
          iconBg="bg-green-50 text-green-500"
          valueColor="text-green-500"
          loading={loading}
        />
        <StatCard
          label="Rejetées"
          value={rejected}
          icon={XCircleIcon}
          iconBg="bg-red-50 text-red-400"
          valueColor="text-red-500"
          loading={loading}
        />
      </div>

      {/* Progress bar */}
      {!loading && total > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <p className="text-xs text-gray-500 mb-3">Répartition des statuts</p>
          <div className="flex rounded-full overflow-hidden h-2.5 gap-0.5">
            {pending > 0 && (
              <div
                className="bg-yellow-400 transition-all"
                style={{ width: `${(pending / total) * 100}%` }}
              />
            )}
            {approved > 0 && (
              <div
                className="bg-green-500 transition-all"
                style={{ width: `${(approved / total) * 100}%` }}
              />
            )}
            {rejected > 0 && (
              <div
                className="bg-red-400 transition-all"
                style={{ width: `${(rejected / total) * 100}%` }}
              />
            )}
          </div>
          <div className="flex items-center gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
              En cours
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Approuvées
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
              Rejetées
            </span>
          </div>
        </div>
      )}

      {/* Request List */}
      <RequestList externalRequests={requests} loadingExternal={loading} />
    </div>
  );
}