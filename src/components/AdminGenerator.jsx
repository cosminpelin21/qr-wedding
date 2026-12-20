import { useState, useEffect } from "react";
import QRCode from "qrcode";

function slugifyNames(input) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // elimină diacriticele
    .replace(/&/g, " ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function randomSuffix() {
  return Math.random().toString(36).slice(2, 6);
}

export default function AdminGenerator() {
  const [coupleNames, setCoupleNames] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    const baseSlug = slugifyNames(coupleNames);
    if (!baseSlug) return;

    const finalSlug = customSlug.trim() || `${baseSlug}-${randomSuffix()}`;
    const origin = window.location.origin;
    const url = `${origin}/?event=${finalSlug}`;

    setGeneratedUrl(url);
    setCopied(false);
  };

  useEffect(() => {
    if (!generatedUrl) return;
    QRCode.toDataURL(generatedUrl, {
      width: 800,
      margin: 2,
      color: {
        dark: "#2c2623",
        light: "#ffffff",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR generation failed:", err));
  }, [generatedUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const fileName =
    (slugifyNames(coupleNames) || "wedding") + "-qr.png";

  return (
    <main className="container admin-container">
      <header className="header">
        <h1>Generator Eveniment Nou</h1>
        <p className="subtitle">
          Creează instant un album și un cod QR unic pentru următoarea nuntă
        </p>
      </header>

      <form className="admin-form" onSubmit={handleGenerate}>
        <label className="admin-label">
          Numele mirilor
          <input
            type="text"
            className="admin-input"
            placeholder="ex: Andrei & Maria"
            value={coupleNames}
            onChange={(e) => setCoupleNames(e.target.value)}
            required
          />
        </label>

        <label className="admin-label">
          Cod personalizat în link (opțional)
          <input
            type="text"
            className="admin-input"
            placeholder="Lasă gol pentru generare automată"
            value={customSlug}
            onChange={(e) => setCustomSlug(e.target.value)}
          />
        </label>

        <button type="submit" className="qr-btn qr-btn-primary admin-submit">
          Generează link & cod QR
        </button>
      </form>

      {generatedUrl && (
        <div className="admin-result">
          <h2>{coupleNames}</h2>

          <div className="qr-image-wrap">
            {qrDataUrl && <img src={qrDataUrl} alt="QR Code eveniment" />}
          </div>

          <p className="qr-url">{generatedUrl}</p>

          <div className="qr-actions admin-actions">
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={fileName}
                className="qr-btn qr-btn-primary"
              >
                Descarcă QR (PNG)
              </a>
            )}
            <button type="button" className="qr-btn" onClick={handleCopy}>
              {copied ? "Copiat!" : "Copiază Link"}
            </button>
            <a
              href={generatedUrl}
              target="_blank"
              rel="noreferrer"
              className="qr-btn"
            >
              Deschide Albumul
            </a>
          </div>
        </div>
      )}
    </main>
  );
}