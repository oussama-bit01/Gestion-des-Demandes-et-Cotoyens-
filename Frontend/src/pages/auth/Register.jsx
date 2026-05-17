import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser, registerUser } from "../../services/auth.service";
import { AuthContext } from "../../features/auth/AuthContext";
import {
  UserPlusIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (score <= 1) return { score: 1, label: "Faible", color: "bg-red-400" };
  if (score === 2) return { score: 2, label: "Moyen", color: "bg-yellow-400" };
  return { score: 3, label: "Fort", color: "bg-green-500" };
};

export default function Register() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength = getPasswordStrength(formData.password);

  const validate = (data) => {
    const errs = {};
    if (!data.username) errs.username = "Nom d'utilisateur requis.";
    else if (data.username.length < 3) errs.username = "Min 3 caractères.";

    if (!data.email) errs.email = "Email requis.";
    else if (!data.email.includes("@")) errs.email = "Email invalide.";

    if (!data.password) errs.password = "Mot de passe requis.";
    else if (data.password.length < 6) errs.password = "Min 6 caractères.";

    if (data.confirmPassword !== data.password)
      errs.confirmPassword = "Les mots de passe ne correspondent pas.";

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(formData);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    setApiError("");
    try {
      await registerUser(formData.username, formData.email, formData.password);
      const loginData = await loginUser(formData.email, formData.password);
      login(loginData.user, loginData.token);
      navigate("/completeProfile");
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
        : formData[field] && !errors[field]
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
        <h1 className="text-xl font-semibold text-gray-800 mb-1">Créer un compte</h1>
        <p className="text-sm text-gray-500 mb-6">Rejoignez SGDS — inscription en 2 étapes</p>

        {/* API Error */}
        {apiError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
            <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Username */}
          <div>
            <label className="text-sm font-medium text-gray-700">Nom d'utilisateur</label>
            <div className="relative">
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="ex: oussama_tech"
                className={inputClass("username") + " pr-9"}
              />
              {formData.username && !errors.username && (
                <CheckCircleIcon className="w-4 h-4 text-green-500 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
              {errors.username && (
                <ExclamationCircleIcon className="w-4 h-4 text-red-400 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            {errors.username && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="w-3 h-3" />{errors.username}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium text-gray-700">Adresse email</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="ex: oussama@email.com"
                className={inputClass("email") + " pr-9"}
              />
              {formData.email && !errors.email && (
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

          {/* Password */}
          <div>
            <label className="text-sm font-medium text-gray-700">Mot de passe</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 caractères"
                className={inputClass("password") + " pr-9"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword
                  ? <EyeSlashIcon className="w-4 h-4" />
                  : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
            {/* Password strength */}
            {formData.password && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i <= strength.score ? strength.color : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  Force :{" "}
                  <span className={
                    strength.score === 1 ? "text-red-500" :
                    strength.score === 2 ? "text-yellow-500" : "text-green-600"
                  }>
                    {strength.label}
                  </span>
                </p>
              </div>
            )}
            {errors.password && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="w-3 h-3" />{errors.password}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-sm font-medium text-gray-700">Confirmer le mot de passe</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Répétez le mot de passe"
                className={inputClass("confirmPassword") + " pr-9"}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirm
                  ? <EyeSlashIcon className="w-4 h-4" />
                  : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
            {formData.confirmPassword && !errors.confirmPassword && (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <CheckCircleIcon className="w-3 h-3" />Les mots de passe correspondent
              </p>
            )}
            {errors.confirmPassword && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="w-3 h-3" />{errors.confirmPassword}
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
                Inscription en cours...
              </>
            ) : (
              <>
                <UserPlusIcon className="w-4 h-4" />
                S'inscrire
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Déjà inscrit ?{" "}
          <Link to="/" className="text-blue-600 hover:underline font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}