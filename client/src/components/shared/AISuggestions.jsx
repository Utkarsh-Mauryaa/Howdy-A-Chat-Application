import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { server } from "../../utils/config";

const TONES = [
  {
    id: "friendly",
    label: "Friendly & Warm",
    emoji: "🤗",
    color: "#f9a875",
    desc: "Warm and caring",
  },
  {
    id: "professional",
    label: "Professional",
    emoji: "💼",
    color: "#7eb8f7",
    desc: "Polished and formal",
  },
  {
    id: "casual",
    label: "Casual",
    emoji: "😎",
    color: "#63dcbe",
    desc: "Chill and relaxed",
  },
];


const AISuggestions = ({ messages = [], onSuggestionSelect, currentUser=null }) => {
  const [enabled, setEnabled] = useState(false);
  const [tone, setTone] = useState("friendly");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const prevMessageCount = useRef(messages.length);


  useEffect(() => {
    if (!enabled) return;
    if (messages.length === 0) return;
    if (messages.length === prevMessageCount.current) return;

    prevMessageCount.current = messages.length;
    fetchSuggestions();
  }, [messages.length, enabled]);

  useEffect(() => {
    if (!enabled || messages.length === 0) return;
    fetchSuggestions();
  }, [tone]);

  const fetchSuggestions = async () => {
    setLoading(true);
    setError(null);
    try {

      const recentMessagesWithContent = messages.filter((m) => {
        return m.content;
      });

      const last15RecentMessagesWithContent = recentMessagesWithContent.slice(-8).map((m) => ({
        sender: m.sender?._id === currentUser._id ? 'You' : (m.sender?.name || 'Them'),
        content: m.content,
      }))

      const res = await fetch(`${server}/api/v1/ai/suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ messages: last15RecentMessagesWithContent, tone }),
      });

      if (!res.ok) throw new Error("Failed to fetch suggestions");
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch (err) {
      setError("Suggestions unavailable, maybe we ran out of credits. After all, the developer is broke.😅")
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    if (!next) {
      setSuggestions([]);
      setError(null);
    }
  };

  const activeTone = TONES.find((t) => t.id === tone);

  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 14px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
        }}
      >
        <button
          onClick={() => enabled && setPanelOpen((p) => !p)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: "none",
            border: "none",
            cursor: enabled ? "pointer" : "default",
            padding: 0,
          }}
        >
          <span style={{ fontSize: 13, opacity: enabled ? 1 : 0.5 }}>✦</span>
          <span
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              color: enabled ? "#63dcbe" : "rgba(255,255,255,0.3)",
              letterSpacing: "0.05em",
              transition: "color 0.2s",
            }}
          >
            AI SUGGESTIONS
          </span>
          {enabled && (
            <span
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 10,
                color: activeTone.color,
                background: `${activeTone.color}18`,
                border: `1px solid ${activeTone.color}40`,
                borderRadius: 4,
                padding: "1px 6px",
              }}
            >
              {activeTone.emoji} {activeTone.label}
            </span>
          )}
        </button>

        <div
          onClick={handleToggle}
          style={{
            width: 36,
            height: 20,
            borderRadius: 10,
            background: enabled
              ? "rgba(99,220,190,0.25)"
              : "rgba(255,255,255,0.08)",
            border: `1px solid ${enabled ? "#63dcbe" : "rgba(255,255,255,0.12)"}`,
            cursor: "pointer",
            position: "relative",
            transition: "all 0.25s",
            flexShrink: 0,
          }}
        >
          <motion.div
            animate={{ x: enabled ? 18 : 2 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            style={{
              position: "absolute",
              top: 2,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: enabled ? "#63dcbe" : "rgba(255,255,255,0.3)",
              boxShadow: enabled ? "0 0 6px rgba(99,220,190,0.7)" : "none",
            }}
          />
        </div>
      </div>

      <AnimatePresence>
        {enabled && panelOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                padding: "10px 14px",
                display: "flex",
                gap: 8,
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(0,0,0,0.15)",
              }}
            >
              {TONES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTone(t.id);
                    setPanelOpen(false);
                  }}
                  style={{
                    flex: 1,
                    padding: "8px 6px",
                    borderRadius: 8,
                    border: `1px solid ${tone === t.id ? t.color : "rgba(255,255,255,0.08)"}`,
                    background:
                      tone === t.id ? `${t.color}15` : "rgba(255,255,255,0.03)",
                    cursor: "pointer",
                    transition: "all 0.18s",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: 18 }}>{t.emoji}</span>
                  <span
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: 10,
                      fontWeight: 600,
                      color: tone === t.id ? t.color : "rgba(255,255,255,0.45)",
                      textAlign: "center",
                      lineHeight: 1.3,
                    }}
                  >
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {enabled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "8px 12px 10px", minHeight: 48 }}>
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <TypingDots />
                  <span
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      fontSize: 11,
                      color: "rgba(255,255,255,0.3)",
                    }}
                  >
                    thinking...
                  </span>
                </div>
              )}

              {error && !loading && (
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 11,
                    color: "#f87171",
                  }}
                >
                  {error}
                </span>
              )}

              {!loading && !error && suggestions.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {suggestions.map((s, i) => (
                    <SuggestionChip
                      key={i}
                      text={s}
                      color={activeTone.color}
                      index={i}
                      onClick={() => onSuggestionSelect(s)}
                    />
                  ))}
                </div>
              )}

              {!loading && !error && suggestions.length === 0 && (
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 11,
                    color: "rgba(255,255,255,0.2)",
                  }}
                >
                  Send a message to get suggestions
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SuggestionChip = ({ text, color, index, onClick }) => (
  <motion.button
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
    onClick={onClick}
    whileHover={{ scale: 1.03, backgroundColor: `${color}22` }}
    whileTap={{ scale: 0.97 }}
    style={{
      padding: "5px 12px",
      borderRadius: 20,
      border: `1px solid ${color}35`,
      background: `${color}10`,
      color: "rgba(255,255,255,0.75)",
      fontFamily: "'DM Sans', sans-serif",
      fontSize: 12,
      cursor: "pointer",
      transition: "background 0.15s",
      maxWidth: "100%",
      textAlign: "left",
      lineHeight: 1.4,
    }}
  >
    {text}
  </motion.button>
);

const TypingDots = () => (
  <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        animate={{ opacity: [0.2, 1, 0.2], y: [0, -3, 0] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: "#63dcbe",
        }}
      />
    ))}
  </div>
);

export default AISuggestions;
