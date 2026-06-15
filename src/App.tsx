/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useMemo } from "react";
import { quotesDatabase, Quote } from "./data/quotes";
import { playTempleBell } from "./utils/audio";
import ToastNotification, { ToastItem } from "./components/ToastNotification";
import QuoteDetails from "./components/QuoteDetails";
import SanskritiAnalytics from "./components/SanskritiAnalytics";
import SanskritiQuoteList from "./components/SanskritiQuoteList";
import {
  Bell,
  Clock,
  Settings,
  Sparkles,
  Volume2,
  Bookmark,
  Share2,
  Trash2,
  RotateCcw,
  Sun,
  Laptop,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function App() {
  // --- STATE SYSTEM ---
  const [currentQuote, setCurrentQuote] = useState<Quote>(quotesDatabase[0]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [viewedIds, setViewedIds] = useState<number[]>([]);
  
  // Delivery channel preference (All or single selected topic category)
  const [deliveryTopic, setDeliveryTopic] = useState<string>("All");

  // Dynamically extract all unique category channels
  const deliveryTopics = useMemo(() => {
    const list = new Set(quotesDatabase.map((q) => q.topic));
    return ["All", ...Array.from(list)];
  }, []);

  // Refs to prevent stale closures when called inside setInterval tick timers
  const deliveryTopicRef = useRef(deliveryTopic);
  const currentQuoteRef = useRef(currentQuote);

  useEffect(() => {
    deliveryTopicRef.current = deliveryTopic;
  }, [deliveryTopic]);

  useEffect(() => {
    currentQuoteRef.current = currentQuote;
  }, [currentQuote]);

  // Timer settings
  const [timerInterval, setTimerInterval] = useState<number>(5); // default 5
  const [timerUnit, setTimerUnit] = useState<"minutes" | "seconds">("minutes");
  const [loopActive, setLoopActive] = useState<boolean>(true);
  const [timeLeft, setTimeLeft] = useState<number>(300); // dynamic countdown ticker tracking
  
  // Browser standard notifications permission state
  const [notificationPermission, setNotificationPermission] = useState<string>("default");

  // Timer reference to clear on updates
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // --- INITIAL LOAD & SYNC ---
  useEffect(() => {
    // Read local storage settings
    const savedBookmarks = localStorage.getItem("sanskriti_bookmarks");
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }

    const savedViewed = localStorage.getItem("sanskriti_viewed");
    if (savedViewed) {
      setViewedIds(JSON.parse(savedViewed));
    } else {
      // Initialize with the first quote
      const initialViewed = [quotesDatabase[0].id];
      setViewedIds(initialViewed);
      localStorage.setItem("sanskriti_viewed", JSON.stringify(initialViewed));
    }

    // Check existing notification permission
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }

    // Set first quote randomly
    getRandomQuote(true);
  }, []);

  // --- BROWSERS NOTIFICATION PERMISSIONS ---
  const requestNotificationPermission = () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission().then((permission) => {
        setNotificationPermission(permission);
        
        // Show immediate custom confirmation toast
        triggerCustomToast(
          "System Status",
          permission === "granted"
            ? "Desktop notifications are fully enabled! You will receive scripture drops on schedule."
            : "Desktop permission denied. In-app glowing notifications will still display!"
        );
      });
    } else {
      alert("This browser does not support desktop push notifications.");
    }
  };

  // --- SCHEDULER ENGINE ---
  useEffect(() => {
    if (!loopActive) {
      setTimeLeft(0);
      return;
    }

    const totalSeconds = timerUnit === "minutes" ? timerInterval * 60 : timerInterval;
    setTimeLeft(totalSeconds);

    const ticker = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Trigger the scripture drop when timer counts down to 0
          triggerAutomaticQuoteDrop();
          return totalSeconds; // Reset to full interval
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(ticker);
    };
  }, [timerInterval, timerUnit, loopActive]);

  // --- CORE METHODS ---

  // Fetches a new random quote, optionally updates current display card.
  // It filters by the selected delivery channel topic, prevents immediate repetition,
  // and avoids selecting from the last 50 viewed quotes to ensure maximum variety.
  const getRandomQuote = (updateDisplay: boolean = false, activeTopic?: string, activeId?: number): Quote => {
    let candidates = quotesDatabase;
    
    // 1. Filter by active delivery topic channel if any
    const selectedChannel = activeTopic !== undefined ? activeTopic : deliveryTopicRef.current;
    if (selectedChannel && selectedChannel !== "All") {
      candidates = quotesDatabase.filter((q) => q.topic === selectedChannel);
    }
    
    // Safely check if we got any candidates after topic filter, if not fallback to all
    if (candidates.length === 0) {
      candidates = quotesDatabase;
    }

    // 2. Attempt to avoid repeating the active/given quote
    const targetId = activeId !== undefined ? activeId : (currentQuoteRef.current ? currentQuoteRef.current.id : undefined);
    if (targetId !== undefined && candidates.length > 1) {
      candidates = candidates.filter((q) => q.id !== targetId);
    }
    
    // 3. Also try to avoid the last 50 viewed quotes to maximize variety
    const recentSaved = localStorage.getItem("sanskriti_recent_history");
    const recentIds: number[] = recentSaved ? JSON.parse(recentSaved) : [];
    
    let filteredCandidates = candidates.filter((q) => !recentIds.includes(q.id));
    
    // Fallback if we filtered too many or if list is empty
    if (filteredCandidates.length === 0) {
      filteredCandidates = candidates;
    }
    
    const randomIndex = Math.floor(Math.random() * filteredCandidates.length);
    const selected = filteredCandidates[randomIndex];
    
    if (updateDisplay) {
      setCurrentQuote(selected);
      markAsViewed(selected.id);
      
      // Update recent history
      const updatedRecent = [selected.id, ...recentIds.filter(id => id !== selected.id).slice(0, 49)];
      localStorage.setItem("sanskriti_recent_history", JSON.stringify(updatedRecent));
    }
    return selected;
  };

  // Adds quote to read tracking log
  const markAsViewed = (id: number) => {
    setViewedIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      localStorage.setItem("sanskriti_viewed", JSON.stringify(updated));
      return updated;
    });
  };

  // Triggered automatically by timer interval
  const triggerAutomaticQuoteDrop = () => {
    const freshQuote = getRandomQuote(true); // updates screen text
    triggerActiveQuoteNotification(freshQuote);
  };

  // Dispenses a dual notification (Desktop alerts + In-app premium glowing toasts)
  const triggerActiveQuoteNotification = (quote: Quote) => {
    // 1. Play beautiful synthesized temple chime
    playTempleBell();

    // 2. Browser Desktop alert
    if (notificationPermission === "granted") {
      try {
        new Notification(`Sanskriti Drop: ${quote.topic}`, {
          body: quote.text,
          icon: "/favicon.ico",
          requireInteraction: false,
        });
      } catch (err) {
        console.warn("Desktop notification collapsed. Displaying in-app toast.", err);
      }
    }

    // 3. In-app glowing toast
    triggerCustomToast(quote.topic, quote.text);
  };

  // Helper to append a beautiful custom toast to state list
  const triggerCustomToast = (topic: string, text: string) => {
    const newToast: ToastItem = {
      id: Math.random().toString(36).substring(2, 9),
      topic,
      text,
      durationMs: 6000, // 6 seconds countdown matching standard html
    };
    setToasts((prev) => [newToast, ...prev]);
  };

  // Manual timer setting form handling
  const handleUpdateTimer = (interval: number, unit: "minutes" | "seconds") => {
    if (isNaN(interval) || interval < 1) {
      triggerCustomToast("Configuration Error", "Minimum timer interval limit is 1.");
      return;
    }
    setTimerInterval(interval);
    setTimerUnit(unit);
    
    // Reset timeLeft to new interval instantly
    const totalSecs = unit === "minutes" ? interval * 60 : interval;
    setTimeLeft(totalSecs);
    
    // Quick confirmation alert
    triggerCustomToast(
      "Configuration Updated",
      `Schedule updated! A random scripture quote will drop every ${interval} ${unit}.`
    );
    
    // Trigger immediate soft bell chime
    playTempleBell();
  };

  // Toggle favorites/bookmarking state
  const handleToggleBookmark = (quote: Quote) => {
    setBookmarks((prev) => {
      let updated: number[];
      if (prev.includes(quote.id)) {
        updated = prev.filter((id) => id !== quote.id);
        triggerCustomToast("Bookmark Removed", `Removed Quote #${quote.id} from your favorite folder.`);
      } else {
        updated = [...prev, quote.id];
        triggerCustomToast("Bookmark Added", `Saved Quote #${quote.id} directly to client storage.`);
      }
      localStorage.setItem("sanskriti_bookmarks", JSON.stringify(updated));
      return updated;
    });
  };

  // Reset entire read collection helper
  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to clear your unlocked reading statistic milestones?")) {
      setViewedIds([currentQuote.id]);
      localStorage.setItem("sanskriti_viewed", JSON.stringify([currentQuote.id]));
      triggerCustomToast("Progress Reset", "Unlocked scriptures tracker reset to start.");
    }
  };

  const handleSelectQuoteFromList = (quote: Quote) => {
    setCurrentQuote(quote);
    markAsViewed(quote.id);
    playTempleBell();
  };

  const formatTimeLeft = (sec: number): string => {
    if (sec <= 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] font-sans text-[#2D3748] relative transition-colors duration-300 pb-12">
      {/* Absolute Geometric Balance Background Ring Ornaments */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] border-[30px] border-orange-500/5 rounded-full pointer-events-none -z-10 translate-x-1/4 -translate-y-1/4" />
      <div className="absolute top-[600px] left-0 w-[300px] h-[300px] border-[20px] border-emerald-500/5 rounded-full pointer-events-none -z-10 -translate-x-1/4" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* --- HEADER BLOCK --- */}
        <header className="h-20 bg-white border border-gray-200 flex items-center justify-between px-6 sm:px-8 shrink-0 rounded-2xl mb-8 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/20">
              <span className="text-white font-bold text-xl">ॐ</span>
            </div>
            <div>
              <h1 className="font-bold text-lg sm:text-xl tracking-tight text-gray-800">
                KARMIK
              </h1>
              <p className="text-[11px] sm:text-xs text-gray-400 font-medium hidden sm:block">
                Sanskriti Quotes: 1000 Scripture Verses & Ancient Wisdom
              </p>
            </div>
          </div>

          <div className="hidden lg:flex gap-6 text-sm font-semibold tracking-wide text-gray-400">
            <span className="text-orange-600 border-b-2 border-orange-500 pb-1 px-1">Overview</span>
            <span className="hover:text-[#2D3748] transition-colors cursor-pointer px-1">Scriptures</span>
            <span className="hover:text-[#2D3748] transition-colors cursor-pointer px-1">Daily Goals</span>
            <span className="hover:text-[#2D3748] transition-colors cursor-pointer px-1">Community</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Action buttons */}
            <button
              onClick={() => {
                const q = getRandomQuote(true);
                triggerActiveQuoteNotification(q);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 shadow-sm shadow-orange-500/10 hover:shadow-md transition-all cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-white" />
              <span className="hidden xs:inline">Test Drop</span>
            </button>
            <button
              onClick={requestNotificationPermission}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                notificationPermission === "granted"
                  ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Bell className="w-4 h-4 text-orange-500 animate-pulse" />
              <span className="hidden xs:inline">
                {notificationPermission === "granted" ? "Alerts Active" : "Enable Alerts"}
              </span>
            </button>
          </div>
        </header>

        {/* --- GRID SYSTEM: BENTO PANEL --- */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 7-COLUMNS: MAIN CARD DISPLAY, CONTROLS AND SEARCH */}
          <section className="lg:col-span-7 space-y-6 flex flex-col justify-stretch">
            
            {/* Active Quote Card details */}
            <QuoteDetails
              quote={currentQuote}
              isBookmarked={bookmarks.includes(currentQuote.id)}
              onToggleBookmark={handleToggleBookmark}
              onRefreshQuote={() => getRandomQuote(true)}
              onPlayBell={playTempleBell}
            />

            {/* List and search quote container */}
            <SanskritiQuoteList
              quotes={quotesDatabase}
              bookmarks={bookmarks}
              onSelectQuote={handleSelectQuoteFromList}
              activeQuoteId={currentQuote.id}
            />
          </section>

          {/* RIGHT 5-COLUMNS: CONTROL WORKSTATION, SCHEDULER & STATS */}
          <section className="lg:col-span-5 space-y-6">
                       {/* Control workstation box */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm relative overflow-hidden">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <Settings className="w-5 h-5 text-orange-500" />
                <h3 className="font-sans text-sm font-bold text-gray-800 tracking-wider uppercase">
                  Scripture Delivery Station
                </h3>
              </div>

              {/* Loop Status Bar Indicator */}
              <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-gray-50 text-xs border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full inline-block ${loopActive ? "bg-orange-500 animate-pulse" : "bg-gray-300"}`} />
                  <span className="font-semibold text-gray-600">
                    Loop Status: {loopActive ? `Armed (Every ${timerInterval} ${timerUnit})` : "Deactivated"}
                  </span>
                </div>
                <button
                  onClick={() => setLoopActive(!loopActive)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    loopActive
                      ? "bg-orange-50 hover:bg-orange-100 text-orange-600"
                      : "bg-orange-500 hover:bg-orange-600 text-white"
                  }`}
                >
                  {loopActive ? "Stop loop" : "Turn On"}
                </button>
              </div>

              {/* Delivery Category Channel Selector */}
              <div className="mb-4 bg-orange-50/40 border border-orange-100/75 rounded-xl p-3.5 flex flex-col gap-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-orange-850 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                    Delivery Channel (Random pool)
                  </label>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-orange-500/10 text-orange-700 font-bold">
                    Active
                  </span>
                </div>
                <select
                  value={deliveryTopic}
                  onChange={(e) => {
                    const nextTopic = e.target.value;
                    setDeliveryTopic(nextTopic);
                    // Proactively load a fresh random quote from the new category channel selected
                    // so the user gets instant visual feedback of the random picker working!
                    getRandomQuote(true, nextTopic);
                    triggerCustomToast(
                      "Delivery Channel Locked",
                      `Quotes will now be selected randomly from the "${nextTopic === "All" ? "All Scripture & wisdom" : nextTopic}" channel.`
                    );
                  }}
                  className="w-full px-2.5 py-2 text-xs bg-white rounded-lg border border-gray-250 focus:outline-none focus:ring-1 focus:ring-orange-500 text-gray-700 font-sans cursor-pointer font-semibold shadow-inner"
                >
                  {deliveryTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic === "All" ? "🌌 All Channels (Full Randomization)" : `📖 ${topic} Channel`}
                    </option>
                  ))}
                </select>
                <p className="text-[9.5px] text-gray-400 leading-normal">
                  Locking a channel ensures that both timer-based automatic scripture drops and the manual "Randomize Quote" actions pick exclusively from that topic.
                </p>
              </div>

              {/* Ticker Countdown Info Section */}
              <div className="mb-5">
                {loopActive ? (
                  <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-4 flex flex-col gap-2.5 shadow-sm">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-600 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-orange-500 animate-spin-slow" />
                        Next repeated drop in:
                      </span>
                      <span className="font-mono text-xs font-black text-white bg-orange-500 px-2 sm:px-2.5 py-1 rounded-lg shadow-sm">
                        {formatTimeLeft(timeLeft)}
                      </span>
                    </div>
                    {/* Linear Progress Bar */}
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-orange-400 to-orange-600 h-full rounded-full transition-all duration-1000 ease-linear"
                        style={{
                          width: `${
                            (() => {
                              const totalSecs = timerUnit === "minutes" ? timerInterval * 60 : timerInterval;
                              if (totalSecs <= 0) return 100;
                              const pct = ((totalSecs - timeLeft) / totalSecs) * 100;
                              return Math.min(100, Math.max(0, pct));
                            })()
                          }%`
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 leading-normal">
                      Chimes serene temple bell & automatically drops a fresh random scripture or motivation verse when time runs out.
                    </p>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-100 border-dashed rounded-xl p-4 text-center text-xs text-gray-400 flex flex-col items-center gap-1">
                    <Clock className="w-5 h-5 text-gray-300" />
                    <span>Repeated automatic drops are currently paused.</span>
                  </div>
                )}
              </div>

              {/* Timer Schedule Updater Form */}
              <div className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Set Custom Drop Interval
                  </label>
                  <p className="text-xs text-gray-500">
                    Configure a custom time limit for automated repeated drops.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Digital value indicator */}
                  <input
                    type="number"
                    min="1"
                    defaultValue={timerInterval}
                    id="schedule-time-input"
                    className="w-16 px-2.5 py-2 text-sm text-center bg-gray-50 rounded-xl border border-gray-200 font-mono focus:outline-none focus:ring-1 focus:ring-orange-500 text-gray-800"
                  />

                  {/* Seconds / Minutes selector toggle */}
                  <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200/50">
                    <button
                      type="button"
                      onClick={() => setTimerUnit("minutes")}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold select-none cursor-pointer ${
                        timerUnit === "minutes"
                          ? "bg-white shadow-sm text-orange-600"
                          : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      Mins
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimerUnit("seconds")}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold select-none cursor-pointer ${
                        timerUnit === "seconds"
                          ? "bg-white shadow-sm text-orange-600"
                          : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      Secs
                    </button>
                  </div>

                  {/* Apply Trigger */}
                  <button
                    onClick={() => {
                      const inputEl = document.getElementById("schedule-time-input") as HTMLInputElement;
                      if (inputEl) {
                        const val = parseInt(inputEl.value);
                        handleUpdateTimer(val, timerUnit);
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs text-center transition-all cursor-pointer shadow-sm shadow-orange-500/10"
                  >
                    Apply Custom
                  </button>
                </div>

                {/* Quick Interval presets */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                    Quick Repeating Presets
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { label: "10s", val: 10, unit: "seconds" as const },
                      { label: "30s", val: 30, unit: "seconds" as const },
                      { label: "1 m", val: 1, unit: "minutes" as const },
                      { label: "5 m", val: 5, unit: "minutes" as const },
                      { label: "15 m", val: 15, unit: "minutes" as const },
                      { label: "30 m", val: 30, unit: "minutes" as const },
                      { label: "1 hr", val: 60, unit: "minutes" as const },
                      { label: "4 hr", val: 240, unit: "minutes" as const },
                    ].map((preset) => {
                      const isSelected = timerInterval === preset.val && timerUnit === preset.unit;
                      return (
                        <button
                          key={`${preset.val}-${preset.unit}`}
                          type="button"
                          onClick={() => {
                            setLoopActive(true);
                            handleUpdateTimer(preset.val, preset.unit);
                          }}
                          className={`px-1 py-1.5 rounded-lg text-[11px] font-bold text-center border transition-all cursor-pointer ${
                            isSelected && loopActive
                              ? "bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-500/15"
                              : "bg-gray-50 border-gray-250 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Status footer caption */}
              <div className="mt-4 pt-3.5 border-t border-dashed border-gray-250 flex items-center gap-2 text-[10.5px] text-gray-400">
                <Clock className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                <span>Preset intervals save to device & schedule alert chimes repeatedly.</span>
              </div>
            </div>

            {/* Analytics unlocked count progress gauges */}
            <SanskritiAnalytics
              viewedIds={viewedIds}
              quotes={quotesDatabase}
              onResetProgress={handleResetProgress}
            />
          </section>
        </main>
      </div>

      {/* --- FLOATING PREMIUM TOAST NOTIFIER ENGINE --- */}
      <ToastNotification toasts={toasts} removeToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  );
}
