export default function Button({
  children,
  disabled = false,
  loading = false,
  variant = "primary",
  onClick,
}) {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50",
    danger: "bg-red-50 text-red-500 hover:bg-red-100",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${variants[variant]} px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
        disabled || loading ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {loading ? "Chargement..." : children}
    </button>
  );
}