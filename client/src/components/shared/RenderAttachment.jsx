import { MdOutlineFileOpen } from "react-icons/md";
import { transformImage } from "../../lib/features";

const RenderAttachment = (file, url) => {
  switch (file) {
    case "video":
      return (
        <video
          src={url}
          preload="none"
          controls
          style={{
            width: 200,
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        />
      );
    case "image":
      return (
        <img
          src={transformImage(url, 200)}
          alt="Attachment"
          style={{
            width: 200,
            height: 150,
            objectFit: 'cover',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        />
      );
    case "audio":
      return <audio src={url} preload="none" controls style={{ width: 200 }} />;
    default:
      return (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 10px',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#8890a8',
          fontSize: 13,
          fontFamily: "'DM Mono', monospace",
        }}>
          <MdOutlineFileOpen style={{ fontSize: 18 }} />
          <span>Open file</span>
        </div>
      );
  }
};

export default RenderAttachment;