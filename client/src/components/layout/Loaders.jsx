import { Skeleton } from "@mui/material";
import { BouncingSkeleton } from "../styles/StyledComponents";
import { motion } from "framer-motion";

const skeletonSx = { bgcolor: "rgba(255,255,255,0.05)", borderRadius: 2 };

export const LayoutLoader = () => (
  <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 260px", height: "100vh", background: "#0d0f14", overflow: "hidden" }}>
    <style>{`
      @media(max-width:1024px){.ll-profile{display:none!important}}
      @media(max-width:640px){.ll-chatlist{display:none!important}}
    `}</style>
    <div className="ll-chatlist" style={{ borderRight: "1px solid #1e2330", padding: 12 }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={60} sx={{ ...skeletonSx, mb: 1.5 }} />
      ))}
    </div>
    <div style={{ padding: 16 }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={50} sx={{ ...skeletonSx, mb: 1.5, width: i % 2 === 0 ? "60%" : "80%", ml: i % 2 === 0 ? "auto" : 0 }} />
      ))}
    </div>
    <div className="ll-profile" style={{ borderLeft: "1px solid #1e2330" }}>
      <Skeleton variant="rectangular" height="100%" sx={skeletonSx} />
    </div>
  </div>
);

export const LayoutLoaderAdmin = () => (
  <div style={{ padding: 8 }}>
    {Array.from({ length: 10 }).map((_, i) => (
      <Skeleton key={i} variant="rounded" height={60} sx={{ ...skeletonSx, mb: 1.5 }} />
    ))}
  </div>
);

export const LayoutLoaderDashboard = () => (
  <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", height: "100vh", background: "#0d0f14" }}>
    <style>{`@media(max-width:768px){.lld-sidebar{display:none!important}}`}</style>
    <div className="lld-sidebar" style={{ borderRight: "1px solid #1e2330", padding: 12 }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={44} sx={{ ...skeletonSx, mb: 1.5 }} />
      ))}
    </div>
    <div style={{ padding: 24 }}>
      <Skeleton variant="rounded" height={64} sx={{ ...skeletonSx, mb: 3 }} />
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        <Skeleton variant="rounded" height={350} sx={{ ...skeletonSx, flex: 2 }} />
        <Skeleton variant="rounded" height={350} sx={{ ...skeletonSx, flex: 1 }} />
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        {[1, 2, 3].map(i => <Skeleton key={i} variant="rounded" height={100} sx={{ ...skeletonSx, flex: 1 }} />)}
      </div>
    </div>
  </div>
);

export const TypingLoader = () => (
  <div style={{
    display: "flex", alignItems: "center", gap: 5,
    padding: "8px 14px", margin: "4px 0",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid #1e2330",
    borderRadius: 16, borderBottomLeftRadius: 4,
    width: "fit-content",
  }}>
    {[0.1, 0.25, 0.4].map((delay, i) => (
      <motion.div
        key={i}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, delay, ease: "easeInOut" }}
        style={{ width: 7, height: 7, borderRadius: "50%", background: "#63dcbe", opacity: 0.7 }}
      />
    ))}
  </div>
);