import { useContext, useEffect, useState } from "react";
import {
  getCitizenById,
  upadateCitizen,
  uploadPhoto,
} from "../../services/citizen.service";
import { AuthContext } from "../../features/auth/AuthContext";
import {
  PencilIcon,
  CheckIcon,
  ArrowUpTrayIcon,
  UserCircleIcon,
  XMarkIcon,
  UserIcon,
  PhoneIcon,
  IdentificationIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

export default function ProfileInfo() {
  const { userData } = useContext(AuthContext);
  const [citizen, setCitzen] = useState({
    nom: "", prenom: "", email: "", phone: "",
    address: "", cin: "", birthDate: "", birthPlace: "", metier: "",
  });
  const [photo, setPhoto] = useState();
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getCitizenById(userData?.citizen.id);
      setCitzen(data);
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      let photoUrl = citizen.photo;
      if (photo) {
        const photoData = await uploadPhoto(photo, userData?.citizen.id);
        photoUrl = photoData.path;
        setCitzen((prev) => ({ ...prev, photo: photoUrl }));
      }
      await upadateCitizen(
        citizen.nom, citizen.prenom, citizen.email, citizen.phone,
        citizen.address, citizen.cin, photoUrl,
        citizen.birthDate, citizen.birthPlace, citizen.metier,
        userData?.citizen.id,
      );
      setEditing(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.log(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCitzen((prev) => ({ ...prev, [name]: value }));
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
              onClick={() => setEditing(null)}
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
              <CheckIcon className="w-3.5 h-3.5" />
              {saving ? "Enregistrement..." : "Sauvegarder"}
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
        <div className="grid grid-cols-1 gap-3">
          {fields.map((f) => (
            <div key={f.name}>
              <label className="text-xs font-medium text-gray-500">{f.label}</label>
              <input
                name={f.name}
                value={citizen[f.name] || ""}
                onChange={handleChange}
                placeholder={f.label}
                type={f.type || "text"}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          {fields.map((f) => (
            <div key={f.name} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
              <span className="text-xs text-gray-400 w-36 shrink-0">{f.label}</span>
              <span className="text-sm text-gray-700 text-right">
                {citizen[f.name] || (
                  <span className="text-gray-300 italic text-xs">Non renseigné</span>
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
          Profil mis à jour avec succès.
        </div>
      )}

      {/* Photo card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <p className="text-sm font-semibold text-gray-800 mb-4">Photo de profil</p>
        <div className="flex items-center gap-5">
          {citizen.photo ? (
            <img
              src={citizen.photo}
              alt="profile"
              className="w-20 h-20 rounded-full object-cover border-2 border-gray-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
              {citizen.nom?.[0]?.toUpperCase() || <UserCircleIcon className="w-8 h-8" />}
            </div>
          )}
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-gray-800">
              {citizen.nom} {citizen.prenom}
            </p>
            <p className="text-xs text-gray-400 mb-2">{citizen.email || "—"}</p>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                <ArrowUpTrayIcon className="w-3.5 h-3.5" />
                {photo ? photo.name.slice(0, 20) + "..." : "Changer la photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPhoto(e.target.files[0])}
                />
              </label>
              {photo && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  {saving ? "..." : "Enregistrer"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sections */}
      <Section
        title="Nom & Prénom"
        sectionKey="name"
        icon={UserIcon}
        fields={[
          { name: "nom", label: "Nom" },
          { name: "prenom", label: "Prénom" },
        ]}
      />
      <Section
        title="Coordonnées"
        sectionKey="contacts"
        icon={PhoneIcon}
        fields={[
          { name: "phone", label: "Téléphone", type: "tel" },
          { name: "email", label: "Email", type: "email" },
        ]}
      />
      <Section
        title="Identité"
        sectionKey="identity"
        icon={IdentificationIcon}
        fields={[
          { name: "cin", label: "CIN" },
          { name: "birthDate", label: "Date de naissance", type: "date" },
          { name: "birthPlace", label: "Lieu de naissance" },
        ]}
      />
      <Section
        title="Adresse & Métier"
        sectionKey="address"
        icon={MapPinIcon}
        fields={[
          { name: "address", label: "Adresse" },
          { name: "metier", label: "Métier" },
        ]}
      />
    </div>
  );
}