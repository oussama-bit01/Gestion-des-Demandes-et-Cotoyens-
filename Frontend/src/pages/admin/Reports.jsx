import { useEffect, useState } from "react";
import { getAllUsers, getUser } from "../../services/user.service";
import { getAllDemandes } from "../../services/request.service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  UserCircleIcon,
  DocumentTextIcon,
  ArrowDownTrayIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";

// ─── PDF Templates ────────────────────────────────────────────────────────────

const buildCitizenHTML = (user, citizen) => {
  const today = new Date().toLocaleDateString("fr-FR");
  const birthDate = citizen?.birthDate
    ? new Date(citizen.birthDate).toLocaleDateString("fr-FR")
    : "—";

  const rows = [
    ["Nom",               citizen?.nom],
    ["Prénom",            citizen?.prenom],
    ["Email",             user?.email],
    ["Téléphone",         citizen?.phone],
    ["CIN",               citizen?.cin],
    ["Date de naissance", birthDate],
    ["Lieu de naissance", citizen?.birthPlace],
    ["Adresse",           citizen?.address],
    ["Métier",            citizen?.metier],
  ];

  return `
    <div style="
      width: 794px; min-height: 1123px;
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #fff; color: #111827;
      position: relative; box-sizing: border-box;
    ">
      <!-- Header -->
      <div style="
        background: #1e40af; padding: 36px 48px 28px;
        display: flex; align-items: center; justify-content: space-between;
      ">
        <div>
          <div style="
            font-size: 11px; font-weight: 600; letter-spacing: 2px;
            color: #93c5fd; text-transform: uppercase; margin-bottom: 6px;
          ">Système de Gestion</div>
          <div style="font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 4px;">
            Fiche Citoyen
          </div>
          <div style="font-size: 13px; color: #bfdbfe;">
            Généré le ${today}
          </div>
        </div>
        <div style="
          width: 52px; height: 52px; background: #2563eb;
          border-radius: 12px; display: flex; align-items: center;
          justify-content: center;
        ">
          <span style="color: #fff; font-size: 20px; font-weight: 800;">SG</span>
        </div>
      </div>

      <!-- Body -->
      <div style="padding: 40px 48px;">

        <!-- Profile section -->
        <div style="
          display: flex; align-items: center; gap: 28px;
          background: #f8fafc; border: 1px solid #e2e8f0;
          border-radius: 16px; padding: 28px; margin-bottom: 36px;
        ">
          ${citizen?.photo
            ? `<img src="${citizen.photo}" style="
                width: 96px; height: 96px; border-radius: 50%;
                object-fit: cover; border: 3px solid #2563eb; flex-shrink: 0;
              " />`
            : `<div style="
                width: 96px; height: 96px; border-radius: 50%;
                background: #2563eb; display: flex; align-items: center;
                justify-content: center; flex-shrink: 0;
                font-size: 36px; font-weight: 700; color: #fff;
              ">${(citizen?.nom?.[0] || "?").toUpperCase()}</div>`
          }
          <div>
            <div style="font-size: 26px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">
              ${citizen?.prenom || ""} ${citizen?.nom || ""}
            </div>
            <div style="font-size: 14px; color: #64748b; margin-bottom: 10px;">
              ${citizen?.metier || "Citoyen"}
            </div>
            <div style="
              display: inline-block; background: #dbeafe; color: #1e40af;
              font-size: 12px; font-weight: 600; padding: 4px 14px;
              border-radius: 999px;
            ">Citoyen actif</div>
          </div>
        </div>

        <!-- Section title -->
        <div style="
          display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
        ">
          <div style="width: 4px; height: 20px; background: #2563eb; border-radius: 2px;"></div>
          <span style="font-size: 15px; font-weight: 700; color: #0f172a;">
            Informations personnelles
          </span>
        </div>

        <!-- Info table -->
        <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 32px;">
          ${rows.map(([label, value], i) => `
            <div style="
              display: flex; align-items: center;
              background: ${i % 2 === 0 ? "#fff" : "#f8fafc"};
              border-bottom: ${i < rows.length - 1 ? "1px solid #e2e8f0" : "none"};
              padding: 13px 20px;
            ">
              <div style="
                width: 180px; flex-shrink: 0;
                font-size: 13px; font-weight: 600; color: #64748b;
              ">${label}</div>
              <div style="font-size: 13px; color: #0f172a; font-weight: 500;">
                ${value || "—"}
              </div>
            </div>
          `).join("")}
        </div>

      </div>

      <!-- Footer -->
      <div style="
        position: absolute; bottom: 0; left: 0; right: 0;
        background: #1e3a8a; padding: 16px 48px;
        display: flex; justify-content: space-between; align-items: center;
      ">
        <span style="color: #93c5fd; font-size: 12px;">
          SGDS — Système de Gestion des Demandes et Citoyens
        </span>
        <span style="color: #bfdbfe; font-size: 12px;">Document officiel</span>
      </div>
    </div>
  `;
};

const buildDemandeHTML = (demande) => {
  const today = new Date().toLocaleDateString("fr-FR");
  const createdAt = demande?.createdAt
    ? new Date(demande.createdAt).toLocaleDateString("fr-FR")
    : "—";

  const statusColor = {
    Encours: { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
    Accepte: { bg: "#d1fae5", text: "#065f46", dot: "#10b981" },
    Refuse:  { bg: "#fee2e2", text: "#991b1b", dot: "#ef4444" },
  }[demande?.statustype] || { bg: "#f1f5f9", text: "#475569", dot: "#94a3b8" };

  return `
    <div style="
      width: 794px; min-height: 1123px;
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #fff; color: #111827;
      position: relative; box-sizing: border-box;
    ">
      <!-- Header -->
      <div style="
        background: #1e40af; padding: 36px 48px 28px;
        display: flex; align-items: center; justify-content: space-between;
      ">
        <div>
          <div style="
            font-size: 11px; font-weight: 600; letter-spacing: 2px;
            color: #93c5fd; text-transform: uppercase; margin-bottom: 6px;
          ">Système de Gestion</div>
          <div style="font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 4px;">
            Détail de la Demande
          </div>
          <div style="font-size: 13px; color: #bfdbfe;">Généré le ${today}</div>
        </div>
        <div style="
          width: 52px; height: 52px; background: #2563eb;
          border-radius: 12px; display: flex; align-items: center;
          justify-content: center;
        ">
          <span style="color: #fff; font-size: 20px; font-weight: 800;">SG</span>
        </div>
      </div>

      <!-- Body -->
      <div style="padding: 40px 48px;">

        <!-- Status banner -->
        <div style="
          display: flex; align-items: center; justify-content: space-between;
          background: #f8fafc; border: 1px solid #e2e8f0;
          border-radius: 16px; padding: 24px 28px; margin-bottom: 36px;
        ">
          <div>
            <div style="font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
              Titre de la demande
            </div>
            <div style="font-size: 22px; font-weight: 700; color: #0f172a;">
              ${demande?.titre || "—"}
            </div>
          </div>
          <div style="
            display: flex; align-items: center; gap: 8px;
            background: ${statusColor.bg}; padding: 8px 18px;
            border-radius: 999px;
          ">
            <div style="
              width: 8px; height: 8px; border-radius: 50%;
              background: ${statusColor.dot};
            "></div>
            <span style="font-size: 13px; font-weight: 700; color: ${statusColor.text};">
              ${demande?.statustype}
            </span>
          </div>
        </div>

        <!-- Section title -->
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
          <div style="width: 4px; height: 20px; background: #2563eb; border-radius: 2px;"></div>
          <span style="font-size: 15px; font-weight: 700; color: #0f172a;">
            Informations de la demande
          </span>
        </div>

        <!-- Info table -->
        <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 32px;">
          ${[
            ["Référence",   `#${demande?.id}`],
            ["Date",        createdAt],
            ["Statut",      demande?.statustype],
          ].map(([label, value], i, arr) => `
            <div style="
              display: flex; align-items: center;
              background: ${i % 2 === 0 ? "#fff" : "#f8fafc"};
              border-bottom: ${i < arr.length - 1 ? "1px solid #e2e8f0" : "none"};
              padding: 13px 20px;
            ">
              <div style="width: 180px; flex-shrink: 0; font-size: 13px; font-weight: 600; color: #64748b;">${label}</div>
              <div style="font-size: 13px; color: #0f172a; font-weight: 500;">${value || "—"}</div>
            </div>
          `).join("")}
        </div>

        <!-- Description -->
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
          <div style="width: 4px; height: 20px; background: #2563eb; border-radius: 2px;"></div>
          <span style="font-size: 15px; font-weight: 700; color: #0f172a;">Description</span>
        </div>
        <div style="
          background: #f8fafc; border: 1px solid #e2e8f0;
          border-radius: 12px; padding: 20px 24px;
          font-size: 14px; color: #374151; line-height: 1.7;
        ">
          ${demande?.description || "Aucune description fournie."}
        </div>

      </div>

      <!-- Footer -->
      <div style="
        position: absolute; bottom: 0; left: 0; right: 0;
        background: #1e3a8a; padding: 16px 48px;
        display: flex; justify-content: space-between; align-items: center;
      ">
        <span style="color: #93c5fd; font-size: 12px;">
          SGDS — Système de Gestion des Demandes et Citoyens
        </span>
        <span style="color: #bfdbfe; font-size: 12px;">Document officiel</span>
      </div>
    </div>
  `;
};

// ─── PDF Generator ────────────────────────────────────────────────────────────

const htmlToPDF = async (htmlContent, filename) => {
  const container = document.createElement("div");
  container.style.cssText = "position:fixed;left:-9999px;top:0;z-index:-1;";
  container.innerHTML = htmlContent;
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container.firstElementChild, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = (canvas.height * pdfW) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
    pdf.save(filename);
  } finally {
    document.body.removeChild(container);
  }
};

// ─── Tabs config ──────────────────────────────────────────────────────────────

const TABS = [
  { key: "citizens", label: "Citoyens", Icon: UserCircleIcon   },
  { key: "demandes", label: "Demandes", Icon: DocumentTextIcon },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function Reports() {
  const [activeTab,       setActiveTab]       = useState("citizens");
  const [users,           setUsers]           = useState([]);
  const [demandes,        setDemandes]        = useState([]);
  const [selectedUser,    setSelectedUser]    = useState("");
  const [selectedDemande, setSelectedDemande] = useState("");
  const [loading,         setLoading]         = useState(true);
  const [downloading,     setDownloading]     = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, demandesData] = await Promise.all([
          getAllUsers(),
          getAllDemandes(),
        ]);
        setUsers(usersData);
        setDemandes(demandesData);
      } catch (error) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDownloadCitizen = async () => {
    if (!selectedUser) return;
    setDownloading(true);
    try {
      const user    = await getUser(selectedUser);
      const citizen = user.citizen;
      const html    = buildCitizenHTML(user, citizen);
      await htmlToPDF(html, `citoyen_${user.username}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadDemande = async () => {
    if (!selectedDemande) return;
    const demande = demandes.find((d) => String(d.id) === String(selectedDemande));
    if (!demande) return;
    setDownloading(true);
    try {
      const html = buildDemandeHTML(demande);
      await htmlToPDF(html, `demande_${demande.id}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  const citizens = users.filter((u) => u.role === "citizen");

  return (
    <div className="p-6 w-full">

      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-800">Rapports</h1>
        <p className="text-sm text-gray-500 mt-1">
          Générez et téléchargez des fiches PDF pour les citoyens et les demandes
        </p>
      </div>

      <div className="flex gap-5">

        {/* Sidebar */}
        <div className="w-44 flex flex-col gap-1 flex-shrink-0">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === key
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">

          {/* Citizens tab */}
          {activeTab === "citizens" && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="text-sm font-semibold text-gray-800 mb-1">Fiche citoyen</h2>
                <p className="text-sm text-gray-400">
                  Sélectionnez un citoyen pour télécharger sa fiche complète en PDF.
                </p>
              </div>

              {selectedUser && (() => {
                const u = users.find((u) => String(u.id) === String(selectedUser));
                return u ? (
                  <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {u.username?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{u.username}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                ) : null;
              })()}

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-gray-500">Citoyen</label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:opacity-50"
                >
                  <option value="">Sélectionner un citoyen...</option>
                  {citizens.map((u) => (
                    <option key={u.id} value={u.id}>{u.username}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleDownloadCitizen}
                disabled={!selectedUser || downloading}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors w-fit ${
                  !selectedUser || downloading
                    ? "bg-blue-400 text-white cursor-not-allowed opacity-60"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {downloading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Génération...
                  </>
                ) : (
                  <>
                    <ArrowDownTrayIcon className="w-4 h-4" />
                    Télécharger PDF
                  </>
                )}
              </button>
            </div>
          )}

          {/* Demandes tab */}
          {activeTab === "demandes" && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="text-sm font-semibold text-gray-800 mb-1">Détail demande</h2>
                <p className="text-sm text-gray-400">
                  Sélectionnez une demande pour télécharger son détail en PDF.
                </p>
              </div>

              {selectedDemande && (() => {
                const d = demandes.find((d) => String(d.id) === String(selectedDemande));
                return d ? (
                  <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <div className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      d.statustype === "Encours" ? "bg-yellow-100 text-yellow-700" :
                      d.statustype === "Accepte" ? "bg-green-100 text-green-700" :
                      "bg-red-100 text-red-600"
                    }`}>
                      {d.statustype}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{d.titre}</p>
                      <p className="text-xs text-gray-400 truncate">{d.description}</p>
                    </div>
                  </div>
                ) : null;
              })()}

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-gray-500">Demande</label>
                <select
                  value={selectedDemande}
                  onChange={(e) => setSelectedDemande(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:opacity-50"
                >
                  <option value="">Sélectionner une demande...</option>
                  {demandes.map((d) => (
                    <option key={d.id} value={d.id}>{d.titre}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleDownloadDemande}
                disabled={!selectedDemande || downloading}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors w-fit ${
                  !selectedDemande || downloading
                    ? "bg-blue-400 text-white cursor-not-allowed opacity-60"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {downloading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Génération...
                  </>
                ) : (
                  <>
                    <DocumentArrowDownIcon className="w-4 h-4" />
                    Télécharger PDF
                  </>
                )}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}