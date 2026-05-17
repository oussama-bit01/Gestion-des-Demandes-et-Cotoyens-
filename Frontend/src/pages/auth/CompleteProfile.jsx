import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { createCitizen } from "../../services/citizen.service";
import { AuthContext } from "../../features/auth/AuthContext";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

export default function CompleteProfile() {
  const { updateCitizen } = useContext(AuthContext);
  const navigate = useNavigate();

  const [citizenData, setCitizenData] = useState({
    nom: "",
    prenom: "",
    email: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = (data) => {
    const errs = {};
    if (!data.nom) errs.nom = "Nom requis.";
    if (!data.prenom) errs.prenom = "Prénom requis.";
    if (!data.email) errs.email = "Email requis.";
    else if (!data.email.includes("@")) errs.email = "Email invalide.";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCitizenData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(citizenData);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const data = await createCitizen(
        citizenData.nom,
        citizenData.prenom,
        citizenData.email
      );
      updateCitizen(data.citizen);
      navigate("/dashboard");
    } catch (error) {
      setApiError(error?.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full mt-1 px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
      errors[field]
        ? "border-red-400 bg-red-50"
        : citizenData[field]
          ? "border-green-400"
          : "border-gray-200"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-md">

        {/* Brand */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">SG</span>
          </div>
          <span className="text-gray-800 font-semibold text-sm">SGDS</span>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-green-500 text-white text-xs flex items-center justify-center">
              <CheckCircleIcon className="w-4 h-4" />
            </div>
            <span className="text-xs text-green-600 font-medium">Compte</span>
          </div>
          <div className="flex-1 h-px bg-blue-200" />
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium">2</div>
            <span className="text-xs text-blue-600 font-medium">Profil</span>
          </div>
          <div className="flex-1 h-px bg-gray-200" />
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-400 text-xs flex items-center justify-center font-medium">3</div>
            <span className="text-xs text-gray-400">Dashboard</span>
          </div>
        </div>

        {/* Avatar placeholder */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-blue-50 border-2 border-dashed border-blue-200 flex items-center justify-center">
            <UserCircleIcon className="w-8 h-8 text-blue-300" />
          </div>
        </div>

        <h1 className="text-xl font-semibold text-gray-800 mb-1 text-center">
          Compléter votre profil
        </h1>
        <p className="text-sm text-gray-500 mb-6 text-center">
          Ces informations sont nécessaires pour accéder au tableau de bord
        </p>

        {/* Info banner */}
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mb-6">
          <ExclamationCircleIcon className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700">
            Vous pouvez compléter les autres informations (téléphone, adresse, CIN...) depuis les paramètres.
          </p>
        </div>

        {/* API Error */}
        {apiError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
            <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Nom + Prénom */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700">Nom</label>
              <div className="relative">
                <input
                  name="nom"
                  value={citizenData.nom}
                  onChange={handleChange}
                  placeholder="Ben Ali"
                  className={inputClass("nom") + " pr-9"}
                />
                {citizenData.nom && !errors.nom && (
                  <CheckCircleIcon className="w-4 h-4 text-green-500 absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>
              {errors.nom && (
                <p className="text-xs text-red-500 mt-1">{errors.nom}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Prénom</label>
              <div className="relative">
                <input
                  name="prenom"
                  value={citizenData.prenom}
                  onChange={handleChange}
                  placeholder="Oussama"
                  className={inputClass("prenom") + " pr-9"}
                />
                {citizenData.prenom && !errors.prenom && (
                  <CheckCircleIcon className="w-4 h-4 text-green-500 absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>
              {errors.prenom && (
                <p className="text-xs text-red-500 mt-1">{errors.prenom}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium text-gray-700">Adresse email</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={citizenData.email}
                onChange={handleChange}
                placeholder="oussama@email.com"
                className={inputClass("email") + " pr-9"}
              />
              {citizenData.email && !errors.email && (
                <CheckCircleIcon className="w-4 h-4 text-green-500 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
              {errors.email && (
                <ExclamationCircleIcon className="w-4 h-4 text-red-400 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            {errors.email && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="w-3 h-3" />{errors.email}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-medium transition-colors mt-2 ${
              loading
                ? "bg-blue-400 text-white cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Enregistrement...
              </>
            ) : (
              <>
                Accéder au tableau de bord
                <ArrowRightIcon className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}