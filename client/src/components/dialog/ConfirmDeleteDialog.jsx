import { Dialog } from "@mui/material";
import { MdDeleteOutline } from "react-icons/md";

const ConfirmDeleteDialog = ({ open, handleClose, deleteHandler }) => (
  <Dialog
    open={open}
    onClose={handleClose}
    PaperProps={{
      style: {
        background: "#13161e", border: "1px solid #1e2330",
        borderRadius: 20, padding: 8, minWidth: 320,
      },
    }}
  >
    <div style={{ padding: "20px 20px 16px" }}>
      
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: "rgba(224,92,122,0.1)", border: "1px solid rgba(224,92,122,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 24, color: "#e05c7a", marginBottom: 16,
      }}>
        <MdDeleteOutline />
      </div>

      <h2 style={{ color: "#e8eaf0", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, margin: "0 0 8px" }}>
        Delete Group
      </h2>
      <p style={{ color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 13, lineHeight: 1.6, margin: "0 0 24px" }}>
        This will permanently delete the group and all its messages. This action cannot be undone.
      </p>

      <div style={{ display: "flex", gap: 10 }}>
        <button className="howdy-btn-outline" onClick={handleClose} style={{ flex: 1 }}>Cancel</button>
        <button className="howdy-btn-danger" onClick={deleteHandler} style={{ flex: 1, background: "rgba(224,92,122,0.15)" }}>
          Delete
        </button>
      </div>
    </div>
  </Dialog>
);

export default ConfirmDeleteDialog;