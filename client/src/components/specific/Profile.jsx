import { Avatar } from '@mui/material'
import { FaUser, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineDriveFileRenameOutline } from "react-icons/md";
import { FaCircleInfo } from "react-icons/fa6";
import moment from 'moment';
import { transformImage } from '../../lib/features';
import { motion } from 'framer-motion';

const Profile = ({ user }) => {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: '24px 16px', gap: 0,
    }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
        style={{ position: 'relative', marginBottom: 16 }}
      >
        <Avatar
          src={transformImage(user?.avatar?.url)}
          sx={{
            width: 90, height: 90,
            border: '3px solid #1e2330',
            bgcolor: '#1a1e28',
          }}
        />
    
        <div style={{
          position: 'absolute', bottom: 4, right: 4,
          width: 14, height: 14, borderRadius: '50%',
          background: '#63dcbe',
          border: '2px solid #13161e',
          boxShadow: '0 0 8px rgba(99,220,190,0.6)',
        }} />
      </motion.div>

      <p style={{
        color: '#e8eaf0', fontFamily: "'Syne', sans-serif",
        fontWeight: 800, fontSize: 17, margin: '0 0 2px',
        textAlign: 'center',
      }}>
        {user?.name}
      </p>
      <p style={{
        color: '#5a607a', fontFamily: "'DM Mono', monospace",
        fontSize: 12, margin: '0 0 20px', textAlign: 'center',
      }}>
        @{user?.username}
      </p>

     
      <div style={{ width: '100%', height: 1, background: '#1e2330', marginBottom: 16 }} />

   
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <ProfileCard heading="Bio" text={user?.bio} Icon={<FaCircleInfo />} />
        <ProfileCard heading="Name" text={user?.name} Icon={<MdOutlineDriveFileRenameOutline />} />
        <ProfileCard heading="Username" text={`@${user?.username}`} Icon={<FaUser />} />
        <ProfileCard heading="Joined" text={moment(user?.createdAt).fromNow()} Icon={<FaCalendarAlt />} />
      </div>
    </div>
  );
};

const ProfileCard = ({ text, Icon, heading }) => (
  <motion.div
    whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
    style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '10px 12px', borderRadius: 12,
      transition: 'background 0.15s',
    }}
  >
    <div style={{
      width: 32, height: 32, borderRadius: 8, flexShrink: 0, marginTop: 1,
      background: 'rgba(99,220,190,0.08)', border: '1px solid rgba(99,220,190,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#63dcbe', fontSize: 14,
    }}>
      {Icon}
    </div>
    <div>
      <p style={{
        color: '#5a607a', fontFamily: "'DM Mono', monospace",
        fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em',
        margin: '0 0 2px',
      }}>
        {heading}
      </p>
      <p style={{
        color: '#e8eaf0', fontFamily: "'Syne', sans-serif",
        fontWeight: 600, fontSize: 13, margin: 0,
        wordBreak: 'break-word',
      }}>
        {text || '—'}
      </p>
    </div>
  </motion.div>
);

export default Profile;