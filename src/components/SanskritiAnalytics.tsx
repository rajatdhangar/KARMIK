import { Quote } from "../data/quotes";
import { Sparkles, Trophy, BookOpen, CheckCircle, RotateCcw } from "lucide-react";

interface SanskritiAnalyticsProps {
  viewedIds: number[];
  quotes: Quote[];
  onResetProgress: () => void;
}

export default function SanskritiAnalytics({ viewedIds, quotes, onResetProgress }: SanskritiAnalyticsProps) {
  // Count by topic
  const topics = [
    "Bhagavad Gita",
    "Ramayan",
    "Mahabharat",
    "Human Life",
    "Characteristics",
    "Study",
    "Motivation",
    "Sanatan & Shastra",
    "Daily Mindset",
    "Relationships",
  ];

  const totalQuotes = quotes.length;
  const totalViewed = viewedIds.length;
  const totalPercentage = totalQuotes > 0 ? Math.round((totalViewed / totalQuotes) * 100) : 0;

  // Calculate counts per topic
  const stats = topics.map((topic) => {
    const topicQuotes = quotes.filter((q) => q.topic === topic);
    const topicQuotesCount = topicQuotes.length;
    const viewedInTopicCount = topicQuotes.filter((q) => viewedIds.includes(q.id)).length;
    const percentage = topicQuotesCount > 0 ? Math.round((viewedInTopicCount / topicQuotesCount) * 100) : 0;

    return {
      topic,
      total: topicQuotesCount,
      viewed: viewedInTopicCount,
      percentage,
    };
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-orange-500 rounded-full" />
          <h3 className="font-sans text-sm font-bold text-gray-800 tracking-wider uppercase">
            Wisdom Tracker
          </h3>
        </div>
        {totalViewed > 0 && (
          <button
            onClick={onResetProgress}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 px-2 py-1.5 rounded-lg border border-gray-200 transition-all cursor-pointer font-semibold"
            title="Reset Progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        )}
      </div>

      {/* Global summary card */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-center">
          <span className="block text-[10px] uppercase tracking-widest text-orange-600 font-bold mb-1">
            Unlocked
          </span>
          <span className="text-xl sm:text-2xl font-black text-orange-600">
            {totalPercentage}%
          </span>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
          <span className="block text-[10px] uppercase tracking-widest text-emerald-600 font-bold mb-1">
            Read
          </span>
          <span className="text-xl sm:text-2xl font-black text-emerald-600">
            {totalViewed}
          </span>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
          <span className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">
            Total Library
          </span>
          <span className="text-xl sm:text-2xl font-black text-gray-700">
            {totalQuotes}
          </span>
        </div>
      </div>

      {/* Progress per Category */}
      <div className="space-y-3.5 max-h-[310px] overflow-y-auto pr-1">
        {stats.map((stat) => {
          let progressBgClass = "bg-[#ff9933]";
          const lower = stat.topic.toLowerCase();
          if (lower.includes("motivation") || lower.includes("study")) {
            progressBgClass = "bg-[#138808]";
          } else if (!lower.includes("gita") && !lower.includes("ramayan") && !lower.includes("mahabharat") && !lower.includes("sanatan")) {
            progressBgClass = "bg-blue-500";
          }

          return (
            <div key={stat.topic} className="group">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-gray-700 group-hover:text-orange-500 transition-colors">
                  {stat.topic}
                </span>
                <span className="text-gray-400 font-mono text-[11px]">
                  {stat.viewed}/{stat.total} ({stat.percentage}% )
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progressBgClass}`}
                  style={{ width: `${stat.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
