import { useInputValidation } from "6pp";
import { Dialog, Skeleton } from "@mui/material";
import { useState, useEffect } from "react";
import UserItem from "../shared/UserItem";
import { useDispatch, useSelector } from "react-redux";
import { useAvailableFriendsQuery, useNewGroupMutation } from "../../redux/api/api";
import { useAsyncMutation, useErrors } from "../../hooks/hook";
import { setIsNewGroup } from "../../redux/reducer/misc";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const NewGroup = () => {
  const { isNewGroup } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const { isError, isLoading, error, data } = useAvailableFriendsQuery("");
  const [newGroup, isLoadingNewGroup] = useAsyncMutation(useNewGroupMutation);
  const groupName = useInputValidation("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  useErrors([{ isError, error }]);

  useEffect(() => {
    if (!isNewGroup) setSelectedMembers([]);
  }, [isNewGroup]);

  const selectMemberHandler = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const submitHandler = () => {
    if (!groupName.value) return toast.error("Group name is required");
    if (selectedMembers.length < 2) return toast.error("Select at least 2 members");
    newGroup("Creating New Group...", { name: groupName.value, members: selectedMembers });
    closeHandler();
  };

  const closeHandler = () => dispatch(setIsNewGroup(false));

  return (
    <Dialog
      onClose={closeHandler}
      open={isNewGroup}
      PaperProps={{
        style: {
          background: '#13161e', border: '1px solid #1e2330',
          borderRadius: 20, padding: 0, minWidth: 340,
        },
      }}
    >
      <div style={{ padding: '20px 20px 16px' }}>
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: '#e8eaf0', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, margin: 0 }}>
            New Group
          </h2>
          <p style={{ color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 12, marginTop: 4 }}>
            {selectedMembers.length > 0 ? `${selectedMembers.length} member${selectedMembers.length > 1 ? 's' : ''} selected` : 'Select at least 2 members'}
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: '#5a607a', fontFamily: "'DM Mono', monospace", letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
            Group Name
          </label>
          <input
            placeholder="e.g. Weekend Squad"
            value={groupName.value}
            onChange={groupName.changeHandler}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: '10px 14px',
              color: '#e8eaf0', fontSize: 14, outline: 'none',
              fontFamily: "'DM Mono', monospace",
              boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#63dcbe'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
        </div>
        <p style={{ color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
          Friends
        </p>

        <div style={{ maxHeight: 260, overflowY: 'auto', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={52} sx={{ bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2 }} />
            ))
          ) : data?.friends?.length > 0 ? (
            data.friends.map((i) => (
              <UserItem
                user={i} key={i._id}
                handler={selectMemberHandler}
                isAdded={selectedMembers.includes(i._id)}
              />
            ))
          ) : (
            <p style={{ textAlign: 'center', color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 13, padding: '16px 0' }}>
              No friends available
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="howdy-btn-danger"
            onClick={closeHandler}
            style={{ flex: 1 }}
          >
            Cancel
          </button>
          <button
            className="howdy-btn"
            onClick={submitHandler}
            disabled={isLoadingNewGroup}
            style={{ flex: 1 }}
          >
            Create Group
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default NewGroup;