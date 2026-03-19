import { Avatar, Box } from "@mui/material";
import moment from "moment";
import { useEffect, useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { LayoutLoaderAdmin } from "../../components/layout/Loaders";
import RenderAttachment from "../../components/shared/RenderAttachment";
import Table from "../../components/shared/Table";
import { useErrors } from "../../hooks/hook";
import { fileFormat, transformImage } from "../../lib/features";
import { useGetAdminMessagesQuery } from "../../redux/api/api";

const columns = [
  { field: "id", headerName: "ID", width: 200, headerClassName: "table-header" },
  {
    field: "attachments", headerName: "Attachments", width: 200, headerClassName: "table-header",
    renderCell: (params) => {
      const { attachments } = params.row;
      return attachments?.length > 0
        ? attachments.map((i) => {
            const url = i.url;
            const file = fileFormat(url);
            return (
              <Box key={url}>
                <a href={url} download target="_blank" style={{ color: "#63dcbe" }}>
                  {RenderAttachment(file, url)}
                </a>
              </Box>
            );
          })
        : <span style={{ color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 12 }}>—</span>;
    },
  },
  {
    field: "content", headerName: "Content", width: 400, headerClassName: "table-header",
    renderCell: (params) => (
      <span style={{ color: "#e8eaf0", fontFamily: "'DM Mono',monospace", fontSize: 13 }}>{params.row.content}</span>
    ),
  },
  {
    field: "sender", headerName: "Sent By", width: 200, headerClassName: "table-header",
    renderCell: (params) => (
      <div style={{ display: "flex", alignItems: "center", gap: 8, height: "100%" }}>
        <Avatar alt={params.row.sender.name} src={params.row.sender.avatar} sx={{ width: 32, height: 32 }} />
        <span style={{ color: "#e8eaf0", fontFamily: "'Syne',sans-serif", fontSize: 13 }}>{params.row.sender.name}</span>
      </div>
    ),
  },
  {
    field: "chat", headerName: "Chat", width: 220, headerClassName: "table-header",
    renderCell: (params) => <span style={{ color: "#8890a8", fontFamily: "'DM Mono',monospace", fontSize: 12 }}>{params.row.chat}</span>,
  },
  { field: "groupChat", headerName: "Group Chat", width: 130, headerClassName: "table-header" },
  {
    field: "createdAt", headerName: "Time", width: 250, headerClassName: "table-header",
    renderCell: (params) => <span style={{ color: "#5a607a", fontFamily: "'DM Mono',monospace", fontSize: 12 }}>{params.row.createdAt}</span>,
  },
];

const MessageManagement = () => {
  const { isLoading, data, error, isError } = useGetAdminMessagesQuery("", { pollingInterval: 5000 });
  useErrors([{ isError, error }]);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (data) {
      setRows(data.messages.map((i) => ({
        id: i._id,
        ...i,
        sender: { name: i.sender.name, avatar: transformImage(i.sender.avatar, 50) },
        chat: i.chatName || "—",
        groupChat: i.groupChat ? "Yes" : "No",
        createdAt: moment(i.createdAt).format("MMM D YYYY, h:mm a"),
      })));
    }
  }, [data]);

  return (
    <AdminLayout>
      {isLoading ? <LayoutLoaderAdmin /> : (
        <Table heading="All Messages" columns={columns} rows={rows} rowHeight={150} />
      )}
    </AdminLayout>
  );
};

export default MessageManagement;