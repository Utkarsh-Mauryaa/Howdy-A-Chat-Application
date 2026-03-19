import { useSocketEvents } from "6pp";
import {
  Backdrop,
  CircularProgress,
  Drawer,
  IconButton,
  Stack,
  TextField,
  Tooltip,
} from "@mui/material";
import { lazy, memo, Suspense, useEffect, useState } from "react";
import { IoAddOutline, IoMenuOutline } from "react-icons/io5";
import {
  MdDeleteOutline,
  MdDone,
  MdEdit,
  MdKeyboardBackspace,
} from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutLoader } from "../components/layout/Loaders";
import AvatarCard from "../components/shared/AvatarCard";
import UserItem from "../components/shared/UserItem";
import { Link } from "../components/styles/StyledComponents";
import { useAsyncMutation, useErrors } from "../hooks/hook";
import {
  useChatDetailsQuery,
  useDeleteChatMutation,
  useMyGroupsQuery,
  useRemoveGroupMemberMutation,
  useRenameGroupMutation,
} from "../redux/api/api";
import { setIsAddMember } from "../redux/reducer/misc";
import { MEMBER_REMOVED } from "../utils/events";
import { getSocket } from "../utils/socket";
import { globalStyles } from "../theme";

const ConfirmDeleteDialog = lazy(
  () => import("../components/dialog/ConfirmDeleteDialog"),
);
const AddMemberDialog = lazy(
  () => import("../components/dialog/AddMemberDialog"),
);

const Groups = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const myGroups = useMyGroupsQuery();
  const socket = getSocket();
  const { isAddMember } = useSelector((state) => state.misc);
  const chatId = useSearchParams()[0].get("group");

  const groupDetails = useChatDetailsQuery(
    { chatId, populate: true },
    { skip: !chatId },
  );
  const [updateGroup, isLoadingGroupName] = useAsyncMutation(
    useRenameGroupMutation,
  );
  const [removeMember, isLoadingRemoveMember] = useAsyncMutation(
    useRemoveGroupMemberMutation,
  );
  const [deleteGroup, isLoadingDeleteGroup] = useAsyncMutation(
    useDeleteChatMutation,
  );

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupNameUpdatedValue, setGroupNameUpdatedValue] = useState("");
  const [confirmDeleteDialog, setConfirmDeleteDialog] = useState(false);
  const [members, setMembers] = useState([]);

  const errors = [
    { isError: myGroups.isError, error: myGroups.error },
    { isError: groupDetails.isError, error: groupDetails.error },
  ];
  useErrors(errors);

  useEffect(() => {
    const groupData = groupDetails.data;
    if (groupData) {
      setGroupName(groupData.chat.name);
      setGroupNameUpdatedValue(groupData.chat.name);
      setMembers(groupData.chat.members);
    }
    return () => {
      setGroupName("");
      setGroupNameUpdatedValue("");
      setMembers([]);
      setIsEdit(false);
    };
  }, [groupDetails.data]);

  useEffect(() => {
    if (!chatId) {
      setGroupName("");
      setGroupNameUpdatedValue("");
      setMembers([]);
      setIsEdit(false);
    }
  }, [chatId]);

  const navigateBack = () => navigate("/");
  const updateGroupName = () => {
    setIsEdit(false);
    updateGroup("Updating Group Name...", {
      chatId,
      name: groupNameUpdatedValue,
    });
  };
  const deleteHandler = () => {
    deleteGroup("Deleting Group...", chatId);
    setConfirmDeleteDialog(false);
    setGroupName("");
    setGroupNameUpdatedValue("");
    setMembers([]);
    setIsEdit(false);
    navigate("/groups");
  };
  const removeMemberHandler = (userId) =>
    removeMember("Removing Member...", { chatId, userId });

  const MemberRemoved = ({ data }) => {
    const { users } = useSelector((s) => s.misc);
    return null;
  };

  return myGroups.isLoading ? (
    <LayoutLoader />
  ) : (
    <>
      <style>{globalStyles}</style>
      <div
        style={{
          display: "flex",
          height: "100vh",
          background: "#0d0f14",
          overflow: "hidden",
        }}
      >
        
        <div
          style={{
            width: 280,
            flexShrink: 0,
            borderRight: "1px solid #1e2330",
            background: "#13161e",
            display: "none",
            overflowY: "auto",
          }}
          className="groups-sidebar"
        >
          <style>{`@media(min-width:641px){.groups-sidebar{display:block!important}}`}</style>
          <div
            style={{
              padding: "16px 16px 8px",
              borderBottom: "1px solid #1e2330",
            }}
          >
            <p
              style={{
                color: "#5a607a",
                fontSize: 11,
                fontFamily: "'DM Mono',monospace",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              My Groups
            </p>
          </div>
          <GroupList myGroups={myGroups?.data?.groups} chatId={chatId} />
        </div>

        
        <div style={{ flex: 1, overflowY: "auto", position: "relative" }}>
          
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 16px",
              borderBottom: "1px solid #1e2330",
              background: "#13161e",
              position: "sticky",
              top: 0,
              zIndex: 5,
            }}
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={navigateBack}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: "rgba(99,220,190,0.1)",
                color: "#63dcbe",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              <MdKeyboardBackspace />
            </motion.button>
            <span
              style={{
                color: "#e8eaf0",
                fontWeight: 700,
                fontFamily: "'Syne',sans-serif",
                fontSize: 16,
              }}
            >
              {groupName || "Groups"}
            </span>
            
            <IconButton
              onClick={() => setIsMobileMenuOpen(true)}
              sx={{
                marginLeft: "auto",
                display: { sm: "none" },
                color: "#8890a8",
              }}
            >
              <IoMenuOutline />
            </IconButton>
          </div>

          {groupName ? (
            <div style={{ padding: 24, maxWidth: 600, margin: "0 auto" }}>
              
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 28,
                }}
              >
                {isEdit ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                    }}
                  >
                    <TextField
                      value={groupNameUpdatedValue}
                      onChange={(e) => setGroupNameUpdatedValue(e.target.value)}
                      variant="outlined"
                      size="small"
                      fullWidth
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          color: "#e8eaf0",
                          borderRadius: 2,
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#1e2330",
                        },
                        "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#63dcbe !important",
                        },
                      }}
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={updateGroupName}
                      disabled={isLoadingGroupName}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        border: "none",
                        cursor: "pointer",
                        background: "#63dcbe",
                        color: "#0d0f14",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 18,
                        flexShrink: 0,
                      }}
                    >
                      <MdDone />
                    </motion.button>
                  </div>
                ) : (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <h2
                      style={{
                        fontSize: 26,
                        fontWeight: 800,
                        color: "#e8eaf0",
                        margin: 0,
                        fontFamily: "'Syne',sans-serif",
                      }}
                    >
                      {groupName}
                    </h2>
                    <IconButton
                      onClick={() => setIsEdit(true)}
                      size="small"
                      sx={{ color: "#5a607a", "&:hover": { color: "#63dcbe" } }}
                    >
                      <MdEdit />
                    </IconButton>
                  </div>
                )}
              </div>

              
              <div style={{ marginBottom: 24 }}>
                <p
                  style={{
                    color: "#5a607a",
                    fontSize: 11,
                    fontFamily: "'DM Mono',monospace",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 12,
                  }}
                >
                  Members · {members.length}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    maxHeight: 360,
                    overflowY: "auto",
                  }}
                >
                  {isLoadingRemoveMember ? (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        padding: 20,
                      }}
                    >
                      <CircularProgress sx={{ color: "#63dcbe" }} size={28} />
                    </div>
                  ) : (
                    members.map((i) => (
                      <UserItem
                        user={i}
                        key={i._id}
                        isAdded
                        styling="rounded-xl p-2"
                        handler={removeMemberHandler}
                      />
                    ))
                  )}
                </div>
              </div>

              
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  className="howdy-btn-danger"
                  onClick={() => setConfirmDeleteDialog(true)}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <MdDeleteOutline style={{ fontSize: 18 }} /> Delete Group
                </button>
                <button
                  className="howdy-btn-outline"
                  onClick={() => dispatch(setIsAddMember(true))}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <IoAddOutline style={{ fontSize: 18 }} /> Add Member
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "calc(100% - 61px)",
                gap: 12,
                padding: 24,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: "rgba(99,220,190,0.08)",
                  border: "1px solid rgba(99,220,190,0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  color: "#63dcbe",
                }}
              >
                <IoMenuOutline />
              </div>
              <p
                style={{
                  color: "#5a607a",
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 13,
                }}
              >
                Select a group to manage
              </p>
            </div>
          )}
        </div>
      </div>

      {isAddMember && (
        <Suspense fallback={<Backdrop open />}>
          <AddMemberDialog chatId={chatId} />
        </Suspense>
      )}
      {confirmDeleteDialog && (
        <Suspense fallback={<Backdrop open />}>
          <ConfirmDeleteDialog
            open={confirmDeleteDialog}
            handleClose={() => setConfirmDeleteDialog(false)}
            deleteHandler={deleteHandler}
          />
        </Suspense>
      )}

      
      <Drawer
        open={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        sx={{
          display: { sm: "none" },
          "& .MuiDrawer-paper": {
            width: 280,
            background: "#13161e",
            borderRight: "1px solid #1e2330",
          },
        }}
      >
        <div
          style={{
            padding: "16px 16px 8px",
            borderBottom: "1px solid #1e2330",
          }}
        >
          <p
            style={{
              color: "#5a607a",
              fontSize: 11,
              fontFamily: "'DM Mono',monospace",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            My Groups
          </p>
        </div>
        <GroupList myGroups={myGroups?.data?.groups} chatId={chatId} />
      </Drawer>
    </>
  );
};

const GroupList = ({ myGroups = [], chatId }) => (
  <Stack sx={{ overflow: "auto", flex: 1 }}>
    {myGroups.length > 0 ? (
      myGroups.map((group, index) => (
        <GroupListItem
          group={group}
          chatId={chatId}
          key={group._id}
          index={index}
        />
      ))
    ) : (
      <p
        style={{
          textAlign: "center",
          padding: 16,
          color: "#5a607a",
          fontFamily: "'DM Mono',monospace",
          fontSize: 13,
        }}
      >
        No Groups
      </p>
    )}
  </Stack>
);

const GroupListItem = memo(({ group, chatId, index }) => {
  const { name, avatar, _id } = group;
  return (
    <Link
      to={`?group=${_id}`}
      onClick={(e) => {
        if (chatId === _id) e.preventDefault();
      }}
      style={{ textDecoration: "none" }}
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ backgroundColor: "rgba(99,220,190,0.06)" }}
        style={{
          display: "flex",
          alignItems: "center",
          padding: "12px 16px",
          gap: 12,
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          backgroundColor:
            chatId === _id ? "rgba(99,220,190,0.08)" : "transparent",
          cursor: "pointer",
          transition: "background 0.15s",
        }}
      >
        <AvatarCard avatar={avatar} />
        <p
          style={{
            color: "#e8eaf0",
            fontSize: 14,
            fontFamily: "'Syne',sans-serif",
            fontWeight: 600,
            margin: 0,
          }}
        >
          {name}
        </p>
        {chatId === _id && (
          <div
            style={{
              marginLeft: "auto",
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#63dcbe",
            }}
          />
        )}
      </motion.div>
    </Link>
  );
});

export default Groups;
