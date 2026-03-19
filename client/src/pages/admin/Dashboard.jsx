import { Container, Paper, Typography } from "@mui/material";
import moment from "moment";
import { motion } from "framer-motion";
import { BiSolidMessageSquareDetail } from "react-icons/bi";
import { FaUser } from "react-icons/fa";
import { IoMdNotifications } from "react-icons/io";
import { MdAdminPanelSettings, MdGroups } from "react-icons/md";
import AdminLayout from "../../components/layout/AdminLayout";
import { LayoutLoaderDashboard } from "../../components/layout/Loaders";
import { DoughnutChart, LineChart } from "../../components/specific/Charts";
import { useErrors } from "../../hooks/hook";
import { useAdminStatsQuery } from "../../redux/api/api";

const cardStyle = {
  background: "#13161e",
  border: "1px solid #1e2330",
  borderRadius: 16,
  padding: 20,
  boxShadow: "none",
};

const Dashboard = () => {
  const { isLoading, data, error, isError } = useAdminStatsQuery("", { pollingInterval: 5000 });
  const { stats } = data || {};

  useErrors([{ isError, error }]);

  const Appbar = (
    <div style={{ ...cardStyle, marginBottom: 24, display: "flex", alignItems: "center", gap: 12, padding: "28px 24px" }}>
      <MdAdminPanelSettings style={{ fontSize: 36, color: "#63dcbe", flexShrink: 0 }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{
          color: "#e8eaf0",
          fontFamily: "'Syne', sans-serif",
          fontWeight: 800,
          fontSize: 22,
          lineHeight: 1.2,
        }}>
          Welcome back, Admin
        </span>
        <span style={{
          color: "#5a607a",
          fontFamily: "'DM Mono', monospace",
          fontSize: 12,
        }}>
          {moment().format("dddd, D MMMM YYYY")}
        </span>
      </div>

      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          background: "#63dcbe18",
          border: "1px solid #63dcbe33",
          borderRadius: 8,
          padding: "4px 12px",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}>
          <span style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#63dcbe",
            display: "inline-block",
          }} />
          <span style={{
            color: "#63dcbe",
            fontFamily: "'DM Mono', monospace",
            fontSize: 11,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}>
            Online
          </span>
        </div>
        <IoMdNotifications style={{ fontSize: 22, color: "#5a607a", flexShrink: 0 }} />
      </div>
    </div>
  );

  const Widgets = (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
      {[
        { title: "Users", value: stats?.usersCount, icon: <FaUser />, color: "#63dcbe" },
        { title: "Chats", value: stats?.totalChatsCount, icon: <MdGroups />, color: "#e05c7a" },
        { title: "Messages", value: stats?.messagesCount, icon: <BiSolidMessageSquareDetail />, color: "#a78bfa" },
      ].map((w, i) => (
        <motion.div
          key={w.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ flex: "1 1 200px", minWidth: 180 }}
        >
          <Widget {...w} />
        </motion.div>
      ))}
    </div>
  );

  return isLoading ? (
    <LayoutLoaderDashboard />
  ) : (
    <AdminLayout>
      <div style={{ maxWidth: 1200 }}>
        {Appbar}

        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 24 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ ...cardStyle, flex: "1 1 400px", minWidth: 0, height: 350 }}
          >
            <p style={{ color: "#8890a8", fontFamily: "'DM Mono',monospace", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Last 7 Days — Messages
            </p>
            <LineChart value={stats?.messagesChart || []} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              ...cardStyle,
              flex: "1 1 300px",
              maxWidth: "100%",
              height: 350,
              display: "flex", alignItems: "center", justifyContent: "center",
              position: "relative",
            }}
          >
            <DoughnutChart
              labels={["Single Chats", "Group Chats"]}
              value={[stats?.totalChatsCount - stats?.groupsCount || 0, stats?.groupsCount || 0]}
            />
            <div style={{
              position: "absolute", display: "flex", alignItems: "center", justifyContent: "center",
              gap: 6, pointerEvents: "none",
            }}>
              <MdGroups style={{ fontSize: 20, color: "#e05c7a" }} />
              <span style={{ color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>vs</span>
              <FaUser style={{ fontSize: 14, color: "#63dcbe" }} />
            </div>
          </motion.div>
        </div>

        {Widgets}
      </div>
    </AdminLayout>
  );
};

const Widget = ({ title, value, icon, color }) => (
  <div style={{
    background: "#13161e", border: "1px solid #1e2330", borderRadius: 16,
    padding: "20px", display: "flex", alignItems: "center", gap: 16, height: 100,
  }}>
    <div style={{
      width: 56, height: 56, borderRadius: 14, flexShrink: 0,
      background: `${color}18`, border: `1px solid ${color}33`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 22, color: color,
    }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: 24, fontWeight: 800, color: "#e8eaf0", margin: 0, fontFamily: "'Syne',sans-serif", lineHeight: 1 }}>{value ?? "—"}</p>
      <p style={{ fontSize: 12, color: "#5a607a", margin: "4px 0 0", fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>{title}</p>
    </div>
  </div>
);

export default Dashboard;