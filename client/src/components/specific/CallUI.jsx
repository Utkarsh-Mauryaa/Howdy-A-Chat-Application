import { useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Avatar } from "@mui/material"
import { useWebRTC } from "../../context/WebRTCContext"
import { IoMdCall, IoMdVideocam, IoMdMic, IoMdMicOff } from "react-icons/io"
import { IoVideocamOff } from "react-icons/io5"
import { MdCallEnd } from "react-icons/md"
import { IoMdClose } from "react-icons/io"


const VideoEl = ({ stream, muted = false, mirror = false, className = "" }) => {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current && stream) ref.current.srcObject = stream
  }, [stream])
  return (
    <video
      ref={ref} autoPlay playsInline muted={muted}
      className={`w-full h-full object-cover ${mirror ? "-scale-x-100" : ""} ${className}`}
    />
  )
}


const AudioEl = ({ stream }) => {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current && stream) ref.current.srcObject = stream
  }, [stream])
  return <audio ref={ref} autoPlay />
}


const IncomingCall = () => {
  const { remoteName, remoteAvatar, callType, acceptCall, rejectCall } = useWebRTC()
  const avatarUrl = remoteAvatar?.url || remoteAvatar || null
  

  return (
    <motion.div
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
      className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[1000]
                 w-[90vw] max-w-[320px] rounded-2xl p-5
                 bg-[#13161e] border border-[rgba(99,220,190,0.2)]
                 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
    >
      
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute -inset-2 rounded-[28px] border-2 border-[rgba(99,220,190,0.3)] pointer-events-none"
      />

      
      <div className="flex items-center gap-3 mb-5">
        <Avatar
          src={avatarUrl}
          sx={{ width: 48, height: 48, flexShrink: 0, bgcolor: "rgba(99,220,190,0.1)", color: "#63dcbe", fontSize: 20, fontFamily: "'Syne', sans-serif", fontWeight: 700, border: "2px solid rgba(99,220,190,0.3)" }}
        >
          {remoteName?.[0]?.toUpperCase()}
        </Avatar>
        <div className="min-w-0">
          <p className="m-0 font-bold text-[15px] text-[#e8eaf0] truncate" style={{ fontFamily: "'Syne', sans-serif" }}>
            {remoteName}
          </p>
          <p className="mt-0.5 text-[11px] text-[#63dcbe] tracking-[0.05em]" style={{ fontFamily: "'DM Mono', monospace" }}>
            {callType === "video" ? "📹 Incoming video call" : "📞 Incoming audio call"}
          </p>
        </div>
      </div>

      
      <div className="flex gap-3">
        <motion.button
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={rejectCall}
          className="flex-1 h-11 rounded-xl border-none bg-[rgba(248,113,113,0.15)] text-[#f87171] cursor-pointer flex items-center justify-center gap-1.5 text-xs"
          style={{ fontFamily: "'DM Mono', monospace" }}
        >
          <IoMdClose size={15} /> Decline
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={acceptCall}
          className="flex-1 h-11 rounded-xl border-none bg-[rgba(99,220,190,0.2)] text-[#63dcbe] cursor-pointer flex items-center justify-center gap-1.5 text-xs"
          style={{ fontFamily: "'DM Mono', monospace" }}
        >
          {callType === "video" ? <IoMdVideocam size={15} /> : <IoMdCall size={15} />} Accept
        </motion.button>
      </div>
    </motion.div>
  )
}


const ActiveCall = () => {
  const {
    callType, callDuration, formatDuration,
    localStream, remoteStream,
    remoteName, remoteAvatar,
    isMuted, isCameraOff,
    endCall, toggleMute, toggleCamera,
  } = useWebRTC()
  const avatarUrl = remoteAvatar?.url || remoteAvatar || null

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] bg-[#0d0f14] flex flex-col overflow-hidden"
    >
      
      {remoteStream && <AudioEl stream={remoteStream} />}

      
      <div className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/[0.06] bg-[#13161e]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#63dcbe] shadow-[0_0_8px_rgba(99,220,190,0.8)]" />
          <span className="text-[11px] text-[#63dcbe] tracking-[0.08em]" style={{ fontFamily: "'DM Mono', monospace" }}>
            {callType === "video" ? "VIDEO CALL" : "AUDIO CALL"}
          </span>
        </div>
        <span className="text-xs text-white/50 tracking-[0.1em]" style={{ fontFamily: "'DM Mono', monospace" }}>
          {formatDuration(callDuration)}
        </span>
      </div>

      
      <div className="flex-1 flex items-center justify-center px-6 py-6 overflow-hidden">
        {callType === "video" ? (
          
          <div className="relative w-full h-full max-w-2xl rounded-2xl overflow-hidden bg-[#13161e] border border-white/[0.07]">
            
            {remoteStream ? (
              <VideoEl stream={remoteStream} className="absolute inset-0" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <Avatar src={avatarUrl} sx={{ width: 80, height: 80, fontSize: 32, fontFamily: "'Syne', sans-serif", fontWeight: 700, bgcolor: "rgba(255,255,255,0.06)", color: "#e8eaf0", border: "2px solid rgba(255,255,255,0.1)" }}>
                  {remoteName?.[0]?.toUpperCase()}
                </Avatar>
                <span className="text-sm text-[#e8eaf0] font-semibold" style={{ fontFamily: "'Syne', sans-serif" }}>{remoteName}</span>
              </div>
            )}

            
            {localStream && (
              <div className="absolute bottom-3 right-3 w-28 sm:w-36 rounded-xl overflow-hidden border-2 border-[rgba(99,220,190,0.3)] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                <VideoEl stream={localStream} muted mirror />
              </div>
            )}
          </div>
        ) : (
          
          <div className="flex flex-col items-center gap-5">
            
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.08, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -inset-4 rounded-full bg-[#63dcbe] pointer-events-none"
              />
              <Avatar
                src={avatarUrl}
                sx={{ width: 100, height: 100, fontSize: 40, fontFamily: "'Syne', sans-serif", fontWeight: 700, bgcolor: "rgba(99,220,190,0.12)", color: "#63dcbe", border: "2px solid rgba(99,220,190,0.35)" }}
              >
                {remoteName?.[0]?.toUpperCase()}
              </Avatar>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-[#e8eaf0]" style={{ fontFamily: "'Syne', sans-serif" }}>{remoteName}</p>
              <p className="text-xs text-[#63dcbe] tracking-[0.06em] mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>
                {remoteStream ? "Connected" : "Connecting..."}
              </p>
            </div>
          </div>
        )}
      </div>

      
      <div className="flex-shrink-0 flex items-center justify-center gap-4 px-4 py-4 border-t border-white/[0.06] bg-[#13161e]">
        <ControlBtn
          onClick={toggleMute} active={isMuted}
          icon={isMuted ? <IoMdMicOff size={20} /> : <IoMdMic size={20} />}
          label={isMuted ? "Unmute" : "Mute"}
        />
        {callType === "video" && (
          <ControlBtn
            onClick={toggleCamera} active={isCameraOff}
            icon={isCameraOff ? <IoVideocamOff size={20} /> : <IoMdVideocam size={20} />}
            label={isCameraOff ? "Show" : "Hide"}
          />
        )}
        <motion.button
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
          onClick={endCall}
          className="w-14 h-14 rounded-full border-none bg-[#f87171] text-white flex items-center justify-center cursor-pointer text-2xl shadow-[0_0_20px_rgba(248,113,113,0.4)]"
        >
          <MdCallEnd />
        </motion.button>
      </div>
    </motion.div>
  )
}

const ControlBtn = ({ onClick, active, icon, label }) => (
  <motion.button
    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
    onClick={onClick}
    className={`flex flex-col items-center gap-1 rounded-xl px-4 py-2.5 cursor-pointer transition-all border ${
      active
        ? "bg-[rgba(248,113,113,0.15)] border-[rgba(248,113,113,0.3)] text-[#f87171]"
        : "bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-white/70"
    }`}
  >
    {icon}
    <span className="text-[9px] tracking-[0.06em]" style={{ fontFamily: "'DM Mono', monospace" }}>{label}</span>
  </motion.button>
)


const CallUI = () => {
  const { callState } = useWebRTC()
  return (
    <AnimatePresence>
      {callState === "incoming" && <IncomingCall key="incoming" />}
      {(callState === "in-call" || callState === "outgoing") && <ActiveCall key="active" />}
    </AnimatePresence>
  )
}

export default CallUI