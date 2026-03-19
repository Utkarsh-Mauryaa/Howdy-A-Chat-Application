import { memo, useRef, useEffect } from "react";
import { Link } from "../styles/StyledComponents";
import AvatarCard from "./AvatarCard";
import { motion } from "framer-motion";
import NotificationSound from "../../assets/NotificationSound.mp3";

const ChatItem = ({
  avatar = [],
  name,
  _id,
  groupChat = false,
  sameSender,
  isOnline,
  newMessageAlert,
  index = 0,
  handleDeleteChat,
}) => {
  const audioRef = useRef(null);

  useEffect(() => {
    if (newMessageAlert?.count > 0 && !sameSender) {
      audioRef.current?.play().catch(() => {
        // Browser may block autoplay until user interacts with the page
      });
    }
  }, [newMessageAlert?.count]);

  return (
    <Link
      to={`/chat/${_id}`}
      onContextMenu={(e) => handleDeleteChat(e, _id, groupChat)}
      style={{ textDecoration: "none" }}
    >
      <audio ref={audioRef} src={NotificationSound} preload="auto" />
      <motion.div
        initial={{ opacity: 0, y: "-100%" }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{
          backgroundColor: sameSender
            ? "rgba(99,220,190,0.1)"
            : "rgba(255,255,255,0.03)",
        }}
        style={{
          display: "flex",
          alignItems: "center",
          padding: "12px 16px",
          gap: 12,
          position: "relative",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          backgroundColor: sameSender ? "rgba(99,220,190,0.08)" : "transparent",
          cursor: "pointer",
          transition: "background 0.15s",
        }}
      >
        <AvatarCard avatar={avatar} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              color: sameSender ? "#63dcbe" : "#e8eaf0",
              fontFamily: "'Syne', sans-serif",
              fontWeight: sameSender ? 700 : 500,
              fontSize: 14,
              margin: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {name}
          </p>
          {newMessageAlert && (
            <p
              style={{
                color: "#63dcbe",
                fontFamily: "'DM Mono', monospace",
                fontSize: 11,
                margin: "2px 0 0",
              }}
            >
              {newMessageAlert.count} new message
              {newMessageAlert.count > 1 ? "s" : ""}
            </p>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: isOnline ? "#63dcbe" : "rgba(99,220,190,0.3)",
              boxShadow: isOnline
                ? "0 0 8px rgba(99,220,190,0.9), 0 0 12px rgba(99,220,190,0.6)"
                : "none",
              transition: "all 0.3s ease",
            }}
          />
        </div>
      </motion.div>
    </Link>
  );
};

export default memo(ChatItem);
