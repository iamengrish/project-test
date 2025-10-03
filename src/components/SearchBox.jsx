// src/components/SearchBox.jsx
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

const SearchBox = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const timer = useRef(null);

  // ค้นหาเมื่อ query เปลี่ยน (debounce)
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id, title, description, image_url")
        .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
        .limit(5);

      if (!error) setResults(data || []);
      setLoading(false);
    }, 300);
  }, [query]);

  const goToCourse = (id) => {
    setShowSearch(false);
    setQuery("");
    setResults([]);
    nav(`/course/${id}`);
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {showSearch ? (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "220px" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center bg-white rounded-full px-3 py-1 overflow-hidden text-bs relative"
          >
            <input
              type="text"
              placeholder="Search courses..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="rounded px-2 py-1 text-black w-full focus:outline-none"
            />
            <button onClick={() => setShowSearch(false)}>
              <X className="text-black" />
            </button>

            {/* Dropdown Results */}
            {query && (
              <div className="absolute top-12 left-0 w-72 bg-[#1E1E1E] border border-nav rounded-lg shadow-lg z-50">
                {loading && (
                  <div className="px-3 py-2 text-sm text-white/70">
                    Searching…
                  </div>
                )}
                {!loading && results.length === 0 && (
                  <div className="px-3 py-2 text-sm text-white/70">
                    No results
                  </div>
                )}
                {!loading &&
                  results.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => goToCourse(c.id)}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-white/10"
                    >
                      <img
                        src={c.image_url || "/fallback.jpg"}
                        alt=""
                        className="h-8 w-12 object-cover rounded"
                      />
                      <div>
                        <div className="text-sm text-white">{c.title}</div>
                        <div className="text-xs text-white/60 line-clamp-1">
                          {c.description || "-"}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </motion.div>
        ) : (
          <button
            className="text-lg text-title hover:scale-[1.05] border-2 border-title rounded-full p-2 duration-500"
            onClick={() => setShowSearch(true)}
          >
            <Search size={16} />
          </button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBox;
