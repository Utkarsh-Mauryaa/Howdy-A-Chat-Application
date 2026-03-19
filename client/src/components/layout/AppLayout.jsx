import { useSocketEvents } from "6pp";
import { Drawer, Skeleton } from "@mui/material";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { useErrors } from "../../hooks/hook";
import { getOrSaveFromStorage } from "../../lib/features";
import { useGetMyChatsQuery } from "../../redux/api/api";
import {
  incrementNotification,
  setNewMessagesAlert,
} from "../../redux/reducer/chat.slice";
import {
  setIsDeleteMenu,
  setIsMobile,
  setSelectedDeleteChat,
} from "../../redux/reducer/misc";
import { globalStyles } from "../../theme";
import {
  NEW_MESSAGE_ALERT,
  NEW_REQUEST,
  ONLINE_USERS,
  REFETCH_CHATS,
} from "../../utils/events";
import { getSocket } from "../../utils/socket";
import DeleteChatMenu from "../dialog/DeleteChatMenu";
import Title from "../shared/Title";
import ChatList from "../specific/ChatList";
import Profile from "../specific/Profile";
import Header from "./Header";
import { useMemo } from "react";

function AppLayout() {
  return function (WrappedComponent) {
    return function Insider(props) {
      const navigate = useNavigate();
      const params = useParams();
      const dispatch = useDispatch();
      const chatId = params.chatId;
      const deleteMenuAnchor = useRef(null);
      const [onlineUsers, setOnlineUsers] = useState([]);
      const socket = getSocket();
      const { isMobile } = useSelector((state) => state.misc);
      const { user } = useSelector((state) => state.auth);
      const { newMessagesAlert } = useSelector((state) => state.chat);
      const { isLoading, data, isError, error, refetch } =
        useGetMyChatsQuery("");

      useErrors([{ isError, error }]);

      useEffect(() => {
        getOrSaveFromStorage({
          key: NEW_MESSAGE_ALERT,
          value: newMessagesAlert,
        });
      }, [newMessagesAlert]);

      const handleDeleteChat = (e, chatId, groupChat) => {
        e.preventDefault();
        dispatch(setIsDeleteMenu(true));
        dispatch(setSelectedDeleteChat({ chatId, groupChat }));
        deleteMenuAnchor.current = e.currentTarget;
      };

      const handleMobileClose = () => dispatch(setIsMobile(false));

      const newMessageAlertHandler = useCallback(
        (data) => {
          if (data.chatId === chatId) return;
          dispatch(setNewMessagesAlert(data));
        },
        [chatId],
      );

      const newRequestListener = useCallback(() => {
        dispatch(incrementNotification());
      }, []);
      const onlineUsersListener = useCallback((data) => {
        setOnlineUsers(data);
      }, []);
      const refetchListener = useCallback(() => {
        refetch();
        navigate("/");
      }, [refetch, navigate]);

      const eventHandler = useMemo(
        () => ({
          [NEW_MESSAGE_ALERT]: newMessageAlertHandler,
          [NEW_REQUEST]: newRequestListener,
          [REFETCH_CHATS]: refetchListener,
          [ONLINE_USERS]: onlineUsersListener,
        }),
        [
          newMessageAlertHandler,
          newRequestListener,
          refetchListener,
          onlineUsersListener,
        ],
      );

      useSocketEvents(socket, eventHandler);

      return (
        <>
          <style>{globalStyles}</style>
          <Title />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100vh",
              background: "#0d0f14",
              overflow: "hidden",
            }}
          >
            <Header />
            <DeleteChatMenu
              dispatch={dispatch}
              deleteMenuAnchor={deleteMenuAnchor}
            />

            
            <Drawer
              open={isMobile}
              onClose={handleMobileClose}
              sx={{
                "& .MuiDrawer-paper": {
                  width: "75vw",
                  maxWidth: 300,
                  background: "#13161e",
                  borderRight: "1px solid #1e2330",
                },
              }}
            >
              {isLoading ? (
                <DarkSkeleton />
              ) : (
                <ChatList
                  w="100%"
                  chats={data?.chats}
                  chatId={chatId}
                  handleDeleteChat={handleDeleteChat}
                  newMessagesAlert={newMessagesAlert}
                  onlineUsers={onlineUsers}
                />
              )}
            </Drawer>

           
            <div
              style={{
                flex: 1,
                display: "grid",
                gridTemplateColumns: "280px 1fr 260px",
                overflow: "hidden",
              }}
              className="app-grid"
            >
              <style>{`
                @media (max-width: 1024px) { .app-grid { grid-template-columns: 280px 1fr !important; } .profile-panel { display: none !important; } }
                @media (max-width: 640px) { .app-grid { grid-template-columns: 1fr !important; } .chat-list-panel { display: none !important; } }
              `}</style>

              
              <div
                className="chat-list-panel"
                style={{
                  height: "100%",
                  overflowY: "auto",
                  borderRight: "1px solid #1e2330",
                  background: "#13161e",
                }}
              >
                {isLoading ? (
                  <DarkSkeleton />
                ) : (
                  <ChatList
                    chats={data?.chats}
                    chatId={chatId}
                    handleDeleteChat={handleDeleteChat}
                    newMessagesAlert={newMessagesAlert}
                    onlineUsers={onlineUsers}
                  />
                )}
              </div>

              
              <div
                style={{
                  height: "100%",
                  overflow: "hidden",
                  background: "#0d0f14",
                }}
              >
                <WrappedComponent {...props} chatId={chatId} user={user} />
              </div>

              
              <div
                className="profile-panel"
                style={{
                  height: "100%",
                  overflowY: "auto",
                  borderLeft: "1px solid #1e2330",
                  background: "#13161e",
                }}
              >
                <Profile user={user} />
              </div>
            </div>
          </div>
        </>
      );
    };
  };
}

const DarkSkeleton = () => (
  <div style={{ padding: 16 }}>
    {Array.from({ length: 8 }).map((_, i) => (
      <Skeleton
        key={i}
        variant="rounded"
        height={60}
        sx={{
          bgcolor: "rgba(255,255,255,0.05)",
          borderRadius: 2,
          marginBottom: 1.5,
        }}
      />
    ))}
  </div>
);

export default AppLayout;
