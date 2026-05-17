import { useState } from "react";
import { changePassword } from "../../services/auth.service";
import {
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

const STRENGTHS = [
  { label: "Faible",  color: "bg-red-400"    },
  { label: "Moyen",   color: "bg-yellow-400" },
  { label: "Fort",    color: "bg-green-500"  },
];

function getStrength(password) {
  if (!password) return -1;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function PasswordInput({ name, value, onChange, onBlur, placeholder, error, success }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`w-full mt-1 px-4 py-2 pr-10 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
          error   ? "border-red-400 bg-red-50"   :
          success ? "border-green-400"            :
                    "border-gray-200"
        }`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
      >
        {show
          ? <EyeSlashIcon className="w-4 h-4" />
          : <EyeIcon className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors]   = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [toast, setToast]     = useState(false);

  const validate = (data) => {
    const e = {};
    if (!data.currentPassword) e.currentPassword = "Mot de passe actuel requis.";
    if (!data.newPassword) e.newPassword = "Nouveau mot de passe requis.";
    else if (data.newPassword.length < 6) e.newPassword = "Minimum 6 caractères.";
    if (!data.confirmPassword) e.confirmPassword = "Confirmation requise.";
    else if (data.confirmPassword !== data.newPassword)
      e.confirmPassword = "Les mots de passe ne correspondent pas.";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    setApiError("");
    try {
      await changePassword(form.currentPassword, form.newPassword);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTouched({});
      setErrors({});
      setToast(true);
      setTimeout(() => setToast(false), 3000);
    } catch (err) {
      setApiError(err?.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const strength = getStrength(form.newPassword);

  const isValid = (name) =>
    touched[name] && !errors[name] && form[name].length > 0;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>

      {/* Toast */}
      {toast && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
          Mot de passe modifié avec succès !
        </div>
      )}

      {/* API Error */}
      {apiError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
          <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
          {apiError}
        </div>
      )}

      {/* Current Password */}
      <div>
        <label className="text-xs font-medium text-gray-700">
          Mot de passe actuel
        </label>
        <PasswordInput
          name="currentPassword"
          value={form.currentPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.currentPassword}
          success={isValid("currentPassword")}
        />
        {touched.currentPassword && errors.currentPassword && (
          <p className="text-xs text-red-500 mt-1">{errors.currentPassword}</p>
        )}
      </div>

      {/* New Password */}
      <div>
        <label className="text-xs font-medium text-gray-700">
          Nouveau mot de passe
        </label>
        <PasswordInput
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.newPassword}
          success={isValid("newPassword")}
        />
        {touched.newPassword && errors.newPassword && (
          <p className="text-xs text-red-500 mt-1">{errors.newPassword}</p>
        )}

        {/* Strength bar */}
        {form.newPassword && (
          <div className="mt-2">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                    i <= strength ? STRENGTHS[strength].color : "bg-gray-200"
                  }`}
                />
              ))}
            </div>
            <p className={`text-xs mt-1 font-medium ${
              strength === 0 ? "text-red-500" :
              strength === 1 ? "text-yellow-500" :
                               "text-green-500"
            }`}>
              {STRENGTHS[strength]?.label}
            </p>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="text-xs font-medium text-gray-700">
          Confirmer le mot de passe
        </label>
        <PasswordInput
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          success={isValid("confirmPassword")}
        />
        {touched.confirmPassword && errors.confirmPassword && (
          <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-150 text-sm font-medium w-fit disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            Enregistrement...
          </>
        ) : (
          "Enregistrer"
        )}
      </button>
    </form>
  );
}