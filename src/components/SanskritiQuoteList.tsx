import { useState, useMemo } from "react";
import { Quote } from "../data/quotes";
import { Search, Filter, Star, Heart, ArrowRight, Sparkles, BookOpen } from "lucide-react";

interface SanskritiQuoteListProps {
  quotes: Quote[];
  bookmarks: number[];
  onSelectQuote: (quote: Quote) => void;
  activeQuoteId: number;
}

export default function SanskritiQuoteList({
  quotes,
  bookmarks,
  onSelectQuote,
  activeQuoteId,
}: SanskritiQuoteListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // Small count per view to keep visual footprint clean

  const topics = useMemo(() => {
    const list = new Set(quotes.map((q) => q.topic));
    return ["All", ...Array.from(list)];
  }, [quotes]);

  // Filter quotes based on parameters
  const filteredQuotes = useMemo(() => {
    return quotes.filter((quote) => {
      const matchesSearch = quote.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.topic.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTopic = selectedTopic === "All" || quote.topic === selectedTopic;
      const matchesBookmark = !showBookmarksOnly || bookmarks.includes(quote.id);

      return matchesSearch && matchesTopic && matchesBookmark;
    });
  }, [quotes, searchQuery, selectedTopic, showBookmarksOnly, bookmarks]);

  // Reset page when queries change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTopic, showBookmarksOnly]);

  const totalPages = Math.ceil(filteredQuotes.length / itemsPerPage) || 1;
  const paginatedQuotes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredQuotes.slice(start, start + itemsPerPage);
  }, [filteredQuotes, currentPage]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col h-full min-h-[500px]">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-orange-500" />
        <h3 className="font-sans text-sm font-bold text-gray-800 tracking-wider uppercase">
          Scripture quote library ({filteredQuotes.length} found)
        </h3>
      </div>

      {/* Search and Filters Segment */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
        {/* Search bar */}
        <div className="relative md:col-span-6">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search keywords (e.g. krodh, karm, sukh, dukh)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-gray-800 transition-all placeholder:text-gray-400 font-sans"
          />
        </div>

        {/* Dropdown topic filter */}
        <div className="relative md:col-span-3">
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-gray-700 transition-all font-sans cursor-pointer"
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Topics" : t}
              </option>
            ))}
          </select>
        </div>

        {/* Toggle Bookmarks Trigger */}
        <button
          onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
          className={`md:col-span-3 flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-xl border transition-all cursor-pointer ${
            showBookmarksOnly
              ? "bg-orange-500 text-white border-orange-500 shadow-sm"
              : "bg-white text-gray-700 border-gray-250 hover:bg-gray-55"
          }`}
        >
          <Star className={`w-4 h-4 ${showBookmarksOnly ? "fill-white text-white" : "text-orange-500"}`} />
          <span>Saved Only</span>
          {bookmarks.length > 0 && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold font-mono ${
              showBookmarksOnly ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600"
            }`}>
              {bookmarks.length}
            </span>
          )}
        </button>
      </div>

      {/* Main listing panel */}
      <div className="flex-1 space-y-2 max-h-[360px] overflow-y-auto pr-1">
        {paginatedQuotes.length > 0 ? (
          paginatedQuotes.map((quote) => {
            const isActive = activeQuoteId === quote.id;
            const isBookmarked = bookmarks.includes(quote.id);

            let borderHover = "hover:border-orange-300";
            let tagColor = "bg-orange-50 text-orange-600";
            
            const lower = quote.topic.toLowerCase();
            if (lower.includes("motivation") || lower.includes("study")) {
              borderHover = "hover:border-emerald-300";
              tagColor = "bg-emerald-50 text-emerald-600";
            } else if (!lower.includes("gita") && !lower.includes("ramayan") && !lower.includes("mahabharat") && !lower.includes("sanatan")) {
              borderHover = "hover:border-blue-300";
              tagColor = "bg-blue-50 text-blue-600";
            }

            return (
              <div
                key={quote.id}
                onClick={() => onSelectQuote(quote)}
                className={`group flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-200 text-left cursor-pointer ${
                  isActive
                    ? "bg-orange-500/10 border-orange-500 shadow-sm"
                    : "bg-white border-gray-100 " + borderHover
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${tagColor}`}>
                      {quote.topic}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      #{quote.id}
                    </span>
                    {isBookmarked && (
                      <Star className="w-3 h-3 fill-orange-400 text-orange-500" />
                    )}
                  </div>
                  <p className="text-gray-600 text-xs sm:text-sm font-medium line-clamp-2 leading-relaxed">
                    {quote.text}
                  </p>
                </div>
                <div className="flex items-center self-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-orange-550 translate-x-[-4px] group-hover:translate-x-0 transition-transform" />
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 flex flex-col items-center justify-center border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
            <Sparkles className="w-8 h-8 text-gray-300 mb-2 animate-pulse" />
            <p className="text-sm font-medium text-gray-500">
              No matching quotes found in library.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedTopic("All");
                setShowBookmarksOnly(false);
              }}
              className="mt-3 text-xs text-orange-500 hover:text-orange-600 font-bold underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Pagination Tray */}
      {totalPages > 1 && (
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
          <span className="text-gray-400 font-mono">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 font-semibold cursor-pointer select-none text-gray-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 font-semibold cursor-pointer select-none text-gray-600"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
