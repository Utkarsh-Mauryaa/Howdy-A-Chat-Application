import {
  createContext, useContext, useRef, useEffect, useState, useCallback,
} from "react"
import { getSocket } from "../utils/socket"
import {
  CALL_OFFER, CALL_ANSWER, CALL_ICE_CANDIDATE,
  CALL_INCOMING, CALL_ENDED, CALL_REJECTED, CALL_ACCEPTED,
} from "../utils/events"

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
}

const WebRTCContext = createContext(null)
export const useWebRTC = () => useContext(WebRTCContext)

export const WebRTCProvider = ({ children }) => {
  const socket = getSocket()

  const [callState, setCallState]       = useState("idle")
  const [callType, setCallType]         = useState(null)
  const [remoteName, setRemoteName]     = useState("")
  const [remoteAvatar, setRemoteAvatar] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [localStream, setLocalStream]   = useState(null)
  const [isMuted, setIsMuted]           = useState(false)
  const [isCameraOff, setIsCameraOff]   = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [incomingData, setIncomingData] = useState(null)

  const pcRef             = useRef(null)
  const localStreamRef    = useRef(null)
  const callTimerRef      = useRef(null)
  const pendingCandidates = useRef([])
  const remoteIdRef       = useRef(null) 

  const getUserMedia = useCallback(async (type) => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop())
      localStreamRef.current = null
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: type === "video" ? { width: 1280, height: 720, facingMode: "user" } : false,
    })
    localStreamRef.current = stream
    setLocalStream(stream)
    return stream
  }, [])

  const createPC = useCallback((remoteUserId) => {
    const pc = new RTCPeerConnection(ICE_SERVERS)

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit(CALL_ICE_CANDIDATE, { to: remoteUserId, candidate: e.candidate })
      }
    }

    pc.ontrack = (e) => {
      if (e.streams?.[0]) setRemoteStream(e.streams[0])
    }

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
        resetCallState()
      }
    }

    pcRef.current = pc
    return pc
  }, [socket])

  
  const startCallTimer = useCallback(() => {
    clearInterval(callTimerRef.current)
    setCallDuration(0)
    callTimerRef.current = setInterval(() => setCallDuration((p) => p + 1), 1000)
  }, [])

  const formatDuration = useCallback((secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, "0")
    const s = String(secs % 60).padStart(2, "0")
    return `${m}:${s}`
  }, [])

  const startCall = useCallback(async ({ to, toName, toAvatar, type }) => {
    try {
      remoteIdRef.current = to
      setCallState("outgoing")
      setCallType(type)
      setRemoteName(toName)
      setRemoteAvatar(toAvatar)

      const stream = await getUserMedia(type)
      const pc = createPC(to)
      stream.getTracks().forEach((t) => pc.addTrack(t, stream))

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      socket.emit(CALL_OFFER, { to, offer, type })
    } catch (err) {
      console.error("startCall error:", err)
      resetCallState()
    }
  }, [getUserMedia, createPC, socket])

  const acceptCall = useCallback(async () => {
    if (!incomingData) return
    const { fromId, offer, type } = incomingData
    try {
      remoteIdRef.current = fromId
      setCallState("in-call")
      startCallTimer()

      const stream = await getUserMedia(type)
      const pc = createPC(fromId)
      stream.getTracks().forEach((t) => pc.addTrack(t, stream))

      await pc.setRemoteDescription(new RTCSessionDescription(offer))
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)
      socket.emit(CALL_ANSWER, { to: fromId, answer })

      for (const c of pendingCandidates.current) {
        await pc.addIceCandidate(new RTCIceCandidate(c))
      }
      pendingCandidates.current = []
    } catch (err) {
      console.error("acceptCall error:", err)
      resetCallState()
    }
  }, [incomingData, getUserMedia, createPC, socket, startCallTimer])

  const rejectCall = useCallback(() => {
    if (incomingData?.fromId) {
      socket.emit(CALL_REJECTED, { to: incomingData.fromId })
    }
    resetCallState()
  }, [incomingData, socket])

  const endCall = useCallback(() => {
    if (remoteIdRef.current) {
      socket.emit(CALL_ENDED, { to: remoteIdRef.current })
    }
    resetCallState()
  }, [socket])

  const toggleMute = useCallback(() => {
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled })
    setIsMuted((p) => !p)
  }, [])

  const toggleCamera = useCallback(() => {
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !t.enabled })
    setIsCameraOff((p) => !p)
  }, [])

  const resetCallState = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop())
    localStreamRef.current = null
    pcRef.current?.close()
    pcRef.current = null
    pendingCandidates.current = []
    remoteIdRef.current = null
    clearInterval(callTimerRef.current)
    setCallState("idle")
    setCallType(null)
    setRemoteName("")
    setRemoteAvatar(null)
    setRemoteStream(null)
    setLocalStream(null)
    setIsMuted(false)
    setIsCameraOff(false)
    setCallDuration(0)
    setIncomingData(null)
  }, [])

  useEffect(() => {
    if (!socket) return

    socket.on(CALL_INCOMING, ({ from, offer, type, caller }) => {
      remoteIdRef.current = from
      setIncomingData({ fromId: from, offer, type })
      setRemoteName(caller?.name || "Unknown")
      setRemoteAvatar(caller?.avatar || null)
      setCallType(type)
      setCallState("incoming")
    })

    
    socket.on(CALL_ACCEPTED, async ({ from, answer }) => {
      const pc = pcRef.current
      if (!pc) return
      remoteIdRef.current = from
      await pc.setRemoteDescription(new RTCSessionDescription(answer))
      setCallState("in-call")
      startCallTimer()  
    })

    socket.on(CALL_ICE_CANDIDATE, async ({ candidate }) => {
      const pc = pcRef.current
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
      } else {
        pendingCandidates.current.push(candidate)
      }
    })

    socket.on(CALL_ENDED, () => resetCallState())
    socket.on(CALL_REJECTED, () => resetCallState())

    return () => {
      socket.off(CALL_INCOMING)
      socket.off(CALL_ACCEPTED)
      socket.off(CALL_ICE_CANDIDATE)
      socket.off(CALL_ENDED)
      socket.off(CALL_REJECTED)
    }
  }, [socket, resetCallState, startCallTimer])

  return (
    <WebRTCContext.Provider value={{
      callState, callType, remoteName, remoteAvatar,
      remoteStream, localStream, isMuted, isCameraOff,
      callDuration, formatDuration,
      startCall, acceptCall, rejectCall, endCall,
      toggleMute, toggleCamera,
    }}>
      {children}
    </WebRTCContext.Provider>
  )
}