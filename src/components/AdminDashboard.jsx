import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import QrModal from "./QrModal";

function slugifyNames(input) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function randomSuffix() {
  return Math.random().toString(36).slice(2, 6);
}

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Events state
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [coupleNames, setCoupleNames] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);

  // QR modal & copy feedback
  const [activeQr, setActiveQr] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchEvents = useCallback(async () => {
    setLoadingEvents(true);
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setEvents(data || []);
    }
    setLoadingEvents(false);
  }, []);

  useEffect(() => {
    if (session) {
      fetchEvents();
    }
  }, [session, fetchEvents]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setAuthError("Email sau parolă incorectă.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setEvents([]);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setFormError("");
    const baseSlug = slugifyNames(coupleNames);
    if (!baseSlug) return;

    const finalSlug = customSlug.trim() || `${baseSlug}-${randomSuffix()}`;
    setCreating(true);

    const { data, error } = await supabase
      .from("events")
      .insert([{ title: coupleNames.trim(), slug: finalSlug }])
      .select()
      .single();

    setCreating(false);

    if (error) {
      setFormError(
        error.code === "23505"
          ? "Acest cod (slug) există deja. Alege altul."
          : "Nu am putut crea evenimentul."
      );
      return;
    }

    setCoupleNames("");
    setCustomSlug("");
    setEvents((prev) => [data, ...prev]);

    // Deschide direct codul QR pentru pagina nou creată
    setActiveQr({
      title: data.title,
      url: `${window.location.origin}/?event=${data.slug}`,
    });
  };

  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Ștergi evenimentul "${title}" din listă?`)) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (!error) {
      setEvents((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleCopy = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (authLoading) {
    return (
      <main className="container center">
        <p className="empty-state">Se încarcă...</p>
      </main>
    );
  }

  // Dacă nu ești logat, vezi doar formularul de login
  if (!session) {
    return (
      <main className="container admin-container">
        <header className="header">
          <h1>Admin Login</h1>
          <p className="subtitle">Conectează-te pentru a gestiona albumele</p>
        </header>

        <form className="admin-form" onSubmit={handleLogin}>
          <label className="admin-label">
            Email
            <input
              type="email"
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="admin-label">
            Parolă
            <input
              type="password"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {authError && <p className="error-msg">{authError}</p>}

          <button type="submit" className="qr-btn qr-btn-primary admin-submit">
            Intră în Dashboard
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="container admin-container">
      <header className="admin-topbar">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="subtitle">{session.user.email}</p>
        </div>
        <button type="button" className="share-qr-btn" onClick={handleLogout}>
          Deconectare
        </button>
      </header>

      <form className="admin-form" onSubmit={handleCreateEvent}>
        <h2 className="admin-section-title">Creează pagină nouă</h2>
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

        {formError && <p className="error-msg">{formError}</p>}

        <button
          type="submit"
          className="qr-btn qr-btn-primary admin-submit"
          disabled={creating}
        >
          {creating ? "Se creează..." : "Creează & generează QR"}
        </button>
      </form>

      <section>
        <h2 className="section-title">Evenimente ({events.length})</h2>

        {loadingEvents ? (
          <p className="empty-state">Se încarcă evenimentele...</p>
        ) : events.length === 0 ? (
          <p className="empty-state">Nu ai creat încă niciun eveniment.</p>
        ) : (
          <div className="admin-events-list">
            {events.map((ev) => {
              const eventUrl = `${window.location.origin}/?event=${ev.slug}`;
              return (
                <div key={ev.id} className="admin-event-card">
                  <div className="admin-event-info">
                    <h3>{ev.title}</h3>
                    <span className="admin-event-slug">?event={ev.slug}</span>
                  </div>
                  <div className="admin-event-actions">
                    <button
                      type="button"
                      className="qr-btn qr-btn-primary"
                      onClick={() => setActiveQr({ title: ev.title, url: eventUrl })}
                    >
                      Cod QR
                    </button>
                    <button
                      type="button"
                      className="qr-btn"
                      onClick={() => handleCopy(ev.id, eventUrl)}
                    >
                      {copiedId === ev.id ? "Copiat!" : "Copiază Link"}
                    </button>
                    <a
                      href={eventUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="qr-btn"
                    >
                      Deschide
                    </a>
                    <button
                      type="button"
                      className="admin-delete-btn"
                      onClick={() => handleDeleteEvent(ev.id, ev.title)}
                    >
                      Șterge
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {activeQr && (
        <QrModal
          eventUrl={activeQr.url}
          eventTitle={activeQr.title}
          onClose={() => setActiveQr(null)}
        />
      )}
    </main>
  );
}