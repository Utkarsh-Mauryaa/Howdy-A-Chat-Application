import { motion } from "framer-motion";
import AppLayout from "../components/layout/AppLayout";

const Home = () => {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      height: "100%", background: "#0d0f14",
      gap: 16, padding: 24, textAlign: "center",
    }}>
      
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{ position: "relative", width: 80, height: 80 }}
      >
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: "rgba(99,220,190,0.08)",
          border: "1px solid rgba(99,220,190,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
            <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="#63dcbe" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        
        <motion.div
          animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: "absolute", inset: 0, borderRadius: "50%",
            border: "1px solid rgba(99,220,190,0.4)",
          }}
        />
      </motion.div>

      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#e8eaf0", margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>
          Select a conversation
        </h2>
        <p style={{ fontSize: 13, color: "#5a607a", fontFamily: "'DM Mono', monospace", lineHeight: 1.6, maxWidth: 260 }}>
          Pick a friend from the list to start chatting or create a new group.
        </p>
      </div>
    </div>
  );
};

export default AppLayout()(Home);