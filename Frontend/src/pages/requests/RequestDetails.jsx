import { useParams, useNavigate } from "react-router-dom";
import { getRequestById } from "../../services/request.service";
import { useEffect, useState } from "react";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const STATUS_MAP = {
  Encours: {
    label: "En cours",
    class: "bg-yellow-100 text-yellow-700",
  },
  Accepte: {
    label: "Accepté",
    class: "bg-green-100 text-green-700",
  },
  Refuse: {
    label: "Refusé",
    class: "bg-red-100 text-red-600",
  },
};

function SkeletonLoader() {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 w-full animate-pulse">
      <div className="flex justify-between items-start mb-4">
        <div className="h-6 bg-gray-200 rounded w-2/3" />
        <div className="h-5 bg-gray-200 rounded-full w-20" />
      </div>
      <div className="space-y-2 mt-4">
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
        <div className="h-4 bg-gray-200 rounded w-4/6" />
      </div>
      <div className="h-3 bg-gray-200 rounded w-32 mt-6" />
    </div>
  );
}

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getRequestById(id);
        setRequest(data);
      } catch (err) {
        setError("Impossible de charger la demande.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const status = STATUS_MAP[request?.statustype] ?? {
    label: request?.statustype ?? "—",
    class: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="p-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5 transition-colors"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Retour
      </button>

      {loading && <SkeletonLoader />}

      {error && (
        <div className="max-w-2xl bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {!loading && !error && request && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 w-full">
          {/* Header */}
          <div className="flex justify-between items-start gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                <DocumentTextIcon className="w-5 h-5 text-blue-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">
                {request.titre}
              </h1>
            </div>
            <span
              className={`text-xs px-3 py-1 rounded-full font-medium shrink-0 ${status.class}`}
            >
              {status.label}
            </span>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 mb-5" />

          {/* Description */}
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
              Description
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              {request.description}
            </p>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-1.5 mt-6 pt-4 border-t border-gray-100">
            <CalendarDaysIcon className="w-4 h-4 text-gray-400" />
            <p className="text-xs text-gray-400">
              Créé le{" "}
              <span className="text-gray-500 font-medium">
                {new Date(request.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}