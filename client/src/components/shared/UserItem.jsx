import { Avatar } from '@mui/material'
import { memo } from 'react'
import { IoIosAddCircle, IoIosRemoveCircle } from "react-icons/io";
import { transformImage } from '../../lib/features';
import { motion } from 'framer-motion';

const UserItem = ({ user, handler, handlerIsLoading, isAdded = false, styling }) => {
  const { name, _id, avatar } = user;
  return (
    <motion.div
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 12px',
        borderRadius: 12,
        cursor: 'pointer',
        transition: 'background 0.15s',
      }}
      className={styling}
    >
      <Avatar
        src={transformImage(avatar)}
        sx={{
          width: 38, height: 38,
          border: '2px solid #1e2330',
          bgcolor: '#1a1e28',
          flexShrink: 0,
        }}
      />
      <p style={{
        flex: 1,
        color: '#e8eaf0',
        fontFamily: "'Syne', sans-serif",
        fontWeight: 500,
        fontSize: 14,
        margin: 0,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {name}
      </p>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => handler(_id)}
        disabled={handlerIsLoading}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          opacity: handlerIsLoading ? 0.4 : 1,
          flexShrink: 0,
        }}
      >
        {isAdded
          ? <IoIosRemoveCircle style={{ width: 26, height: 26, color: '#e05c7a' }} />
          : <IoIosAddCircle style={{ width: 26, height: 26, color: '#63dcbe' }} />
        }
      </motion.button>
    </motion.div>
  );
};

export default memo(UserItem);