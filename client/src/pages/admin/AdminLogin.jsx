import { useInputValidation } from "6pp";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useAdminLoginMutation } from "../../redux/api/api";
import { adminExists, adminNotExists } from "../../redux/reducer/auth";
import { globalStyles } from "../../theme";

const AdminLogin = () => {
  const { isAdmin } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const secretKey = useInputValidation("");
  const [adminLogin, { isLoading }] = useAdminLoginMutation();

  const submitHandler = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Logging in...");
    try {
      const res = await adminLogin(secretKey.value).unwrap();
      toast.success(res.message || "Login successful!", { id: toastId });
      dispatch(adminExists(true));
    } catch (error) {
      toast.error(error?.data?.message || "Invalid secret key!", { id: toastId });
      dispatch(adminNotExists());
    }
  };

  if (isAdmin) return <Navigate to="/admin/dashboard" />;

  return (
    <>
      <style>{globalStyles}</style>
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #0d0f14 0%, #13161e 60%, #0d0f14 100%)",
        position: "relative", overflow: "hidden", padding: "20px",
      }}>
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(224,92,122,0.05) 0%, transparent 70%)", top: "20%", left: "50%", transform: "translateX(-50%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(99,220,190,0.03) 1px, transparent 1px)", backgroundSize: "32px 32px", pointerEvents: "none" }} />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: "100%", maxWidth: 400,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 24, padding: "36px 32px",
            backdropFilter: "blur(20px)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #e05c7a, #63dcbe)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#0d0f14", fontWeight: 800, fontSize: 16 }}>A</span>
            </div>
            <span style={{ color: "#e8eaf0", fontWeight: 700, fontSize: 18 }}>Admin Panel</span>
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#e8eaf0", margin: "0 0 6px" }}>Admin Access</h1>
          <p style={{ color: "#5a607a", marginBottom: 28, fontSize: 13, fontFamily: "'DM Mono', monospace" }}>Enter your secret key to continue</p>

          <form onSubmit={submitHandler} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label className="howdy-label">Secret Key</label>
              <input
                type="password"
                className="howdy-input"
                placeholder="••••••••••••"
                value={secretKey.value}
                onChange={secretKey.changeHandler}
              />
            </div>
            <button className="howdy-btn" style={{ width: "100%", padding: "13px", marginTop: 8 }} disabled={isLoading}>
              {isLoading ? "Verifying…" : "Sign In"}
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default AdminLogin;