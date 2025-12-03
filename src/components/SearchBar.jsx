import React, { useEffect, useRef, useState } from "react";
import { buildIndex, queryIndex } from "../utils/searchIndex";
import { ShoppingCart, Package, Users, MessageSquare } from "lucide-react";

/*
  SearchBar
  - Debounced suggestions
  - Clicking a suggestion dispatches window CustomEvent 'navigate-to' with detail { page, id, type, ... }
  - Shows an icon per suggestion type for better discoverability
*/

export default function SearchBar({ placeholder = "Search everything..." }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const mounted = useRef(false);
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    mounted.current = true;
    // build index once on mount
    buildIndex();
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (!query.trim()) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    timeoutRef.current = setTimeout(() => {
      const res = queryIndex(query, 8);
      if (!mounted.current) return;
      setSuggestions(res);
      setActive(0);
      setOpen(res.length > 0);
    }, 180);

    return () => clearTimeout(timeoutRef.current);
  }, [query]);

  const handleKey = (e) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (suggestions[active]) select(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const ICON_MAP = {
    order: ShoppingCart,
    product: Package,
    customer: Users,
    message: MessageSquare,
  };

  const COLOR_MAP = {
    order: "text-blue-600",
    product: "text-purple-600",
    customer: "text-green-600",
    message: "text-gray-600",
  };

  const select = (item) => {
    // dispatch navigation event (composed + bubbles so App can intercept)
    const ev = new CustomEvent("navigate-to", {
      detail: item,
      bubbles: true,
      composed: true,
    });
    window.dispatchEvent(ev);

    // cleanup
    setOpen(false);
    setQuery("");
    setSuggestions([]);
    // return focus for keyboard users
    if (inputRef.current) inputRef.current.blur();
  };

  return (
    <div className="relative w-full max-w-xl">
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKey}
        placeholder={placeholder}
        className="w-full px-4 py-2 rounded-md border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 theme-transition"
        aria-label="Site search"
      />
      {open && suggestions.length > 0 && (
        <div className="absolute z-40 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden">
          {suggestions.map((s, i) => {
            const Icon = ICON_MAP[s.type] || Package;
            const color = COLOR_MAP[s.type] || "text-gray-600";
            return (
              <button
                key={`${s.type}-${s.id}`}
                onMouseDown={(e) => {
                  // prevent blur before click
                  e.preventDefault();
                  select(s);
                }}
                className={`w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-3 ${
                  i === active ? "bg-gray-100" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 flex items-center justify-center rounded-md bg-gray-100 dark:bg-gray-700`}
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>

                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {s.title}
                  </div>
                  <div className="text-xs text-gray-500">{s.subtitle}</div>
                </div>

                <div className="text-xs text-gray-400">{s.type}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
