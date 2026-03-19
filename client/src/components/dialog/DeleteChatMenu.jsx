import { Menu } from "@mui/material";
import { useEffect } from "react";
import { IoExit } from "react-icons/io5";
import { MdDelete } from "react-icons/md";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useAsyncMutation } from "../../hooks/hook";
import { useDeleteChatMutation, useLeaveGroupMutation } from "../../redux/api/api";
import { setIsDeleteMenu } from "../../redux/reducer/misc";

const DeleteChatMenu = ({ dispatch, deleteMenuAnchor }) => {
  const navigate = useNavigate();
  const { isDeleteMenu, selectedDeleteChat } = useSelector((state) => state.misc);

  const [deleteChat, _, deleteChatData] = useAsyncMutation(useDeleteChatMutation);
  const [leaveGroup, __, leaveGroupData] = useAsyncMutation(useLeaveGroupMutation);

  const closeHandler = () => {
    dispatch(setIsDeleteMenu(false));
    deleteMenuAnchor.current = null;
  };

  const isGroup = selectedDeleteChat.groupChat;

  const leaveGroupHandler = () => { closeHandler(); leaveGroup("Leaving Group...", selectedDeleteChat.chatId); };
  const deleteChatHandler = () => { closeHandler(); deleteChat("Deleting Chat...", selectedDeleteChat.chatId); };

  useEffect(() => {
    if (deleteChatData || leaveGroupData) navigate("/");
  }, [deleteChatData, leaveGroupData]);

  return (
    <Menu
      open={isDeleteMenu}
      onClose={closeHandler}
      anchorEl={deleteMenuAnchor.current}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      PaperProps={{
        style: {
          background: "#13161e", border: "1px solid #1e2330",
          borderRadius: 14, minWidth: 180,
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        },
      }}
    >
      <div
        onClick={isGroup ? leaveGroupHandler : deleteChatHandler}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 16px", cursor: "pointer",
          color: "#e05c7a", fontFamily: "'Syne',sans-serif",
          fontSize: 14, fontWeight: 600,
          transition: "background 0.15s",
          borderRadius: 8, margin: 4,
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(224,92,122,0.1)"}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
      >
        {isGroup ? (
          <><IoExit style={{ fontSize: 18 }} /> Leave Group</>
        ) : (
          <><MdDelete style={{ fontSize: 18 }} /> Remove Friend</>
        )}
      </div>
    </Menu>
  );
};

export default DeleteChatMenu;