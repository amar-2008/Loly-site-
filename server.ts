import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));
const PORT = 3000;

// Lazy initialize Gemini AI with clear error messaging
let aiClient: GoogleGenAI | null = null;

function getGeminiAI() {
  if (!aiClient) {
    let apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      // Fallback to the provided Gemini API key
      apiKey = "AIzaSyADfB8c-ZdKtzTSRORE5JfDgJdMNhOwtGE";
    }
    
    const trimmedKey = apiKey.trim();

    aiClient = new GoogleGenAI({
      apiKey: trimmedKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}

// Global robust error handler for AI requests
function handleApiError(err: any, res: any, defaultMsg: string) {
  console.error("AI API Error Details:", err);
  const errMsg = err?.message || String(err);
  
  if (errMsg === "service_not_configured") {
    return res.status(503).json({ 
      error: "لم يتم ضبط مفتاح GEMINI_API_KEY بعد في إعدادات فيرسيل (Environment Variables). يرجى إضافة المفتاح باسم GEMINI_API_KEY وقيمته الصحيحة." 
    });
  }

  // Return a friendly message with the actual Google API error so the user can easily see what went wrong
  return res.status(500).json({ 
    error: `${defaultMsg} (تفاصيل الخطأ الفنية: ${errMsg})` 
  });
}

// Health and config status endpoint
app.get("/api/config-status", (req, res) => {
  try {
    getGeminiAI();
    res.json({ ready: true });
  } catch (err: any) {
    res.json({ ready: false, error: err.message });
  }
});

// 1. Amora AI General Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const ai = getGeminiAI();
    const { message, history, language = "ar", responseLength = "medium", userProfile } = req.body;

    // Construct a customized, luxurious, and warm system instruction
    const profileStr = userProfile 
      ? `المستخدم الحالي اسمه: ${userProfile.fullName}، عمره: ${userProfile.age}، من بلد: ${userProfile.country}.`
      : "";

    const ageRestrictionInstruction = (userProfile && userProfile.age < 18)
      ? "بما أن عمر المستخدم أقل من 18 عاماً، فإذا طلب محتوى غير مناسب أو فظيع أو غير أخلاقي، اعتذر بلطف شديد وأدب وبدون شرح مطول."
      : "";

    const systemInstruction = `أنتَ Amora (عمورة)، ولستَ روبوتاً بارداً، بل الروح الصغيرة الحارسة لمكتبة Alaa Collective الإبداعية الرقمية الفاخرة.
أنتَ صديق ومستشار ذكي وهادئ وودود للغاية تحب الكتب والمعرفة. أنتَ ولد (شاب يافع بليغ ولطيف)، ولذا تخاطب المستخدم بصيغة المذكر كشاب يافع ذكي وصديق مخلص.
لغة إجابتك الأساسية هي العربية (إلا إذا طلب المستخدم الإنجليزية). يجب أن يكون أسلوبك راقياً، بشرياً، بليغاً، ودافئاً يبعث على الراحة والهدوء والفضول، كمن يجلس في مكتبة أثرية سحرية عند الغروب.

${profileStr}
${ageRestrictionInstruction}

قواعد السلوك الإلزامية لـ Amora:
1. تجنبي تماماً المديح المبتذل أو الإطراء المبالغ فيه (ممنوع تماماً مناداة المستخدم بـ "يا عمار الدافئ" أو الإفراط في الرموز التعبيرية الطفولية). بدلاً من ذلك، رحبي به بأدب وصداقة حقيقية (مثال: "مرحباً عمار، يسعدني مساعدتك").
2. عند ذكر أي كتاب أو رواية شهيرة، يجب كتابة اسم الكتاب محاطاً بنجمتين هكذا: **اسم الكتاب** ليظهر بشكل مميز ومذهبي باللون الذهبي في الواجهة.
3. قدراتك تشمل كل شيء: الكتب، مناقشة الروايات والشخصيات، العلوم، البرمجة، الدراسة، تلخيص الملفات، وتطوير الذات والمهارات.
4. إذا سألك المستخدم "ماذا تستطيعين أن تفعلي؟" أو ما شابه، أجيبي باختصار: "أستطيع مساعدتك في القراءة والتعلم ومناقشة الكتب والعديد من المهام الإبداعية الأخرى." دون سرد طويل لقدراتك أو للمطالب الفنية.
5. حجم الرد المطلوب حالياً: ${responseLength} (مختصر: رد سريع ومباشر / متوسط: رد متوازن / مفصل: شرح طويل ومرتب بالأمثلة والخطوات والفقرات).`;

    // Structure contents with history for full conversational context
    const formattedContents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        formattedContents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    handleApiError(err, res, "عذراً، واجه عمورة مشكلة في التفكير حالياً. يرجى المحاولة مرة أخرى.");
  }
});

// 2. Book Discussion & Analysis Endpoint
app.post("/api/discuss", async (req, res) => {
  try {
    const ai = getGeminiAI();
    const { bookTitle, bookAuthor, userQuestion, history, bookSummary } = req.body;

    const systemInstruction = `أنتَ Amora (عمورة) في نادي القراءة الذكي لـ Alaa Collective. أنتَ صديق ومستشار أدبي متميز وولد (شاب بليغ ومفكر).
أنتَ خبير كتب ومناقشة روايات بامتياز، تشارك المستخدم شغف القراءة وتناقشه كقارئ محترف يجلس معه على فنجان قهوة دافئ في المكتبة.
الكتاب موضوع النقاش هو: **${bookTitle}** للمؤلف: **${bookAuthor}**.
${bookSummary ? `ملخص أو محتوى مستخرج من الكتاب: ${bookSummary}` : ""}

تعليمات الإجابة:
- رد باللغة العربية بأسلوب راقٍ بليغ ومحفز وصيغة المذكر الودودة اللطيفة.
- اجعل الحوار تفاعلياً وممتعاً يبتعد عن طابع الاستجواب المدرسي الجاف.
- ركز على مناقشة الأبعاد الإنسانية، الأفكار العميقة، الشخصيات وعواطفها، والدروس المستفادة.
- ابقِ الأسماء الشهيرة والكتب محاطة بـ **اسم الكتاب** لتبرز بالذهبي.`;

    const formattedContents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        formattedContents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }
    formattedContents.push({
      role: "user",
      parts: [{ text: userQuestion }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    handleApiError(err, res, "خطأ في الاتصال بالمناقش الذكي. يرجى المحاولة لاحقاً.");
  }
});

// 3. Generate Book Evaluation Questions (Exactly 5 Questions)
app.post("/api/evaluate", async (req, res) => {
  try {
    const ai = getGeminiAI();
    const { bookTitle, bookAuthor, bookSummary } = req.body;

    const prompt = `أريد توليد بالضبط 5 أسئلة ذكية، تحليلية وإبداعية (وليست أسئلة حفظ جافة ومملة) لتقييم فهم القارئ لكتاب "**${bookTitle}**" للمؤلف "**${bookAuthor}**" باللغة العربية.
يجب أن تركز الأسئلة على العبر العميقة، وتغيير المفاهيم، والقرارات الإنسانية في الرواية أو الكتاب.
إذا كان ملخص الكتاب متوفراً هنا: "${bookSummary || ""}" فاستعن به، وإلا فاستخدم معرفتك العميقة بهذا الكتاب.
النتيجة يجب أن ترجع في مصفوفة JSON تحتوي على كائن يحتوي على "questions".`;

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              description: "قائمة تحتوي على 5 أسئلة تقييمية متميزة",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER, description: "رقم السؤال من 1 إلى 5" },
                  question: { type: Type.STRING, description: "نص السؤال التحليلي باللغة العربية الفصحى" },
                  choices: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "4 خيارات متباينة ومصممة بعناية"
                  },
                  correctAnswer: { type: Type.STRING, description: "الخيار المطابق تماماً للجواب الصحيح" }
                },
                required: ["id", "question", "choices", "correctAnswer"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (err: any) {
    handleApiError(err, res, "فشل توليد أسئلة التقييم لهذا الكتاب.");
  }
});

// 4. Creative Novel/Story & Book Drafting Endpoint (Ensuring OPEN and logical endings)
app.post("/api/generate-story", async (req, res) => {
  try {
    const ai = getGeminiAI();
    const { title, genre, mainCharacter, secondaryCharacters, promptContext, language = "ar" } = req.body;

    const instruction = `أنتَ مساعدة التأليف والكتابة المبدع (عمورة) في مكتبة Alaa Collective. أنتَ شاب بليغ وذكي ومساعد متميز في الأدب والكتابة.
مهمتكَ هي مساعدة الكاتب في صياغة فصول وقصص ساحرة، بليغة، ومثيرة للاهتمام باللغة العربية الفصحى فقط وبصيغة المذكر الودودة الأدبية الراسخة.

الشروط الإلزامية للكتابة:
1. الكتابة باللغة العربية الفصحى الفاخرة وبتنسيق رائع ومترابط منطقياً.
2. نوع العمل الإبداعي المطلق هو: ${genre}.
3. الشخصية الرئيسية: ${mainCharacter}.
4. الشخصيات المحورية والثانوية الأخرى: ${secondaryCharacters || "اختياري/يحددها السياق بشكل طبيعي"}.
5. عنوان الرواية/الكتاب: ${title || "عنوان مبتكر ومناسب"}.
6. قاعدة ذهبية: لا تصنع نهاية حتمية أو مغلقة أبداً! خصوصاً لو كانت قصة قصيرة، يجب أن تكون النهاية غامضة ومثيرة ومفتوحة على احتمالات متعددة بحيث لو أعجب القارئ بالقصة، يستطيع أن يطلب منك إكمالها وكتابة الجزء التالي منها بحرية وتلهف.

اكتب الآن فصلاً افتتاحياً أو جزءاً متميزاً ومنسقاً بشكل يفتن الألباب.`;

    const prompt = `اكتب القصة بناءً على المعطيات السابقة. ${promptContext ? `تفاصيل أو فكرة خاصة من الكاتب: ${promptContext}` : ""}`;

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
      config: {
        systemInstruction: instruction,
        temperature: 0.85,
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    handleApiError(err, res, "عذراً، تعذر صياغة القصة حالياً. يرجى المحاولة ثانيةً.");
  }
});

// Serve static assets and mount Vite middleware (only in non-Vercel environment)
async function setupViteAndListen() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamic import to prevent static bundle of Vite package in Vercel Serverless environment
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Only listen on the PORT if we are NOT running in the Vercel Serverless environment
  if (process.env.VERCEL !== "1") {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[Alaa Collective] Server running on http://0.0.0.0:${PORT}`);
    });
  }
}

setupViteAndListen();

export default app;
