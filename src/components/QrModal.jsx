import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function QrModal({ eventUrl, eventTitle, onClose }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(eventUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: "#2c2623",
        light: "#ffffff",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR generation failed:", err));
  }, [eventUrl]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <h2>{eventTitle}</h2>
        <p className="qr-subtitle">
          Scan this code to upload & view wedding photos
        </p>

        <div className="qr-image-wrap">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR code for ${eventTitle}`} />
          ) : (
            <p className="empty-state">Generating QR...</p>
          )}
        </div>

        <p className="qr-url">{eventUrl}</p>

        <div className="qr-actions">
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`${eventTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`}
              className="qr-btn qr-btn-primary"
            >
              Download PNG
            </a>
          )}
          <button type="button" className="qr-btn" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>
    </div>
  );
}