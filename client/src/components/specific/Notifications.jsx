import { Avatar, Dialog, Skeleton } from "@mui/material";
import { memo } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { useErrors } from "../../hooks/hook";
import {
  useAcceptFriendRequestMutation,
  useGetNotificationsQuery,
} from "../../redux/api/api";
import { setIsNotification } from "../../redux/reducer/misc";
import { IoMdNotifications } from "react-icons/io";

const Notifications = () => {
  const { isNotification } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const { isLoading, data, error, isError } = useGetNotificationsQuery();
  const [acceptRequest] = useAcceptFriendRequestMutation();

  const friendRequestHandler = async ({ _id, accepted }) => {
    dispatch(setIsNotification(false));
    try {
      const res = await acceptRequest({ requestId: _id, accepted });
      if (res.data?.success) toast.success(res.data.message);
      else toast.error(res.data?.error || "Something went wrong");
    } catch {
      toast.error("Something went wrong");
    }
  };

  const closeHandler = () => dispatch(setIsNotification(false));
  useErrors([{ error, isError }]);

  return (
    <Dialog
      open={isNotification}
      onClose={closeHandler}
      PaperProps={{
        style: {
          background: '#13161e', border: '1px solid #1e2330',
          borderRadius: 20, minWidth: 340, padding: 0,
        },
      }}
    >
      <div style={{ padding: '20px 20px 16px' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(99,220,190,0.1)', border: '1px solid rgba(99,220,190,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#63dcbe', fontSize: 18,
          }}>
            <IoMdNotifications />
          </div>
          <div>
            <h2 style={{ color: '#e8eaf0', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, margin: 0 }}>
              Notifications
            </h2>
            {!isLoading && (
              <p style={{ color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 11, margin: 0 }}>
                {data?.allRequests?.length || 0} pending
              </p>
            )}
          </div>
        </div>

        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={64} sx={{ bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2 }} />
            ))
          ) : data?.allRequests?.length > 0 ? (
            data.allRequests.map((i, index) => (
              <NotificationItem
                key={index}
                sender={i.sender}
                _id={i._id}
                handler={friendRequestHandler}
              />
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <p style={{ color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 13 }}>
                No notifications
              </p>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
};

const NotificationItem = memo(({ sender, _id, handler }) => {
  const { name, avatar } = sender;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 12px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid #1e2330',
        borderRadius: 12,
      }}
    >
      <Avatar
        src={avatar}
        sx={{ width: 36, height: 36, border: '2px solid #1e2330', bgcolor: '#1a1e28', flexShrink: 0 }}
      />
      <p style={{
        flex: 1, color: '#e8eaf0', fontFamily: "'Syne', sans-serif",
        fontSize: 13, margin: 0, lineHeight: 1.4,
      }}>
        <span style={{ fontWeight: 700 }}>{name}</span>
        <span style={{ color: '#8890a8' }}> sent you a friend request</span>
      </p>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => handler({ _id, accepted: true })}
          style={{
            background: '#63dcbe', color: '#0d0f14', border: 'none',
            borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
            fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12,
          }}
        >
          Accept
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => handler({ _id, accepted: false })}
          style={{
            background: 'transparent', color: '#e05c7a',
            border: '1px solid rgba(224,92,122,0.3)',
            borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
            fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 12,
          }}
        >
          Reject
        </motion.button>
      </div>
    </motion.div>
  );
});

export default Notifications;