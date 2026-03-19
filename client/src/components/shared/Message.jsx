import moment from "moment";
import { memo } from "react";
import { fileFormat } from "../../lib/features";
import RenderAttachment from "./RenderAttachment";
import { motion } from "framer-motion";

const Message = ({ message, user }) => {
  const { sender, content, attachments = [], createdAt } = message;
  const isSelf = sender?._id === user?._id;
  const timeAgo = moment(createdAt).fromNow();
  const isAlert = sender?._id === "sdfknksmdfkm";

  if (isAlert) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', margin: '8px 0',
      }}>
        <span style={{
          background: 'rgba(99,220,190,0.08)',
          border: '1px solid rgba(99,220,190,0.15)',
          borderRadius: 20,
          padding: '4px 14px',
          color: '#63dcbe',
          fontFamily: "'DM Mono', monospace",
          fontSize: 11,
        }}>
          {content}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: "-100%" }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignSelf: isSelf ? 'flex-end' : 'flex-start',
        maxWidth: '70%',
        margin: '3px 0',
      }}
    >
      <div style={{
        background: isSelf
          ? 'linear-gradient(135deg, #63dcbe, #4ecfb0)'
          : 'rgba(255,255,255,0.05)',
        border: isSelf ? 'none' : '1px solid #1e2330',
        borderRadius: isSelf ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        padding: '9px 14px',
        color: isSelf ? '#0d0f14' : '#e8eaf0',
      }}>
        {!isSelf && sender?.name && (
          <p style={{
            color: '#e05c7a',
            fontFamily: "'DM Mono', monospace",
            fontSize: 11,
            fontWeight: 600,
            marginBottom: 4,
          }}>
            {sender.name}
          </p>
        )}

        {content && (
          <p style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 14,
            lineHeight: 1.5,
            margin: 0,
            wordBreak: 'break-word',
          }}>
            {content}
          </p>
        )}

        {attachments.length > 0 && attachments.map((attachment, index) => {
          const url = attachment.url;
          const file = fileFormat(url);
          return (
            <div key={index} style={{ marginTop: content ? 8 : 0 }}>
              <a href={url} target="_blank" download style={{ color: isSelf ? '#0d0f14' : '#63dcbe' }}>
                {RenderAttachment(file, url)}
              </a>
            </div>
          );
        })}
      </div>

      <p style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        color: '#5a607a',
        marginTop: 3,
        alignSelf: isSelf ? 'flex-end' : 'flex-start',
        paddingLeft: isSelf ? 0 : 4,
        paddingRight: isSelf ? 4 : 0,
      }}>
        {timeAgo}
      </p>
    </motion.div>
  );
};

export default memo(Message);