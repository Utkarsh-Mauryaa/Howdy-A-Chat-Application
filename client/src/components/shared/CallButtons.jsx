import { motion } from "framer-motion"
import { IoMdCall, IoMdVideocam } from "react-icons/io"
import { useWebRTC } from "../../context/WebRTCContext"
import axios from "axios"
import { server } from "../../utils/config"

const CallButtons = ({ members, currentUser, groupChat  }) => {
  if (groupChat) return null;
  const { startCall, callState } = useWebRTC()
  const isBusy = callState !== "idle"

  const remoteId = members
    ?.map((m) => m?.toString())
    ?.find((id) => id && id !== currentUser?._id?.toString())

  const handleCall = async (type) => {
    if (isBusy || !remoteId) return
    try {
      const { data } = await axios.get(`${server}/api/v1/user/getnameAvatar/${remoteId}`, { withCredentials: true })
     
      startCall({
        to: remoteId,
        toName: data?.name || "User",
        toAvatar: data?.avatar || null,
        type,
        callerInfo: {
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar,
        },
      })
    } catch {
      startCall({
        to: remoteId,
        toName: "User",
        toAvatar: null,
        type,
        callerInfo: {
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar,
        },
      })
    }
  }

  return (
    <div className="flex items-center gap-2">
      <motion.button
        whileHover={{ scale: isBusy ? 1 : 1.06 }}
        whileTap={{ scale: isBusy ? 1 : 0.94 }}
        onClick={() => handleCall("audio")}
        title="Audio call"
        className={`w-9 h-9 rounded-[10px] flex items-center justify-center text-[17px] transition-all
          border border-[rgba(99,220,190,0.2)] bg-[rgba(99,220,190,0.08)]
          ${isBusy ? "text-[rgba(99,220,190,0.3)] cursor-not-allowed" : "text-[#63dcbe] cursor-pointer"}`}
      >
        <IoMdCall />
      </motion.button>
      <motion.button
        whileHover={{ scale: isBusy ? 1 : 1.06 }}
        whileTap={{ scale: isBusy ? 1 : 0.94 }}
        onClick={() => handleCall("video")}
        title="Video call"
        className={`w-9 h-9 rounded-[10px] flex items-center justify-center text-[17px] transition-all
          border border-[rgba(99,220,190,0.2)] bg-[rgba(99,220,190,0.08)]
          ${isBusy ? "text-[rgba(99,220,190,0.3)] cursor-not-allowed" : "text-[#63dcbe] cursor-pointer"}`}
      >
        <IoMdVideocam />
      </motion.button>
    </div>
  )
}

export default CallButtons