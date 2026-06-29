import React, { useState, useEffect, useRef } from "react";
import { AppState, ChatMessage, ChatSession, UserProfile } from "./types";
import { 
  Send, Paperclip, Mic, MicOff, Search, Trash2, Edit3, Pin, 
  ArrowLeft, Sparkles, MessageSquare, Plus, Check, Play, Pause, AlertCircle, FileText, Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AmoraAIProps {
  user: UserProfile | null;
  language: "ar" | "en";
  theme: "light" | "dark";
  onBack: () => void;
}

export default function AmoraAI({ user, language, theme, onBack }: AmoraAIProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [responseLength, setResponseLength] = useState<"short" | "medium" | "detailed">("medium");
  const [isThinking, setIsThinking] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [pinnedSessions, setPinnedSessions] = useState<string[]>([]);
  
  // File uploads state
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: string; base64?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chats from LocalStorage
  useEffect(() => {
    const savedChats = localStorage.getItem("alaa_chats");
    const savedPins = localStorage.getItem("alaa_chats_pins");
    
    let parsedSessions: ChatSession[] = [];
    if (savedChats) {
      try {
        parsedSessions = JSON.parse(savedChats);
      } catch (e) {
        parsedSessions = [];
      }
    }

    if (savedPins) {
      try {
        setPinnedSessions(JSON.parse(savedPins));
      } catch (e) {}
    }

    if (parsedSessions.length === 0) {
      // First default greeting session
      const defaultId = "chat-" + Date.now();
      const defaultSession: ChatSession = {
        id: defaultId,
        title: language === "ar" ? "محادثة ترحيبية" : "Welcome Session",
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        messages: [
          {
            id: "msg-welcome",
            sender: "amora",
            text: language === "ar" 
              ? `مرحباً بك${user ? ` يا ${user.fullName}` : ""} في محفل أمورة السحري! 🌸\nأنا الحارسة ورفيقتك الفكرية هنا في Alaa Collective.\n\nيسعدني جداً تبادل الحديث معك في شتى المجالات: من نقاشات الكتب العميقة، إلى صياغة الروايات، البرمجة، العلوم، وتطوير مهارات الذات. اسألني عن أي شيء وسأصحبك في جولة ملهمة.`
              : `Welcome to my magical realm! 🌸 I am Amora, the spirit guardian of Alaa Collective. I am here to discuss books, draft stories, solve complex math, code, or aid your study journey. How may I inspire you today?`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      };
      parsedSessions = [defaultSession];
    }

    setSessions(parsedSessions);
    setActiveSessionId(parsedSessions[0].id);
  }, [user, language]);

  // Sync sessions to LocalStorage
  const saveSessionsToStorage = (updatedSessions: ChatSession[]) => {
    setSessions(updatedSessions);
    localStorage.setItem("alaa_chats", JSON.stringify(updatedSessions));
  };

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, activeSessionId, isThinking]);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Handle Send Message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() && !attachedFile) return;

    if (!activeSession) return;

    const userText = inputMessage;
    setInputMessage(""); // Clear text field

    // File info formatting if attached
    let finalMessageText = userText;
    let fileMeta: Partial<ChatMessage> = {};

    if (attachedFile) {
      fileMeta = {
        type: attachedFile.type.startsWith("image/") ? "image" : "pdf",
        fileName: attachedFile.name,
        fileSize: attachedFile.size
      };
      finalMessageText = `[ملف مرفق: ${attachedFile.name} (${attachedFile.size})]\n${userText}`;
      setAttachedFile(null); // Clear attachment
    }

    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: finalMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...fileMeta
    };

    const updatedMessages = [...activeSession.messages, newMsg];
    const updatedSessions = sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          lastActive: new Date().toISOString(),
          messages: updatedMessages
        };
      }
      return s;
    });

    saveSessionsToStorage(updatedSessions);
    setIsThinking(true);
    setErrorMessage("");

    try {
      // Call server backend proxy safely to protect API keys
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: updatedMessages.slice(-8, -1), // Send past 8 context messages
          language,
          responseLength,
          userProfile: user
        })
      });

      const data = await res.json();

      if (res.status === 503) {
        setAiUnavailable(true);
        setErrorMessage(data.error);
        setIsThinking(false);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed generation");
      }

      // Add Amora's response with typing effect simulation
      simulateTypingEffect(data.text || "عذراً لم أستطع استيعاب ذلك جيداً.");
    } catch (err: any) {
      console.error(err);
      setIsThinking(false);
      setErrorMessage(err.message || (language === "ar" ? "تعذر تواصل أمورة بالخدمة السحابية. يرجى مراجعة إعدادات المفتاح." : "Amora could not connect to Gemini service. Please check configuration."));
    }
  };

  // Typing effect helper
  const simulateTypingEffect = (fullText: string) => {
    const responseId = "msg-" + Date.now();
    let currentText = "";
    const words = fullText.split(" ");
    let index = 0;

    // Create container message first
    const blankMsg: ChatMessage = {
      id: responseId,
      sender: "amora",
      text: "...",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const addedSessions = sessions.map(s => {
      if (s.id === activeSessionId) {
        return { ...s, messages: [...s.messages, blankMsg] };
      }
      return s;
    });
    setSessions(addedSessions);
    setIsThinking(false); // Stop thinking bounce once printing starts

    const interval = setInterval(() => {
      if (index < words.length) {
        currentText += (index === 0 ? "" : " ") + words[index];
        setSessions(prevSessions => prevSessions.map(s => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: s.messages.map(m => m.id === responseId ? { ...m, text: currentText } : m)
            };
          }
          return s;
        }));
        index++;
      } else {
        clearInterval(interval);
        // Persist final
        localStorage.setItem("alaa_chats", JSON.stringify(
          sessions.map(s => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: s.messages.map(m => m.id === responseId ? { ...m, text: fullText } : m)
              };
            }
            return s;
          })
        ));
      }
    }, 45);
  };

  // Create New Chat
  const handleNewChat = () => {
    const newId = "chat-" + Date.now();
    const newSession: ChatSession = {
      id: newId,
      title: language === "ar" ? `محادثة جديدة ${sessions.length + 1}` : `New Session ${sessions.length + 1}`,
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      messages: [
        {
          id: "msg-welcome-" + Date.now(),
          sender: "amora",
          text: language === "ar" 
            ? "أهلاً بك مجدداً في حلقة فكرية جديدة! ما الكتاب أو الموضوع الذي سنبحثه اليوم؟ ☕"
            : "A fresh literary session begins! What ideas or masterpieces shall we discuss today?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };
    saveSessionsToStorage([newSession, ...sessions]);
    setActiveSessionId(newId);
  };

  // Delete Chat
  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    saveSessionsToStorage(filtered);
    if (activeSessionId === id && filtered.length > 0) {
      setActiveSessionId(filtered[0].id);
    }
  };

  // Rename Chat
  const startRenameChat = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitle(currentTitle);
  };

  const handleRenameSubmit = (id: string) => {
    if (!editTitle.trim()) return;
    const renamed = sessions.map(s => s.id === id ? { ...s, title: editTitle.trim() } : s);
    saveSessionsToStorage(renamed);
    setEditingSessionId(null);
  };

  // Pin / Unpin Chat
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updatedPins = [];
    if (pinnedSessions.includes(id)) {
      updatedPins = pinnedSessions.filter(pid => pid !== id);
    } else {
      updatedPins = [...pinnedSessions, id];
    }
    setPinnedSessions(updatedPins);
    localStorage.setItem("alaa_chats_pins", JSON.stringify(updatedPins));
  };

  // Handle File Input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert file size
    const sizeStr = (file.size / 1024).toFixed(1) + " KB";
    setAttachedFile({
      name: file.name,
      size: sizeStr,
      type: file.type
    });
  };

  // Speech to Text Web Speech API integration
  const handleMicToggle = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === "ar" ? "متصفحك الحالي لا يدعم التعرف على الصوت." : "Speech recognition is not supported in this browser.");
      return;
    }

    if (micActive) {
      setMicActive(false);
    } else {
      setMicActive(true);
      const recognition = new SpeechRecognition();
      recognition.lang = language === "ar" ? "ar-EG" : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInputMessage(prev => prev + " " + text);
        setMicActive(false);
      };

      recognition.onerror = () => {
        setMicActive(false);
      };

      recognition.onend = () => {
        setMicActive(false);
      };

      recognition.start();
    }
  };

  // Filter and sort sessions
  const sortedSessions = [...sessions].sort((a, b) => {
    const aPinned = pinnedSessions.includes(a.id);
    const bPinned = pinnedSessions.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime();
  });

  const filteredSessions = sortedSessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.messages.some(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div 
      className="min-h-screen w-full flex flex-col relative overflow-hidden"
      style={{
        backgroundImage: 'url("https://i.ibb.co/wN2yQTsF/Chat-GPT-Image-29-2026-11-48-03.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Heavy overlay to ensure readability */}
      <div className="absolute inset-0 bg-[#2A1A12]/80 backdrop-blur-sm z-0" />

      {/* Header bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-[#D8B982]/20 bg-gradient-to-r from-[#2A1A12]/90 to-[#24332A]/90 text-white">
        <button
          id="amora-back-btn"
          onClick={onBack}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-[#D8B982] transition-all flex items-center gap-2 font-cairo text-sm cursor-pointer"
        >
          <ArrowLeft className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
          {language === "ar" ? "الرجوع للرئيسية" : "Back to Main"}
        </button>

        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#D8B982] animate-pulse" />
          <h2 className="font-marhey text-xl tracking-wide font-bold">Amora AI</h2>
        </div>

        <div className="w-24" /> {/* Spacer */}
      </header>

      {/* Main Container */}
      <div className="flex flex-1 relative z-10 overflow-hidden">
        
        {/* Sidebar / Drawer */}
        <aside className="w-80 border-l border-[#D8B982]/20 bg-[#2A1A12]/92 backdrop-blur-md hidden md:flex flex-col text-white">
          <div className="p-4 flex flex-col gap-3 border-b border-[#D8B982]/10">
            {/* New Session Button */}
            <button
              onClick={handleNewChat}
              className="w-full py-3 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] font-cairo font-bold transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {language === "ar" ? "محادثة جديدة" : "New Chat"}
            </button>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder={language === "ar" ? "ابحث في محادثات أمورة..." : "Search sessions..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-2 rounded-xl bg-white/5 border border-[#D8B982]/20 text-sm text-white focus:outline-none focus:border-[#D8B982] text-right"
              />
              <Search className="absolute right-3 top-2.5 w-4.5 h-4.5 text-[#A98A69]" />
            </div>
          </div>

          {/* Sessions List Container */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                onClick={() => setActiveSessionId(session.id)}
                className={`group p-3 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  activeSessionId === session.id 
                    ? "bg-[#A98A69]/30 border border-[#D8B982]/40" 
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2 text-left w-full min-w-0">
                  <MessageSquare className="w-4 h-4 text-[#D8B982] flex-shrink-0" />
                  
                  {editingSessionId === session.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => handleRenameSubmit(session.id)}
                      onKeyDown={(e) => e.key === "Enter" && handleRenameSubmit(session.id)}
                      autoFocus
                      className="bg-black/40 border border-[#D8B982] text-white text-xs rounded px-2 py-0.5 w-full focus:outline-none"
                    />
                  ) : (
                    <span className="text-xs font-cairo truncate font-medium text-white/90">
                      {session.title}
                    </span>
                  )}
                </div>

                {/* Operations */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleTogglePin(session.id, e)}
                    className={`p-1 rounded hover:bg-white/10 ${pinnedSessions.includes(session.id) ? 'text-[#D8B982]' : 'text-white/40'}`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => startRenameChat(session.id, session.title, e)}
                    className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteChat(session.id, e)}
                    className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col justify-between overflow-hidden relative">
          
          {/* Chat Bubble List */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6">
            {activeSession?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {/* User Message */}
                {msg.sender === "user" ? (
                  <div className="flex flex-col items-end gap-1 max-w-[80%]">
                    <div className="px-5 py-3 rounded-3xl rounded-tr-none bg-gradient-to-tr from-[#A98A69] to-[#B58A42] text-white shadow-md font-cairo text-sm leading-relaxed whitespace-pre-line text-right">
                      {msg.type === "image" && (
                        <div className="flex items-center gap-2 mb-1 p-2 bg-black/10 rounded-lg text-xs">
                          <ImageIcon className="w-4 h-4 text-[#FFF9F2]" />
                          <span>{msg.fileName} ({msg.fileSize})</span>
                        </div>
                      )}
                      {msg.type === "pdf" && (
                        <div className="flex items-center gap-2 mb-1 p-2 bg-black/10 rounded-lg text-xs">
                          <FileText className="w-4 h-4 text-[#FFF9F2]" />
                          <span>{msg.fileName} ({msg.fileSize})</span>
                        </div>
                      )}
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-white/50 px-2">{msg.timestamp}</span>
                  </div>
                ) : (
                  /* Amora AI Response */
                  <div className="flex flex-col items-start gap-1 max-w-[80%]">
                     <div className="px-5 py-3.5 rounded-3xl rounded-tl-none bg-[#FFFDF9]/95 text-[#2A1A12] border border-[#D8B982]/20 shadow-md font-noto text-sm leading-relaxed whitespace-pre-line text-right">
                      {/* Rich Formatting Custom Handler */}
                      {msg.text.split("\n").map((line, idx) => {
                        // Highlighting titles with bold gold style when they are wrapped in ** and making them clickable Google links
                        if (line.includes("**")) {
                          const parts = line.split("**");
                          return (
                            <p key={idx} className="mb-2">
                              {parts.map((p, i) => i % 2 === 1 ? (
                                <a
                                  key={i}
                                  href={`https://www.google.com/search?q=كتاب+${encodeURIComponent(p)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#D8B982] hover:text-[#B58A42] font-bold underline transition-all cursor-pointer inline-block"
                                  title={language === "ar" ? `ابحث عن "${p}" في جوجل` : `Search "${p}" on Google`}
                                >
                                  {p}
                                </a>
                              ) : p)}
                            </p>
                          );
                        }
                        return <p key={idx} className="mb-2">{line}</p>;
                      })}
                    </div>
                    <span className="text-[10px] text-white/50 px-2">{msg.timestamp}</span>
                  </div>
                )}
              </div>
            ))}

            {/* Amora Animated Sticker Avatar - Only visible when thinking! */}
            <AnimatePresence>
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -10 }}
                  className="flex flex-col items-center justify-center p-6 gap-3 z-20 relative mx-auto"
                >
                  {/* Glowing Golden Halo */}
                  <div className="relative w-28 h-28 rounded-full flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-[#D8B982]/10 border-4 border-dashed border-[#D8B982]/40 animate-spin" style={{ animationDuration: '10s' }} />
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                      className="w-20 h-20 rounded-full overflow-hidden shadow-xl border border-[#D8B982] bg-[#2A1A12]/40"
                    >
                      <img 
                        src="https://i.ibb.co/nsvQZByR/Chat-GPT-Image-29-2026-11-54-20.png" 
                        alt="Amora Avatar Sticker" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                  </div>

                  {/* Elegant Golden Pulse Loader */}
                  <div className="flex items-center gap-1.5 bg-[#2A1A12]/80 px-4 py-2 rounded-full border border-[#D8B982]/30 shadow-md">
                    <span className="text-xs font-cairo text-[#D8B982] font-medium tracking-wide">
                      {language === "ar" ? "أمورة تتأمل الآن..." : "Amora is thinking..."}
                    </span>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D8B982] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D8B982] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D8B982] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error messaging state */}
            {errorMessage && (
              <div className="mx-auto max-w-md bg-red-900/30 border border-red-500/40 p-4 rounded-2xl flex flex-col gap-2 text-center text-white font-cairo text-sm">
                <div className="flex items-center justify-center gap-2 text-red-300">
                  <AlertCircle className="w-5 h-5" />
                  <strong>{language === "ar" ? "تنبيه هام" : "Error Alert"}</strong>
                </div>
                <p className="text-white/85">{errorMessage}</p>
                {aiUnavailable && (
                  <span className="text-xs text-amber-300 mt-1 block">
                    {language === "ar" 
                      ? "يرجى التوجه إلى الإعدادات وإدخال مفتاح GEMINI_API_KEY السري في نظام العمل." 
                      : "Please configure your GEMINI_API_KEY."}
                  </span>
                )}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Typing Message Console Area */}
          <div className="p-4 bg-gradient-to-t from-[#2A1A12] via-[#2A1A12]/95 to-[#2A1A12]/60 border-t border-[#D8B982]/15 relative z-10 flex flex-col gap-3">
            
            {/* Quick response length selector */}
            <div className="flex items-center justify-center gap-4 text-xs font-cairo text-white">
              <span className="text-[#A98A69]">{language === "ar" ? "نمط الاستجابة:" : "Response Mode:"}</span>
              <button
                onClick={() => setResponseLength("short")}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                  responseLength === "short" 
                    ? "bg-[#D8B982] text-[#2A1A12] border-[#D8B982]" 
                    : "border-white/10 text-white/60 hover:text-white"
                }`}
              >
                ● {language === "ar" ? "مختصر" : "Short"}
              </button>
              <button
                onClick={() => setResponseLength("medium")}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                  responseLength === "medium" 
                    ? "bg-[#D8B982] text-[#2A1A12] border-[#D8B982]" 
                    : "border-white/10 text-white/60 hover:text-white"
                }`}
              >
                ● {language === "ar" ? "متوسط" : "Medium"}
              </button>
              <button
                onClick={() => setResponseLength("detailed")}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer ${
                  responseLength === "detailed" 
                    ? "bg-[#D8B982] text-[#2A1A12] border-[#D8B982]" 
                    : "border-white/10 text-white/60 hover:text-white"
                }`}
              >
                ● {language === "ar" ? "مفصل" : "Detailed"}
              </button>
            </div>

            {/* Input Form with attached files notification */}
            <form onSubmit={handleSendMessage} className="w-full max-w-4xl mx-auto flex items-center gap-2 bg-white/5 border border-[#D8B982]/30 rounded-[30px] p-2 relative">
              {/* Send Button */}
              <button
                type="submit"
                id="amora-chat-send"
                disabled={isThinking}
                className="p-3.5 rounded-full bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] transition-all transform hover:scale-105 disabled:opacity-50 cursor-pointer"
              >
                <Send className={`w-4.5 h-4.5 ${language === 'ar' ? 'rotate-180' : ''}`} />
              </button>

              {/* Mic / Speech Input Button */}
              <button
                type="button"
                onClick={handleMicToggle}
                className={`p-2.5 rounded-full hover:bg-white/10 transition-all ${micActive ? 'text-red-400 bg-red-500/10' : 'text-[#A98A69]'}`}
                title="تحدث صوتياً"
              >
                {micActive ? <MicOff className="w-5 h-5 animate-pulse" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* File Attachment Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-full hover:bg-white/10 text-[#A98A69] transition-all"
                title="أرفق ملف أو صورة"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.txt,.docx,image/*"
                className="hidden"
              />

              {/* Attachment tag overlay */}
              {attachedFile && (
                <div className="absolute -top-12 right-4 bg-[#33412E] text-[#FFF9F2] text-xs px-3 py-1.5 rounded-full border border-[#D8B982]/30 flex items-center gap-2 shadow-md">
                  <span className="truncate max-w-[150px]">{attachedFile.name}</span>
                  <button 
                    type="button" 
                    onClick={() => setAttachedFile(null)} 
                    className="text-[#D8B982] hover:text-white font-bold ml-1"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Input Text Field */}
              <input
                type="text"
                dir="auto"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={
                  attachedFile 
                    ? (language === "ar" ? "اكتب تعليقاً حول الملف..." : "Write a comment about the file...") 
                    : (language === "ar" ? "تبادل الحديث الملهم مع أمورة الحارسة..." : "Ask Amora any literary question...")
                }
                className="flex-1 px-4 py-2 bg-transparent text-white placeholder-white/40 focus:outline-none text-right font-cairo text-sm"
              />
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
