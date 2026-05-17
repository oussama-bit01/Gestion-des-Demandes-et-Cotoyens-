import { useState, useEffect } from "react";
import {
  getAllUsers,
  deleteUser,
  updateUserRole,
} from "../../services/user.service";
import {
  UsersIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const badgeClass = {
  admin:   "bg-blue-100 text-blue-700",
  citizen: "bg-gray-100 text-gray-600",
};

export default function ManageUsers() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllUsers();
        setUsers(data);
      } catch (error) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const total   = users.length;
  const admins  = users.filter((u) => u.role === "admin").length;
  const citizen = users.filter((u) => u.role === "citizen").length;

  const filtered = users.filter((u) => {
    const matchRole   = filter === "all" || u.role === filter;
    const matchSearch = u.username?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const handleRoleChange = async (id, newRole) => {
    await updateUserRole(id, newRole);
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const FILTERS = [
    { key: "all",     label: "Tous",     count: total   },
    { key: "admin",   label: "Admins",   count: admins  },
    { key: "citizen", label: "Citoyens", count: citizen },
  ];

  return (
    <div className="p-6 w-full">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-800">
          Gestion des utilisateurs
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Consultez, filtrez et gérez tous les comptes du système
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Total",    value: total,   Icon: UsersIcon,       iconBg: "bg-gray-100",  iconColor: "text-gray-500",  valueColor: "text-gray-800"  },
          { label: "Admins",   value: admins,  Icon: ShieldCheckIcon, iconBg: "bg-blue-50",   iconColor: "text-blue-500",  valueColor: "text-blue-600"  },
          { label: "Citoyens", value: citizen, Icon: UserGroupIcon,   iconBg: "bg-gray-50",   iconColor: "text-gray-400",  valueColor: "text-gray-700"  },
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

      {/* Search + Filter bar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <div className="flex items-center gap-2">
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
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-gray-200 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-100" />
                <div className="flex-1">
                  <div className="h-3 bg-gray-100 rounded w-1/4 mb-2" />
                  <div className="h-2.5 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
            <UsersIcon className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-400">Aucun utilisateur trouvé.</p>
          </div>
        ) : (
          filtered.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 flex justify-between items-center gap-4"
            >
              {/* Avatar + info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {user.username?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-gray-800 truncate">
                      {user.username}
                    </h2>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${badgeClass[user.role]}`}>
                      {user.role}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="citizen">Citizen</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  onClick={() => handleDelete(user.id)}
                  disabled={deletingId === user.id}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    deletingId === user.id
                      ? "opacity-50 cursor-not-allowed bg-red-50 text-red-400"
                      : "bg-red-50 text-red-500 hover:bg-red-100"
                  }`}
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  {deletingId === user.id ? "..." : "Supprimer"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}