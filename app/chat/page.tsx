"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { io, Socket } from "socket.io-client";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

type Message = { sender: string; receiver: string; text: string; };
type Statut = "en_ligne" | "absent" | "hors_ligne";
interface User { id: number; nom: string; role: string; }

export default function Chat() {
  const [user, setUser] = useState<User | null>(null);
  const [chatUser, setChatUser] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [statutChat, setStatutChat] = useState<Statut>("hors_ligne");
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { t } = useLanguage();
  const { isDark } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");
    const params = new URLSearchParams(window.location.search);
    const destinataire = params.get("with") || "";
    if (!userStocke) { router.push("/login"); return; }
    if (!destinataire) { router.push("/mes-reservations"); return; }
    setUser(userStocke); setChatUser(destinataire);
    fetch(`${API_URL}/messages/${userStocke.nom}/${destinataire}`, { headers: authHeaders() })
      .then((res) => res.json()).then((data) => setMessages(data)).catch(console.error);
    const socket = io(API_URL, { reconnection: true, reconnectionAttempts: 10, reconnectionDelay: 1000 });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("set_presence", { nom: userStocke.nom, statut: "en_ligne" });
      socket.emit("get_presence", { nom: destinataire });
    });

    socket.emit("rejoindre", { userA: userStocke.nom, userB: destinataire });
    socket.on("message", (msg: Message) => setMessages((prev) => [...prev, msg]));

    socket.on("presence_update", ({ nom, statut }: { nom: string; statut: Statut }) => {
      if (nom === destinataire) setStatutChat(statut);
    });

    const onVisibility = () => {
      if (!socketRef.current) return;
      const s = document.hidden ? "absent" : "en_ligne";
      socketRef.current.emit("set_statut", { nom: userStocke.nom, statut: s });
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      socket.disconnect();
    };
  }, [router]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const envoyer = () => {
    if (!text.trim() || !user || !socketRef.current) return;
    socketRef.current.emit("message", { sender: user.nom, receiver: chatUser, text: text.trim() });
    setText("");
  };

  const deconnecter = () => { socketRef.current?.disconnect(); localStorage.removeItem("user"); localStorage.removeItem("token"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  return (
    <div style={{ minHeight: "100vh", background: isDark ? "var(--bg-primary)" : "#F3F4F6", display: "flex", flexDirection: "column", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      {isDark && <ParticleBackground />}

      {isDark && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
          <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#3b82f6 0%,#06b6d4 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12, animation: "auroraFloat 6s ease-in-out infinite" }} />
        </div>
      )}
      {isDark && <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />}

      <nav style={{
        position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", transition: "all 0.3s",
        background: isDark
          ? (scrolled ? "rgba(7,9,26,0.9)" : "rgba(7,9,26,0.5)")
          : (scrolled ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.85)"),
        borderBottom: isDark ? "1px solid rgba(124,58,237,0.15)" : "1px solid rgba(0,0,0,0.08)",
        boxShadow: scrolled ? (isDark ? "0 4px 20px rgba(0,0,0,0.3)" : "0 2px 12px rgba(0,0,0,0.06)") : "none",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 12 }}>MT</div>
            <span style={{ color: isDark ? "white" : "#111827", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <a href={user?.role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"} style={{ color: isDark ? "rgba(255,255,255,0.6)" : "#6B7280", textDecoration: "none", fontSize: 14, padding: "6px 12px", borderRadius: 8 }}>{t("nav.dashboard")}</a>
            <a href="/mes-reservations" style={{ color: isDark ? "rgba(255,255,255,0.6)" : "#6B7280", textDecoration: "none", fontSize: 14, padding: "6px 12px", borderRadius: 8 }}>{t("nav.myReservations")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "20px", position: "relative", zIndex: 10 }}>
        <div style={{ background: isDark ? "var(--bg-card)" : "#FFFFFF", backdropFilter: isDark ? "blur(24px)" : "none", borderRadius: 20, border: isDark ? "1px solid rgba(124,58,237,0.2)" : "1px solid rgba(0,0,0,0.08)", boxShadow: isDark ? "0 30px 60px rgba(0,0,0,0.5)" : "0 4px 24px rgba(0,0,0,0.08)", width: "100%", maxWidth: 600, overflow: "hidden" }}>

          <div style={{ background: isDark ? "rgba(124,58,237,0.15)" : "rgba(124,58,237,0.06)", borderBottom: isDark ? "1px solid rgba(124,58,237,0.2)" : "1px solid rgba(124,58,237,0.12)", padding: "20px 24px", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-primary)", fontWeight: 700, fontSize: 18, boxShadow: "0 4px 12px rgba(124,58,237,0.4)" }}>
              {chatUser?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ color: "var(--text-primary)", fontWeight: 700, margin: 0, fontSize: 16 }}>{chatUser}</p>
              <p style={{
              color: statutChat === "en_ligne" ? "#22c55e" : statutChat === "absent" ? "#f59e0b" : "#6B7280",
              fontSize: "0.8rem", margin: 0, fontWeight: 600
            }}>
              ● {statutChat === "en_ligne" ? t("chat.online") : statutChat === "absent" ? t("chat.away") : t("chat.offline")}
            </p>
            </div>
          </div>

          <div style={{ height: 380, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.length === 0 && (
              <p style={{ color: "var(--text-muted)", textAlign: "center", margin: "auto", fontSize: 14 }}>{t("chat.startConv")} {chatUser}</p>
            )}
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.sender === user?.nom ? "flex-end" : "flex-start", animation: "messageIn 0.2s ease forwards" }}>
                <div style={{ maxWidth: "70%", padding: "10px 16px", borderRadius: m.sender === user?.nom ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.sender === user?.nom ? "linear-gradient(135deg,#7C3AED,#EC4899)" : "rgba(255,255,255,0.08)", color: "var(--text-primary)", boxShadow: m.sender === user?.nom ? "0 4px 16px rgba(124,58,237,0.3)" : "none" }}>
                  {m.sender !== user?.nom && <p style={{ color: "#A78BFA", fontSize: "0.75rem", margin: "0 0 4px 0", fontWeight: 700 }}>{m.sender}</p>}
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{m.text}</p>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(124,58,237,0.15)", display: "flex", gap: 12, background: "rgba(0,0,0,0.2)" }}>
            <input
              type="text" value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && envoyer()}
              onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)}
              placeholder={t("chat.ph")}
              style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: inputFocused ? "1px solid rgba(124,58,237,0.5)" : "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, outline: "none", boxShadow: inputFocused ? "0 0 16px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s" }}
            />
            <button onClick={envoyer} style={{ background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", padding: "12px 20px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, boxShadow: "0 4px 16px rgba(124,58,237,0.3)", transition: "all 0.3s" }}>
              {t("chat.send")} →
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }
        @keyframes messageIn { from { opacity:0; transform:scale(.95); } to { opacity:1; transform:scale(1); } }
        
        @media (max-width:768px) {
          nav div { gap:8px !important; flex-wrap:wrap; }
          nav a { font-size:12px !important; }
        }
      `}</style>
    </div>
  );
}
