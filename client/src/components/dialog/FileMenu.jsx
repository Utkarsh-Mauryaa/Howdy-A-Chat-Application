import { Menu, MenuItem } from "@mui/material";
import { useRef } from "react";
import toast from "react-hot-toast";
import { FaFileAlt } from "react-icons/fa";
import { FaRegImage } from "react-icons/fa6";
import { MdAudioFile, MdVideoFile } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useSendAttachmentsMutation } from "../../redux/api/api";
import { setIsFileMenu, setUploadingLoader } from "../../redux/reducer/misc";

const menuItems = [
  { label: "Image", icon: <FaRegImage />, accept: "image/png, image/jpeg, image/gif", key: "Image" },
  { label: "Audio", icon: <MdAudioFile />, accept: "audio/mpeg, audio/wav", key: "Audio" },
  { label: "Video", icon: <MdVideoFile />, accept: "video/mp4, video/webm, video/ogg", key: "Video" },
  { label: "File", icon: <FaFileAlt />, accept: "*", key: "File" },
];

const FileMenu = ({ anchorE1, chatId }) => {
  const { isFileMenu } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const refs = { Image: useRef(null), Audio: useRef(null), Video: useRef(null), File: useRef(null) };
  const [sendAttachments] = useSendAttachmentsMutation();
  const closeFileMenu = () => dispatch(setIsFileMenu(false));

  const fileChangeHandler = async (e, key) => {
    const files = Array.from(e.target.files);
    if (files.length <= 0) return;
    if (files.length > 5) return toast.error(`Max 5 ${key}s at a time.`);

    dispatch(setUploadingLoader(true));
    const toastId = toast.loading(`Sending ${key}…`);
    closeFileMenu();

    try {
      const myForm = new FormData();
      myForm.append("chatId", chatId);
      files.forEach((file) => myForm.append("files", file));
      const res = await sendAttachments(myForm).unwrap();
      if (res.success) toast.success(`${key} sent!`, { id: toastId });
      else toast.error(`Failed to send ${key}`, { id: toastId })
    } catch (error) {
      toast.error(error?.data?.message || `Failed to send ${key}`, { id: toastId });
    } finally {
      dispatch(setUploadingLoader(false));
    }
  };

  return (
    <Menu
      anchorEl={anchorE1}
      open={isFileMenu}
      onClose={closeFileMenu}
      anchorOrigin={{ vertical: "top", horizontal: "left" }}
      transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      PaperProps={{
        style: {
          background: "#13161e", border: "1px solid #1e2330",
          borderRadius: 14, minWidth: 160, padding: 4,
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        },
      }}
    >
      {menuItems.map(({ label, icon, accept, key }) => (
        <MenuItem
          key={key}
          onClick={() => refs[key].current?.click()}
          sx={{
            color: "#e8eaf0", fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 600,
            borderRadius: 2, gap: 1.5, margin: "2px 4px",
            "&:hover": { background: "rgba(99,220,190,0.08)", color: "#63dcbe" },
          }}
        >
          <span style={{ fontSize: 18, display: "flex", color: "#8890a8" }}>{icon}</span>
          {label}
          <input
            type="file" multiple accept={accept} style={{ display: "none" }}
            ref={refs[key]}
            onChange={(e) => fileChangeHandler(e, key)}
          />
        </MenuItem>
      ))}
    </Menu>
  );
};

export default FileMenu;