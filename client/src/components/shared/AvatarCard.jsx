import { Avatar, AvatarGroup } from '@mui/material'
import { transformImage } from '../../lib/features'

const AvatarCard = ({ avatar = [], max = 4 }) => {
  return (
    <AvatarGroup max={max} spacing={14}>
      {avatar.map((i, index) => (
        <Avatar
          key={Math.random() * 100}
          src={transformImage(i)}
          alt={`Avatar ${index}`}
          sx={{
            width: "2rem",
            height: "2rem",
            border: "2px solid #1e2330",
            bgcolor: "#1a1e28",
            fontSize: "0.7rem",
          }}
        />
      ))}
    </AvatarGroup>
  )
}

export default AvatarCard