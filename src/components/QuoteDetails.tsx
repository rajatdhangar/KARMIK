import { motion } from "motion/react";
import { Quote } from "../data/quotes";
import { Copy, Sparkles, BookMarked, Bookmark, RefreshCw, Volume2, Share2, Star } from "lucide-react";
import { useState } from "react";

interface QuoteDetailsProps {
  quote: Quote;
  isBookmarked: boolean;
  onToggleBookmark: (quote: Quote) => void;
  onRefreshQuote: () => void;
  onPlayBell: () => void;
}

export default function QuoteDetails({
  quote,
  isBookmarked,
  onToggleBookmark,
  onRefreshQuote,
  onPlayBell,
}: QuoteDetailsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`[${quote.topic}] "${quote.text}"`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Select theme color decoration based on topic
  const topicLower = quote.topic.toLowerCase();
  let themeBadge = "bg-white/15 text-white border-white/20";
  let ringGlow = "shadow-lg shadow-orange-500/10";
  let lineAccent = "bg-white/35";

  if (topicLower.includes("gita") || topicLower.includes("ramayan") || topicLower.includes("mahabharat") || topicLower.includes("sanatan")) {
    themeBadge = "bg-white/15 text-white border-white/20";
    ringGlow = "shadow-lg shadow-orange-500/10";
    lineAccent = "bg-white/35";
  } else if (topicLower.includes("motivation") || topicLower.includes("study")) {
    themeBadge = "bg-white/15 text-white border-white/20";
    ringGlow = "shadow-lg shadow-orange-500/10";
    lineAccent = "bg-white/35";
  } else {
    themeBadge = "bg-white/15 text-white border-white/20";
    ringGlow = "shadow-lg shadow-orange-500/10";
    lineAccent = "bg-white/35";
  }

  return (
    <motion.div
      key={quote.id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 sm:p-8 text-white ${ringGlow}`}
    >
      {/* Absolute Geometric Balance mandala outline */}
      <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
        <div className="w-56 h-56 sm:w-64 sm:h-64 border-[16px] sm:border-[20px] border-white rounded-full" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider border ${themeBadge} flex items-center gap-1.5`}>
            <Sparkles className="w-3.5 h-3.5 text-orange-250 animate-pulse" />
            {quote.topic}
          </span>
          <span className="text-xs text-orange-200 font-mono">
            ID: #{quote.id}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Temple Bell sound trigger */}
          <button
            onClick={onPlayBell}
            title="Listen to Serene Temple bell tone"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-orange-250 animate-bounce-slow" />
            <span className="hidden xs:inline">Chime bell</span>
          </button>

          {/* Bookmark toggle */}
          <button
            onClick={() => onToggleBookmark(quote)}
            title={isBookmarked ? "Remove Bookmark" : "Save to Favorites"}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors cursor-pointer"
          >
            {isBookmarked ? (
              <Star className="w-5 h-5 fill-white text-white animate-scale-up" />
            ) : (
              <Bookmark className="w-5 h-5 text-orange-200 hover:text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Main Quote Content with decorative line */}
      <div className={`relative pl-4 sm:pl-6 border-l-4 ${lineAccent} min-h-[110px] flex items-center relative z-10`}>
        <p className="text-lg sm:text-xl md:text-2xl font-serif text-white leading-relaxed tracking-wide italic font-medium">
          “{quote.text}”
        </p>
      </div>

      {/* Action Tray */}
      <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
          >
            <Copy className="w-4 h-4 text-orange-200" />
            {copied ? "Copied!" : "Copy Quote"}
          </button>

          {/* Share notification/Simulation */}
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `Sanskriti Wisdom | [${quote.topic}]`,
                  text: quote.text,
                }).catch(() => {});
              } else {
                handleCopy();
              }
            }}
            className="flex items-center justify-center p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
            title="Share Quote"
          >
            <Share2 className="w-4 h-4 text-orange-250" />
          </button>
        </div>

        {/* Load next random quote */}
        <button
          onClick={onRefreshQuote}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-orange-600 bg-white hover:bg-orange-50 hover:text-orange-700 shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Randomize Quote
        </button>
      </div>
    </motion.div>
  );
}
