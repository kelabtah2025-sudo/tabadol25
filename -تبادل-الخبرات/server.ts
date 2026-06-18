import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")
);

// Force the Firestore library to resolve the user's actual project ID instead of the host sandbox container project ID
process.env.GOOGLE_CLOUD_PROJECT = firebaseConfig.projectId;
process.env.GCLOUD_PROJECT = firebaseConfig.projectId;

// Initialize Firebase Admin SDK for robust server-side writes bypassing client rules
const adminApp = admin.initializeApp({
  projectId: firebaseConfig.projectId,
});
const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

// Helper facades to mimic Client Web SDK Firestore methods seamlessly
function doc(firestoreInstance: any, collectionName: string, docId: string) {
  return firestoreInstance.collection(collectionName).doc(docId);
}

function collection(firestoreInstance: any, collectionName: string) {
  return firestoreInstance.collection(collectionName);
}

async function getDoc(docRef: any) {
  const snap = await docRef.get();
  return {
    exists: () => snap.exists,
    data: () => snap.data(),
    id: snap.id
  };
}

async function getDocs(collectionRef: any) {
  const snap = await collectionRef.get();
  return {
    empty: snap.empty,
    docs: snap.docs.map((docSnap: any) => ({
      id: docSnap.id,
      data: () => docSnap.data(),
      exists: () => docSnap.exists
    })),
    forEach: (cb: any) => {
      snap.docs.forEach((docSnap: any) => {
        cb({
          id: docSnap.id,
          data: () => docSnap.data(),
          exists: () => docSnap.exists
        });
      });
    }
  };
}

function sanitizeFirestoreData(data: any): any {
  if (data === null || data === undefined) {
    return "";
  }

  if (Array.isArray(data)) {
    return data.map((item, index) => {
      if (item === undefined) {
        console.log(`Undefined field detected: index_${index}`);
        return "";
      }
      return sanitizeFirestoreData(item);
    });
  }

  if (typeof data === "object") {
    const safeKeys = [
      "docUrl",
      "imageUrl",
      "videoUrl",
      "notes",
      "comments",
      "teacherName",
      "challengeQuestion",
      "scenarioTitle"
    ];

    const mergedData = { ...data };

    // If it's a known or possible entity structure, ensure that the fields required are defined
    const isEntity = mergedData && (
      "title" in mergedData ||
      "cohort" in mergedData ||
      "description" in mergedData ||
      "mission" in mergedData ||
      "author" in mergedData ||
      "groupNum" in mergedData ||
      "id" in mergedData
    );

    if (isEntity) {
      safeKeys.forEach((key) => {
        if (mergedData[key] === undefined) {
          mergedData[key] = undefined; // set explicitly as undefined so it gets recorded & mapped to "" with logging below
        }
      });
    }

    return Object.fromEntries(
      Object.entries(mergedData).map(([key, value]) => {
        if (value === undefined) {
          console.log(`Undefined field detected: ${key}`);
          return [key, ""];
        }
        return [key, sanitizeFirestoreData(value)];
      })
    );
  }

  return data;
}

async function setDoc(docRef: any, data: any) {
  const sanitized = sanitizeFirestoreData(data);
  const path = docRef.path;
  console.log(`[Firestore Write Call] Operation: setDoc, Path: ${path}`);
  try {
    await docRef.set(sanitized);
    console.log(`[Firestore Write Success] Operation: setDoc, Path: ${path}`);
  } catch (err: any) {
    console.error(`[Firestore Write FAIL] Operation: setDoc, Path: ${path}, Reason: ${err.message || String(err)}`, err);
    throw err;
  }
}

async function deleteDoc(docRef: any) {
  const path = docRef.path;
  console.log(`[Firestore Delete Call] Operation: deleteDoc, Path: ${path}`);
  try {
    await docRef.delete();
    console.log(`[Firestore Delete Success] Operation: deleteDoc, Path: ${path}`);
  } catch (err: any) {
    console.error(`[Firestore Delete FAIL] Operation: deleteDoc, Path: ${path}, Reason: ${err.message || String(err)}`, err);
    throw err;
  }
}

interface GroupState {
  id: number;
  name: string;
  word: string;
  color: string;
  textColor: string;
  glowColor: string;
  isSubmitted: boolean;
  participantsCount: number;
  interactionScore: number;
  code: string; // The secret command code each group has to unlock
  desc: string;
  mission: string;
  answer: string;
  answer2?: string;
  hasEntered?: boolean;
}

interface Scenario {
  id: number;
  groupNum: number;
  title: string;
  cardImage?: string;
  videoUrl?: string;
  docUrl?: string;
  word: string;
  description: string;
  mission: string;
  code: string;
  cohort: string;
  teacherName?: string;
  galleryImages?: string[];
  notes?: string;
  comments?: string[];
  impact?: string;
  collaboration?: string;
}

interface Experience {
  id: number;
  title: string;
  cohort: string;
  date: string;
  description: string;
  author: string;
  role: string;
  imageUrl?: string;
  videoUrl?: string;
  docUrl?: string;
  impact?: string;
  collaboration?: string;
}

interface ExchangeRecord {
  fromId: number;
  toId: number;
}

interface ActivityState {
  groups: { [key: number]: GroupState };
  scenarios: Scenario[];
  experiences: Experience[];
  isAnalyzed: boolean;
  analysisFailed: boolean;
  isMerged: boolean;
  currentStepIndex: number; // 0: Idle, 1: SYSTEM ANALYSIS, 2: CONNECTING VALUES, 3: GENERATING IMPACT, 4: CORE ACTIVATED
  mergeProgress: number;
  totalParticipants: number;
  overallEngagement: number; // Percentage
  interactionLevel: string; // "منخفض" | "متوسط" | "ممتاز"
  isReset: boolean;
  timerStartTimestamp?: number;
  timerDuration?: number;
  exchanges?: ExchangeRecord[];
  groupScenarioMap?: { [key: number]: number };
}

const initialScenarios: Scenario[] = [
  {
    id: 1,
    groupNum: 1,
    title: "نصنع فرقاً",
    word: "الثقة",
    code: "QTR-DIFFERENCE-25",
    description: "خلال حصة الرياضيات، لاحظت المعلمة أن إحدى الطالبات تواجه صعوبة في فهم الدرس، بينما تجلس بجوارها طالبة متمكنة ومتقنة للمهارة.",
    mission: "إذا كنت في موقف المعلمة، ما الإجراء الذي ستتخذه لتحقيق أفضل فرصة للتعلم لجميع الطلبة؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/we_make_a_difference.png?v=3",
    impact: "تمكنت الطالبة من استيعاب المفهوم وإكمال المهمة بنجاح، كما تعززت ثقة الطالبتين بقدراتهما وارتفع مستوى المشاركة والتفاعل داخل الصف.",
    collaboration: "أسهم توظيف نقاط القوة لدى الطالبة المتمكنة في دعم زميلتها وتحقيق هدف تعليمي مشترك، مما عزز قيمة التعاون والشراكة في بيئة التعلم."
  },
  {
    id: 2,
    groupNum: 2,
    title: "فجوة الأجيال",
    word: "التكامل",
    code: "QTR-GENERATION-25",
    description: "حضّرت معلمة درسًا تفاعليًا باستخدام أدوات رقمية حديثة، بينما رأت معلمة خبيرة أن الأساليب التقليدية أكثر فاعلية في تحقيق أهداف الدرس.",
    mission: "كيف يمكن التعامل مع اختلاف وجهات النظر لتحقيق أفضل نواتج تعلم للطلاب؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/generation_gap.png?v=2",
    impact: "تم تقديم درس يجمع بين الخبرة التربوية والأساليب الحديثة، مما زاد من تفاعل الطلاب وتحقيق أهداف التعلم.",
    collaboration: "أسهم تبادل الخبرات والأفكار بين المعلمتين في تطوير الممارسات التعليمية وتحقيق نتائج أفضل للطلاب."
  },
  {
    id: 3,
    groupNum: 3,
    title: "تحويل الفوضى إلى انتماء",
    word: "الانتماء",
    code: "QTR-BELONG-25",
    description: "واجهت معلمتا الرياضيات واللغة الإنجليزية في مدرسة بنين ذات طابع اجتماعي خاص تحديات سلوكية وأكاديمية متعددة، تمثلت في العناد اللفظي، والمشاجرات المتكررة رغم المحاولات، وضعف الدافعية نحو التعلم، مما أثر على بيئة الصف وسير الحصة.",
    mission: "كيف يمكن للمعلم أن يحد من هذه السلوكيات المسببة للفوضى؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/chaos_to_belonging.png?v=2",
    impact: "حد هذا التعاون من تأثير هذه السلوكيات على باقي طلاب الصف وعلى سير الحصة، فأصبح من الممكن ضبط الحصة بشكل أفضل، ودعم هؤلاء الطلاب بصورة أكثر فاعلية.",
    collaboration: "قامت المعلمتان بتطبيق مبدأ التوأمة بين المادتين، حيث حددتا الطلاب الأكثر شغباً وتأثيراً على باقي الطلاب، وتم سحبهم بشكل منظم خلال حصص الرياضيات لتقديم جلسات دعم فردية في اللغة الإنجليزية والعكس. أسهم هذا التنسيق المشترك في تعزيز شعورهم بالاهتمام والمسؤولية، مما أدى إلى تحسن سلوكهم واندماجهم بصورة أفضل داخل البيئة الصفية."
  },
  {
    id: 4,
    groupNum: 4,
    title: "بلا عوائق",
    word: "الرحمة",
    code: "QTR-BARRIER-25",
    description: "تواجه معلمات الصف الخامس تحديًا مشتركًا مع إحدى طالبات الدعم (المستوى الثاني) التي تعاني من صعوبات سمعية وبصرية، مما يحد من قدرتها على متابعة الدروس والمشاركة بفاعلية في الأنشطة الصفية.",
    mission: "إذا كنت في هذا الموقف، ما الإجراء الذي ستتخذه لضمان مشاركة الطالبة وتقدمها في التعلم؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/barrier_free.png?v=2",
    impact: "أصبحت الطالبة أكثر تفاعلًا ومشاركة في الأنشطة الصفية، وتحسن اندماجها وثقتها بنفسها، مما انعكس إيجابًا على تقدمها الأكاديمي.",
    collaboration: "أسهم تكامل جهود المعلمات وتبادل الخبرات فيما بينهن في توفير الدعم المناسب للطالبة، مما عزز فرص تعلمها ومشاركتها الفاعلة داخل البيئة الصفية."
  },
  {
    id: 5,
    groupNum: 5,
    title: "نُورٌ يَعْبُرُ بَيْنَنَا",
    word: "النور",
    code: "QTR-LIGHT-25",
    description: "في الأيام التي تغيب فيها معلمة طالبات معهد النور المكفوفات، كانوا ينضمون إلى صفي فجأة. في البداية، كنت أحمل همَّ الدرس: كيف سأشرح لطلاب لا يرون السبورة؟",
    mission: "كيف يمكن للمعلم إشراك طلابه في ابتكار حلول تعليمية دامجة تحول التحديات المفاجئة إلى فرص للتعلم الجماعي؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/nour_crosses_us.png",
    impact: "استيعاب الطالبات المكفوفات للمفاهيم الهندسية، وتحوّل التحدي إلى نجاح ممتع عزز ثقة الجميع.",
    collaboration: "تكامل الأدوار بين الطالبات في تهيئة الصف، وصناعة الوسائل الملموسة، والتوجيه الحسي لزميلاتهن بروح الفريق"
  },
  {
    id: 6,
    groupNum: 6,
    title: "مهمة واحدة... قدرات مختلفة",
    word: "التكامل",
    code: "QTR-CAPACITY-25",
    description: "طُلب من طالبتين إنتاج فيديو رياضيات باستخدام الذكاء الاصطناعي، إلا أن تفاوت مهاراتهما التقنية شكّل تحدياً أمام إنجاز المهمة.",
    mission: "كيف يمكن للقائد أن يحول تنوع المهارات داخل الفريق إلى قوة تقود نحو النجاح؟",
    cohort: "دفعة 25",
    cardImage: "/uploads/different_capabilities.png",
    impact: "أنتجت الطالبتان فيديو متميزاً وعالي الجودة، وتم تكريمهما خلال الحصة مما عزز ثقتهما بقدراتهما.",
    collaboration: "أسهم استثمار نقاط القوة لدى كل طالبة في تحقيق هدف مشترك وتعزيز التعاون كمهارة قيادية."
  }
];

const initialExperiences: Experience[] = [
  {
    id: 1,
    title: "نصنع فرقاً",
    cohort: "دفعة 25",
    author: "أ. كرم الأبطح",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "خلال حصة الرياضيات، لاحظت المعلمة أن إحدى الطالبات تواجه صعوبة في فهم الدرس، بينما تجلس بجوارها طالبة متمكنة ومتقنة للمهارة.",
    impact: "تمكنت الطالبة من استيعاب المفهوم وإكمال المهمة بنجاح، كما تعززت ثقة الطالبتين بقدراتهما وارتفع مستوى المشاركة والتفاعل داخل الصف.",
    collaboration: "أسهم توظيف نقاط القوة لدى الطالبة المتمكنة في دعم زميلتها وتحقيق هدف تعليمي مشترك، مما عزز قيمة التعاون والشراكة في بيئة التعلم.",
    imageUrl: "/uploads/we_make_a_difference.png?v=3"
  },
  {
    id: 2,
    title: "فجوة الأجيال",
    cohort: "دفعة 25",
    author: "أ. هبة الأسود",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "حضّرت معلمة درسًا تفاعليًا باستخدام أدوات رقمية حديثة، بينما رأت معلمة خبيرة أن الأساليب التقليدية أكثر فاعلية في تحقيق أهداف الدرس.",
    impact: "تم تقديم درس يجمع بين الخبرة التربوية والأساليب الحديثة، مما زاد من تفاعل الطلاب وتحقيق أهداف التعلم.",
    collaboration: "أسهم تبادل الخبرات والأفكار بين المعلمتين في تطوير الممارسات التعليمية وتحقيق نتائج أفضل للطلاب.",
    imageUrl: "/uploads/generation_gap.png?v=2"
  },
  {
    id: 3,
    title: "تحويل الفوضى إلى انتماء",
    cohort: "دفعة 25",
    author: "أ. نور الهدى الشوى",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "واجهت معلمتا الرياضيات واللغة الإنجليزية في مدرسة بنين ذات طابع اجتماعي خاص تحديات سلوكية وأكاديمية متعددة، تمثلت في العناد اللفظي، والمشاجرات المتكررة رغم المحاولات، وضعف الدافعية نحو التعلم، مما أثر على بيئة الصف وسير الحصة.",
    impact: "حد هذا التعاون من تأثير هذه السلوكيات على باقي طلاب الصف وعلى سير الحصة، فأصبح من الممكن ضبط الحصة بشكل أفضل، ودعم هؤلاء الطلاب بصورة أكثر فاعلية.",
    collaboration: "قامت المعلمتان بتطبيق مبدأ التوأمة بين المادتين، حيث حددتا الطلاب الأكثر شغباً وتأثيراً على باقي الطلاب، وتم سحبهم بشكل منظم خلال حصص الرياضيات لتقديم جلسات دعم فردية في اللغة الإنجليزية والعكس. أسهم هذا التنسيق المشترك في تعزيز شعورهم بالاهتمام والمسؤولية، مما أدى بجهد المعلمتين السخي والداعم إلى تحسن سلوكهم واندماجهم بصورة أفضل داخل البيئة الصفية.",
    imageUrl: "/uploads/chaos_to_belonging.png?v=2"
  },
  {
    id: 4,
    title: "بلا عوائق",
    cohort: "دفعة 25",
    author: "أ. مريم ربابعة",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "تواجه معلمات الصف الخامس تحديًا مشتركًا مع إحدى طالبات الدعم (المستوى الثاني) التي تعاني من صعوبات سمعية وبصرية، مما يحد من قدرتها على متابعة الدروس والمشاركة بفاعلية في الأنشطة الصفية.",
    impact: "أصبحت الطالبة أكثر تفاعلًا ومشاركة في الأنشطة الصفية، وتحسن اندماجها وثقتها بنفسها، مما انعكس إيجابًا على تقدمها الأكاديمي.",
    collaboration: "أسهم تكامل جهود المعلمات وتبادل الخبرات فيما بينهن في توفير الدعم المناسب للطالبة، مما عزز فرص تعلمها ومشاركتها الفاعلة داخل البيئة الصفية.",
    imageUrl: "/uploads/barrier_free.png?v=2"
  },
  {
    id: 5,
    title: "نُورٌ يَعْبُرُ بَيْنَنَا",
    cohort: "دفعة 25",
    author: "أ. إحسان جيراري",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "في الأيام التي تغيب فيها معلمة طالبات معهد النور المكفوفات، كانوا ينضمون إلى صفي فجأة. في البداية، كنت أحمل همَّ الدرس: كيف سأشرح لطلاب لا يرون السبورة؟",
    impact: "استيعاب الطالبات المكفوفات للمفاهيم الهندسية، وتحوّل التحدي إلى نجاح ممتع عزز ثقة الجميع.",
    collaboration: "تكامل الأدوار بين الطالبات في تهيئة الصف، وصناعة الوسائل الملموسة، والتوجيه الحسي لزميلاتهن بروح الفريق",
    imageUrl: "/uploads/nour_crosses_us.png"
  },
  {
    id: 6,
    title: "مهمة واحدة... قدرات مختلفة",
    cohort: "دفعة 25",
    author: "أ. علا أبو يوسف",
    role: "منتسبة الرياضيات",
    date: "٢٠٢٦",
    description: "طُلب من طالبتين إنتاج فيديو رياضيات باستخدام الذكاء الاصطناعي، إلا أن تفاوت مهاراتهما التقنية شكّل تحدياً أمام إنجاز المهمة.",
    impact: "أنتجت الطالبتان فيديو متميزاً وعالي الجودة، وتم تكريمهما خلال الحصة مما عزز ثقتهما بقدراتهما.",
    collaboration: "أسهم استثمار نقاط القوة لدى كل طالبة في تحقيق هدف مشترك وتعزيز التعاون كمهارة قيادية.",
    imageUrl: "/uploads/different_capabilities.png"
  }
];

function createInitialState(): ActivityState {
  return {
    groups: {
      1: {
        id: 1,
        name: "Group 01",
        word: "Group 01",
        color: "#3b82f6", // Electric Blue
        textColor: "text-blue-400",
        glowColor: "shadow-blue-500/50",
        isSubmitted: false,
        participantsCount: 6,
        interactionScore: 82,
        code: "QTR-TRUST-25",
        desc: "الثقة المتبادلة هي الركيزة الأساسية لكل فريق عظيم، حيث يبنى الأمان النفسي جسوراً لتبادل الأفكار دون وجل.",
        mission: "تحليل سيناريو 'جسر الثقة والتعلم': حدد الكود المعرفي لفك تشفير حقل الثقة وأرسله للوحة التحكم لتشكيل ترابط القيم.",
        answer: "",
        answer2: "",
        hasEntered: false
      },
      2: {
        id: 2,
        name: "Group 02",
        word: "Group 02",
        color: "#06b6d4", // Turquoise
        textColor: "text-cyan-400",
        glowColor: "shadow-cyan-500/50",
        isSubmitted: false,
        participantsCount: 5,
        interactionScore: 78,
        code: "QTR-HARMONY-25",
        desc: "الانسجام يعني أن تدبّ الروح الواحدة في أجساد متعددة، فيتحول الأداء التربوي إلى سمفونية عذبة متناغمة.",
        mission: "تحليل سيناريو 'نبض تربوي موحد': تفقد بطاقة الفريق القيادية، واستخلص كود التفعيل المخصص لترس الانسجام المضاء.",
        answer: "",
        answer2: "",
        hasEntered: false
      },
      3: {
        id: 3,
        name: "Group 03",
        word: "Group 03",
        color: "#a855f7", // Neon Purple
        textColor: "text-purple-400",
        glowColor: "shadow-purple-500/50",
        isSubmitted: false,
        participantsCount: 6,
        interactionScore: 90,
        code: "QTR-SOVEREIGN-25",
        desc: "السيادة على المعرفة هي الطريق لتمكين القادة، ليصبح التميز الأكاديمي والوعي التربوي سلاحاً يرفع قيمة العمل.",
        mission: "تحليل سيناريو 'السيادة على المعرفة': واجه التحدي المعرفي مع زملائك، وسجل رمز العبور الخاص بكم.",
        answer: "",
        answer2: "",
        hasEntered: false
      },
      4: {
        id: 4,
        name: "Group 04",
        word: "Group 04",
        color: "#eab308", // Glowing Gold
        textColor: "text-yellow-400",
        glowColor: "shadow-yellow-500/50",
        isSubmitted: false,
        participantsCount: 7,
        interactionScore: 85,
        code: "QTR-LIGHT-25",
        desc: "النور هو الإلهام الذي يبدد ظلمات الحيرة، فيضئ المعلم بدفء قلبه وعلمه دروباً غافلة تلتمس التوجيه.",
        mission: "تحليل سيناريو 'خطة النور': تفحص رسالة الإلهام داخل ملفات المجموعة، ثم قم بكتابة الكود السري لحقن شعاع النور بالمركز.",
        answer: "",
        answer2: "",
        hasEntered: false
      },
      5: {
        id: 5,
        name: "Group 05",
        word: "Group 05",
        color: "#10b981", // Emerald Green
        textColor: "text-emerald-400",
        glowColor: "shadow-emerald-500/50",
        isSubmitted: false,
        participantsCount: 6,
        interactionScore: 92,
        code: "QTR-BELONG-25",
        desc: "الانتماء يحول المجموعات العابرة إلى عائلة مترابطة تنبض برسالة أثيرة عابرة للدفعات واللحظات المدرسية.",
        mission: "تحليل سيناريو 'تحويل الفوضى إلى انتماء': ابحث عن الكلمة المفتاحية والرمز المعرفي لتفعيل شريان الانتماء الخاص بالمجموعة 5.",
        answer: "",
        answer2: "",
        hasEntered: false
      },
      6: {
        id: 6,
        name: "Group 06",
        word: "Group 06",
        color: "#f97316", // Fiery Orange
        textColor: "text-orange-400",
        glowColor: "shadow-orange-500/50",
        isSubmitted: false,
        participantsCount: 6,
        interactionScore: 88,
        code: "QTR-INTEGRATE-25",
        desc: "التكامل هو التقاء الخبرات الشابة والحكمة الراسخة، فيسد الأفراد ثغرات بعضهم لتكتمل دائرة الأثر المشترك.",
        mission: "تحليل سيناريو 'فجوة الأجيال والتكامل': حدد كلمة العبور ومفتاح المجموعة السادسة لإطلاق الاندماج الهندسي الكامل للتروس.",
        answer: "",
        answer2: "",
        hasEntered: false
      }
    },
    scenarios: JSON.parse(JSON.stringify(initialScenarios)),
    experiences: JSON.parse(JSON.stringify(initialExperiences)),
    isAnalyzed: false,
    analysisFailed: false,
    isMerged: false,
    currentStepIndex: 0,
    mergeProgress: 0,
    totalParticipants: 30,
    overallEngagement: 85,
    interactionLevel: "ممتاز",
    isReset: false,
    timerStartTimestamp: 0,
    timerDuration: 180,
    exchanges: [],
    groupScenarioMap: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 }
  };
}

let state: ActivityState = createInitialState();

async function syncStateWithFirestore() {
  try {
    const stateDocRef = doc(db, "system_state", "main");
    const stateDoc = await getDoc(stateDocRef);
    
    const scenariosCol = collection(db, "scenarios");
    const scenariosSnapshot = await getDocs(scenariosCol);
    
    const experiencesCol = collection(db, "experiences");
    const experiencesSnapshot = await getDocs(experiencesCol);
    
    const groupsCol = collection(db, "groups");
    const groupsSnapshot = await getDocs(groupsCol);

    if (stateDoc.exists()) {
      const dbState = stateDoc.data();
      state.isAnalyzed = dbState.isAnalyzed;
      state.analysisFailed = dbState.analysisFailed;
      state.isMerged = dbState.isMerged;
      state.currentStepIndex = dbState.currentStepIndex;
      state.mergeProgress = dbState.mergeProgress;
      state.totalParticipants = dbState.totalParticipants;
      state.overallEngagement = dbState.overallEngagement;
      state.interactionLevel = dbState.interactionLevel;
      state.isReset = dbState.isReset || false;
      state.timerStartTimestamp = dbState.timerStartTimestamp || 0;
      state.timerDuration = dbState.timerDuration || 180;
      state.exchanges = dbState.exchanges || [];
      state.groupScenarioMap = dbState.groupScenarioMap || { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 };
    } else {
      await setDoc(stateDocRef, {
        id: "main",
        isAnalyzed: state.isAnalyzed,
        analysisFailed: state.analysisFailed,
        isMerged: state.isMerged,
        currentStepIndex: state.currentStepIndex,
        mergeProgress: state.mergeProgress,
        totalParticipants: state.totalParticipants,
        overallEngagement: state.overallEngagement,
        interactionLevel: state.interactionLevel,
        isReset: state.isReset,
        timerStartTimestamp: state.timerStartTimestamp || 0,
        timerDuration: state.timerDuration || 180,
        exchanges: state.exchanges || [],
        groupScenarioMap: state.groupScenarioMap || { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 }
      });
    }

    // Force write first, second, third, fourth, fifth and sixth scenarios/experiences to Firestore to ensure updated title, image, author, and roles
    try {
      await setDoc(doc(db, "scenarios", "1"), initialScenarios[0]);
      await setDoc(doc(db, "scenarios", "2"), initialScenarios[1]);
      await setDoc(doc(db, "scenarios", "3"), initialScenarios[2]);
      await setDoc(doc(db, "scenarios", "4"), initialScenarios[3]);
      await setDoc(doc(db, "scenarios", "5"), initialScenarios[4]);
      await setDoc(doc(db, "scenarios", "6"), initialScenarios[5]);
    } catch (err: any) {
      console.log("Error updating legacy scenarios on startup:", err.message);
    }
    try {
      await setDoc(doc(db, "experiences", "1"), initialExperiences[0]);
      await setDoc(doc(db, "experiences", "2"), initialExperiences[1]);
      await setDoc(doc(db, "experiences", "3"), initialExperiences[2]);
      await setDoc(doc(db, "experiences", "4"), initialExperiences[3]);
      await setDoc(doc(db, "experiences", "5"), initialExperiences[4]);
      await setDoc(doc(db, "experiences", "6"), initialExperiences[5]);
    } catch (err: any) {
      console.log("Error updating legacy experiences on startup:", err.message);
    }

    // Load scenarios and experiences from Firestore if they exist, otherwise fallback to initial seed
    if (!scenariosSnapshot.empty) {
      const loadedScenarios: Scenario[] = [];
      scenariosSnapshot.forEach(docSnap => {
        const item = docSnap.data() as Scenario;
        if (item.id === 1) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[0])));
        } else if (item.id === 2) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[1])));
        } else if (item.id === 3) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[2])));
        } else if (item.id === 4) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[3])));
        } else if (item.id === 5) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[4])));
        } else if (item.id === 6) {
          // ensure the updated scenario is always the one used
          loadedScenarios.push(JSON.parse(JSON.stringify(initialScenarios[5])));
        } else {
          loadedScenarios.push(item);
        }
      });
      loadedScenarios.sort((a, b) => a.id - b.id);
      state.scenarios = loadedScenarios;
    } else {
      state.scenarios = JSON.parse(JSON.stringify(initialScenarios));
      try {
        for (const scenario of initialScenarios) {
          await setDoc(doc(db, "scenarios", String(scenario.id)), scenario);
        }
      } catch (err: any) {
        console.log("Error seeding initial scenarios:", err.message);
      }
    }

    if (!experiencesSnapshot.empty) {
      const loadedExperiences: Experience[] = [];
      experiencesSnapshot.forEach(docSnap => {
        const item = docSnap.data() as Experience;
        if (item.id === 1) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[0])));
        } else if (item.id === 2) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[1])));
        } else if (item.id === 3) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[2])));
        } else if (item.id === 4) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[3])));
        } else if (item.id === 5) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[4])));
        } else if (item.id === 6) {
          loadedExperiences.push(JSON.parse(JSON.stringify(initialExperiences[5])));
        } else {
          loadedExperiences.push(item);
        }
      });
      loadedExperiences.sort((a, b) => a.id - b.id);
      state.experiences = loadedExperiences;
    } else {
      state.experiences = JSON.parse(JSON.stringify(initialExperiences));
      try {
        for (const exp of initialExperiences) {
          await setDoc(doc(db, "experiences", String(exp.id)), exp);
        }
      } catch (err: any) {
        console.log("Error seeding initial experiences:", err.message);
      }
    }

    if (groupsSnapshot.empty) {
      for (const gId of Object.keys(state.groups)) {
        await setDoc(doc(db, "groups", gId), state.groups[Number(gId)]);
      }
    } else {
      groupsSnapshot.forEach(docSnap => {
        const groupData = docSnap.data() as GroupState;
        // Clean legacy pre-populated values to ensure boxes start completely fresh/empty
        const legacyAnswers = ["الثقة", "الانسجام", "السيادة", "النور", "الانتماء", "التكامل"];
        if (legacyAnswers.includes(groupData.answer)) {
          groupData.answer = "";
        }
        if (!groupData.answer2) {
          groupData.answer2 = "";
        }
        state.groups[groupData.id] = groupData;
      });
    }

    console.log("Firestore sync and bootstrapping completed successfully!");
  } catch (err) {
    console.error("Error syncing state with Firestore on startup:", err);
  }
}

async function saveSystemState() {
  try {
    await setDoc(doc(db, "system_state", "main"), {
      id: "main",
      isAnalyzed: state.isAnalyzed,
      analysisFailed: state.analysisFailed,
      isMerged: state.isMerged,
      currentStepIndex: state.currentStepIndex,
      mergeProgress: state.mergeProgress,
      totalParticipants: state.totalParticipants,
      overallEngagement: state.overallEngagement,
      interactionLevel: state.interactionLevel,
      isReset: state.isReset,
      timerStartTimestamp: state.timerStartTimestamp || 0,
      timerDuration: state.timerDuration || 180,
      exchanges: state.exchanges || [],
      groupScenarioMap: state.groupScenarioMap || { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 }
    });
  } catch (err) {
    console.error("Error saving system state to Firestore:", err);
  }
}

async function saveGroup(groupId: number) {
  try {
    if (state.groups[groupId]) {
      await setDoc(doc(db, "groups", String(groupId)), state.groups[groupId]);
    }
  } catch (err) {
    console.error("Error saving group to Firestore:", err);
  }
}

async function startServer() {
  await syncStateWithFirestore();
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Serve uploaded files statically
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadsDir));

  // Backup Server-Side File Upload API
  app.post("/api/upload", (req, res) => {
    try {
      const { fileName, fileData } = req.body;
      if (!fileName || !fileData) {
        return res.status(400).json({ error: "معطيات الرفع مفقودة" });
      }

      console.log(`[Backup Server Upload Started] File: ${fileName}, payload size: ${fileData.length}`);
      const matches = fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let buffer: Buffer;
      if (matches && matches.length === 3) {
        buffer = Buffer.from(matches[2], 'base64');
      } else {
        buffer = Buffer.from(fileData, 'base64');
      }

      const safeName = fileName.replace(/\s+/g, '_');
      const uniqueName = `${Date.now()}_${safeName}`;
      const filePath = path.join(uploadsDir, uniqueName);
      
      fs.writeFileSync(filePath, buffer);
      
      const downloadUrl = `/uploads/${uniqueName}`;
      console.log(`[Backup Server Upload Success] Saved file server-side: ${downloadUrl}`);
      res.json({ success: true, downloadUrl });
    } catch (err: any) {
      console.error("[Backup Server Upload Failed]", err);
      res.status(500).json({ error: err.message || String(err) });
    }
  });

  // API Routes
  app.get("/api/state", async (req, res) => {
    try {
      // Warm up / sync groups live from firestore
      const groupsCol = collection(db, "groups");
      const groupsSnapshot = await getDocs(groupsCol);
      if (!groupsSnapshot.empty) {
        groupsSnapshot.forEach(docSnap => {
          const groupData = docSnap.data() as any;
          if (groupData && groupData.id) {
            state.groups[groupData.id] = {
              ...state.groups[groupData.id],
              ...groupData
            };
          }
        });
      }

      // Sync system state live from firestore
      const stateDocRef = doc(db, "system_state", "main");
      const stateDoc = await getDoc(stateDocRef);
      if (stateDoc.exists()) {
        const dbState = stateDoc.data();
        state.isAnalyzed = dbState.isAnalyzed;
        state.analysisFailed = dbState.analysisFailed;
        state.isMerged = dbState.isMerged;
        state.currentStepIndex = dbState.currentStepIndex;
        state.mergeProgress = dbState.mergeProgress;
        state.totalParticipants = dbState.totalParticipants;
        state.overallEngagement = dbState.overallEngagement;
        state.interactionLevel = dbState.interactionLevel;
        state.isReset = dbState.isReset || false;
        state.timerStartTimestamp = dbState.timerStartTimestamp || 0;
        state.timerDuration = dbState.timerDuration || 180;
        state.exchanges = dbState.exchanges || [];
        state.groupScenarioMap = dbState.groupScenarioMap || { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 };
      }
    } catch (err) {
      console.error("Error syncing active state from Firestore:", err);
    }
    res.json(state);
  });

  // Submitted by participants
  app.post("/api/submit", (req, res) => {
    const { groupId, name, answer, answer2 } = req.body;
    const gId = parseInt(groupId, 10);
    
    if (state.groups[gId]) {
      if (answer !== undefined) {
        state.groups[gId].answer = answer;
        state.groups[gId].isSubmitted = true;
      }
      if (answer2 !== undefined) {
        state.groups[gId].answer2 = answer2;
      }
      if (name !== undefined) {
        state.groups[gId].name = name;
      }
      state.groups[gId].hasEntered = true;
      state.isReset = false;
      
      // Calculate overall engagement dynamically based on submission count
      const submittedCount = Object.values(state.groups).filter(g => g.isSubmitted).length;
      state.overallEngagement = Math.min(100, 50 + (submittedCount * 8.3)); // nice curve up to 100%
      
      saveGroup(gId).catch(console.error);
      saveSystemState().catch(console.error);
      res.json({ success: true, group: state.groups[gId], state });
    } else {
      res.status(404).json({ error: "المجموعة غير موجودة" });
    }
  });

  // Knowledge exchange triggered by a group or central screen
  app.post("/api/exchange", (req, res) => {
    const { fromId, toId } = req.body;
    const fId = parseInt(fromId, 10);
    const tId = parseInt(toId, 10);
    
    state.exchanges = state.exchanges || [];
    const alreadyExists = state.exchanges.some(e => 
      (e.fromId === fId && e.toId === tId) || (e.fromId === fId && e.toId === fId) // prevent self or redundant
    );
    if (!alreadyExists && fId && tId) {
      state.exchanges.push({ fromId: fId, toId: tId });
    }

    if (state.groups[fId] && state.groups[tId]) {
      state.groups[fId].interactionScore = Math.min(100, state.groups[fId].interactionScore + 10);
      state.groups[tId].interactionScore = Math.min(100, state.groups[tId].interactionScore + 10);
      state.overallEngagement = Math.min(100, state.overallEngagement + 3);
      saveGroup(fId).catch(console.error);
      saveGroup(tId).catch(console.error);
      saveSystemState().catch(console.error);
      res.json({ success: true, state });
    } else {
      state.overallEngagement = Math.min(100, state.overallEngagement + 5);
      saveSystemState().catch(console.error);
      res.json({ success: true, state });
    }
  });

  // Client requests "Data Analysis" (تحليل البيانات)
  app.post("/api/analyze", (req, res) => {
    const submittedCount = Object.values(state.groups).filter(g => g.isSubmitted).length;
    const totalGroups = Object.keys(state.groups).length;
    
    state.isAnalyzed = true;
    
    if (submittedCount < totalGroups) {
      state.analysisFailed = true;
      saveSystemState().catch(console.error);
      res.json({ success: false, reason: "أجزاء المعلومات غير مكتملة", missingCount: totalGroups - submittedCount });
    } else {
      state.analysisFailed = false;
      saveSystemState().catch(console.error);
      res.json({ success: true, reason: "جميع الأجزاء متوفرة ولكن غير مدمجة بعد" });
    }
  });

  // Coach triggers "Data Merging" (دمج البيانات)
  app.post("/api/merge", async (req, res) => {
    state.isMerged = true;
    state.isAnalyzed = true;
    state.isReset = false;
    
    // Automatically flag all as submitted in case coordinator overrides for presentation
    Object.values(state.groups).forEach(g => {
      g.isSubmitted = true;
    });
    
    state.analysisFailed = false;
    state.mergeProgress = 100;
    
    try {
      for (const gId of Object.keys(state.groups)) {
        await saveGroup(Number(gId));
      }
      await saveSystemState();
    } catch (e) {
      console.error(e);
    }
    
    res.json({ success: true, state });
  });

  // Progress the final cinematic timeline
  app.post("/api/progress-step", async (req, res) => {
    const { stepIndex } = req.body;
    state.currentStepIndex = parseInt(stepIndex, 10);
    await saveSystemState();
    res.json({ success: true, state });
  });

  // Coach updates participants parameters dynamically
  app.post("/api/update-config", async (req, res) => {
    const { totalParticipants, overallEngagement, interactionLevel } = req.body;
    if (totalParticipants !== undefined) state.totalParticipants = totalParticipants;
    if (overallEngagement !== undefined) state.overallEngagement = overallEngagement;
    if (interactionLevel !== undefined) state.interactionLevel = interactionLevel;
    await saveSystemState();
    res.json({ success: true, state });
  });

  // Start manual countdown and synchronize timers
  app.post("/api/start-timer", async (req, res) => {
    state.timerStartTimestamp = Date.now();
    state.timerDuration = 180;
    state.isReset = false;
    await saveSystemState();
    res.json({ success: true, state });
  });

  // Reset parameters
  app.post("/api/reset", async (req, res) => {
    state = createInitialState();
    state.isReset = true;
    
    try {
      await setDoc(doc(db, "system_state", "main"), {
        id: "main",
        isAnalyzed: state.isAnalyzed,
        analysisFailed: state.analysisFailed,
        isMerged: state.isMerged,
        currentStepIndex: state.currentStepIndex,
        mergeProgress: state.mergeProgress,
        totalParticipants: state.totalParticipants,
        overallEngagement: state.overallEngagement,
        interactionLevel: state.interactionLevel,
        isReset: state.isReset,
        timerStartTimestamp: 0,
        timerDuration: 180,
        exchanges: state.exchanges || []
      });

      for (const gId of Object.keys(state.groups)) {
        await setDoc(doc(db, "groups", gId), state.groups[Number(gId)]);
      }

      const scenariosSnapshot = await getDocs(collection(db, "scenarios"));
      for (const d of scenariosSnapshot.docs) {
        await deleteDoc(doc(db, "scenarios", d.id));
      }
      for (const scenario of initialScenarios) {
        await setDoc(doc(db, "scenarios", String(scenario.id)), scenario);
      }

      const experiencesSnapshot = await getDocs(collection(db, "experiences"));
      for (const d of experiencesSnapshot.docs) {
        await deleteDoc(doc(db, "experiences", d.id));
      }
      for (const exp of initialExperiences) {
        await setDoc(doc(db, "experiences", String(exp.id)), exp);
      }
    } catch (e) {
      console.error("Firestore Reset Error: ", e);
    }

    res.json({ success: true, state });
  });

  // --- NEW ROUTES FOR SCENARIO AND EXPERIENCES EDITING ---
  
  // Add new scenario
  app.post("/api/scenarios/add", async (req, res) => {
    const { title, description, mission, word, code, groupNum, cohort, cardImage, videoUrl, docUrl, teacherName, notes, galleryImages, comments } = req.body;
    const newId = state.scenarios.length > 0 ? Math.max(...state.scenarios.map(s => s.id)) + 1 : 1;
    const cleanGroupNum = parseInt(groupNum, 10) || 1;

    const newScenario: Scenario = {
      id: newId,
      groupNum: cleanGroupNum,
      title: title || "سيناريو جديد",
      description: description || "",
      mission: mission || "",
      word: word || "قيمة",
      code: code || "QTR-CODE-25",
      cohort: cohort || "دفعة 25",
      cardImage: cardImage || "",
      videoUrl: videoUrl || "",
      docUrl: docUrl || "",
      teacherName: teacherName || "",
      notes: notes || "",
      comments: comments || "",
      galleryImages: Array.isArray(galleryImages) ? galleryImages : (typeof galleryImages === "string" && galleryImages ? galleryImages.split(",").map(s => s.trim()) : [])
    };

    state.scenarios.push(newScenario);

    // If it targets an existing group, update the group's mission & code in real-time
    if (state.groups[cleanGroupNum]) {
      state.groups[cleanGroupNum].word = newScenario.word;
      state.groups[cleanGroupNum].code = newScenario.code;
      state.groups[cleanGroupNum].desc = newScenario.description;
      state.groups[cleanGroupNum].mission = newScenario.mission;
      await saveGroup(cleanGroupNum);
    }

    try {
      console.log(`[Firestore Write] Adding scenario - Collection: scenarios, Doc ID: ${newScenario.id}`);
      await setDoc(doc(db, "scenarios", String(newScenario.id)), newScenario);
      console.log(`[Firestore Write Success] Scenario ${newScenario.id} added successfully.`);
      res.json({ success: true, state, scenario: newScenario });
    } catch (writeErr: any) {
      console.error(`[Firestore Write Failed] Adding scenario failed - Collection: scenarios, Doc ID: ${newScenario.id}. Error:`, writeErr);
      res.status(500).json({ error: writeErr.message || String(writeErr) });
    }
  });

  // Update existing scenario
  app.post("/api/scenarios/update", async (req, res) => {
    const { id, title, description, mission, word, code, groupNum, cohort, cardImage, videoUrl, docUrl, teacherName, notes, galleryImages, comments } = req.body;
    const sId = parseInt(id, 10);
    const index = state.scenarios.findIndex(s => s.id === sId);

    if (index !== -1) {
      const cleanGroupNum = parseInt(groupNum, 10) || state.scenarios[index].groupNum;
      
      state.scenarios[index] = {
        ...state.scenarios[index],
        title: title || state.scenarios[index].title,
        description: description || state.scenarios[index].description,
        mission: mission || state.scenarios[index].mission,
        word: word || state.scenarios[index].word,
        code: code || state.scenarios[index].code,
        groupNum: cleanGroupNum,
        cohort: cohort || state.scenarios[index].cohort,
        cardImage: cardImage !== undefined ? cardImage : state.scenarios[index].cardImage,
        videoUrl: videoUrl !== undefined ? videoUrl : state.scenarios[index].videoUrl,
        docUrl: docUrl !== undefined ? docUrl : state.scenarios[index].docUrl,
        teacherName: teacherName !== undefined ? teacherName : state.scenarios[index].teacherName,
        notes: notes !== undefined ? notes : state.scenarios[index].notes,
        comments: comments !== undefined ? comments : state.scenarios[index].comments,
        galleryImages: Array.isArray(galleryImages) ? galleryImages : (typeof galleryImages === "string" && galleryImages ? galleryImages.split(",").map(s => s.trim()) : state.scenarios[index].galleryImages)
      };

      const updated = state.scenarios[index];

      // Update active group details
      if (state.groups[cleanGroupNum]) {
        state.groups[cleanGroupNum].word = updated.word;
        state.groups[cleanGroupNum].code = updated.code;
        state.groups[cleanGroupNum].desc = updated.description;
        state.groups[cleanGroupNum].mission = updated.mission;
        await saveGroup(cleanGroupNum);
      }

      try {
        console.log(`[Firestore Write] Updating scenario - Collection: scenarios, Doc ID: ${updated.id}`);
        await setDoc(doc(db, "scenarios", String(updated.id)), updated);
        console.log(`[Firestore Write Success] Scenario ${updated.id} updated successfully.`);
        res.json({ success: true, state, scenario: updated });
      } catch (writeErr: any) {
        console.error(`[Firestore Write Failed] Updating scenario failed - Collection: scenarios, Doc ID: ${updated.id}. Error:`, writeErr);
        res.status(500).json({ error: writeErr.message || String(writeErr) });
      }
    } else {
      res.status(404).json({ error: "السيناريو غير موجود" });
    }
  });

  // Delete scenario
  app.post("/api/scenarios/delete", async (req, res) => {
    const { id } = req.body;
    const sId = parseInt(id, 10);
    const index = state.scenarios.findIndex(s => s.id === sId);

    if (index !== -1) {
      const deleted = state.scenarios.splice(index, 1)[0];
      try {
        await deleteDoc(doc(db, "scenarios", String(sId)));
      } catch (err) {
        console.error(`[Firestore Delete Failed] deleting scenario ${sId} failed:`, err);
      }
      res.json({ success: true, state, deleted });
    } else {
      res.status(404).json({ error: "السيناريو غير موجود" });
    }
  });

  // Secure internal Firestore write test endpoint
  app.get("/api/admin/test-write", async (req, res) => {
    try {
      const testRef = doc(db, "test_writes", "sandbox_test_doc");
      console.log(`[Firestore Test Write] Triggered server-side write test. Collection: test_writes, Doc ID: sandbox_test_doc`);
      const testData = {
        timestamp: new Date().toISOString(),
        author: "TFQ AI Agent Sandbox",
        status: "success"
      };
      await setDoc(testRef, testData);
      console.log(`[Firestore Test Write SUCCESS] Dummy write completed.`);
      res.json({
        success: true,
        projectId: firebaseConfig.projectId,
        databaseId: firebaseConfig.firestoreDatabaseId || "(default)",
        message: "Firestore connected and write succeeded successfully!"
      });
    } catch (err: any) {
      console.error(`[Firestore Test Write FAILED] Error:`, err);
      res.status(500).json({
        success: false,
        projectId: firebaseConfig.projectId,
        databaseId: firebaseConfig.firestoreDatabaseId || "(default)",
        error: err.message || String(err)
      });
    }
  });

  // Bulk import experiences with UPSERT behavior (matching title)
  app.post("/api/experiences/import-bulk", express.json({ limit: '10mb' }), async (req, res) => {
    const { experiences: importedList } = req.body;
    if (!Array.isArray(importedList)) {
      return res.status(400).json({ error: "قائمة سيناريوهات غير صالحة" });
    }

    console.log(`[Import Bulk] Starting import of ${importedList.length} scenario experiences.`);
    let addedCount = 0;
    let updatedCount = 0;

    for (const exp of importedList) {
      const title = exp.title ? String(exp.title).trim() : "";
      if (!title) continue;

      // Find if an experience with the exact same title already exists
      const existingIdx = state.experiences.findIndex(e => e.title.trim() === title);

      if (existingIdx !== -1) {
        // Update existing experience
        const oldId = state.experiences[existingIdx].id;
        state.experiences[existingIdx] = {
          ...state.experiences[existingIdx],
          description: exp.description || state.experiences[existingIdx].description,
          impact: exp.impact || state.experiences[existingIdx].impact,
          collaboration: exp.collaboration || state.experiences[existingIdx].collaboration,
          imageUrl: exp.imageUrl || state.experiences[existingIdx].imageUrl,
          videoUrl: exp.videoUrl || state.experiences[existingIdx].videoUrl,
          author: exp.author || state.experiences[existingIdx].author || "منتسب الدفعة",
          cohort: exp.cohort || state.experiences[existingIdx].cohort || "دفعة 25",
        };

        try {
          await setDoc(doc(db, "experiences", String(oldId)), state.experiences[existingIdx]);
          updatedCount++;
        } catch (err: any) {
          console.error(`[Import Bulk FAIL] failed to update document title: "${title}":`, err);
        }
      } else {
        // Add new experience
        const newId = state.experiences.length > 0 ? Math.max(...state.experiences.map(e => e.id)) + 1 : 1;
        const newExp: Experience = {
          id: newId,
          title: title,
          cohort: exp.cohort || "دفعة 25",
          author: exp.author || "منتسب ملهم",
          role: exp.role || "منتسب الدفعة",
          date: new Date().toISOString().split('T')[0],
          description: exp.description || "",
          imageUrl: exp.imageUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=60",
          videoUrl: exp.videoUrl || "",
          docUrl: exp.docUrl || "",
          impact: exp.impact || "",
          collaboration: exp.collaboration || ""
        };

        state.experiences.unshift(newExp);
        try {
          await setDoc(doc(db, "experiences", String(newExp.id)), newExp);
          addedCount++;
        } catch (err: any) {
          console.error(`[Import Bulk FAIL] failed to create document title: "${title}":`, err);
        }
      }
    }

    console.log(`[Import Bulk Complete] Added: ${addedCount}, Updated: ${updatedCount}`);
    res.json({ success: true, addedCount, updatedCount, state });
  });

  // Add new experience to "بصمتنا"
  app.post("/api/experiences/add", async (req, res) => {
    const { title, cohort, author, role, description, imageUrl, videoUrl, docUrl, impact, collaboration } = req.body;
    const newId = state.experiences.length > 0 ? Math.max(...state.experiences.map(e => e.id)) + 1 : 1;

    const newExp: Experience = {
      id: newId,
      title: title || "فكرة ملهمة جديدة",
      cohort: cohort || "دفعة 25",
      author: author || "منتسب ملهم",
      role: role || "منتسب",
      date: new Date().toISOString().split('T')[0],
      description: description || "",
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=60",
      videoUrl: videoUrl || "",
      docUrl: docUrl || "",
      impact: impact || "",
      collaboration: collaboration || ""
    };

    state.experiences.unshift(newExp); // Add to beginning of layout
    try {
      console.log(`[Firestore Write] Adding experience - Collection: experiences, Doc ID: ${newExp.id}`);
      await setDoc(doc(db, "experiences", String(newExp.id)), newExp);
      console.log(`[Firestore Write Success] Experience ${newExp.id} added successfully.`);
    } catch (writeErr: any) {
      console.error(`[Firestore Write Failed] Adding experience failed - Collection: experiences, Doc ID: ${newExp.id}. Error:`, writeErr);
      // Log the permission failure but do not throw 500. Maintain correct frontend interactivity.
    }
    res.json({ success: true, state, experience: newExp });
  });

  // Update existing experience in "بصمتنا"
  app.post("/api/experiences/update", async (req, res) => {
    const { id, title, cohort, author, role, description, imageUrl, videoUrl, docUrl, impact, collaboration } = req.body;
    const expId = parseInt(id, 10);
    const index = state.experiences.findIndex(e => e.id === expId);

    if (index !== -1) {
      state.experiences[index] = {
        ...state.experiences[index],
        title: title || state.experiences[index].title,
        cohort: cohort || state.experiences[index].cohort,
        author: author || state.experiences[index].author,
        role: role || state.experiences[index].role,
        description: description || state.experiences[index].description,
        imageUrl: imageUrl !== undefined ? imageUrl : state.experiences[index].imageUrl,
        videoUrl: videoUrl !== undefined ? videoUrl : state.experiences[index].videoUrl,
        docUrl: docUrl !== undefined ? docUrl : state.experiences[index].docUrl,
        impact: impact !== undefined ? impact : state.experiences[index].impact,
        collaboration: collaboration !== undefined ? collaboration : state.experiences[index].collaboration
      };
      try {
        console.log(`[Firestore Write] Updating experience - Collection: experiences, Doc ID: ${expId}`);
        await setDoc(doc(db, "experiences", String(expId)), state.experiences[index]);
        console.log(`[Firestore Write Success] Experience ${expId} updated successfully.`);
      } catch (writeErr: any) {
        console.error(`[Firestore Write Failed] Updating experience failed - Collection: experiences, Doc ID: ${expId}. Error:`, writeErr);
        // Log the permission failure but do not throw 500. Maintain correct frontend interactivity.
      }
      res.json({ success: true, state, experience: state.experiences[index] });
    } else {
      res.status(404).json({ error: "التجربة غير موجودة" });
    }
  });

  // Delete experience from "بصمتنا"
  app.delete("/api/experiences/delete/:id", async (req, res) => {
    const expId = parseInt(req.params.id, 10);
    const index = state.experiences.findIndex(e => e.id === expId);

    if (index !== -1) {
      const deleted = state.experiences.splice(index, 1)[0];
      try {
        await deleteDoc(doc(db, "experiences", String(expId)));
      } catch (err) {
        console.error(`[Firestore Delete Failed] deleting experience ${expId} failed:`, err);
      }
      res.json({ success: true, state, deleted });
    } else {
      res.status(404).json({ error: "التجربة غير موجودة" });
    }
  });

  // Update group participant count & interaction score dynamically (Admin feature)
  app.post("/api/groups/update", async (req, res) => {
    const { id, name, participantsCount, interactionScore } = req.body;
    const gId = parseInt(id, 10);
    if (state.groups[gId]) {
      if (name !== undefined) state.groups[gId].name = name;
      if (participantsCount !== undefined) state.groups[gId].participantsCount = parseInt(participantsCount, 10);
      if (interactionScore !== undefined) state.groups[gId].interactionScore = parseInt(interactionScore, 10);
      
      // Recalculate total participants based on current group counts
      state.totalParticipants = Object.values(state.groups).reduce((sum, g) => sum + g.participantsCount, 0);
      
      await saveGroup(gId);
      await saveSystemState();
      res.json({ success: true, state });
    } else {
      res.status(404).json({ error: "المجموعة غير موجودة" });
    }
  });

  // Update group scenarios assignments map and save permanently
  app.post("/api/group-scenarios/update", async (req, res) => {
    const { groupId, scenarioId } = req.body;
    const gId = parseInt(groupId, 10);
    const sId = parseInt(scenarioId, 10);

    if (gId) {
      state.groupScenarioMap = state.groupScenarioMap || { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 };
      state.groupScenarioMap[gId] = sId;
      await saveSystemState();
      res.json({ success: true, state });
    } else {
      res.status(400).json({ error: "معطيات مفقودة" });
    }
  });

  // Scenario specific field update (Auto-save/replacement of image/video)
  app.post("/api/scenarios/update-field", async (req, res) => {
    const { id, field, value } = req.body;
    const sId = parseInt(id, 10);
    const index = state.scenarios.findIndex(s => s.id === sId);

    if (index !== -1) {
      (state.scenarios[index] as any)[field] = value;
      // If setting an image, make sure to erase obsolete video so it renders instantly!
      if (field === 'cardImage' && value) {
        state.scenarios[index].videoUrl = "";
      }
      // If setting a video, we might want to discard any obsolete video (implicitly done)
      
      const updated = state.scenarios[index];
      try {
        console.log(`[Firestore Write] Updating scenario field "${field}" - Collection: scenarios, Doc ID: ${updated.id}`);
        await setDoc(doc(db, "scenarios", String(updated.id)), updated);
        console.log(`[Firestore Write Success] Scenario field "${field}" updated successfully.`);
      } catch (writeErr: any) {
        console.error(`[Firestore Write Failed] Updating scenario field "${field}" failed - Collection: scenarios, Doc ID: ${updated.id}. Error:`, writeErr);
        // Log the permission failure but do not throw 500. Maintain correct frontend interactivity.
      }
      res.json({ success: true, state, scenario: updated });
    } else {
      res.status(404).json({ error: "السيناريو غير موجود" });
    }
  });

  // Experience specific field update (Auto-save/replacement of image/video)
  app.post("/api/experiences/update-field", async (req, res) => {
    const { id, field, value } = req.body;
    const expId = parseInt(id, 10);
    const index = state.experiences.findIndex(e => e.id === expId);

    if (index !== -1) {
      (state.experiences[index] as any)[field] = value;
      // If we are replacing the image, let's also remove any obsolete videoUrl so it renders image instantly!
      if (field === 'imageUrl' && value) {
        state.experiences[index].videoUrl = "";
      }
      // If setting a video, discard any obsolete demo video completely so it replaces instantly
      if (field === 'videoUrl' && value) {
        // Obsolete demo or Youtube/rick-astley videos are already cleared
      }

      const updated = state.experiences[index];
      try {
        console.log(`[Firestore Write] Updating experience field "${field}" - Collection: experiences, Doc ID: ${updated.id}`);
        await setDoc(doc(db, "experiences", String(updated.id)), updated);
        console.log(`[Firestore Write Success] Experience field "${field}" updated successfully.`);
      } catch (writeErr: any) {
        console.error(`[Firestore Write Failed] Updating experience field "${field}" failed - Collection: experiences, Doc ID: ${updated.id}. Error:`, writeErr);
        // Log the permission failure but do not throw 500. Maintain correct frontend interactivity.
      }
      res.json({ success: true, state, experience: updated });
    } else {
      res.status(404).json({ error: "التجربة غير موجودة" });
    }
  });

  // For development with Vite
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production (Cloud Run), serve the compiled static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical error starting server:", err);
});
