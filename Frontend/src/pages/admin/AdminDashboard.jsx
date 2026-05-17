import { useEffect, useState } from "react";
import { getAllDemandes } from "../../services/request.service";
import { getAllUsers } from "../../services/user.service";
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  UsersIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
} from "@heroicons/react/24/outline";

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [data, dataUser] = await Promise.all([
          getAllDemandes(),
          getAllUsers(),
        ]);
        setRequests(data);
        setUsers(dataUser);
      } catch (error) {
        console.log(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const total = requests.length;
  const pending = requests.filter((r) => r.statustype === "Encours").length;
  const approved = requests.filter((r) => r.statustype === "Accepte").length;
  const rejected = requests.filter((r) => r.statustype === "Refuse").length;
  const totalUser = users.length;
  const admin = users.filter((u) => u.role === "admin").length;
  const citizen = users.filter((u) => u.role === "citizen").length;

  const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;

  const StatCard = ({ label, value, icon: Icon, iconBg, valueColor, sub }) => (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className={`text-2xl font-bold ${valueColor || "text-gray-800"}`}>
          {loading ? "—" : value}
        </p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );

  return (
    <div className="p-6 w-full">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-800">Tableau de bord</h1>
        <p className="text-sm text-gray-500 mt-1">
          Vue d'ensemble de l'activité du système
        </p>
      </div>

      {/* Approval rate banner */}
      {!loading && total > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
              <ArrowTrendingUpIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800">Taux d'approbation</p>
              <p className="text-xs text-blue-500">{approved} approuvées sur {total} demandes</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-blue-700">{approvalRate}%</p>
          </div>
        </div>
      )}

      {/* Demandes */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-3">
          <DocumentTextIcon className="w-4 h-4 text-gray-400" />
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Demandes
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Total"
            value={total}
            icon={DocumentTextIcon}
            iconBg="bg-gray-100 text-gray-500"
            valueColor="text-gray-800"
            sub="toutes les demandes"
          />
          <StatCard
            label="En cours"
            value={pending}
            icon={ClockIcon}
            iconBg="bg-yellow-50 text-yellow-500"
            valueColor="text-yellow-500"
            sub="en attente"
          />
          <StatCard
            label="Approuvées"
            value={approved}
            icon={CheckCircleIcon}
            iconBg="bg-green-50 text-green-500"
            valueColor="text-green-500"
            sub="acceptées"
          />
          <StatCard
            label="Rejetées"
            value={rejected}
            icon={XCircleIcon}
            iconBg="bg-red-50 text-red-400"
            valueColor="text-red-500"
            sub="refusées"
          />
        </div>
      </div>

      {/* Progress bar demandes */}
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
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
              En cours
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Approuvées
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
              Rejetées
            </span>
          </div>
        </div>
      )}

      {/* Utilisateurs */}
      <div className="flex items-center gap-2 mb-3">
        <UsersIcon className="w-4 h-4 text-gray-400" />
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Utilisateurs
        </h2>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Total"
          value={totalUser}
          icon={UsersIcon}
          iconBg="bg-gray-100 text-gray-500"
          valueColor="text-gray-800"
          sub="tous les comptes"
        />
        <StatCard
          label="Admins"
          value={admin}
          icon={ShieldCheckIcon}
          iconBg="bg-blue-50 text-blue-500"
          valueColor="text-blue-600"
          sub="administrateurs"
        />
        <StatCard
          label="Citoyens"
          value={citizen}
          icon={UserGroupIcon}
          iconBg="bg-gray-50 text-gray-500"
          valueColor="text-gray-700"
          sub="utilisateurs"
        />
      </div>
    </div>
  );
}