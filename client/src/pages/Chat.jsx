import { useInfiniteScrollTop, useSocketEvents } from "6pp";
import { Skeleton } from "@mui/material";
import { useCallback, useRef, useState, useEffect } from "react";
import { IoMdAttach, IoMdSend } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import FileMenu from "../components/dialog/FileMenu";
import AppLayout from "../components/layout/AppLayout";
import Message from "../components/shared/Message";
import { useErrors } from "../hooks/hook";
import { useChatDetailsQuery, useGetMessagesQuery } from "../redux/api/api";
import { setIsFileMenu } from "../redux/reducer/misc";
import {
  ALERT,
  CHAT_LEAVED,
  CHAT_OPENED,
  NEW_MESSAGE,
  START_TYPING,
  STOP_TYPING,
} from "../utils/events";
import { getSocket } from "../utils/socket";
import { removeMessagesAlert } from "../redux/reducer/chat.slice";
import { TypingLoader } from "../components/layout/Loaders";
import AISuggestions from "../components/shared/AISuggestions";
import CallButtons from "../components/shared/CallButtons";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Chat = ({ chatId, user }) => {
  const containerRef = useRef(null);
  const socket = getSocket();
  const dispatch = useDispatch();
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [fileMenuAnchor, setFileMenuAnchor] = useState(null);
  const [IamTyping, setIamTyping] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const typingTimeout = useRef(null);

  const chatDetails = useChatDetailsQuery({ chatId }, { skip: !chatId });
  const oldMessagesChunk = useGetMessagesQuery({ chatId, page });

  const { data: oldMessages, setData: setOldMessages } = useInfiniteScrollTop(
    containerRef,
    oldMessagesChunk.data?.totalPages,
    page,
    setPage,
    oldMessagesChunk.data?.messages,
  );

  const errors = [
    { isError: chatDetails.isError, error: chatDetails.error },
    { isError: oldMessagesChunk.isError, error: oldMessagesChunk.error },
  ];

  const members = chatDetails?.data?.chat?.members;

  const messageOnChange = (e) => {
    setMessage(e.target.value);
    if (!IamTyping) {
      socket.emit(START_TYPING, { members, chatId });
      setIamTyping(true);
    }
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit(STOP_TYPING, { members, chatId });
      setIamTyping(false);
    }, 2000);
  };

  const handleFileOpen = (e) => {
    dispatch(setIsFileMenu(true));
    setFileMenuAnchor(e.currentTarget);
  };

  const submitHandler = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    socket.emit(NEW_MESSAGE, { chatId, members, message });
    setMessage("");
  };

  useEffect(() => {
    socket.emit(CHAT_OPENED, { userId: user._id, members });
    dispatch(removeMessagesAlert(chatId));
    return () => {
      setMessages([]);
      setMessage([]);
      setOldMessages([]);
      setPage(1);
      socket.emit(CHAT_LEAVED, { userId: user._id, members });
    };
  }, [chatId]);

  useEffect(() => {
    if (bottomRef.current)
      bottomRef.current.scrollIntoView({ behaviour: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!chatDetails.isLoading && chatDetails.isError) {
      toast.error("Chat not found or you are not a member.");
      navigate("/");
    }
  }, [chatDetails.isLoading, chatDetails.isError, navigate]);

  const newMessagesListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      setMessages((prev) => [...prev, data.message]);
    },
    [chatId],
  );

  const startTypingListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      setUserTyping(true);
    },
    [chatId],
  );

  const stopTypingListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      setUserTyping(false);
    },
    [chatId],
  );

  const alertListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      const messageForAlert = {
        content: data.message,
        sender: { _id: "sdfknksmdfkm", name: "" },
        chat: chatId,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, messageForAlert]);
    },
    [chatId],
  );

  const eventHandler = {
    [ALERT]: alertListener,
    [NEW_MESSAGE]: newMessagesListener,
    [START_TYPING]: startTypingListener,
    [STOP_TYPING]: stopTypingListener,
  };

  useSocketEvents(socket, eventHandler);
  useErrors(errors);

  const allMessages = [...oldMessages, ...messages];

  return chatDetails.isLoading ? (
    <div style={{ padding: 16 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={50}
          sx={{ bgcolor: "rgba(255,255,255,0.05)", mb: 1.5, borderRadius: 2 }}
        />
      ))}
    </div>
  ) : (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#0d0f14",
      }}
    >
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 16px",
          background: "#13161e",
          borderBottom: "1px solid #1e2330",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700,
            fontSize: 15,
            color: "#e8eaf0",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {chatDetails?.data?.chat?.name || "Chat"}
        </p>

        <CallButtons
          chatId={chatId}
          members={chatDetails?.data?.chat?.members}
          currentUser={user}
          groupChat={chatDetails?.data?.chat?.groupChat}
        />
      </div>

      <div
        ref={containerRef}
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflowX: "hidden",
          overflowY: "auto",
          padding: "16px",
          gap: 4,
          scrollbarWidth: "thin",
          scrollbarColor: "#1e2330 transparent",
        }}
      >
        {allMessages.map((i) => (
          <Message key={i._id} message={i} user={user} />
        ))}
        <span ref={bottomRef} />
      </div>

      {userTyping && <TypingLoader />}

      <AISuggestions
        messages={allMessages}
        onSuggestionSelect={(s) => setMessage(s)}
        currentUser={user}
      />

      <form
        onSubmit={submitHandler}
        style={{
          flexShrink: 0,
          padding: "12px 16px",
          background: "#13161e",
          borderTop: "1px solid #1e2330",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleFileOpen}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: "rgba(99,220,190,0.12)",
              color: "#63dcbe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: 20,
              transition: "background 0.2s",
            }}
          >
            <IoMdAttach />
          </motion.button>

          <input
            style={{
              flex: 1,
              height: 44,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid #1e2330",
              borderRadius: 12,
              padding: "0 16px",
              color: "#e8eaf0",
              fontSize: 14,
              outline: "none",
              fontFamily: "'DM Mono', monospace",
              transition: "border-color 0.2s",
            }}
            placeholder="Type a message…"
            value={message}
            onChange={messageOnChange}
            onFocus={(e) => (e.target.style.borderColor = "#63dcbe")}
            onBlur={(e) => (e.target.style.borderColor = "#1e2330")}
          />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: "#63dcbe",
              color: "#0d0f14",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: 20,
            }}
          >
            <IoMdSend />
          </motion.button>
        </div>
      </form>

      <FileMenu anchorE1={fileMenuAnchor} chatId={chatId} />
    </div>
  );
};

export default AppLayout()(Chat);
