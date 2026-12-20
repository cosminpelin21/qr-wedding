import { useState, useMemo, useEffect, useCallback } from "react";
import { getEventId, formatEventTitle } from "./utils/eventId";
import { supabase, BUCKET_NAME } from "./lib/supabase";
import UploadBox from "./components/UploadBox";
import Gallery from "./components/Gallery";
import Lightbox from "./components/Lightbox";
import QrModal from "./components/QrModal";
import AdminGenerator from "./components/AdminGenerator";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const eventId = useMemo(() => getEventId(), []);
  const isAdmin = useMemo(() => {
  const params = new URLSearchParams(window.location.search);
    return params.get("admin") === "1";
  }, []);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showQr, setShowQr] = useState(false);
  const eventUrl = window.location.href;

  const fetchPhotos = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    setError("");

    const { data, error: listError } = await supabase.storage
      .from(BUCKET_NAME)
      .list(eventId, {
        limit: 200,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (listError) {
      console.error(listError);
      setError("Could not load photos. Please try again.");
      setLoading(false);
      return;
    }

    const validFiles = (data || []).filter(
      (item) => item.name && !item.name.startsWith(".")
    );

    const mapped = validFiles.map((file) => {
      const filePath = `${eventId}/${file.name}`;
      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      return {
        id: file.id || filePath,
        name: file.name,
        url: urlData.publicUrl,
      };
    });

    setPhotos(mapped);
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const handleUpload = async (files) => {

    if (!eventId || files.length === 0) return;
    setUploading(true);
    setError("");

    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const filePath = `${eventId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error(uploadError);
        setError(`Failed to upload ${file.name}.`);
      }
    }

    setUploading(false);
    await fetchPhotos();
  };

  if (isAdmin) {
    return <AdminGenerator />;
  }

  if (!eventId) {
    return (
      <main className="container center">
        <h1>Wedding Photo Album</h1>
        <p className="subtitle">
          Scan the QR code on your table to access the wedding album.
        </p>
        <p className="hint-box">
          For local testing, open:{" "}
          <a href="?event=john-mary-9f2a">?event=john-mary-9f2a</a>
        </p>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="header">
        <h1>{formatEventTitle(eventId)}</h1>
        <p className="subtitle">Share your photos from tonight with us</p>
        <button
          type="button"
          className="share-qr-btn"
          onClick={() => setShowQr(true)}
        >
          Share QR Code
        </button>
      </header>

      <UploadBox onUpload={handleUpload} />
      {uploading && <p className="status-msg">Uploading photos...</p>}
      {error && <p className="error-msg">{error}</p>}

      <section>
        <h2 className="section-title">Gallery ({photos.length})</h2>
        {loading ? (
          <p className="empty-state">Loading photos...</p>
        ) : (
          <Gallery photos={photos} onSelect={setSelectedIndex} />
        )}
      </section>

      {selectedIndex !== null && (
        <Lightbox
          photos={photos}
          index={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onNavigate={setSelectedIndex}
        />
      )}
      {showQr && (
        <QrModal
          eventUrl={eventUrl}
          eventTitle={formatEventTitle(eventId)}
          onClose={() => setShowQr(false)}
        />
      )}
    </main>
  );
}