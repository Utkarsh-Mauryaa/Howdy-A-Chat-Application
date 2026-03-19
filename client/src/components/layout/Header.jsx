import { Backdrop, Badge, IconButton, Tooltip } from "@mui/material";
import axios from "axios";
import { lazy, Suspense } from "react";
import toast from "react-hot-toast";
import { IoMdNotifications, IoMdSearch } from "react-icons/io";
import { IoAddOutline, IoExit, IoMenuOutline } from "react-icons/io5";
import { MdGroupAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userNotExists } from "../../redux/reducer/auth";
import { resetNotification } from "../../redux/reducer/chat.slice";
import {
  setIsMobile, setIsNewGroup, setIsNotification, setIsSearch,
} from "../../redux/reducer/misc";
import { server } from "../../utils/config";

const SearchDialog = lazy(() => import("../specific/Search"));
const Notifications = lazy(() => import("../specific/Notifications"));
const NewGroupDialog = lazy(() => import("../specific/NewGroup"));

const Header = () => {
  const dispatch = useDispatch();
  const { isSearch, isNotification, isNewGroup } = useSelector((state) => state.misc);
  const { notificationCount } = useSelector((state) => state.chat);
  const navigate = useNavigate();

  const handleMobile = () => dispatch(setIsMobile(true));
  const openSearchDialog = () => dispatch(setIsSearch(true));
  const openNewGroup = () => dispatch(setIsNewGroup(true));
  const navigateToGroup = () => navigate("/groups");
  const openNotifications = () => { dispatch(setIsNotification(true)); dispatch(resetNotification()); };

  const logoutHandler = async () => {
    try {
      const { data } = await axios.get(`${server}/api/v1/user/logout`, { withCredentials: true });
      dispatch(userNotExists());
      toast.success(data.message);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "#13161e", borderBottom: "1px solid #1e2330",
        height: 52, padding: "0 16px", flexShrink: 0, position: "relative", zIndex: 10,
      }}>
        
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #63dcbe, #e05c7a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#0d0f14", fontWeight: 800, fontSize: 14 }}>H</span>
          </div>
          <span style={{ color: "#e8eaf0", fontWeight: 700, fontSize: 16, fontFamily: "'Syne', sans-serif", display: "none" }} className="sm-show">
            Howdy
          </span>
        <Tooltip title="See chats">
          <IconButton
            onClick={handleMobile}
            sx={{
              display: { xs: "flex", sm: "none" },
              color: "#8890a8",
              "&:hover": { color: "#63dcbe", background: "rgba(99,220,190,0.08)" },
            }}
          >
            <IoMenuOutline style={{ width: 22, height: 22 }} />
          </IconButton>
        </Tooltip>

        </div>
 
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <HdrBtn title="Make friends" icon={<IoMdSearch />} onClick={openSearchDialog} />
          <HdrBtn title="Make New Group" icon={<IoAddOutline />} onClick={openNewGroup} />
          <HdrBtn title="Manage Groups" icon={<MdGroupAdd />} onClick={navigateToGroup} />
          <HdrBtn title="Notifications" icon={<IoMdNotifications />} onClick={openNotifications} badge={notificationCount} />

          <Tooltip title="Logout">
            <IconButton
              onClick={logoutHandler}
              sx={{
                color: "#5a607a",
                "&:hover": { color: "#e05c7a", background: "rgba(224,92,122,0.08)" },
              }}
            >
              <IoExit style={{ width: 20, height: 20 }} />
            </IconButton>
          </Tooltip>
        </div>
      </nav>

      {isSearch && <Suspense fallback={<Backdrop open />}><SearchDialog /></Suspense>}
      {isNewGroup && <Suspense fallback={<Backdrop open />}><NewGroupDialog /></Suspense>}
      {isNotification && <Suspense fallback={<Backdrop open />}><Notifications /></Suspense>}
    </>
  );
};

const HdrBtn = ({ title, icon, onClick, badge }) => (
  <Tooltip title={title}>
    <IconButton
      onClick={onClick}
      sx={{
        color: "#8890a8",
        "&:hover": { color: "#63dcbe", background: "rgba(99,220,190,0.08)" },
        transition: "color 0.2s",
      }}
    >
      {badge ? (
        <Badge badgeContent={badge} sx={{ "& .MuiBadge-badge": { background: "#e05c7a", color: "#fff", fontSize: 10 } }}>
          {icon}
        </Badge>
      ) : icon}
    </IconButton>
  </Tooltip>
);

export default Header;