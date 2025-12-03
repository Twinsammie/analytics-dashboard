import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";
import MessageDetailModal from "../components/MessageDetailModal";
import { useToast } from "../components/Toast";

/* same as earlier Messages.jsx but with a listener for navigate-to events so search can open messages directly */

const MessageRow = ({ msg, onOpen, onToggleRead }) => (
  <div
    className="p-4 border-b last:border-0 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer"
    onClick={() => onOpen(msg.id)}
  >
    <div>
      <div
        className={`w-3 h-3 rounded-full mt-1 ${
          msg.read ? "bg-gray-300" : "bg-blue-600"
        }`}
      ></div>
    </div>
    <div className="flex-1">
      <div className="flex items-center justify-between">
        <h4
          className={`font-semibold ${
            msg.read ? "text-gray-500" : "text-gray-900 dark:text-gray-100"
          }`}
        >
          {msg.title}
        </h4>
        <span className="text-xs text-gray-400">{msg.date}</span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 truncate">
        {msg.body}
      </p>
      <div className="mt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleRead(msg.id, !msg.read);
          }}
          className="text-sm text-blue-600 mr-3"
        >
          {msg.read ? "Mark as unread" : "Mark as read"}
        </button>
      </div>
    </div>
  </div>
);

const Messages = ({ setUnreadMessagesCount }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const msgs = await api.fetchMessages();
    setMessages(msgs);
    setLoading(false);
    const count = await api.fetchUnreadMessagesCount();
    setUnreadMessagesCount && setUnreadMessagesCount(count);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await load();
    };
    init();

    const handler = (e) => {
      const d = e.detail || {};
      if (d.page === "messages" && d.id) {
        setOpenId(d.id);
      }
    };
    window.addEventListener("navigate-to", handler);

    return () => {
      mounted = false;
      window.removeEventListener("navigate-to", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRead = async (id, willRead) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: willRead } : m))
    );
    if (willRead) {
      await api.markMessageRead(id);
      toast.add("Message marked as read", { type: "info" });
    } else {
      await api.markMessageUnread(id);
      toast.add("Message marked as unread", { type: "info" });
    }
    const count = await api.fetchUnreadMessagesCount();
    setUnreadMessagesCount && setUnreadMessagesCount(count);
    const updated = await api.fetchMessages();
    setMessages(updated);
  };

  const markAllRead = async () => {
    await api.markAllMessagesRead();
    await load();
    toast.add("All messages marked as read", { type: "info" });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4 theme-transition">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Messages
          </h2>
        </header>
        <main className="p-8">Loading messages...</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4 theme-transition">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Messages
          </h2>
          <div>
            <button
              onClick={markAllRead}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-md"
            >
              Mark all read
            </button>
          </div>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y">
          {messages.length === 0 ? (
            <div className="p-6 text-gray-500 dark:text-gray-400">
              No messages
            </div>
          ) : (
            messages.map((m) => (
              <MessageRow
                key={m.id}
                msg={m}
                onOpen={(id) => setOpenId(id)}
                onToggleRead={toggleRead}
              />
            ))
          )}
        </div>
      </main>

      {openId && (
        <MessageDetailModal
          messageId={openId}
          onClose={() => {
            setOpenId(null);
            load();
          }}
          onChanged={() => {
            toast.add("Message updated", { type: "info" });
            load();
          }}
        />
      )}
    </div>
  );
};

export default Messages;
