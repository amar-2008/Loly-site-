import React, { useState, useRef } from "react";
import { UserProfile } from "./types";
import { Award, Shield, User, Globe, Calendar, LogIn, ChevronRight, Check, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toPng } from "html-to-image";

interface AuthProps {
  onLogin: (user: UserProfile) => void;
  onStartGuest: () => void;
  language: "ar" | "en";
}

export default function Auth({ onLogin, onStartGuest, language }: AuthProps) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    country: "",
    age: "",
    gender: "male",
    joinedAt: "",
  });
  const [error, setError] = useState("");
  const [registeredUser, setRegisteredUser] = useState<UserProfile | null>(null);
  const certificateRef = useRef<HTMLDivElement>(null);

  const t = {
    ar: {
      welcomeTitle: "مرحباً بك في عالم Alaa Collective",
      welcomeDesc: "مساحة مخصصة لمحبي القراءة والإبداع واكتشاف الأفكار الجديدة. انضم إلى مجتمعنا لتأليف الكتب، مناقشتها، وإطلاق العنان لشغفك.",
      registerBtn: "انضم إلينا كعضو مميز",
      guestBtn: "البدء كزائر واستكشاف الموقع",
      guestNotice: "يمكنك إنشاء حساب لاحقاً للحصول على الشهادات والاحتفاظ بإنجازاتك في أي وقت.",
      fullName: "الاسم الثلاثي بالكامل",
      country: "البلد أو الدولة",
      age: "العمر بالسنوات",
      gender: "الجنس",
      male: "ذكر",
      female: "أنثى",
      registerSubmit: "تأكيد العضوية واستلام الشهادة",
      fillAll: "يرجى ملء جميع الحقول المطلوبة لتوليد شهادتك الرسمية.",
      certTitle: "شهادة استحقاق وعضوية",
      certSubtitle: "مجتمع Alaa Collective الإبداعي",
      certText: "يسر مجتمع Alaa Collective الترحيب بانضمامك كعضو فاعل ومميز في عالمنا الإبداعي المخصص للتعلم وتطوير المهارات. متمنين لك رحلة حافلة بالمعرفة والشغف والإلهام المستمر.",
      certAwardedTo: "تُمنح هذه العضوية بكل تقدير لـ:",
      certNum: "رقم العضوية:",
      certStamp: "ختم الإدارة المشترك",
      certSignature: "توقيع آلاء",
      downloadCert: "تحميل الشهادة كمستند",
      enterHub: "الدخول إلى واجهة المكتبة",
      shareCert: "مشاركة الإنجاز",
      guestPrompt: "هل ترغب في الانضمام للمجتمع لاحقاً لحفظ تقدمك؟"
    },
    en: {
      welcomeTitle: "Welcome to Alaa Collective World",
      welcomeDesc: "A dedicated digital sanctuary for reading lovers, creative minds, and book discoverers. Join our custom world of literature, ideas, and AI creation.",
      registerBtn: "Join Us as a Premium Member",
      guestBtn: "Explore as Guest Reader",
      guestNotice: "You can create an account later to claim reading certificates and save your milestones.",
      fullName: "Full Three-Part Name",
      country: "Country of Residence",
      age: "Age in Years",
      gender: "Gender",
      male: "Male",
      female: "Female",
      registerSubmit: "Confirm Membership & Generate Certificate",
      fillAll: "Please fill out all the required fields to issue your official certificate.",
      certTitle: "Certificate of Merit & Membership",
      certSubtitle: "Alaa Collective Creative Community",
      certText: "The Alaa Collective Literary Community proudly welcomes you as an active and distinguished member of our creative space dedicated to reading, writing, and self-development.",
      certAwardedTo: "This certificate is proudly awarded to:",
      certNum: "Membership No:",
      certStamp: "Official Stamp",
      certSignature: "Signature: Alaa",
      downloadCert: "Download Certificate",
      enterHub: "Enter the Library Hub",
      shareCert: "Share Achievement",
      guestPrompt: "Would you like to join the community later to secure your progress?"
    }
  };

  const curr = t[language];

  const convertArabicNumerals = (str: string) => {
    return str.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.country.trim()) {
      setError(language === "ar" ? "يرجى كتابة الاسم والبلد لتوليد الشهادة." : "Please enter your name and country.");
      return;
    }

    const membershipId = "AC-" + Math.floor(100000 + Math.random() * 900000);
    
    let displayJoinedAt = formData.joinedAt;
    if (displayJoinedAt) {
      try {
        displayJoinedAt = new Date(displayJoinedAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US");
      } catch (err) {}
    } else {
      displayJoinedAt = new Date().toLocaleDateString(language === "ar" ? "ar-EG" : "en-US");
    }

    const parsedAge = parseInt(convertArabicNumerals(formData.age)) || 20;

    const newUser: UserProfile = {
      fullName: formData.fullName.trim(),
      country: formData.country.trim(),
      age: parsedAge,
      gender: formData.gender,
      isGuest: false,
      joinedAt: displayJoinedAt,
      membershipId,
    };

    setRegisteredUser(newUser);
    setShowRegisterModal(false);
    setError("");
  };

  const triggerPrint = () => {
    window.print();
  };

  const downloadCertificateAsPng = () => {
    if (certificateRef.current) {
      toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2 })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `Alaa_Collective_Certificate_${registeredUser?.fullName || "Member"}.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error("Oops, something went wrong!", err);
        });
    }
  };

  return (
    <div 
      className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 overflow-hidden"
      style={{
        backgroundImage: 'url("https://i.ibb.co/JRDgKC74/Chat-GPT-Image-29-2026-11-06-31.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Absolute dark/glowing Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2A1A12]/80 via-[#24332A]/70 to-[#120E0A]/90 backdrop-blur-[2px] z-0" />

      {/* Floating subtle gold sparkles */}
      <div className="dust-container">
        <div className="dust-particle w-1 h-1 bg-[#D8B982]/60 top-[15%] left-[20%] animate-sparkle" />
        <div className="dust-particle w-2 h-2 bg-[#D8B982]/40 top-[45%] left-[75%] animate-sparkle" style={{ animationDelay: '1s' }} />
        <div className="dust-particle w-1.5 h-1.5 bg-[#D8B982]/50 top-[70%] left-[30%] animate-sparkle" style={{ animationDelay: '2s' }} />
      </div>

      <AnimatePresence mode="wait">
        {!registeredUser ? (
          <motion.div 
            key="welcome-pane"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1 }}
            className="relative z-10 w-full max-w-2xl text-center flex flex-col items-center gap-6 px-4"
          >
            {/* Elegant Breathing Logo */}
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative w-44 h-44 rounded-full overflow-hidden shadow-2xl border-2 border-[#D8B982] bg-gradient-to-tr from-[#2A1A12] to-[#33412E]"
            >
              <img 
                src="https://i.ibb.co/zWmjVYpy/Whats-App-Image-2026-06-29-at-9-04-36-AM.jpg" 
                alt="Alaa Collective Logo" 
                className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-[#D8B982]/10 mix-blend-overlay" />
            </motion.div>

            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-marhey text-white tracking-wide drop-shadow-lg font-bold">
                {curr.welcomeTitle}
              </h1>
              <p className="text-[#F3E9DB] font-noto leading-relaxed text-sm md:text-base max-w-xl mx-auto opacity-90 drop-shadow-md">
                {curr.welcomeDesc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mt-4 justify-center">
              <button
                id="register-open-btn"
                onClick={() => setShowRegisterModal(true)}
                className="px-6 py-4 rounded-2xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] font-cairo font-bold transition-all duration-300 transform hover:scale-[1.03] shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Award className="w-5 h-5" />
                {curr.registerBtn}
              </button>

              <button
                id="guest-start-btn"
                onClick={onStartGuest}
                className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-[#FFF9F2] border border-[#D8B982]/30 font-cairo font-medium transition-all duration-300 transform hover:scale-[1.03] flex items-center justify-center gap-2 cursor-pointer"
              >
                {curr.guestBtn}
                <ChevronRight className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <p className="text-[#A98A69] text-xs font-noto max-w-sm opacity-80 mt-2">
              {curr.guestNotice}
            </p>
          </motion.div>
        ) : (
          /* PREMIUM ISSUED MEMBERSHIP CERTIFICATE (Light theme with specific logo palette: White, light green, dark green, light brown, brown) */
          <motion.div
            key="issued-certificate"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", duration: 1.2 }}
            className="relative z-10 w-full max-w-3xl flex flex-col items-center gap-6 mt-4"
          >
            {/* The Actual Certificate Component */}
            <div 
              ref={certificateRef}
              id="membership-certificate"
              className="relative w-full aspect-[1.414/1] md:aspect-[1.5/1] bg-[#FFFDF9] border-[16px] border-[#33412E] p-6 md:p-10 text-center flex flex-col justify-between shadow-2xl rounded-sm text-[#2A1A12] select-none overflow-hidden print:border-[12px] print:shadow-none"
              style={{
                backgroundImage: `radial-gradient(rgba(216, 185, 130, 0.08) 1.5px, transparent 1.5px)`,
                backgroundSize: '16px 16px'
              }}
            >
              {/* Luxury gold inner thin border */}
              <div className="absolute inset-2 border-2 border-[#D8B982] pointer-events-none z-10" />
              {/* Luxury corners */}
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

              {/* Certificate Header */}
              <div className="relative z-10 flex flex-col items-center gap-1 md:gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-[2px] bg-[#A98A69]" />
                  <Award className="w-8 h-8 text-[#B58A42] animate-pulse" />
                  <span className="w-8 h-[2px] bg-[#A98A69]" />
                </div>
                <h2 className="text-2xl md:text-3xl font-aref font-bold text-[#33412E] tracking-wider drop-shadow-sm">
                  {curr.certTitle}
                </h2>
                <h3 className="text-xs md:text-sm font-cinzel text-[#A98A69] tracking-widest uppercase font-semibold">
                  {curr.certSubtitle}
                </h3>
              </div>

              {/* Certificate Body */}
              <div className="relative z-10 flex flex-col items-center gap-3 md:gap-4 my-auto">
                <span className="text-xs md:text-sm font-noto text-[#A98A69] italic">
                  {curr.certAwardedTo}
                </span>
                
                {/* User's Name displayed in super premium font */}
                <h1 className="text-3xl md:text-4xl font-marhey font-extrabold text-[#2A1A12] py-2 border-b-2 border-[#D8B982]/40 min-w-[280px]">
                  {registeredUser.fullName}
                </h1>

                <p className="text-xs md:text-sm font-noto leading-relaxed text-[#2A1A12]/80 max-w-lg mx-auto py-1">
                  {curr.certText}
                </p>
              </div>

              {/* Certificate Footer with logo stamp and signature */}
              <div className="relative z-10 flex justify-between items-end border-t border-[#D8B982]/30 pt-4 px-4 text-left">
                <div className="flex flex-col justify-end gap-1">
                  <span className="text-[10px] font-mono text-[#A98A69]">
                    {curr.certNum} <strong className="text-[#33412E]">{registeredUser.membershipId}</strong>
                  </span>
                  <span className="text-[10px] font-mono text-[#A98A69]">
                    {language === "ar" ? "التاريخ:" : "Date:"} <strong className="text-[#33412E]">{registeredUser.joinedAt}</strong>
                  </span>
                  <span className="text-[10px] font-mono text-[#A98A69]">
                    {language === "ar" ? "البلد:" : "Country:"} <strong className="text-[#33412E]">{registeredUser.country}</strong>
                  </span>
                </div>

                {/* Certified Blue Stamp of Alaa Collective (Arabic & English) */}
                <div className="relative flex flex-col items-center justify-center select-none">
                  <div className="relative w-20 h-20 rounded-full border-4 border-double border-blue-600 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[0.5px] rotate-12 shadow-[0_0_2px_rgba(37,99,235,0.2)] p-1 text-blue-600 font-bold">
                    {/* Inner dashed ring */}
                    <div className="absolute inset-1 rounded-full border border-dashed border-blue-500 pointer-events-none" />
                    
                    {/* Circular text simulation */}
                    <div className="text-[7px] font-mono tracking-tighter uppercase text-center leading-none mt-1 text-blue-700">
                      ALAA COLLECTIVE
                    </div>
                    
                    {/* Certified center text with a star */}
                    <div className="my-0.5 py-0.5 px-1.5 bg-blue-600 text-white rounded text-[8px] font-cairo tracking-wide uppercase font-extrabold rotate-[-4deg] shadow-sm">
                      معتمد ★ APPROVED
                    </div>
                    
                    <div className="text-[7px] font-cairo tracking-tighter text-center leading-none mb-1 text-blue-700">
                      آلاء كوليكتيف
                    </div>
                  </div>
                  <span className="text-[9px] font-cairo font-bold text-blue-600/80 tracking-wider mt-1 block">
                    {language === "ar" ? "ختم رسمي معتمد" : "Official Blue Stamp"}
                  </span>
                </div>

                {/* Digital Signature */}
                <div className="flex flex-col items-center justify-end text-center">
                  <div className="font-aref italic text-[#33412E] font-bold text-xl md:text-2xl transform -rotate-3 select-none tracking-wider font-semibold">
                    الآء
                  </div>
                  <span className="w-24 h-[1px] bg-[#A98A69]/60 my-1" />
                  <span className="text-[10px] font-cairo text-[#A98A69]">
                    {curr.certSignature}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions block underneath certificate - NEVER closes automatically */}
            <div className="flex flex-wrap gap-3 justify-center w-full max-w-lg mt-2">
              <button
                id="download-cert-png-btn"
                onClick={downloadCertificateAsPng}
                className="px-5 py-3 rounded-xl bg-[#33412E] hover:bg-[#24332A] text-white font-cairo text-xs font-semibold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-[#D8B982]" />
                {language === "ar" ? "تحميل الشهادة (PNG)" : "Download (PNG)"}
              </button>

              <button
                id="download-cert-pdf-btn"
                onClick={triggerPrint}
                className="px-5 py-3 rounded-xl bg-[#33412E]/90 hover:bg-[#24332A] text-white font-cairo text-xs font-semibold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4 text-[#D8B982]" />
                {language === "ar" ? "تحميل الشهادة (PDF)" : "Download (PDF)"}
              </button>

              <button
                id="share-cert-btn"
                onClick={() => alert(language === "ar" ? "تم نسخ رابط الشهادة في الحافظة بنجاح!" : "Certificate link copied to clipboard!")}
                className="px-5 py-3 rounded-xl bg-white text-[#2A1A12] border border-[#D8B982] hover:bg-[#F3E9DB] font-cairo text-sm font-medium transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                {curr.shareCert}
              </button>

              <button
                id="enter-site-btn"
                onClick={() => onLogin(registeredUser)}
                className="px-6 py-3 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] font-cairo text-sm font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer"
              >
                {curr.enterHub}
                <ChevronRight className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Registration glass modal */}
      <AnimatePresence>
        {showRegisterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRegisterModal(false)}
              className="absolute inset-0 bg-[#2A1A12]/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-[#D8B982]/30 z-10 flex flex-col"
              style={{
                backgroundImage: 'url("https://i.ibb.co/Ldyx2ZjH/Chat-GPT-Image-29-2026-11-50-25.png")',
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Overlay inside register form */}
              <div className="absolute inset-0 bg-[#2A1A12]/92 backdrop-blur-[1px] z-0" />

              <div className="relative p-6 md:p-8 z-10 flex flex-col gap-6 text-white text-right">
                <div className="flex justify-between items-center border-b border-[#D8B982]/20 pb-4">
                  <button 
                    onClick={() => setShowRegisterModal(false)}
                    className="text-white/60 hover:text-white text-xl cursor-pointer"
                  >
                    ✕
                  </button>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-marhey text-[#D8B982] font-bold">
                      {language === "ar" ? "طلب العضوية الإبداعية" : "Request Creative Membership"}
                    </h3>
                    <Shield className="w-5 h-5 text-[#D8B982]" />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/20 border-r-4 border-red-500 p-3 rounded-lg text-sm font-cairo">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-cairo text-[#F3E9DB] flex items-center gap-1 justify-end">
                      {curr.fullName} <User className="w-3.5 h-3.5 text-[#D8B982]" />
                    </label>
                    <input 
                      type="text"
                      dir="auto"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder={language === "ar" ? "مثال: عمار مصطفى كمال" : "e.g., Ammar Mostafa"}
                      className="px-4 py-3 rounded-xl bg-white/5 border border-[#D8B982]/30 text-white font-cairo text-sm focus:outline-none focus:border-[#D8B982] text-right transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-cairo text-[#F3E9DB] flex items-center gap-1 justify-end">
                      {curr.country} <Globe className="w-3.5 h-3.5 text-[#D8B982]" />
                    </label>
                    <input 
                      type="text"
                      dir="auto"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      placeholder={language === "ar" ? "مثال: مصر، الجزائر، تونس" : "e.g., Egypt, Algeria"}
                      className="px-4 py-3 rounded-xl bg-white/5 border border-[#D8B982]/30 text-white font-cairo text-sm focus:outline-none focus:border-[#D8B982] text-right transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-cairo text-[#F3E9DB] flex items-center gap-1 justify-end">
                      {curr.age} <Calendar className="w-3.5 h-3.5 text-[#D8B982]" />
                    </label>
                    <input 
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder={language === "ar" ? "مثال: 24" : "e.g., 24"}
                      className="px-4 py-3 rounded-xl bg-white/5 border border-[#D8B982]/30 text-white font-cairo text-sm focus:outline-none focus:border-[#D8B982] text-right transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-cairo text-[#F3E9DB] flex items-center gap-1 justify-end">
                      {language === "ar" ? "تاريخ العضوية في الشهادة (اختياري)" : "Membership Date on Certificate (Optional)"} <Calendar className="w-3.5 h-3.5 text-[#D8B982]" />
                    </label>
                    <input 
                      type="date"
                      value={formData.joinedAt}
                      onChange={(e) => setFormData({ ...formData, joinedAt: e.target.value })}
                      className="px-4 py-3 rounded-xl bg-white/5 border border-[#D8B982]/30 text-white font-cairo text-sm focus:outline-none focus:border-[#D8B982] text-right transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-cairo text-[#F3E9DB] flex items-center gap-1 justify-end">
                      {curr.gender}
                    </label>
                    <div className="flex gap-4 justify-end mt-1">
                      <label className="flex items-center gap-2 cursor-pointer font-cairo text-sm text-[#F3E9DB]">
                        <span>{curr.female}</span>
                        <input 
                          type="radio" 
                          name="gender" 
                          value="female" 
                          checked={formData.gender === "female"}
                          onChange={() => setFormData({ ...formData, gender: "female" })}
                          className="accent-[#D8B982]"
                        />
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-cairo text-sm text-[#F3E9DB]">
                        <span>{curr.male}</span>
                        <input 
                          type="radio" 
                          name="gender" 
                          value="male" 
                          checked={formData.gender === "male"}
                          onChange={() => setFormData({ ...formData, gender: "male" })}
                          className="accent-[#D8B982]"
                        />
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="submit-register-form"
                    className="mt-4 px-6 py-4 rounded-xl bg-[#D8B982] hover:bg-[#B58A42] text-[#2A1A12] font-cairo font-bold transition-all text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    {curr.registerSubmit}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
