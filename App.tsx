import { useState, useEffect } from "react";
import { AppState, UserProfile } from "./types";
import Auth from "./Auth";
import AmoraAI from "./AmoraAI";
import BookDiscussion from "./BookDiscussion";
import BookCreation from "./BookCreation";
import { 
  Award, Sun, Moon, Sparkles, Instagram, Mail, Globe, Clock, ShieldAlert, BookOpen 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [state, setState] = useState<AppState>({
    theme: "light",
    language: "ar",
    user: null,
    activeView: "welcome",
  });

  const [currentTime, setCurrentTime] = useState("");

  // Keep a running digital clock formatted beautifully in the corner
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString(state.language === "ar" ? "ar-EG" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [state.language]);

  // Sync state user profile and theme preferences from LocalStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("alaa_member");
    const savedTheme = localStorage.getItem("alaa_theme") as "light" | "dark" | null;
    const savedLang = localStorage.getItem("alaa_lang") as "ar" | "en" | null;

    setState(prev => ({
      ...prev,
      user: savedUser ? JSON.parse(savedUser) : null,
      theme: savedTheme || "light",
      language: savedLang || "ar",
      activeView: savedUser ? "hub" : "welcome"
    }));

    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Handle member login
  const handleLogin = (profile: UserProfile) => {
    localStorage.setItem("alaa_member", JSON.stringify(profile));
    setState(prev => ({ ...prev, user: profile, activeView: "hub" }));
  };

  // Handle guest start
  const handleStartGuest = () => {
    const guestUser: UserProfile = {
      fullName: state.language === "ar" ? "زائر متميز" : "Guest Reader",
      country: state.language === "ar" ? "العالم" : "The World",
      age: 25,
      isGuest: true,
      joinedAt: new Date().toLocaleDateString(),
      membershipId: "GUEST-" + Math.floor(1000 + Math.random() * 9000),
    };
    setState(prev => ({ ...prev, user: guestUser, activeView: "hub" }));
  };

  // Handle Theme Toggles
  const toggleTheme = () => {
    const nextTheme = state.theme === "light" ? "dark" : "light";
    localStorage.setItem("alaa_theme", nextTheme);
    setState(prev => ({ ...prev, theme: nextTheme }));
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Handle Language Toggles
  const toggleLanguage = () => {
    const nextLang = state.language === "ar" ? "en" : "ar";
    localStorage.setItem("alaa_lang", nextLang);
    setState(prev => ({ ...prev, language: nextLang }));
  };

  // Portals configuration
  const portals = {
    ar: [
      {
        id: "amora-ai",
        title: "Amora AI",
        desc: "تحدث مع مساعد ذكي يفهم الكتب ويساعدك في التعلم والإبداع.",
        image: "https://i.ibb.co/VpHgKyxf/Chat-GPT-Image-29-2026-11-36-20.png",
        target: "amora-ai"
      },
      {
        id: "books",
        title: "الكتب والشهادات",
        desc: "ناقش الكتب، اختبر فهمك، واحصل على شهادة القارئ المتميز.",
        image: "https://i.ibb.co/9mzDwdxX/Chat-GPT-Image-29-2026-11-38-52.png",
        target: "books"
      },
      {
        id: "creative",
        title: "الإبداع وتأليف الكتب",
        desc: "أنشئ قصصك ورواياتك وكتبك الخاصة بمساعدة الذكاء الاصطناعي.",
        image: "https://i.ibb.co/qYbSMsVd/Chat-GPT-Image-29-2026-11-41-27.png",
        target: "creative"
      },
      {
        id: "evaluation",
        title: "تقييم كتب المبدعة Alaa",
        desc: "اكتشف مراجعات وتقييمات القراء المميزة لكتب الكاتبة آلاء.",
        image: "https://i.ibb.co/KjRdh9xg/Chat-GPT-Image-29-2026-11-45-34.png",
        target: "redirect"
      }
    ],
    en: [
      {
        id: "amora-ai",
        title: "Amora AI",
        desc: "Converse with a smart spirit that parses masterpieces, codifies notes, and guides study.",
        image: "https://i.ibb.co/VpHgKyxf/Chat-GPT-Image-29-2026-11-36-20.png",
        target: "amora-ai"
      },
      {
        id: "books",
        title: "Books & Certificates",
        desc: "Discuss literature, test your understanding, and earn dynamic reading certificates.",
        image: "https://i.ibb.co/9mzDwdxX/Chat-GPT-Image-29-2026-11-38-52.png",
        target: "books"
      },
      {
        id: "creative",
        title: "Creative Book Writing",
        desc: "Draft and expand logical, open-ended stories and novels aided by AI models.",
        image: "https://i.ibb.co/qYbSMsVd/Chat-GPT-Image-29-2026-11-41-27.png",
        target: "creative"
      },
      {
        id: "evaluation",
        title: "Alaa's Portals Reviews",
        desc: "Explore outstanding reader evaluations and reviews of Alaa's masterpieces.",
        image: "https://i.ibb.co/KjRdh9xg/Chat-GPT-Image-29-2026-11-45-34.png",
        target: "redirect"
      }
    ]
  };

  const handlePortalClick = (target: string) => {
    if (target === "redirect") {
      // Immediately open Alaa's evaluation portal in a new tab as requested
      window.open("https://alaa-collective.vercel.app/", "_blank");
    } else {
      setState(prev => ({ ...prev, activeView: target as any }));
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${state.theme === "dark" ? "dark bg-[#2A1A12] text-[#F3E9DB]" : "bg-[#FFFDF9] text-[#2A1A12]"}`}>
      
      {/* Floating magical golden dust background */}
      <div className="dust-container">
        <div className="dust-particle w-1.5 h-1.5 bg-[#D8B982]/40 top-[20%] left-[10%] animate-sparkle" />
        <div className="dust-particle w-1 h-1 bg-[#D8B982]/30 top-[60%] left-[85%] animate-sparkle" style={{ animationDelay: '1s' }} />
        <div className="dust-particle w-2.5 h-2.5 bg-[#D8B982]/20 top-[80%] left-[45%] animate-sparkle" style={{ animationDelay: '2.5s' }} />
      </div>

      <AnimatePresence mode="wait">
        
        {/* VIEW 1: WELCOME / SIGN IN */}
        {state.activeView === "welcome" && (
          <Auth 
            onLogin={handleLogin} 
            onStartGuest={handleStartGuest} 
            language={state.language} 
          />
        )}

        {/* VIEW 2: PORTAL HUB (The Main Center) */}
        {state.activeView === "hub" && (
          <motion.div
            key="hub-layout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col relative"
            style={{
              backgroundImage: 'url("https://i.ibb.co/sJ6KXtgz/Chat-GPT-Image-29-2026-11-32-45.png")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {/* Soft, warm darkening overlay to preserve readability */}
            <div className={`absolute inset-0 transition-all duration-500 backdrop-blur-[2px] z-0 ${
              state.theme === "dark" 
                ? "bg-gradient-to-b from-[#2A1A12]/92 via-[#24332A]/75 to-[#120E0A]/95" 
                : "bg-gradient-to-b from-[#FFFDF9]/96 via-[#E2ECD5]/75 to-[#FFFDF9]/95"
            }`} />

            {/* Hub Header controls */}
            <header className={`relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex flex-wrap gap-4 items-center justify-between border-b transition-colors duration-500 ${
              state.theme === "dark" 
                ? "text-white border-[#D8B982]/15" 
                : "text-[#2A1A12] border-[#A98A69]/20"
            }`}>
              
              {/* Premium digital Clock */}
              <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border shadow-md transition-all duration-500 ${
                state.theme === "dark" 
                  ? "bg-[#2A1A12]/80 border-[#D8B982]/25" 
                  : "bg-[#E2ECD5] border-[#A98A69]/30"
              }`}>
                <Clock className={`w-4 h-4 animate-pulse transition-colors ${state.theme === "dark" ? "text-[#D8B982]" : "text-[#6A7553]"}`} />
                <span className={`font-mono text-xs font-semibold ${state.theme === "dark" ? "text-[#FFF9F2]" : "text-[#2A1A12]"}`}>{currentTime}</span>
              </div>

              {/* Center Logo/Title block */}
              <div className="flex flex-col items-center text-center">
                <motion.div 
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                  className="w-16 h-16 rounded-full overflow-hidden border border-[#D8B982] shadow-md"
                >
                  <img 
                    src="https://i.ibb.co/zWmjVYpy/Whats-App-Image-2026-06-29-at-9-04-36-AM.jpg" 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
                <h1 className={`font-marhey text-lg font-extrabold mt-1 tracking-wide transition-colors ${state.theme === "dark" ? "text-white" : "text-[#2A1A12]"}`}>Alaa Collective</h1>
                <span className={`text-[10px] font-cinzel tracking-wider transition-colors ${state.theme === "dark" ? "text-[#D8B982]" : "text-[#6A7553]"}`}>
                  {state.language === "ar" ? "عالم القراءة والإبداع" : "World of Literature & Art"}
                </span>
              </div>

              {/* Config controls (Theme, Language, Account profile) */}
              <div className="flex items-center gap-3">
                {/* Language toggle */}
                <button
                  onClick={toggleLanguage}
                  className={`p-2.5 rounded-xl transition-all cursor-pointer font-cairo text-xs font-semibold border ${
                    state.theme === "dark" 
                      ? "bg-white/5 hover:bg-white/15 border-[#D8B982]/30 text-[#D8B982]" 
                      : "bg-[#E2ECD5] hover:bg-[#E2ECD5]/70 border-[#A98A69]/30 text-[#2A1A12]"
                  }`}
                >
                  {state.language === "ar" ? "English" : "العربية"}
                </button>

                {/* Theme Toggle */}
                <button
                  onClick={toggleTheme}
                  className={`p-2.5 rounded-xl transition-all cursor-pointer border ${
                    state.theme === "dark" 
                      ? "bg-white/5 hover:bg-white/15 border-[#D8B982]/30 text-[#D8B982]" 
                      : "bg-[#E2ECD5] hover:bg-[#E2ECD5]/70 border-[#A98A69]/30 text-[#2A1A12]"
                  }`}
                >
                  {state.theme === "light" ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
                </button>

                {/* Account details or signout */}
                {state.user && (
                  <button
                    onClick={() => {
                      localStorage.removeItem("alaa_member");
                      setState(prev => ({ ...prev, user: null, activeView: "welcome" }));
                    }}
                    className={`p-2 px-3 rounded-xl transition-all text-xs font-cairo font-bold cursor-pointer border ${
                      state.theme === "dark" 
                        ? "bg-[#33412E] hover:bg-red-900/60 border-[#D8B982]/20 text-white" 
                        : "bg-[#E2ECD5] hover:bg-red-700/10 border-[#A98A69]/30 text-[#33412E]"
                    }`}
                  >
                    {state.language === "ar" ? `خروج (${state.user.fullName.split(" ")[0]})` : `Exit (${state.user.fullName.split(" ")[0]})`}
                  </button>
                )}
              </div>
            </header>

            {/* Portals Grid Layout */}
            <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 py-12 flex flex-col justify-center gap-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {portals[state.language].map((p, idx) => (
                  <motion.div
                    key={p.id}
                    id={`portal-card-${p.id}`}
                    onClick={() => handlePortalClick(p.target)}
                    className={`group rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between gap-4 p-5 h-[400px] cursor-pointer transition-all duration-500 hover:-translate-y-3 ${
                      state.theme === "dark"
                        ? "bg-gradient-to-b from-[#2A1A12]/80 to-[#120E0A]/95 border border-[#D8B982]/25 hover:border-[#D8B982]"
                        : "bg-gradient-to-b from-[#FFFDF9]/95 to-[#E2ECD5]/45 border border-[#A98A69]/35 hover:border-[#6A7553]"
                    }`}
                    style={{
                      backdropFilter: "blur(12px)"
                    }}
                  >
                    {/* Portal image preview */}
                    <div className="h-48 w-full rounded-2xl overflow-hidden relative border border-[#D8B982]/10">
                      <img 
                        src={p.image} 
                        alt={p.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    </div>

                    {/* Description text */}
                    <div className="text-right flex-1 flex flex-col justify-center gap-1.5 px-1">
                      <h3 className={`font-marhey text-lg font-bold leading-tight transition-colors ${
                        state.theme === "dark" ? "text-white group-hover:text-[#D8B982]" : "text-[#2A1A12] group-hover:text-[#6A7553]"
                      }`}>
                        {p.title}
                      </h3>
                      <p className={`font-noto text-xs leading-relaxed transition-colors ${
                        state.theme === "dark" ? "text-[#F3E9DB]/85" : "text-[#2A1A12]/85"
                      }`}>
                        {p.desc}
                      </p>
                    </div>

                    {/* Portal launch button */}
                    <button className={`w-full py-2.5 rounded-xl font-cairo text-xs font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                      state.theme === "dark"
                        ? "bg-white/5 hover:bg-[#D8B982] hover:text-[#2A1A12] text-[#D8B982] border-[#D8B982]/30"
                        : "bg-[#E2ECD5] hover:bg-[#6A7553] hover:text-white text-[#2A1A12] border-[#A98A69]/30"
                    }`}>
                      <span>{state.language === "ar" ? "ولوج البوابة السحرية" : "Enter Portal"}</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </main>

            {/* Social handles and copyright footers */}
            <footer className={`relative z-10 w-full max-w-7xl mx-auto px-6 py-8 border-t flex flex-col items-center gap-6 text-center transition-colors duration-500 ${
              state.theme === "dark" 
                ? "border-[#D8B982]/15 text-white" 
                : "border-[#A98A69]/20 text-[#2A1A12]"
            }`}>
              
              {/* Instagram and email buttons */}
              <div className="flex gap-4">
                <a
                  href="https://www.instagram.com/alaa.collective/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-full bg-white/5 hover:bg-gradient-to-tr from-[#B58A42] to-[#6A7553] text-[#D8B982] hover:text-white transition-all shadow-md"
                  title="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>

                <a
                  href="https://www.instagram.com/direct/t/18084047177122062/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-full bg-white/5 hover:bg-gradient-to-tr from-[#B58A42] to-[#6A7553] text-[#D8B982] hover:text-white transition-all shadow-md"
                  title="Direct Message"
                >
                  <Mail className="w-5 h-5" />
                </a>
              </div>

              {/* Creator credits */}
              <div className="space-y-1">
                <p className="font-mono text-xs text-gray-400">
                  This site programmed by{" "}
                  <a 
                    href="https://www.instagram.com/nwfl3505/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#D8B982] hover:text-[#B58A42] font-semibold transition-all"
                  >
                    Amar Mostafa
                  </a>
                </p>
                <p className="text-[10px] text-gray-500 tracking-wide font-mono">
                  © 2026 Alaa Collective. All Rights Reserved.
                </p>
              </div>
            </footer>
          </motion.div>
        )}

        {/* VIEW 3: PORTAL 1 - AMORA AI */}
        {state.activeView === "amora-ai" && (
          <AmoraAI 
            user={state.user} 
            language={state.language} 
            theme={state.theme} 
            onBack={() => setState(prev => ({ ...prev, activeView: "hub" }))} 
          />
        )}

        {/* VIEW 4: PORTAL 2 - BOOKS DISCUSSION & CERTIFICATIONS */}
        {state.activeView === "books" && (
          <BookDiscussion 
            user={state.user} 
            language={state.language} 
            theme={state.theme} 
            onBack={() => setState(prev => ({ ...prev, activeView: "hub" }))} 
          />
        )}

        {/* VIEW 5: PORTAL 3 - CREATIVE STORY WRITING */}
        {state.activeView === "creative" && (
          <BookCreation 
            user={state.user} 
            language={state.language} 
            onBack={() => setState(prev => ({ ...prev, activeView: "hub" }))} 
          />
        )}

      </AnimatePresence>
    </div>
  );
}
