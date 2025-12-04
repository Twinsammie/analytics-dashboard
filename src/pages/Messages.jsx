import React, { useEffect, useState } from "react";

// Mock Toast Hook
const useToast = () => ({
  add: (message, options) => console.log(message, options),
});

// Mock API with persistent state
let messagesData = [
  {
    id: 1,
    title: "Welcome to AdminPro",
    body: "Thank you for choosing our platform. We're excited to have you on board!",
    date: "2 hours ago",
    read: false,
  },
  {
    id: 2,
    title: "New Feature Available",
    body: "Check out our latest analytics dashboard with real-time insights and advanced reporting capabilities.",
    date: "5 hours ago",
    read: false,
  },
  {
    id: 3,
    title: "System Maintenance",
    body: "Scheduled maintenance will occur on Sunday at 2 AM EST. Expected downtime: 30 minutes.",
    date: "1 day ago",
    read: true,
  },
  {
    id: 4,
    title: "Payment Received",
    body: "Your payment of $299.00 has been processed successfully. Invoice #12345",
    date: "2 days ago",
    read: true,
  },
  {
    id: 5,
    title: "Security Update",
    body: "We've updated our security protocols. Please review the changes in your account settings.",
    date: "3 days ago",
    read: false,
  },
];

const mockApi = {
  fetchMessages: async () => [...messagesData],
  fetchUnreadMessagesCount: async () =>
    messagesData.filter((m) => !m.read).length,
  markMessageRead: async (id) => {
    const msg = messagesData.find((m) => m.id === id);
    if (msg) msg.read = true;
  },
  markMessageUnread: async (id) => {
    const msg = messagesData.find((m) => m.id === id);
    if (msg) msg.read = false;
  },
  markAllMessagesRead: async () => {
    messagesData.forEach((m) => (m.read = true));
  },
};

const MessageRow = ({ msg, onOpen, onToggleRead }) => (
  <div
    className="p-3 md:p-4 border-b last:border-0 flex items-start gap-3 md:gap-4 hover:bg-gray-50 cursor-pointer"
    onClick={() => onOpen(msg.id)}
  >
    <div className="flex-shrink-0">
      <div
        className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-full mt-1 ${
          msg.read ? "bg-gray-300" : "bg-blue-600"
        }`}
      ></div>
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <h4
          className={`font-semibold text-sm md:text-base truncate ${
            msg.read ? "text-gray-500" : "text-gray-900"
          }`}
        >
          {msg.title}
        </h4>
        <span className="text-xs text-gray-400 flex-shrink-0 whitespace-nowrap">
          {msg.date}
        </span>
      </div>
      <p className="text-xs md:text-sm text-gray-600 mt-1 line-clamp-2 break-words">
        {msg.body}
      </p>
      <div className="mt-2 md:mt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleRead(msg.id, !msg.read);
          }}
          className="text-xs md:text-sm text-blue-600 hover:underline"
        >
          {msg.read ? "Mark as unread" : "Mark as read"}
        </button>
      </div>
    </div>
  </div>
);

const MessageDetailModal = ({ messageId, onClose, onChanged }) => {
  const message = messagesData.find((m) => m.id === messageId);

  if (!message) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg md:rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 break-words">
                {message.title}
              </h3>
              <p className="text-xs md:text-sm text-gray-500 mt-1">
                {message.date}
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
        <div className="p-4 md:p-6">
          <p className="text-sm md:text-base text-gray-700 break-words leading-relaxed">
            {message.body}
          </p>
        </div>
        <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Messages = ({ setUnreadMessagesCount }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const msgs = await mockApi.fetchMessages();
    setMessages(msgs);
    setLoading(false);
    const count = await mockApi.fetchUnreadMessagesCount();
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
  }, []);

  const toggleRead = async (id, willRead) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: willRead } : m))
    );
    if (willRead) {
      await mockApi.markMessageRead(id);
      toast.add("Message marked as read", { type: "info" });
    } else {
      await mockApi.markMessageUnread(id);
      toast.add("Message marked as unread", { type: "info" });
    }
    const count = await mockApi.fetchUnreadMessagesCount();
    setUnreadMessagesCount && setUnreadMessagesCount(count);
    const updated = await mockApi.fetchMessages();
    setMessages(updated);
  };

  const markAllRead = async () => {
    await mockApi.markAllMessagesRead();
    await load();
    toast.add("All messages marked as read", { type: "info" });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Messages
          </h2>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
          <p className="text-sm md:text-base text-gray-600">
            Loading messages...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Messages
          </h2>
          <button
            onClick={markAllRead}
            className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-md whitespace-nowrap flex-shrink-0"
          >
            Mark all read
          </button>
        </div>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="bg-white rounded-lg md:rounded-xl border border-gray-200 divide-y max-w-4xl mx-auto">
          {messages.length === 0 ? (
            <div className="p-4 md:p-6 text-sm md:text-base text-gray-500 text-center">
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
