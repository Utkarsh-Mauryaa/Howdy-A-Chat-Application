import { Dialog, Skeleton } from "@mui/material";
import UserItem from "../shared/UserItem";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAsyncMutation, useErrors } from "../../hooks/hook";
import { useAddGroupMembersMutation, useAvailableFriendsQuery } from "../../redux/api/api";
import { useDispatch, useSelector } from "react-redux";
import { setIsAddMember } from "../../redux/reducer/misc";

const AddMemberDialog = ({ chatId }) => {
  const dispatch = useDispatch();
  const { isAddMember } = useSelector((state) => state.misc);
  const { isLoading, data, isError, error } = useAvailableFriendsQuery(chatId);
  const [addMembers, isLoadingAddMembers] = useAsyncMutation(useAddGroupMembersMutation);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const selectMemberHandler = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const addMemberSubmit = () => {
    addMembers("Adding Members...", { members: selectedMembers, chatId });
    closeHandler();
  };

  const closeHandler = () => dispatch(setIsAddMember(false));
  useErrors([{ isError, error }]);

  return (
    <Dialog open={isAddMember} onClose={closeHandler}
      PaperProps={{ style: { background: "#13161e", border: "1px solid #1e2330", borderRadius: 20, minWidth: 340, padding: 8 } }}>
      <div style={{ padding: "16px 20px 20px" }}>
        
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: "#e8eaf0", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, margin: 0 }}>Add Members</h2>
          <p style={{ color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 12, marginTop: 4 }}>
            {selectedMembers.length > 0 ? `${selectedMembers.length} selected` : "Select friends to add"}
          </p>
        </div>

        
        <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 280, overflowY: "auto", marginBottom: 20 }}>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={52} sx={{ bgcolor: "rgba(255,255,255,0.05)", borderRadius: 2 }} />
            ))
          ) : data?.friends?.length > 0 ? (
            data.friends.map((i) => (
              <UserItem
                key={i._id} user={i}
                handler={selectMemberHandler}
                isAdded={selectedMembers.includes(i._id)}
              />
            ))
          ) : (
            <p style={{ textAlign: "center", color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 13, padding: "20px 0" }}>
              No friends available
            </p>
          )}
        </div>

        
        <div style={{ display: "flex", gap: 10 }}>
          <button className="howdy-btn-danger" onClick={closeHandler} style={{ flex: 1 }}>Cancel</button>
          <button
            className="howdy-btn"
            onClick={addMemberSubmit}
            disabled={isLoadingAddMembers || selectedMembers.length === 0}
            style={{ flex: 1 }}
          >
            Add {selectedMembers.length > 0 ? `(${selectedMembers.length})` : ""}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default AddMemberDialog;