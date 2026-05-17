import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { getDemandeByIdCitizen } from "../../services/request.service";
import { Link } from "react-router-dom";
import {
  DocumentTextIcon,
  CalendarDaysIcon,
  ChevronRightIcon,
  InboxIcon,
} from "@heroicons/react/24/outline";

const FILTERS = [
  { key: "all", label: "Tous" },
  { key: "Encours", label: "En cours" },
  { key: "Accepte", label: "Accepté" },
  { key: "Refuse", label: "Refusé" },
];

const STATUS_MAP = {
  Encours: { label: "En cours", class: "bg-yellow-100 text-yellow-700" },
  Accepte: { label: "Accepté", class: "bg-green-100 text-green-700" },
  Refuse:  { label: "Refusé",  class: "bg-red-100 text-red-600"    },
};

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200 animate-pulse">
      <div className="flex justify-between items-start mb-3">
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-5 bg-gray-200 rounded-full w-20" />
      </div>
      <div className="h-3 bg-gray-200 rounded w-5/6 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-3/6" />
    </div>
  );
}

export default function RequestList() {
  const { userData } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!userData?.citizen) return;
      try {
        const data = await getDemandeByIdCitizen(userData.citizen.id);
        setRequests(data);
      } catch {
        setError("Impossible de charger vos demandes.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userData]);

  const counts = FILTERS.reduce((acc, f) => {
    acc[f.key] =
      f.key === "all"
        ? requests.length
        : requests.filter((r) => r.statustype === f.key).length;
    return acc;
  }, {});

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.statustype === filter);

  return (
    <div className="p-6 w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Mes Demandes</h1>
        <p className="text-sm text-gray-500 mt-1">
          {requests.length} demande{requests.length !== 1 ? "s" : ""} au total
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
              filter === f.key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f.label}
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                filter === f.key
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* List */}
      <div className="flex flex-col gap-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 bg-gray-50 rounded-full mb-4">
              <InboxIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-700">Aucune demande trouvée</p>
            <p className="text-xs text-gray-400 mt-1">
              {filter === "all"
                ? "Vous n'avez pas encore soumis de demande."
                : "Aucune demande avec ce statut."}
            </p>
          </div>
        ) : (
          filtered.map((request) => {
            const status = STATUS_MAP[request.statustype] ?? {
              label: request.statustype,
              class: "bg-gray-100 text-gray-600",
            };
            return (
              <Link key={request.id} to={`/demandes/${request.id}`}>
                <div className="bg-white rounded-xl p-4 border border-gray-200 hover:border-blue-200 hover:shadow-sm transition-all duration-150 flex items-start gap-4">
                  {/* Icon */}
                  <div className="p-2 bg-blue-50 rounded-lg shrink-0 mt-0.5">
                    <DocumentTextIcon className="w-4 h-4 text-blue-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-3">
                      <h2 className="text-sm font-semibold text-gray-800 truncate">
                        {request.titre}
                      </h2>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${status.class}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {request.description}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <CalendarDaysIcon className="w-3.5 h-3.5 text-gray-400" />
                      <p className="text-xs text-gray-400">
                        {new Date(request.createdAt).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRightIcon className="w-4 h-4 text-gray-400 shrink-0 mt-1" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}