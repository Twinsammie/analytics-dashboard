import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";

/*
  MessageDetailModal
  - Opens message details and allows marking read/unread
  - onChanged callback fires after any change so parent can refresh state
*/

const MessageDetailModal = ({ messageId, onClose, onChanged }) => {
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const all = await api.fetchMessages();
      if (!mounted) return;
      const found = all.find((m) => m.id === messageId) || null;
      setMsg(found);
      setLoading(false);
    };
    if (messageId) load();
    return () => (mounted = false);
  }, [messageId]);

  if (!messageId) return null;

  if (loading || !msg) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div
          className="absolute inset-0 bg-black opacity-30"
          onClick={onClose}
        ></div>
        <div className="bg-white rounded-lg shadow-lg z-10 max-w-md w-full p-6">
          Loading...
        </div>
      </div>
    );
  }

  const toggleRead = async () => {
    if (msg.read) await api.markMessageUnread(msg.id);
    else await api.markMessageRead(msg.id);
    onChanged && onChanged();
    const all = await api.fetchMessages();
    setMsg(all.find((m) => m.id === msg.id) || null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black opacity-30"
        onClick={onClose}
      ></div>
      <div className="bg-white rounded-lg shadow-lg z-10 max-w-2xl w-full p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">{msg.title}</h3>
            <p className="text-xs text-gray-400">{msg.date}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleRead}
              className="px-3 py-1 bg-gray-100 rounded-md text-sm"
            >
              {msg.read ? "Mark as unread" : "Mark as read"}
            </button>
            <button onClick={onClose} className="px-3 py-1 rounded-md border">
              Close
            </button>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-700">{msg.body}</div>
      </div>
    </div>
  );
};

export default MessageDetailModal;
