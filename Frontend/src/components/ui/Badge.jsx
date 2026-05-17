export default function Badge({ status }) {
  const variants = {
    Encours: "bg-yellow-100 text-yellow-600",
    Accepte: "bg-green-100 text-green-600",
    Refuse: "bg-red-100 text-red-600",
    admin: "bg-blue-100 text-blue-600",
    citizen: "bg-gray-100 text-gray-600",
  };

  return (
    <span className={`text-xs px-2 py-1 rounded-full font-medium ${variants[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}