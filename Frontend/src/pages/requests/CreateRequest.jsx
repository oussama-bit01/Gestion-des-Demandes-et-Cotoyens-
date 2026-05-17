import { useState, useContext } from "react";
import { AuthContext } from "../../features/auth/AuthContext";
import { createRequest } from "../../services/request.service";
import { useNavigate } from "react-router-dom";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

const TITRE_MAX = 100;
const DESC_MAX = 500;

export default function CreateRequest() {
  const { userData } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ titre: "", description: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState(false);

  const validate = (data) => {
    const e = {};
    if (!data.titre.trim()) e.titre = "Le titre est requis.";
    else if (data.titre.trim().length < 5) e.titre = "Minimum 5 caractères.";
    if (!data.description.trim()) e.description = "La description est requise.";
    else if (data.description.trim().length < 20) e.description = "Minimum 20 caractères.";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const max = name === "titre" ? TITRE_MAX : DESC_MAX;
    if (value.length > max) return;
    const updated = { ...form, [name]: value };
    setForm(updated);
    if (touched[name]) {
      const errs = validate(updated);
      setErrors((prev) => ({ ...prev, [name]: errs[name] }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errs = validate(form);
    setErrors((prev) => ({ ...prev, [name]: errs[name] }));
  };

  const getState = (name) => {
    if (!touched[name]) return "normal";
    if (errors[name]) return "error";
    const minLen = name === "titre" ? 5 : 20;
    if (form[name].trim().length >= minLen) return "success";
    return "normal";
  };

  const inputClass = (name) => {
    const state = getState(name);
    const base =
      "w-full mt-1 px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors";
    if (state === "error") return `${base} border-red-400 bg-red-50`;
    if (state === "success") return `${base} border-green-400`;
    return `${base} border-gray-200`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ titre: true, description: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    setApiError("");
    try {
      const data = await createRequest({
        titre: form.titre.trim(),
        description: form.description.trim(),
        citizenId: userData.citizen.id,
      });
      if (data) {
        setToast(true);
        setTimeout(() => {
          setToast(false);
          navigate("/demandes");
        }, 2000);
      }
    } catch (err) {
      setApiError(err?.message || "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex justify-center">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm font-medium px-4 py-3 rounded-lg shadow-sm">
          <CheckCircleIcon className="w-4 h-4" />
          Demande envoyée avec succès !
        </div>
      )}

      <div className="w-full max-w-2xl bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Nouvelle Demande</h1>
          <p className="text-sm text-gray-500 mt-1">
            Remplissez les informations ci-dessous pour soumettre votre demande.
          </p>
        </div>

        {/* API Error */}
        {apiError && (
          <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
            <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          {/* Titre */}
          <div>
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-gray-700">Titre</label>
              <span className="text-xs text-gray-400">
                {form.titre.length}/{TITRE_MAX}
              </span>
            </div>
            <div className="relative">
              <input
                name="titre"
                value={form.titre}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ex: Demande de certificat de résidence"
                className={inputClass("titre")}
              />
              {touched.titre && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {errors.titre ? (
                    <ExclamationCircleIcon className="w-4 h-4 text-red-400" />
                  ) : form.titre.trim().length >= 5 ? (
                    <CheckCircleIcon className="w-4 h-4 text-green-400" />
                  ) : null}
                </div>
              )}
            </div>
            {touched.titre && errors.titre && (
              <p className="text-xs text-red-500 mt-1">{errors.titre}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-gray-700">Description</label>
              <span className="text-xs text-gray-400">
                {form.description.length}/{DESC_MAX}
              </span>
            </div>
            <div className="relative">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={5}
                placeholder="Décrivez votre demande en détail..."
                className={inputClass("description")}
              />
              {touched.description && (
                <div className="absolute right-3 top-3">
                  {errors.description ? (
                    <ExclamationCircleIcon className="w-4 h-4 text-red-400" />
                  ) : form.description.trim().length >= 20 ? (
                    <CheckCircleIcon className="w-4 h-4 text-green-400" />
                  ) : null}
                </div>
              )}
            </div>
            {touched.description && errors.description && (
              <p className="text-xs text-red-500 mt-1">{errors.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate("/demandes")}
              disabled={loading}
              className="px-5 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-150 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Envoi en cours...
                </>
              ) : (
                "Envoyer la demande"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}