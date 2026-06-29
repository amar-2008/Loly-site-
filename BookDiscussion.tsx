import React, { useState, useRef, useEffect } from "react";
import { Award, BookOpen, Upload, HelpCircle, FileText, ArrowLeft, ChevronRight, Calendar, User, Check, Globe, Image as ImageIcon } from "lucide-react";
import { BookInfo, ReadingCertificate, UserProfile } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { toPng } from "html-to-image";

interface BookDiscussionProps {
  user: UserProfile | null;
  language: "ar" | "en";
  theme?: "light" | "dark";
  onBack: () => void;
}

interface Question {
  id: number;
  question: string;
  choices: string[];
  correctAnswer: string;
}

export default function BookDiscussion({ user, language, theme = "light", onBack }: BookDiscussionProps) {
  const [mode, setMode] = useState<"setup" | "discussing" | "testing" | "certifying">("setup");
  
  // Book info state
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [isUploaded, setIsUploaded] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [bookSummary, setBookSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Chat/discussion state
  const [discussionMessages, setDiscussionMessages] = useState<{ id: string; sender: "user" | "amora"; text: string }[]>([]);
  const [questionInput, setQuestionInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Quiz state (EXACTLY 5 questions)
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState<number | null>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);

  // Certificate Form & Generation
  const [certForm, setCertForm] = useState({
    fullName: user ? user.fullName : "",
    country: user ? user.country : "",
    certDate: new Date().toISOString().split('T')[0],
  });
  const [generatedCertificate, setGeneratedCertificate] = useState<ReadingCertificate | null>(null);

  const t = {
    ar: {
      clubTitle: "نادي القراءة الذكي",
      clubSubtitle: "ناقش كتبك المفضلة، استكشف أفكاراً جديدة، واختبر فهمك للكتب المتميزة.",
      uploadBook: "تحميل كتاب أو مستند",
      typeBook: "كتابة اسم الكتاب والكاتب",
      uploadPrompt: "اسحب وأسقط ملف الكتاب هنا (PDF, TXT, EPUB) أو اضغط للاختيار يدوياً",
      writePrompt: "اكتب تفاصيل الكتاب لبدء الجلسة الفكرية مع أمورة",
      bookNamePlaceholder: "مثال: مقدمة ابن خلدون",
      authorPlaceholder: "مثال: ابن خلدون",
      startSession: "البدء بالنقاش الفكري",
      preparing: "جاري قراءة وتحليل صفحات الكتاب...",
      readyMsg: "تم تجهيز الكتاب بنجاح! ما الذي ترغب بفعله الآن؟",
      discussBtn: "مناقشة الشخصيات والأفكار",
      summarizeBtn: "استخلاص الملخص والاقتباسات",
      testBtn: "اختبر فهمك للكتاب (الحصول على الشهادة)",
      typeMessage: "تبادل الآراء أو اطرح سؤالاً حول الكتاب...",
      startQuiz: "بدء اختبار الفهم والاستيعاب",
      testingTitle: "اختبار الفهم المعرفي العالي",
      testingDesc: "يرجى الإجابة عن الـ 5 أسئلة التالية بعناية ليتم تقييم فهمك الفلسفي والتحليلي للكتاب وتأهيلك للشهادة الرائعة.",
      submitAnswers: "تأكيد الإجابات وحساب التقييم",
      congrats: "تهانينا الحارة! لقد حققت معدل استيعاب متميز، وأنت مؤهل الآن للحصول على شهادة القارئ المتميز.",
      fail: "عذراً، تحتاج لقراءة الكتاب بتركيز أكبر لمناقشة الأفكار العميقة بشكل أفضل. يمكنك إعادة المحاولة في أي وقت مع أمورة.",
      earnCertBtn: "إصدار وتخصيص شهادتك الفاخرة",
      certFormTitle: "تخصيص بيانات شهادة القارئ المتميز",
      certFullName: "الاسم الثلاثي المعتمد بالشهادة",
      certCountry: "بلد الإقامة",
      certDate: "تاريخ منح الشهادة",
      generateCertBtn: "عرض وتوليد شهادة القارئ المتميز نهائياً",
      certTitle: "شهادة القارئ المتميز والمبدع",
      certText: "تمنح إدارة Alaa Collective هذه الشهادة الفاخرة تقديراً للأداء الاستثنائي والفهم المعرفي الفلسفي العالي الذي أبداه القارئ المتميز في قراءة ومناقشة كتاب:",
      certNum: "رقم الشهادة الاستحقاقية:",
      downloadPDF: "تحميل الشهادة كمستند",
      shareCert: "مشاركة الإنجاز المميز",
      backToHub: "الدخول إلى واجهة المكتبة الرئيسية"
    },
    en: {
      clubTitle: "Smart Reading Club",
      clubSubtitle: "Discuss your favorite works, explore complex structures, and evaluate your literary mastery.",
      uploadBook: "Upload Book / Text File",
      typeBook: "Type Title & Author",
      uploadPrompt: "Drag & drop book files here (PDF, TXT, EPUB) or click to browse manually",
      writePrompt: "Write down the book details to initiate a literary discussion with Amora",
      bookNamePlaceholder: "e.g., Hamlet",
      authorPlaceholder: "e.g., William Shakespeare",
      startSession: "Start Literary Session",
      preparing: "Analyzing the book contents and chapters...",
      readyMsg: "The book is parsed successfully! What would you like to achieve?",
      discussBtn: "Discuss Characters & Ideas",
      summarizeBtn: "Extract Summary & Famous Quotes",
      testBtn: "Test Comprehension (Earn Certificate)",
      typeMessage: "Exchange notes or ask any thematic question...",
      startQuiz: "Initiate Reading Test",
      testingTitle: "High-Cognitive Reading Test",
      testingDesc: "Please answer the following 5 analytical questions to evaluate your understanding of the book and qualify for your official certificate.",
      submitAnswers: "Submit Answers & Evaluate",
      congrats: "Outstanding accomplishment! You have proven high literary comprehension and are fully eligible for the Certificate of Excellence.",
      fail: "You require a slightly deeper reading of this masterpiece to unlock the certificate. Feel free to re-test anytime with Amora.",
      earnCertBtn: "Customize & Issue Premium Certificate",
      certFormTitle: "Customize Reader Certificate Details",
      certFullName: "Reader's Full Three-Part Name",
      certCountry: "Reader's Country",
      certDate: "Issuance Date",
      generateCertBtn: "Generate Official Reader Certificate",
      certTitle: "Certificate of Outstanding Reading",
      certText: "The Alaa Collective Literary Space proudly presents this certificate of excellence in recognition of the exceptional analysis and profound thematic understanding demonstrated in discussing the masterpiece:",
      certNum: "Certificate Serial No:",
      downloadPDF: "Download Reader Certificate",
      shareCert: "Share Certificate",
      backToHub: "Return to Hub"
    }
  };

  const curr = t[language];

  const certificateRef = useRef<HTMLDivElement>(null);

  const downloadCertificateAsPng = () => {
    if (certificateRef.current) {
      toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2 })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `Alaa_Collective_Reading_Certificate_${generatedCertificate?.fullName || "Reader"}.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error("Oops, something went wrong!", err);
        });
    }
  };

  // Initiate typed book
  const handleStartWithTyped = () => {
    if (!bookTitle.trim()) return;
    const author = bookAuthor.trim() || (language === "ar" ? "مؤلف متميز" : "Distinguished Author");
    setBookAuthor(author);
    setIsSummarizing(true);

    setTimeout(() => {
      setDiscussionMessages([
        {
          id: "msg-welcome",
          sender: "amora",
          text: language === "ar"
            ? `مرحباً بك في جلسة نقاش كتاب **${bookTitle}** للمؤلف **${author}**! 📚\n\nأنا متحمسة جداً لمشاركتك هذه الرحلة المعرفية. هل ترغب في التركيز على الأفكار والدروس المستفادة، أم مناقشة دوافع وتحليلات الشخصيات الرئيسية؟`
            : `Welcome to our dedicated book discussion of **${bookTitle}** by **${author}**! 📚 I am thrilled to analyze this work with you. Shall we focus on the central philosophies, or would you like to dissect the psychological arcs of the main characters?`
        }
      ]);
      setIsSummarizing(false);
      setMode("discussing");
    }, 1500);
  };

  // Mock File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setIsUploaded(true);
    setIsSummarizing(true);

    // Simulate reading title & author from uploaded document
    setTimeout(() => {
      const detectedTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setBookTitle(detectedTitle);
      setBookAuthor(language === "ar" ? "مؤلف المستند" : "Document Author");
      
      setDiscussionMessages([
        {
          id: "msg-welcome-upload",
          sender: "amora",
          text: language === "ar"
            ? `قمت بتحليل كتاب **${detectedTitle}** بنجاح! 📖\nلقد قمت بتلخيص محتويات المستند واستنباط المحاور الفلسفية الأساسية.\n\nهل ترغب في مناقشته تفصيلياً، تلخيصه، أم اختبار فهمك له الآن؟`
            : `Parsed the document **${detectedTitle}** successfully! 📖 I have mapped the primary topics and arguments.\n\nWould you like to initiate a thematic dialogue, request a bulleted summary, or start the comprehension quiz?`
        }
      ]);
      setIsSummarizing(false);
      setMode("discussing");
    }, 2000);
  };

  // Interactive Book Discussion Chat
  const handleSendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;

    const userMsg = questionInput;
    setQuestionInput("");
    setDiscussionMessages(prev => [...prev, { id: "user-" + Date.now(), sender: "user", text: userMsg }]);
    setIsThinking(true);

    try {
      const res = await fetch("/api/discuss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookTitle,
          bookAuthor,
          userQuestion: userMsg,
          history: discussionMessages.slice(-6),
          bookSummary
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ في الاتصال");
      setDiscussionMessages(prev => [...prev, { id: "amora-" + Date.now(), sender: "amora", text: data.text || "عذراً، لم أستطع الاستجابة." }]);
    } catch (err: any) {
      setDiscussionMessages(prev => [...prev, { id: "amora-err", sender: "amora", text: err.message || "واجهت مشكلة في الاتصال بمحرك التفكير." }]);
    } finally {
      setIsThinking(false);
    }
  };

  // Extract Summary
  const handleRequestSummary = async () => {
    setIsThinking(true);
    try {
      const res = await fetch("/api/discuss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookTitle,
          bookAuthor,
          userQuestion: language === "ar" 
            ? "أريد تلخيصاً بليغاً ومقسماً في نقاط واضحة وممتعة لأهم 5 دروس مستفادة واقتباسات ملهمة من هذا الكتاب."
            : "Please write a sophisticated, formatted summary highlighting the top 5 life lessons and quotes from this book.",
          history: [],
          bookSummary
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ في الاتصال");
      setDiscussionMessages(prev => [...prev, { id: "amora-" + Date.now(), sender: "amora", text: data.text }]);
    } catch (err: any) {
      alert("تعذر جلب الملخص حالياً: " + (err.message || ""));
    } finally {
      setIsThinking(false);
    }
  };

  // Generate dynamic 5 Quiz Questions from server
  const handleLoadQuiz = async () => {
    setIsLoadingQuiz(true);
    setMode("testing");
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookTitle,
          bookAuthor,
          bookSummary
        })
      });
      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(data.questions);
      } else {
        // Fallback robust questions in case of parsing faults
        const fallbackQuestions: Question[] = [
          {
            id: 1,
            question: language === "ar" ? "ما هي الرسالة الأخلاقية أو الفلسفية الأهم التي يعالجها الكاتب في طيات هذا الكتاب؟" : "What is the primary moral or philosophical message investigated by the author?",
            choices: [
              language === "ar" ? "أهمية السعي والمعرفة لمواجهة عقبات الحياة" : "The supreme importance of knowledge and striving in life",
              language === "ar" ? "الاستسلام للظروف وتجنب المغامرة" : "Yielding to circumstances and avoiding venture",
              language === "ar" ? "الاعتماد الكلي على الحظ والمصادفة" : "Relying completely on random luck",
              language === "ar" ? "تحقيق الثروة المادية بأي ثمن" : "Acquiring material wealth at any cost"
            ],
            correctAnswer: language === "ar" ? "أهمية السعي والمعرفة لمواجهة عقبات الحياة" : "The supreme importance of knowledge and striving in life"
          },
          {
            id: 2,
            question: language === "ar" ? "كيف ساهم التطور النفسي للشخصيات (أو تسلسل الفصول) في إيصال فكرة العمل الإبداعية؟" : "How did the characters' psychological development (or chapter flows) help convey the central idea?",
            choices: [
              language === "ar" ? "بإظهار عواقب الجهل وأهمية الحكمة في اتخاذ القرارات" : "By showing the consequences of ignorance and value of wisdom",
              language === "ar" ? "بعدم وجود أي تأثير منطقي أو روائي" : "By having no logical or narrative effect whatsoever",
              language === "ar" ? "بتعقيد الحبكة دون مبرر فلسفي" : "By complicating the plot without thematic justification",
              language === "ar" ? "بالتركيز على الجوانب السطحية والمادية فقط" : "By focusing only on superficial aspects"
            ],
            correctAnswer: language === "ar" ? "بإظهار عواقب الجهل وأهمية الحكمة في اتخاذ القرارات" : "By showing the consequences of ignorance and value of wisdom"
          },
          {
            id: 3,
            question: language === "ar" ? "إذا كنت مكان البطل أو صاحب الطرح، ما القرار البديل الذي كان بإمكانك اتخاذه لتغيير المجرى؟" : "If you were in the protagonist's shoes, what alternative decision would you take to steer the path?",
            choices: [
              language === "ar" ? "اتخاذ مسار عقلاني مدروس يستند للتعاطف والإنسانية" : "Adopting a carefully measured rational path based on empathy",
              language === "ar" ? "الهروب من المواجهة تماماً والتخلي عن المسؤولية" : "Fleeing confrontation completely and abandoning duty",
              language === "ar" ? "زيادة حدة الصراع وإيذاء الآخرين" : "Intensifying the conflict to cause harm",
              language === "ar" ? "عدم اتخاذ أي فعل وترك الأمور للصدف" : "Doing absolutely nothing and leaving items to fate"
            ],
            correctAnswer: language === "ar" ? "اتخاذ مسار عقلاني مدروس يستند للتعاطف والإنسانية" : "Adopting a carefully measured rational path based on empathy"
          },
          {
            id: 4,
            question: language === "ar" ? "ما هي الفكرة الجوهرية في هذا الكتاب التي تعتقد أنها تلمس واقعنا الحالي وتستحق التطبيق؟" : "Which core theme in this book is highly applicable to our modern reality?",
            choices: [
              language === "ar" ? "ضرورة التعلم والنمو المستمر وتطوير الذات" : "The necessity of continuous learning, growth, and self-development",
              language === "ar" ? "فكرة العزلة الكاملة والابتعاد عن المجتمع" : "Complete isolation and withdrawal from society",
              language === "ar" ? "تفضيل التقليد الأعمى على التفكير النقدي" : "Preferring blind imitation over critical thinking",
              language === "ar" ? "ترك الأمور تسير بلا تخطيط أو وعي" : "Leaving affairs to run without planning or awareness"
            ],
            correctAnswer: language === "ar" ? "ضرورة التعلم والنمو المستمر وتطوير الذات" : "The necessity of continuous learning, growth, and self-development"
          },
          {
            id: 5,
            question: language === "ar" ? "كيف تقيم أسلوب الكاتب وبنائه للأحداث في إثراء حصيلتك الثقافية والجمالية؟" : "How do you evaluate the author's tone and structure in enriching your aesthetic taste?",
            choices: [
              language === "ar" ? "أسلوب بليغ يثير التفكير ويصيغ المعاني بجمال" : "An elegant tone that provokes critical thought and frames meaning beautifully",
              language === "ar" ? "أسلوب جاف يخلو من العاطفة والجمال اللغوي" : "A dry tone completely devoid of emotion and beauty",
              language === "ar" ? "أسلوب معقد جداً لا يخدم مصلحة القارئ" : "An overly complex structure that harms readability",
              language === "ar" ? "مكرر وممل جداً" : "Extremely repetitive and boring"
            ],
            correctAnswer: language === "ar" ? "أسلوب بليغ يثير التفكير ويصيغ المعاني بجمال" : "An elegant tone that provokes critical thought and frames meaning beautifully"
          }
        ];
        setQuestions(fallbackQuestions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  // Submit and check answers
  const handleSubmitQuiz = () => {
    let correctCount = 0;
    questions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    setScore(correctCount);
  };

  // Issue dynamic certificate of merit
  const handleIssueCertificate = () => {
    const certNum = "AC-CERT-" + Math.floor(100000 + Math.random() * 900000);
    const newCert: ReadingCertificate = {
      id: "cert-" + Date.now(),
      fullName: certForm.fullName.trim() || (user ? user.fullName : "قارئ متميز"),
      country: certForm.country.trim() || (user ? user.country : "الوطن العربي"),
      date: certForm.certDate,
      bookTitle,
      bookAuthor,
      certificateNumber: certNum,
      earnedAt: new Date().toLocaleDateString(language === "ar" ? "ar-EG" : "en-US")
    };

    setGeneratedCertificate(newCert);
    setMode("certifying");
  };

  return (
    <div className={`min-h-screen w-full flex flex-col overflow-hidden relative transition-colors duration-500 ${
      theme === "dark" 
        ? "bg-[#2A1A12] text-[#F3E9DB]" 
        : "bg-[#FFFDF9] text-[#2A1A12]"
    }`}>
      
      {/* Background Cover Top for Book Discussion */}
      <div 
        className="h-64 w-full relative flex items-center justify-center text-center p-6 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://i.ibb.co/9mzDwdxX/Chat-GPT-Image-29-2026-11-38-52.png")'
        }}
      >
        <div className="absolute inset-0 bg-[#2A1A12]/80 backdrop-blur-[1.5px] z-0" />
        
        <div className="relative z-10 flex flex-col items-center gap-2">
          {/* Back button */}
          <button
            onClick={onBack}
            className="absolute top-4 right-4 md:right-8 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#D8B982] transition-all flex items-center gap-1 font-cairo text-xs cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${language === 'ar' ? 'rotate-180' : ''}`} />
            {language === "ar" ? "الرئيسية" : "Hub"}
          </button>

          <BookOpen className="w-12 h-12 text-[#D8B982] animate-bounce" />
          <h1 className="font-marhey text-3xl md:text-4xl text-[#FFFDF9] font-bold">
            {curr.clubTitle}
          </h1>
          <p className="font-noto text-xs md:text-sm text-[#F3E9DB] max-w-xl opacity-90">
            {curr.clubSubtitle}
          </p>
        </div>
      </div>

      {/* Main interactive area */}
      <div className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          
          {/* SETUP MODE (Type name or Upload File) */}
          {mode === "setup" && (
            <motion.div
              key="setup-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4"
            >
              {/* Option A: Upload Book */}
              <div className="glass-panel p-6 rounded-3xl border border-[#D8B982]/30 flex flex-col items-center gap-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#33412E]/10 flex items-center justify-center text-[#33412E]">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-marhey text-lg text-[#33412E] font-bold">{curr.uploadBook}</h3>
                  <p className="font-cairo text-xs text-gray-500 mt-1 max-w-xs">{curr.uploadPrompt}</p>
                </div>

                <label className="w-full flex-1 flex flex-col items-center justify-center border-2 border-dashed border-[#A98A69]/30 rounded-2xl p-8 hover:bg-[#F3E9DB]/30 transition-all cursor-pointer">
                  <FileText className="w-10 h-10 text-[#A98A69]/60 mb-2" />
                  <span className="font-cairo text-xs text-[#2A1A12]/80">
                    {uploadedFileName ? uploadedFileName : (language === "ar" ? "اختر ملف كتاب (PDF, TXT, EPUB)" : "Choose book file")}
                  </span>
                  <input 
                    type="file"
                    accept=".pdf,.txt,.docx,.epub"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Option B: Type Title and Author */}
              <div className="glass-panel p-6 rounded-3xl border border-[#D8B982]/30 flex flex-col justify-between gap-6">
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#B58A42]/10 flex items-center justify-center text-[#B58A42]">
                    <Award className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-marhey text-lg text-[#2A1A12] font-bold">{curr.typeBook}</h3>
                    <p className="font-cairo text-xs text-gray-500 mt-1">{curr.writePrompt}</p>
                  </div>
                </div>

                <div className="space-y-4 text-right">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-cairo font-semibold text-[#A98A69]">{language === "ar" ? "اسم الكتاب" : "Book Title"}</label>
                    <input 
                      type="text"
                      dir="auto"
                      value={bookTitle}
                      onChange={(e) => setBookTitle(e.target.value)}
                      placeholder={curr.bookNamePlaceholder}
                      className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-sm text-right focus:outline-none focus:border-[#B58A42] w-full"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-cairo font-semibold text-[#A98A69]">{language === "ar" ? "اسم المؤلف (اختياري)" : "Author (Optional)"}</label>
                    <input 
                      type="text"
                      dir="auto"
                      value={bookAuthor}
                      onChange={(e) => setBookAuthor(e.target.value)}
                      placeholder={curr.authorPlaceholder}
                      className="px-4 py-3 rounded-xl bg-white border border-[#D8B982]/30 text-[#2A1A12] font-cairo text-sm text-right focus:outline-none focus:border-[#B58A42] w-full"
                    />
                  </div>
                </div>

                <button
                  onClick={handleStartWithTyped}
                  disabled={!bookTitle.trim()}
                  className="w-full py-3.5 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] disabled:opacity-50 text-[#2A1A12] font-cairo font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  {curr.startSession}
                </button>
              </div>
            </motion.div>
          )}

          {/* DISCUSSING MODE (The Smart Literary Chat Room) */}
          {mode === "discussing" && (
            <motion.div
              key="discussing-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col md:flex-row gap-6 mt-2 h-[500px]"
            >
              {/* Sidebar controls for the discussion */}
              <div className="w-full md:w-64 flex flex-col gap-4">
                <div className="glass-panel p-4 rounded-2xl border border-[#D8B982]/20 text-right space-y-3">
                  <h4 className="font-marhey text-xs text-[#B58A42] border-b border-[#D8B982]/20 pb-2">تفاصيل الجلسة</h4>
                  <p className="font-cairo text-xs text-gray-700 leading-relaxed">
                    📖 الكتاب: <strong>{bookTitle}</strong>
                  </p>
                  <p className="font-cairo text-xs text-gray-700 leading-relaxed">
                    ✍️ الكاتب: <strong>{bookAuthor}</strong>
                  </p>
                  <p className="font-cairo text-[10px] text-gray-400">
                    {language === "ar" ? "* تواصل مع أمورة لتحليل الأفكار والدروس المستفادة." : "* Discuss with Amora to unveil hidden messages."}
                  </p>
                </div>

                <button
                  onClick={handleRequestSummary}
                  className="w-full py-3 rounded-xl bg-white border border-[#D8B982] text-[#2A1A12] font-cairo font-semibold text-xs transition-all hover:bg-[#F3E9DB] shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#B58A42]" />
                  {curr.summarizeBtn}
                </button>

                <button
                  onClick={handleLoadQuiz}
                  className="w-full py-3.5 rounded-xl bg-[#33412E] hover:bg-[#24332A] text-white font-cairo font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Award className="w-4.5 h-4.5 text-[#D8B982]" />
                  {curr.testBtn}
                </button>
              </div>

              {/* Chat panel */}
              <div className="flex-1 glass-panel rounded-3xl border border-[#D8B982]/20 flex flex-col overflow-hidden h-full">
                
                {/* Chat dialogue list */}
                <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4">
                  {discussionMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-right font-noto text-sm leading-relaxed ${
                        msg.sender === "user" 
                          ? "bg-gradient-to-tr from-[#A98A69] to-[#B58A42] text-white rounded-tr-none" 
                          : "bg-white text-[#2A1A12] border border-[#D8B982]/20 rounded-tl-none"
                      }`}>
                        {/* Golden Highlights on Title name with clickable google link */}
                        {msg.text.split("\n").map((line, idx) => {
                          if (line.includes("**")) {
                            const parts = line.split("**");
                            return (
                              <p key={idx} className="mb-1">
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
                          return <p key={idx} className="mb-1">{line}</p>;
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Thinking status */}
                  {isThinking && (
                    <div className="flex justify-start items-center gap-2">
                      <div className="px-4 py-2.5 rounded-2xl bg-white border border-[#D8B982]/10 rounded-tl-none flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#B58A42] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full bg-[#B58A42] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full bg-[#B58A42] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Question Input form */}
                <form onSubmit={handleSendQuestion} className="p-3 bg-[#FFFDF9] border-t border-[#D8B982]/10 flex gap-2">
                  <button
                    type="submit"
                    className="p-3 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 rotate-180" />
                  </button>
                  <input 
                    type="text"
                    dir="auto"
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder={curr.typeMessage}
                    className="flex-1 px-4 py-2 bg-transparent text-[#2A1A12] placeholder-gray-400 focus:outline-none text-right font-cairo text-sm"
                  />
                </form>
              </div>
            </motion.div>
          )}

          {/* TESTING COMPREHENSION MODE (5 questions) */}
          {mode === "testing" && (
            <motion.div
              key="testing-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto flex flex-col gap-6 text-right mt-2"
            >
              <div className="bg-[#33412E] text-white p-6 rounded-3xl border border-[#D8B982]/30 flex flex-col gap-2">
                <div className="flex items-center gap-2 justify-end text-[#D8B982]">
                  <h2 className="font-marhey text-lg font-bold">{curr.testingTitle}</h2>
                  <HelpCircle className="w-6 h-6" />
                </div>
                <p className="font-cairo text-xs text-[#FFF9F2]/80 leading-relaxed">
                  {curr.testingDesc}
                </p>
              </div>

              {isLoadingQuiz ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <div className="w-12 h-12 rounded-full border-4 border-dashed border-[#B58A42] animate-spin" />
                  <span className="font-cairo text-xs text-gray-500">{language === "ar" ? "أمورة تصيغ أسئلة تحليليّة متميزة للكتاب..." : "Crafting analytical questions..."}</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {questions.map((q, idx) => (
                    <div key={q.id} className="glass-panel p-5 rounded-2xl border border-[#D8B982]/20 flex flex-col gap-3">
                      <h4 className="font-cairo font-bold text-sm text-[#2A1A12] flex gap-2 justify-end">
                        <span>{q.question}</span>
                        <span className="text-[#B58A42] font-mono">{idx + 1}.</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        {q.choices.map((choice, cidx) => (
                          <button
                            key={cidx}
                            onClick={() => setUserAnswers({ ...userAnswers, [q.id]: choice })}
                            className={`p-3 rounded-xl text-right font-cairo text-xs border transition-all cursor-pointer ${
                              userAnswers[q.id] === choice
                                ? "bg-[#33412E]/10 border-[#33412E] text-[#33412E] font-semibold"
                                : "bg-white border-[#D8B982]/10 text-gray-700 hover:bg-[#F3E9DB]/50"
                            }`}
                          >
                            {choice}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Actions depending on whether quiz was evaluated */}
                  {score === null ? (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(userAnswers).length < questions.length}
                      className="w-full py-4 rounded-xl bg-[#B58A42] hover:bg-[#D8B982] disabled:opacity-50 text-white font-cairo font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5" />
                      {curr.submitAnswers}
                    </button>
                  ) : (
                    <div className="p-6 rounded-3xl bg-white border border-[#D8B982]/30 flex flex-col items-center text-center gap-4 shadow-lg animate-fade-in-up">
                      <Award className="w-14 h-14 text-[#B58A42] animate-bounce" />
                      <h3 className="font-marhey text-lg text-[#33412E] font-bold">
                        {score >= 3 ? curr.congrats : curr.fail}
                      </h3>
                      <p className="font-cairo text-xs text-gray-500">
                        {language === "ar" ? `لقد أجبت بشكل صحيح على ${score} من أصل 5 أسئلة.` : `You answered ${score} out of 5 questions correctly.`}
                      </p>

                      {score >= 3 ? (
                        <div className="w-full mt-2">
                          {/* Certificate issuance form */}
                          <div className="border-t border-[#D8B982]/20 pt-4 text-right space-y-4 max-w-sm mx-auto">
                            <h4 className="font-marhey text-xs text-[#B58A42] font-semibold text-center">{curr.certFormTitle}</h4>
                            
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-cairo text-gray-600 flex items-center gap-1 justify-end">
                                {curr.certFullName} <User className="w-3.5 h-3.5 text-[#B58A42]" />
                              </label>
                              <input 
                                type="text"
                                dir="auto"
                                value={certForm.fullName}
                                onChange={(e) => setCertForm({ ...certForm, fullName: e.target.value })}
                                placeholder="اسمك الثلاثي المكتمل"
                                className="px-3 py-2 rounded-xl bg-white border border-[#D8B982]/30 text-sm focus:outline-none focus:border-[#B58A42] text-right"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-cairo text-gray-600 flex items-center gap-1 justify-end">
                                {curr.certCountry} <Globe className="w-3.5 h-3.5 text-[#B58A42]" />
                              </label>
                              <input 
                                type="text"
                                dir="auto"
                                value={certForm.country}
                                onChange={(e) => setCertForm({ ...certForm, country: e.target.value })}
                                placeholder="مصر، الجزائر، تونس..."
                                className="px-3 py-2 rounded-xl bg-white border border-[#D8B982]/30 text-sm focus:outline-none focus:border-[#B58A42] text-right"
                              />
                            </div>

                            {/* Luxury Calendar Date Picker */}
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-cairo text-gray-600 flex items-center gap-1 justify-end">
                                {curr.certDate} <Calendar className="w-3.5 h-3.5 text-[#B58A42]" />
                              </label>
                              <input 
                                type="date"
                                min="2026-01-01"
                                max="2027-12-31"
                                value={certForm.certDate}
                                onChange={(e) => setCertForm({ ...certForm, certDate: e.target.value })}
                                className="px-3 py-2 rounded-xl bg-white border border-[#D8B982]/30 text-sm focus:outline-none focus:border-[#B58A42] text-right"
                              />
                            </div>

                            <button
                              onClick={handleIssueCertificate}
                              className="w-full mt-4 py-3 rounded-xl bg-[#33412E] hover:bg-[#24332A] text-white font-cairo text-xs font-bold transition-all shadow-md cursor-pointer"
                            >
                              {curr.generateCertBtn}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setScore(null); setUserAnswers({}); }}
                          className="px-6 py-2.5 rounded-xl bg-[#B58A42] hover:bg-[#D8B982] text-white font-cairo text-xs transition-all cursor-pointer"
                        >
                          {language === "ar" ? "أعد المحاولة" : "Retry Quiz"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* CERTIFYING MODE (Displaying reading certificate on high-end printable canvas) */}
          {mode === "certifying" && generatedCertificate && (
            <motion.div
              key="certifying-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto flex flex-col items-center gap-6 mt-4"
            >
              {/* Premium Issuance reader Certificate with brand palette (White, light green, dark green, browns) */}
              <div
                ref={certificateRef}
                id="reading-completions-certificate"
                className="relative w-full aspect-[1.414/1] md:aspect-[1.5/1] bg-[#FFFDF9] border-[16px] border-[#33412E] p-6 md:p-10 text-center flex flex-col justify-between shadow-2xl rounded-sm text-[#2A1A12] select-none overflow-hidden print:border-[12px] print:shadow-none"
                style={{
                  backgroundImage: `radial-gradient(rgba(216, 185, 130, 0.08) 1.5px, transparent 1.5px)`,
                  backgroundSize: '16px 16px'
                }}
              >
                {/* Thin inner gold outline */}
                <div className="absolute inset-2 border-2 border-[#D8B982] pointer-events-none z-10" />
                {/* Corners */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#B58A42] z-10" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#B58A42] z-10" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#B58A42] z-10" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#B58A42] z-10" />

                {/* Semi-transparent watermark background logo */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                  <img 
                    src="https://i.ibb.co/zWmjVYpy/Whats-App-Image-2026-06-29-at-9-04-36-AM.jpg" 
                    alt="Watermark Logo"
                    className="w-1/2 max-w-[280px] aspect-square object-contain opacity-[0.07] rounded-full mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Header */}
                <div className="relative z-10 flex flex-col items-center gap-1">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-[2px] bg-[#A98A69]" />
                    <Award className="w-8 h-8 text-[#B58A42]" />
                    <span className="w-8 h-[2px] bg-[#A98A69]" />
                  </div>
                  <h2 className="text-xl md:text-2xl font-aref font-bold text-[#33412E] tracking-wide drop-shadow-sm">
                    {curr.certTitle}
                  </h2>
                  <h3 className="text-[10px] md:text-xs font-cinzel text-[#A98A69] tracking-widest uppercase font-semibold">
                    {language === "ar" ? "نادي قراءة Alaa Collective" : "Alaa Collective Book Club"}
                  </h3>
                </div>

                {/* Certificate Body */}
                <div className="relative z-10 flex flex-col items-center gap-2 md:gap-3 my-auto">
                  <span className="text-[10px] md:text-xs font-noto text-[#A98A69] italic">
                    {language === "ar" ? "تُشهد إدارة الملتقى بكل فخر واعتزاز بأن القارئ:" : "We proudly certify that the distinguished reader:"}
                  </span>
                  
                  {/* Recipient Full name */}
                  <h1 className="text-2xl md:text-3xl font-marhey font-extrabold text-[#2A1A12] py-1 border-b-2 border-[#D8B982]/40 min-w-[280px]">
                    {generatedCertificate.fullName}
                  </h1>

                  <p className="text-xs font-noto leading-relaxed text-[#2A1A12]/80 max-w-lg mx-auto py-1">
                    {curr.certText} <strong className="text-[#33412E] font-bold">**{generatedCertificate.bookTitle}**</strong> للمؤلف <strong className="text-[#33412E]">{generatedCertificate.bookAuthor}</strong>.
                  </p>
                </div>

                {/* Footer and Signatures */}
                <div className="relative z-10 flex justify-between items-end border-t border-[#D8B982]/30 pt-3 px-4 text-left">
                  <div className="flex flex-col justify-end gap-1 text-right">
                    <span className="text-[9px] font-mono text-[#A98A69]">
                      {curr.certNum} <strong className="text-[#33412E]">{generatedCertificate.certificateNumber}</strong>
                    </span>
                    <span className="text-[9px] font-mono text-[#A98A69]">
                      {language === "ar" ? "التاريخ المعتمد:" : "Date:"} <strong className="text-[#33412E]">{generatedCertificate.date}</strong>
                    </span>
                    <span className="text-[9px] font-mono text-[#A98A69]">
                      {language === "ar" ? "موطن القارئ:" : "Country:"} <strong className="text-[#33412E]">{generatedCertificate.country}</strong>
                    </span>
                  </div>

                  {/* Certified Blue Stamp of Alaa Collective (Arabic & English) */}
                  <div className="relative flex flex-col items-center justify-center select-none">
                    <div className="relative w-16 h-16 rounded-full border-4 border-double border-blue-600 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[0.5px] rotate-12 shadow-[0_0_2px_rgba(37,99,235,0.2)] p-0.5 text-blue-600 font-bold">
                      {/* Inner dashed ring */}
                      <div className="absolute inset-0.5 rounded-full border border-dashed border-blue-500 pointer-events-none" />
                      
                      {/* Circular text simulation */}
                      <div className="text-[6px] font-mono tracking-tighter uppercase text-center leading-none mt-1 text-blue-700">
                        ALAA COLLECTIVE
                      </div>
                      
                      {/* Certified center text with a star */}
                      <div className="my-0.5 py-0.5 px-1 bg-blue-600 text-white rounded text-[7px] font-cairo tracking-wide uppercase font-extrabold rotate-[-4deg] shadow-sm">
                        معتمد ★ APPROVED
                      </div>
                      
                      <div className="text-[6px] font-cairo tracking-tighter text-center leading-none mb-1 text-blue-700">
                        آلاء كوليكتيف
                      </div>
                    </div>
                    <span className="text-[8px] font-cairo font-bold text-blue-600/80 tracking-wider mt-1 block">
                      {language === "ar" ? "ختم رسمي معتمد" : "Official Blue Stamp"}
                    </span>
                  </div>

                  {/* Signature Alaa */}
                  <div className="flex flex-col items-center justify-end text-center">
                    <div className="font-aref italic text-[#33412E] font-bold text-lg md:text-xl transform -rotate-3 select-none">
                      الآء
                    </div>
                    <span className="w-20 h-[0.5px] bg-[#A98A69]/50 my-1" />
                    <span className="text-[9px] font-cairo text-[#A98A69]">
                      {language === "ar" ? "توقيع آلاء" : "Signature of Alaa"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action operations underneath issued certificate */}
              <div className="flex flex-wrap gap-3 justify-center w-full max-w-md">
                <button
                  onClick={downloadCertificateAsPng}
                  className="px-5 py-3 rounded-xl bg-[#33412E] hover:bg-[#24332A] text-white font-cairo text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#D8B982]" />
                  {language === "ar" ? "تحميل الشهادة (PNG)" : "Download (PNG)"}
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-5 py-3 rounded-xl bg-[#33412E]/90 hover:bg-[#24332A] text-white font-cairo text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-4 h-4 text-[#D8B982]" />
                  {language === "ar" ? "تحميل الشهادة (PDF)" : "Download (PDF)"}
                </button>

                <button
                  onClick={() => alert(language === "ar" ? "تم نسخ رابط الشهادة بنجاح!" : "Reader Certificate link copied!")}
                  className="px-5 py-3 rounded-xl bg-white text-[#2A1A12] border border-[#D8B982] hover:bg-[#F3E9DB] font-cairo text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  {curr.shareCert}
                </button>

                <button
                  onClick={onBack}
                  className="px-5 py-3 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] font-cairo text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  {curr.backToHub}
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
