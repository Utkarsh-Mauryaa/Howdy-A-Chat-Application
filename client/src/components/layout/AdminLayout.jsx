import { Drawer, IconButton } from "@mui/material";
import { useState } from "react";
import { IoMenuOutline, IoClose } from "react-icons/io5";
import { Navigate, useLocation, Link } from "react-router-dom";
import { MdDashboardCustomize, MdManageAccounts, MdGroups, MdOutlineExitToApp } from "react-icons/md";
import { BsChatSquareTextFill } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { useLazyAdminLogoutQuery } from "../../redux/api/api";
import { adminNotExists } from "../../redux/reducer/auth";
import toast from "react-hot-toast";
import { globalStyles } from "../../theme";

const adminTabs = [
  { name: "Dashboard", path: "/admin/dashboard", icon: <MdDashboardCustomize /> },
  { name: "Users", path: "/admin/users", icon: <MdManageAccounts /> },
  { name: "Chats", path: "/admin/chats", icon: <MdGroups /> },
  { name: "Messages", path: "/admin/messages", icon: <BsChatSquareTextFill /> },
];

const Sidebar = ({ onClose }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const [adminLogout] = useLazyAdminLogoutQuery();

  const logoutHandler = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      const res = await adminLogout().unwrap();
      toast.success(res.message || "Logout successful!", { id: toastId });
      dispatch(adminNotExists());
    } catch (error) {
      toast.error(error?.data?.message || "Logout failed", { id: toastId });
      dispatch(adminNotExists());
    }
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "24px 16px" }}>
      
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, paddingLeft: 8 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg, #63dcbe, #e05c7a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "#0d0f14", fontWeight: 800, fontSize: 15, fontFamily: "'Syne',sans-serif" }}>H</span>
        </div>
        <div>
          <p style={{ color: "#e8eaf0", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Howdy</p>
          <p style={{ color: "#5a607a", fontSize: 10, margin: 0, fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>Admin</p>
        </div>
      </div>

      
      <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {adminTabs.map((tab, i) => {
          const isActive = location.pathname === tab.path;
          return (
            <motion.div key={tab.path} whileHover={{ x: 2 }} transition={{ type: "spring", stiffness: 400 }}>
              <Link
                to={tab.path}
                onClick={onClose}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", borderRadius: 12,
                  textDecoration: "none", transition: "background 0.15s",
                  background: isActive ? "rgba(99,220,190,0.12)" : "transparent",
                  color: isActive ? "#63dcbe" : "#8890a8",
                  fontFamily: "'Syne',sans-serif", fontWeight: isActive ? 700 : 500,
                  fontSize: 14, border: isActive ? "1px solid rgba(99,220,190,0.2)" : "1px solid transparent",
                }}
              >
                <span style={{ fontSize: 18, display: "flex" }}>{tab.icon}</span>
                {tab.name}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      
      <button
        onClick={logoutHandler}
        style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "10px 14px", borderRadius: 12, border: "1px solid rgba(224,92,122,0.15)",
          background: "transparent", color: "#e05c7a", cursor: "pointer",
          fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 14, width: "100%",
          transition: "background 0.2s",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(224,92,122,0.08)"}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
      >
        <MdOutlineExitToApp style={{ fontSize: 18 }} />
        Logout
      </button>
    </div>
  );
};

const AdminLayout = ({ children }) => {
  const { isAdmin } = useSelector((state) => state.auth);
  const [isMobile, setIsMobile] = useState(false);

  if (!isAdmin) return <Navigate to="/admin" />;

  return (
    <>
      <style>{globalStyles}</style>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#0d0f14" }}>
        
        <div style={{ display: "none", position: "fixed", top: 12, right: 12, zIndex: 50 }} className="admin-mobile-btn">
          <style>{`@media(max-width:768px){.admin-mobile-btn{display:block!important}}`}</style>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setIsMobile(!isMobile)}
            style={{
              width: 40, height: 40, borderRadius: 10, border: "1px solid #1e2330",
              background: "#13161e", color: "#e8eaf0", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
            }}
          >
            {isMobile ? <IoClose /> : <IoMenuOutline />}
          </motion.button>
        </div>

        
        <aside style={{ width: 230, flexShrink: 0, borderRight: "1px solid #1e2330", background: "#13161e", display: "none", overflowY: "auto" }} className="admin-sidebar">
          <style>{`@media(min-width:769px){.admin-sidebar{display:block!important}}`}</style>
          <Sidebar />
        </aside>

        
        <main style={{ flex: 1, overflowY: "auto", background: "#0d0f14" }}>
          <div style={{ padding: "24px", minHeight: "100%" }}>
            {children}
          </div>
        </main>

        
        <Drawer
          open={isMobile}
          onClose={() => setIsMobile(false)}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: 240, background: "#13161e", borderRight: "1px solid #1e2330" },
          }}
        >
          <Sidebar onClose={() => setIsMobile(false)} />
        </Drawer>
      </div>
    </>
  );
};

export default AdminLayout;