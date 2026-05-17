import { useState, useEffect } from "react";
import {
  updateDemandeStatus,
  deleteDemande,
  getAllDemandes,
} from "../../services/request.service";
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrashIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";

const STATUSES = ["Encours", "Accepte", "Refuse"];

const badgeClass = {
  Encours: "bg-yellow-100 text-yellow-700",
  Accepte: "bg-green-100 text-green-700",
  Refuse: "bg-red-100 text-red-600",
};

function StatusSelect({ id, currentStatus, onUpdated }) {
  const [status, setStatus] = useState(currentStatus || "Encours");
  const [saving, setSaving] = useState(false);
  const isLocked = status === "Accepte" || status === "Refuse";

  const handleChange = async (e) => {
    const next = e.target.value;
    setSaving(true);
    try {
      await updateDemandeStatus(id, next);
      setStatus(next);
      onUpdated?.(id, next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      value={status}
      onChange={handleChange}
      disabled={isLocked || saving}
      className={`text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
        isLocked || saving ? "opacity-50 cursor-not-allowed bg-gray-50" : "bg-white"
      }`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}

export default function ManageRequests() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllDemandes();
        setRequests(data);
      } catch (error) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const total    = requests.length;
  const pending  = requests.filter((r) => r.statustype === "Encours").length;
  const approved = requests.filter((r) => r.statustype === "Accepte").length;
  const rejected = requests.filter((r) => r.statustype === "Refuse").length;

  const filtered = filter === "all"
    ? requests
    : requests.filter((r) => r.statustype === filter);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteDemande(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusUpdate = (id, next) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, statustype: next } : r))
    );
  };

  const FILTERS = [
    { key: "all",     label: "Tous",      count: total    },
    { key: "Encours", label: "En cours",  count: pending  },
    { key: "Accepte", label: "Approuvés", count: approved },
    { key: "Refuse",  label: "Rejetés",   count: rejected },
  ];

  return (
    <div className="p-6 w-full">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-800">Gestion des demandes</h1>
        <p className="text-sm text-gray-500 mt-1">
          Consultez, filtrez et gérez toutes les demandes citoyens
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6">
        {[
          { label: "Total",      value: total,    Icon: DocumentTextIcon, iconBg: "bg-gray-100",   iconColor: "text-gray-500",   valueColor: "text-gray-800"  },
          { label: "En cours",   value: pending,  Icon: ClockIcon,        iconBg: "bg-yellow-50",  iconColor: "text-yellow-500", valueColor: "text-yellow-500"},
          { label: "Approuvées", value: approved, Icon: CheckCircleIcon,  iconBg: "bg-green-50",   iconColor: "text-green-500",  valueColor: "text-green-500" },
          { label: "Rejetées",   value: rejected, Icon: XCircleIcon,      iconBg: "bg-red-50",     iconColor: "text-red-400",    valueColor: "text-red-500"   },
        ].map(({ label, value, Icon, iconBg, iconColor, valueColor }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 flex items-start justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">{label}</p>
              <p className={`text-2xl font-bold ${valueColor}`}>
                {loading ? "—" : value}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <FunnelIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {FILTERS.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
              filter === key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              filter === key ? "bg-blue-500 text-white" : "bg-white text-gray-500"
            }`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-gray-200 animate-pulse">
              <div className="h-3 bg-gray-100 rounded w-1/3 mb-2" />
              <div className="h-2.5 bg-gray-100 rounded w-2/3" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
            <DocumentTextIcon className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-400">Aucune demande trouvée.</p>
          </div>
        ) : (
          filtered.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 flex justify-between items-center gap-4"
            >
              {/* Left */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-sm font-semibold text-gray-800 truncate">
                    {request.titre}
                  </h2>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${badgeClass[request.statustype]}`}>
                    {request.statustype}
                  </span>
                </div>
                <p className="text-xs text-gray-400 truncate">{request.description}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <StatusSelect
                  id={request.id}
                  currentStatus={request.statustype}
                  onUpdated={handleStatusUpdate}
                />
                <button
                  onClick={() => handleDelete(request.id)}
                  disabled={deletingId === request.id}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    deletingId === request.id
                      ? "opacity-50 cursor-not-allowed bg-red-50 text-red-400"
                      : "bg-red-50 text-red-500 hover:bg-red-100"
                  }`}
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  {deletingId === request.id ? "..." : "Supprimer"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}