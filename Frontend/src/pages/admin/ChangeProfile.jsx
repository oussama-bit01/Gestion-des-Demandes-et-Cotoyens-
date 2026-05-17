import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { getUser, updateUser } from "../../services/user.service";
import {
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  UserCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

export default function ChangeProfile() {
  const { userData } = useContext(AuthContext);
  const [user,    setUser]    = useState({ username: "", email: "" });
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getUser(userData?.id);
        setUser(data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await updateUser(userData?.id, user.username, user.email);
      setEditing(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(null);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const inputClass =
    "w-full mt-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-colors";

  const Section = ({ title, icon: Icon, fields, sectionKey }) => (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
            <Icon className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-sm font-semibold text-gray-800">{title}</p>
        </div>

        {editing === sectionKey ? (
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-500 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Enregistrement...
                </>
              ) : (
                <>
                  <CheckIcon className="w-3.5 h-3.5" />
                  Sauvegarder
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(sectionKey)}
            className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <PencilIcon className="w-3.5 h-3.5" />
            Modifier
          </button>
        )}
      </div>

      {editing === sectionKey ? (
        <div className="flex flex-col gap-3">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2">
              <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
          {fields.map((f) => (
            <div key={f.name}>
              <label className="text-xs font-medium text-gray-500">{f.label}</label>
              <input
                name={f.name}
                value={user[f.name] || ""}
                onChange={handleChange}
                placeholder={f.label}
                type={f.type || "text"}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {fields.map((f) => (
            <div
              key={f.name}
              className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0"
            >
              <span className="text-xs text-gray-400 w-36 shrink-0">{f.label}</span>
              <span className="text-sm text-gray-700 text-right">
                {loading ? (
                  <span className="inline-block h-3 w-24 bg-gray-100 rounded animate-pulse" />
                ) : (
                  user[f.name] || (
                    <span className="text-gray-300 italic text-xs">Non renseigné</span>
                  )
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-4">

      {/* Success toast */}
      {success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">
          <CheckIcon className="w-4 h-4 flex-shrink-0" />
          Informations du compte mises à jour avec succès.
        </div>
      )}

      {/* Avatar card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <p className="text-sm font-semibold text-gray-800 mb-4">Compte</p>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {user.username?.[0]?.toUpperCase() || (
              <UserCircleIcon className="w-7 h-7" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">
              {loading ? (
                <span className="inline-block h-3 w-28 bg-gray-100 rounded animate-pulse" />
              ) : (
                user.username || "—"
              )}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {loading ? (
                <span className="inline-block h-3 w-36 bg-gray-100 rounded animate-pulse mt-1" />
              ) : (
                user.email || "—"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Section */}
      <Section
        title="Informations du compte"
        sectionKey="account"
        icon={UserCircleIcon}
        fields={[
          { name: "username", label: "Nom d'utilisateur" },
          { name: "email",    label: "Adresse email", type: "email" },
        ]}
      />
    </div>
  );
}