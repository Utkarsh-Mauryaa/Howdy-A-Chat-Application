import { useFileHandler, useInputValidation, useStrongPassword } from "6pp";
import axios from "axios";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { userExists } from "../redux/reducer/auth";
import { server } from "../utils/config";
import { usernameValidator } from "../utils/validators";
import { globalStyles } from "../theme";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const name = useInputValidation("");
  const bio = useInputValidation("");
  const username = useInputValidation("", usernameValidator);
  const password = useStrongPassword();
  const avatar = useFileHandler("single", 3);
  const dispatch = useDispatch();

  const handleSignIn = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Logging In...");
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${server}/api/v1/user/signin`,
        { username: username.value, password: password.value },
        { withCredentials: true, headers: { "Content-Type": "application/json" } }
      );
      dispatch(userExists(response.data.user));
      toast.success(response.data.message, { id: toastId });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Something went wrong!", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Signing Up...");
    setIsLoading(true);
    const formData = new FormData();
    formData.append("avatar", avatar.file);
    formData.append("name", name.value);
    formData.append("bio", bio.value);
    formData.append("username", username.value);
    formData.append("password", password.value);
    try {
      const response = await axios.post(`${server}/api/v1/user/signup`, formData, {
        withCredentials: true, "Content-Type": "multipart/form-data",
      });
      dispatch(userExists(response.data.user));
      toast.success(response.data.message, { id: toastId });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Something went wrong!", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{globalStyles}</style>
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #0d0f14 0%, #13161e 60%, #0d0f14 100%)",
        position: "relative", overflow: "hidden", padding: "20px",
      }}>
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,220,190,0.05) 0%, transparent 70%)", top: "10%", left: "5%", pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(224,92,122,0.05) 0%, transparent 70%)", bottom: "10%", right: "5%", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(99,220,190,0.03) 1px, transparent 1px)", backgroundSize: "32px 32px", pointerEvents: "none" }} />

        <AnimatePresence mode="wait">
          <motion.div
            key={isLogin ? "login" : "signup"}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: "100%", maxWidth: 420,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 24, padding: "36px 32px",
              backdropFilter: "blur(20px)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
            }}
          >
           
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #63dcbe, #e05c7a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "#0d0f14", fontWeight: 800, fontSize: 16 }}>H</span>
              </div>
              <span style={{ color: "#e8eaf0", fontWeight: 700, fontSize: 18 }}>Howdy</span>
            </div>

            {isLogin ? (
              <>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: "#e8eaf0", margin: "0 0 6px" }}>Welcome back 👋</h1>
                <p style={{ color: "#5a607a", marginBottom: 28, fontSize: 13, fontFamily: "'DM Mono', monospace" }}>Sign in to continue chatting</p>

                <form onSubmit={handleSignIn} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <label className="howdy-label">Username</label>
                    <input className="howdy-input" placeholder="your_username" value={username.value} onChange={username.changeHandler} />
                  </div>
                  <div>
                    <label className="howdy-label">Password</label>
                    <input type="password" className="howdy-input" placeholder="••••••••" value={password.value} onChange={password.changeHandler} />
                  </div>
                  <button className="howdy-btn" style={{ width: "100%", marginTop: 8, padding: "13px" }} disabled={isLoading}>
                    {isLoading ? "Signing in…" : "Sign In"}
                  </button>
                </form>

                <p style={{ textAlign: "center", marginTop: 20, color: "#5a607a", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>
                  No account?{" "}
                  <span onClick={() => setIsLogin(false)} style={{ color: "#63dcbe", cursor: "pointer", fontWeight: 600 }}>Sign up</span>
                </p>
              </>
            ) : (
              <>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: "#e8eaf0", margin: "0 0 6px" }}>Join Howdy 🚀</h1>
                <p style={{ color: "#5a607a", marginBottom: 20, fontSize: 13, fontFamily: "'DM Mono', monospace" }}>Create your account to get started</p>

                <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
                  <input type="file" accept="image/*" ref={fileInputRef} style={{ display: "none" }} onChange={avatar.changeHandler} />
                  <div style={{ position: "relative" }}>
                    <div style={{
                      width: 84, height: 84, borderRadius: "50%",
                      border: "2px solid rgba(99,220,190,0.35)",
                      background: "rgba(99,220,190,0.05)",
                      overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {avatar.preview ? (
                        <img src={avatar.preview} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="avatar" />
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: 30, height: 34 }} fill="none" viewBox="0 0 24 24" stroke="#5a607a" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c3.866 0 7-3.134 7-7S15.866 0 12 0 5 3.134 5 7s3.134 7 7 7zM2 24c0-5.523 4.477-10 10-10s10 4.477 10 10" />
                        </svg>
                      )}
                    </div>
                    <button type="button" onClick={() => fileInputRef.current.click()} style={{
                      position: "absolute", bottom: 0, right: 0, width: 28, height: 28, borderRadius: "50%",
                      background: "#63dcbe", border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <svg xmlns="http://www.w3.org/2000/svg" style={{ width: 13, height: 13 }} fill="none" viewBox="0 0 24 24" stroke="#0d0f14" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3l2-3h8l2 3h3v13H3V7z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                    </button>
                  </div>
                </div>
                {avatar.error && <p className="howdy-err" style={{ textAlign: "center", marginBottom: 8 }}>{avatar.error}</p>}

                <form onSubmit={handleSignUp} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                  <div>
                    <label className="howdy-label">Name</label>
                    <input className="howdy-input" placeholder="Your full name" value={name.value} onChange={name.changeHandler} />
                  </div>
                  <div>
                    <label className="howdy-label">Bio</label>
                    <input className="howdy-input" placeholder="A short bio…" value={bio.value} onChange={bio.changeHandler} />
                  </div>
                  <div>
                    <label className="howdy-label">Username</label>
                    <input className="howdy-input" placeholder="your_username" value={username.value} onChange={username.changeHandler} />
                    {username.error && <p className="howdy-err">{username.error}</p>}
                  </div>
                  <div>
                    <label className="howdy-label">Password</label>
                    <input type="password" className="howdy-input" placeholder="••••••••" value={password.value} onChange={password.changeHandler} />
                    {password.error && <p className="howdy-err">{password.error}</p>}
                  </div>
                  <button className="howdy-btn" style={{ width: "100%", marginTop: 8, padding: "13px" }} disabled={isLoading}>
                    {isLoading ? "Creating account…" : "Sign Up"}
                  </button>
                </form>

                <p style={{ textAlign: "center", marginTop: 20, color: "#5a607a", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>
                  Already have an account?{" "}
                  <span onClick={() => setIsLogin(true)} style={{ color: "#63dcbe", cursor: "pointer", fontWeight: 600 }}>Sign in</span>
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
};

export default Login;