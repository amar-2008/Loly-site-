import { useState, useEffect } from "react";
import { ArrowLeft, BookOpen, PenTool, Sparkles, Wand2, RefreshCw, ChevronLeft, Plus, ChevronRight, Save, Trash } from "lucide-react";
import { NovelDraft, UserProfile } from "./types";
import { motion, AnimatePresence } from "motion/react";

interface BookCreationProps {
  user: UserProfile | null;
  language: "ar" | "en";
  onBack: () => void;
}

export default function BookCreation({ user, language, onBack }: BookCreationProps) {
  const [drafts, setDrafts] = useState<NovelDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string>("");
  
  // Creation form states
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("بوليسية والبحث عن الجريمة");
  const [mainCharacter, setMainCharacter] = useState("");
  const [secondaryCharacters, setSecondaryCharacters] = useState("");
  const [promptContext, setPromptContext] = useState("");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  // Genre list in Arabic and English
  const genres = [
    { value: "بوليسية والبحث عن الجريمة", label: "بوليسية والبحث عن الجريمة" },
    { value: "غامضة وتثير الفضول", label: "غامضة وتثير الفضول" },
    { value: "رومانسية وعاطفية", label: "رومانسية وعاطفية" },
    { value: "كوميدية ومضحكة", label: "كوميدية ومضحكة" },
    { value: "تطوير الذات والنمو", label: "تطوير الذات والنمو" },
    { value: "سوفت سكيلز Soft Skills", label: "مهارات ناعمة (Soft Skills)" },
    { value: "هارد سكيلز Hard Skills", label: "مهارات تقنية (Hard Skills)" },
    { value: "خيال علمي ومستقبلي", label: "خيال علمي ومستقبلي" }
  ];

  // Load story drafts
  useEffect(() => {
    const savedDrafts = localStorage.getItem("alaa_story_drafts");
    if (savedDrafts) {
      try {
        const parsed = JSON.parse(savedDrafts);
        setDrafts(parsed);
        if (parsed.length > 0) {
          setActiveDraftId(parsed[0].id);
        }
      } catch (e) {}
    }
  }, []);

  const saveDraftsToStorage = (updated: NovelDraft[]) => {
    setDrafts(updated);
    localStorage.setItem("alaa_story_drafts", JSON.stringify(updated));
  };

  const activeDraft = drafts.find(d => d.id === activeDraftId);

  // Generate First Chapter
  const handleGenerateStory = async () => {
    if (!mainCharacter.trim()) return;

    setIsGenerating(true);
    const storyTitle = title.trim() || (language === "ar" ? `رواية ${genre} ملهمة` : `An Inspiring ${genre} Novel`);

    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: storyTitle,
          genre,
          mainCharacter: mainCharacter.trim(),
          secondaryCharacters: secondaryCharacters.trim(),
          promptContext: promptContext.trim(),
          language: "ar"
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const firstChapter = {
        id: 1,
        title: language === "ar" ? "الفصل الأول: البداية المجهولة" : "Chapter One: The Unknown Start",
        content: data.text || "حدث خطأ أثناء الصياغة."
      };

      const newDraft: NovelDraft = {
        id: "draft-" + Date.now(),
        title: storyTitle,
        genre,
        mainCharacter: mainCharacter.trim(),
        secondaryCharacters: secondaryCharacters.trim(),
        language: "ar",
        chapters: [firstChapter],
        createdAt: new Date().toLocaleDateString("ar-EG"),
        isCompleted: false
      };

      const updated = [newDraft, ...drafts];
      saveDraftsToStorage(updated);
      setActiveDraftId(newDraft.id);

      // Reset Form fields
      setTitle("");
      setMainCharacter("");
      setSecondaryCharacters("");
      setPromptContext("");
    } catch (err: any) {
      alert("عذراً، لم تنجح أمورة في صياغة الرواية حالياً: " + (err.message || "يرجى التحقق من مفتاح API."));
    } finally {
      setIsGenerating(false);
    }
  };

  // Continue events logically (Open-Ended structure)
  const handleContinueStory = async () => {
    if (!activeDraft) return;

    setIsContinuing(true);
    const lastChapter = activeDraft.chapters[activeDraft.chapters.length - 1];
    const nextChapterNumber = activeDraft.chapters.length + 1;

    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activeDraft.title,
          genre: activeDraft.genre,
          mainCharacter: activeDraft.mainCharacter,
          secondaryCharacters: activeDraft.secondaryCharacters,
          promptContext: `هذا استكمال للأحداث السابقة. يرجى صياغة الفصل التالي رقم ${nextChapterNumber} من الرواية. تذكر إبقاء النهاية مفتوحة وشيقة دائماً ومبنية منطقياً على الفصل السابق:\n\n${lastChapter.content.slice(-400)}`,
          language: "ar"
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const newChapter = {
        id: nextChapterNumber,
        title: language === "ar" ? `الفصل رقم ${nextChapterNumber}` : `Chapter ${nextChapterNumber}`,
        content: data.text || "تعذر استكمال الرواية."
      };

      const updatedDrafts = drafts.map(d => {
        if (d.id === activeDraftId) {
          return {
            ...d,
            chapters: [...d.chapters, newChapter]
          };
        }
        return d;
      });

      saveDraftsToStorage(updatedDrafts);
    } catch (err: any) {
      alert("عذراً، تعذر صياغة الامتداد للأحداث حالياً: " + (err.message || ""));
    } finally {
      setIsContinuing(false);
    }
  };

  // Delete Draft
  const handleDeleteDraft = (id: string) => {
    const filtered = drafts.filter(d => d.id !== id);
    saveDraftsToStorage(filtered);
    if (activeDraftId === id && filtered.length > 0) {
      setActiveDraftId(filtered[0].id);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FFFDF9] text-[#2A1A12] overflow-hidden relative">
      
      {/* Visual Top Banner */}
      <div 
        className="h-64 w-full relative flex items-center justify-center text-center p-6 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://i.ibb.co/qYbSMsVd/Chat-GPT-Image-29-2026-11-41-27.png")'
        }}
      >
        <div className="absolute inset-0 bg-[#24332A]/85 backdrop-blur-[1px] z-0" />
        
        <div className="relative z-10 flex flex-col items-center gap-2">
          {/* Back Button */}
          <button
            onClick={onBack}
            className="absolute top-4 right-4 md:right-8 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#D8B982] transition-all flex items-center gap-1 font-cairo text-xs cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${language === 'ar' ? 'rotate-180' : ''}`} />
            {language === "ar" ? "الرئيسية" : "Hub"}
          </button>

          <PenTool className="w-12 h-12 text-[#D8B982] animate-bounce" />
          <h1 className="font-marhey text-3xl md:text-4xl text-[#FFFDF9] font-bold">
            {language === "ar" ? "الإبداع وتأليف الكتب" : "Creative Story Drafting"}
          </h1>
          <p className="font-noto text-xs md:text-sm text-[#F3E9DB] max-w-xl opacity-90">
            {language === "ar" ? "أنشئ قصصك ورواياتك وكتبك الخاصة بمساعدة حارسة المكتبة أمورة." : "Create stories, novels, and books with the literary aid of Amora."}
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 md:p-8 gap-6 overflow-hidden">
        
        {/* Left Side: Draft History panel */}
        <aside className="w-full md:w-72 bg-white rounded-3xl border border-[#D8B982]/20 p-4 flex flex-col gap-4 max-h-[500px] md:max-h-full overflow-y-auto shadow-sm text-right">
          <h3 className="font-marhey text-xs text-[#B58A42] border-b border-[#D8B982]/20 pb-2">رواياتك المكتوبة</h3>
          
          {drafts.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-xs font-cairo">
              {language === "ar" ? "لا توجد روايات محفوظة لديك بعد." : "No saved novels yet."}
            </div>
          ) : (
            <div className="space-y-2">
              {drafts.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setActiveDraftId(d.id)}
                  className={`p-3 rounded-2xl flex items-center justify-between gap-2 cursor-pointer transition-all border ${
                    activeDraftId === d.id
                      ? "bg-[#33412E]/10 border-[#33412E] text-[#33412E]"
                      : "bg-white border-[#D8B982]/10 text-gray-700 hover:bg-[#F3E9DB]/40"
                  }`}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteDraft(d.id); }}
                    className="p-1 rounded text-red-500 hover:bg-red-50"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>

                  <div className="text-right min-w-0 flex-1">
                    <h5 className="font-cairo font-bold text-xs truncate text-[#2A1A12]">{d.title}</h5>
                    <span className="text-[10px] text-gray-500 font-mono block mt-0.5">{d.genre}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Right/Middle Area: Generator Form & Story Display */}
        <main className="flex-1 flex flex-col gap-6 overflow-y-auto">
          
          {/* Create New Book Form Panel */}
          <div className="glass-panel p-6 rounded-3xl border border-[#D8B982]/30 flex flex-col gap-4 text-right shadow-sm">
            <div className="flex items-center gap-2 justify-end text-[#33412E]">
              <h3 className="font-marhey text-base font-bold">{language === "ar" ? "صياغة رواية أو فكرة كتاب جديدة" : "Draft a New Work"}</h3>
              <Sparkles className="w-5 h-5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-cairo font-semibold text-[#A98A69]">نوع الرواية أو القصة</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-xs text-right focus:outline-none focus:border-[#B58A42] w-full cursor-pointer"
                >
                  {genres.map((g, idx) => (
                    <option key={idx} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-cairo font-semibold text-[#A98A69]">عنوان الرواية المقترح (اختياري)</label>
                <input 
                  type="text"
                  dir="auto"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: غياهب الليل العاتية"
                  className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-xs text-right focus:outline-none focus:border-[#B58A42]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-cairo font-semibold text-[#A98A69]">اسم الشخصية الرئيسية</label>
                <input 
                  type="text"
                  dir="auto"
                  value={mainCharacter}
                  onChange={(e) => setMainCharacter(e.target.value)}
                  placeholder="مثال: القائد عمار"
                  className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-xs text-right focus:outline-none focus:border-[#B58A42]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-cairo font-semibold text-[#A98A69]">الشخصيات المحورية والأخرى (اختياري)</label>
                <input 
                  type="text"
                  dir="auto"
                  value={secondaryCharacters}
                  onChange={(e) => setSecondaryCharacters(e.target.value)}
                  placeholder="مثال: الباحث أسامة، ياسمين الحكيمة"
                  className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-xs text-right focus:outline-none focus:border-[#B58A42]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-cairo font-semibold text-[#A98A69]">تفاصيل أو أحداث خاصة بالقصة (اختياري)</label>
              <textarea 
                dir="auto"
                rows={3}
                value={promptContext}
                onChange={(e) => setPromptContext(e.target.value)}
                placeholder="اكتب هنا أي تفصيل، مثلاً: تبدأ الأحداث ببحث في مكتبة سحرية قديمة غامضة..."
                className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-xs text-right focus:outline-none focus:border-[#B58A42]"
              />
            </div>

            <button
              onClick={handleGenerateStory}
              disabled={isGenerating || !mainCharacter.trim()}
              className="mt-2 w-full py-3.5 rounded-xl bg-[#33412E] hover:bg-[#24332A] disabled:opacity-50 text-white font-cairo font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{language === "ar" ? "أمورة تصيغ فصول الرواية الرائعة..." : "Amora is writing..."}</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 text-[#D8B982]" />
                  <span>{language === "ar" ? "توليد الرواية بالذكاء الاصطناعي" : "Generate Novel"}</span>
                </>
              )}
            </button>
          </div>

          {/* Active Story Chapters Display */}
          <AnimatePresence mode="wait">
            {activeDraft && (
              <motion.div
                key={activeDraft.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass-panel p-6 md:p-8 rounded-3xl border border-[#D8B982]/30 flex flex-col gap-6 text-right shadow-md"
              >
                <div className="border-b border-[#D8B982]/20 pb-4">
                  <h2 className="font-marhey text-xl text-[#33412E] font-bold">{activeDraft.title}</h2>
                  <span className="font-cairo text-xs text-gray-500">{language === "ar" ? "نوع الرواية:" : "Genre:"} <strong>{activeDraft.genre}</strong></span>
                </div>

                <div className="space-y-8">
                  {activeDraft.chapters.map((chapter) => (
                    <div key={chapter.id} className="space-y-3">
                      <h3 className="font-aref font-bold text-lg text-[#B58A42] border-r-4 border-[#B58A42] pr-3">
                        {chapter.title}
                      </h3>
                      <div className="font-noto text-sm leading-relaxed text-[#2A1A12] whitespace-pre-line text-justify pl-4">
                        {chapter.content}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Continued Open-Ended story actions */}
                <div className="border-t border-[#D8B982]/20 pt-6 flex justify-center">
                  <button
                    onClick={handleContinueStory}
                    disabled={isContinuing}
                    className="px-8 py-3.5 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] disabled:opacity-50 text-[#2A1A12] font-cairo font-bold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    {isContinuing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{language === "ar" ? "أمورة تستكمل الأحداث..." : "Amora is extending..."}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#33412E]" />
                        <span>{language === "ar" ? "أكمل أحداث الفصل التالي (نهاية مفتوحة)" : "Extend Story (Open Ending)"}</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
