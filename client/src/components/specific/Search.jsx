import { useInputValidation } from "6pp";
import { Dialog } from "@mui/material";
import { useEffect, useState } from "react";
import { IoIosSearch } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { useAsyncMutation } from "../../hooks/hook";
import { useLazySearchUserQuery, useSendFriendRequestMutation } from "../../redux/api/api";
import { setIsSearch } from "../../redux/reducer/misc";
import UserItem from "../shared/UserItem";

const Search = () => {
  const dispatch = useDispatch();
  const { isSearch } = useSelector((state) => state.misc);
  const [searchUser] = useLazySearchUserQuery();
  const [sendFriendRequest, isLoadingSendFriendRequest] = useAsyncMutation(useSendFriendRequestMutation);
  const search = useInputValidation("");
  const [users, setUsers] = useState([]);

  const addFriendHandler = async (id) => {
    await sendFriendRequest("Sending friend request...", { receiverId: id });
  };

  const searchCloseHandler = () => dispatch(setIsSearch(false));

  useEffect(() => {
    const timeOutId = setTimeout(async () => {
      try {
        const { data } = await searchUser(search.value);
        setUsers(data.users);
      } catch (e){
        console.log(e);
      }
    }, 1000);
    return () => clearTimeout(timeOutId);
  }, [search.value]);

  return (
    <Dialog
      open={isSearch}
      onClose={searchCloseHandler}
      PaperProps={{
        style: {
          background: '#13161e', border: '1px solid #1e2330',
          borderRadius: 20, minWidth: 340, width: '100%', maxWidth: 420, padding: 0,
        },
      }}
    >
      <div style={{ padding: '20px 20px 16px' }}>

        <div style={{ marginBottom: 16 }}>
          <h2 style={{ color: '#e8eaf0', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, margin: 0 }}>
            Find People
          </h2>
          <p style={{ color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 12, marginTop: 4 }}>
            Search by name or username
          </p>
        </div>

        <div style={{ position: 'relative', marginBottom: 16 }}>
          <IoIosSearch style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
            color: '#5a607a', fontSize: 18, pointerEvents: 'none',
          }} />
          <input
            value={search.value}
            onChange={search.changeHandler}
            placeholder="Search…"
            autoFocus
            style={{
              width: '100%', background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: '10px 14px 10px 38px',
              color: '#e8eaf0', fontSize: 14, outline: 'none',
              fontFamily: "'DM Mono', monospace", boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#63dcbe'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
        </div>

       
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 4,
          maxHeight: 320, overflowY: 'auto',
        }}>
          {users.length > 0 ? (
            users.map((i) => (
              <UserItem
                user={i} key={i._id}
                handler={addFriendHandler}
                handlerIsLoading={isLoadingSendFriendRequest}
              />
            ))
          ) : search.value ? (
            <p style={{ textAlign: 'center', color: '#5a607a', fontFamily: "'DM Mono', monospace", fontSize: 13, padding: '20px 0' }}>
              No users found
            </p>
          ) : (
            <p style={{ textAlign: 'center', color: '#3a3f52', fontFamily: "'DM Mono', monospace", fontSize: 13, padding: '20px 0' }}>
              Type to search
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default Search;