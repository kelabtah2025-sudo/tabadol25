import React, { useEffect, useState, useRef } from 'react';
import { 
  Users, 
  Activity, 
  RefreshCw, 
  Radio, 
  Cpu, 
  Compass, 
  CheckCircle,
  AlertTriangle,
  Zap,
  Lock,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Plus,
  Minus,
  Tv,
  Trash2,
  Edit3,
  Calendar,
  Layers,
  Upload,
  BookOpen,
  Send,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  Sliders,
  ChevronLeft,
  X,
  Play,
  Heart,
  Award,
  Settings,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  ref as storageRef, 
  uploadBytesResumable, 
  getDownloadURL 
} from 'firebase/storage';
import { auth, storage } from './firebase';
import GearsVisualizer, { groupValuesMap } from './components/GearsVisualizer';
import { Group, ActivityState, Scenario, Experience } from './types';
import * as audioSynth from './audioSynth';

// Form interface for scenario bank management
interface ScenarioForm {
  title: string;
  description: string;
  mission: string;
  word: string;
  code: string;
  groupNum: number;
  teacherName: string;
  galleryImages: string;
  notes: string;
  comments: string;
  cardImage?: string;
  videoUrl?: string;
}

// Extract groups dictionary as list safely
function getGroupsList(actState: ActivityState | null): Group[] {
  if (!actState || !actState.groups) return [];
  return [1, 2, 3, 4, 5, 6].map(id => actState.groups[id]).filter(Boolean);
}

// A highly interactive, self-contained story card with inline image metrics and video players
interface StoryCardProps {
  key?: any;
  exp: Experience;
  isAdmin: boolean;
  onEdit: (exp: Experience) => void;
  onDelete: (id: number) => void;
  isSoundEnabled: boolean;
  onViewDetails?: (exp: Experience) => void;
}

function StoryCard({ exp, isAdmin, onEdit, onDelete, isSoundEnabled, onViewDetails }: StoryCardProps) {
  const isCohort25 = exp.cohort.includes("25");
  const canManage = isAdmin;

  const images = exp.imageUrl ? exp.imageUrl.split(',').map(s => s.trim()).filter(Boolean) : [];
  const videos = exp.videoUrl ? exp.videoUrl.split(',').map(s => s.trim()).filter(Boolean) : [];

  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const cleanVideos = videos.filter(
    (v) => v && !v.includes("youtube.com") && !v.includes("youtu.be") && !v.includes("dQw4w9WgXcQ")
  );
  const hasUploadedVideo = cleanVideos.length > 0;

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div 
      onClick={() => onViewDetails?.(exp)}
      className="bg-[#02050f]/85 border border-cyan-950/45 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between relative group hover:border-[#00f0ff]/20 transition-all duration-300 cursor-pointer"
    >
      <div>
        {hasUploadedVideo ? (
          <div className="h-48 bg-slate-950 relative overflow-hidden">
            <video
              src={cleanVideos[0]}
              className="w-full h-full object-cover"
              controls
              preload="metadata"
              playsInline
              poster={images[0] || undefined}
            />
            
            <div className="absolute top-2.5 right-2.5 bg-slate-950/90 border border-cyan-500/30 px-2.5 py-0.5 rounded text-[8.5px] font-sans font-bold text-cyan-400 uppercase tracking-wider shadow-md z-15 pointer-events-none">
              {exp.cohort}
            </div>
          </div>
        ) : images.length > 0 ? (
          <div className="h-48 bg-slate-950 relative overflow-hidden">
            <div className="w-full h-full relative">
              <img
                src={images[activeImgIdx]}
                alt={exp.title}
                className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-all duration-700"
              />
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1 bg-black/60 hover:bg-black text-white rounded z-10 text-xs shadow cursor-pointer transition-all border border-slate-800"
                  >
                    ❮
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-black/60 hover:bg-black text-white rounded z-10 text-xs shadow cursor-pointer transition-all border border-slate-800"
                  >
                    ❯
                  </button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/75 px-2 py-0.5 rounded text-[8.5px] font-mono text-cyan-400 shadow font-bold">
                    {activeImgIdx + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            <div className="absolute top-2.5 right-2.5 bg-slate-950/90 border border-cyan-500/30 px-2.5 py-0.5 rounded text-[8.5px] font-sans font-bold text-cyan-400 uppercase tracking-wider shadow-md z-10">
              {exp.cohort}
            </div>
          </div>
        ) : null}

        <div className="p-4 space-y-4">
          <div className="flex justify-between items-start gap-2">
            <span className="text-[9px] text-slate-500 font-mono self-start mt-0.5">{exp.date}</span>
            <h4 className="text-sm font-black text-slate-100 font-sans leading-snug" dir="rtl">{exp.title}</h4>
          </div>

          <div className="border-t border-slate-900 pt-3 space-y-3 font-sans">
            <div className="space-y-0.5 text-right">
              <span className="text-[8.5px] font-bold text-cyan-400 block" dir="rtl">الموقف الميداني الحقيقي:</span>
              <p className="text-[11.5px] text-slate-350 leading-relaxed font-semibold text-right" dir="rtl">{exp.description}</p>
            </div>

            {exp.impact ? (
              <div className="space-y-0.5 text-right">
                <span className="text-[8.5px] font-bold text-emerald-400 block" dir="rtl">الأثر المتحقق بالفصول والطلاب:</span>
                <p className="text-[11px] text-slate-300 leading-relaxed bg-[#10b981]/5 border border-[#10b981]/10 p-1.5 rounded text-right" dir="rtl">{exp.impact}</p>
              </div>
            ) : null}

            {exp.collaboration ? (
              <div className="space-y-0.5 text-right">
                <span className="text-[8.5px] font-bold text-indigo-400 block" dir="rtl">كيف تم تطبيق التعاون؟</span>
                <p className="text-[11px] text-slate-350 leading-relaxed bg-[#6366f1]/5 border border-[#6366f1]/10 p-1.5 rounded text-right" dir="rtl">{exp.collaboration}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-3 bg-slate-950/60 border-t border-slate-900 flex justify-between items-center flex-wrap gap-2">
        <div className="flex gap-1.5 items-center">
          {hasUploadedVideo ? (
            <div className="flex flex-wrap gap-1">
              {cleanVideos.map((vidUrl, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-cyan-950/50 border border-cyan-500/20 rounded text-[8px] text-cyan-400 font-bold flex items-center gap-1 select-none"
                >
                  📹 تسجيل مرئي نشط
                </span>
              ))}
            </div>
          ) : null}

          {exp.docUrl && (
            <a
              href={exp.docUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-0.5 bg-cyan-950 border border-cyan-500/30 rounded text-[8px] hover:bg-cyan-900 text-cyan-400 flex items-center gap-1 font-bold transition-all cursor-pointer"
              title="عرض الوثيقة المرفقة"
            >
              📄 مستند مرفق
            </a>
          )}
        </div>

        <div className="flex gap-1.5 items-center text-[10px] text-slate-400">
          <span className="text-slate-500 font-mono text-[9px]">{exp.role || "منتسب"}</span>
          <span className="font-extrabold text-[#00f0ff] font-sans">{exp.author}</span>
        </div>
      </div>

      {canManage && (
        <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-slate-950/90 p-0.5 rounded border border-cyan-950/40 z-20">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEdit(exp); }}
            className="p-1 bg-cyan-950 border border-cyan-500 text-cyan-400 hover:text-white rounded cursor-pointer"
            title="تعديل القصة"
          >
            <Edit3 size={10} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onDelete(exp.id); }}
            className="p-1 bg-red-950 border border-red-500 text-red-400 hover:text-white rounded cursor-pointer"
            title="حذف القصة"
          >
            <Trash2 size={10} />
          </button>
        </div>
      )}
    </div>
  );
}

// COMPONENT: FUTURISTIC LIVE ANIMATED BACKGROUND (Matrix networks, particles & parallax)
function FuturisticCanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class definition
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      pulseDirection: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2.2 + 0.6;
        this.speedX = (Math.random() - 0.5) * 0.45;
        this.speedY = (Math.random() - 0.5) * 0.45;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.pulseDirection = Math.random() > 0.5 ? 0.015 : -0.015;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around bounds
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Pulse opacity softly
        this.opacity += this.pulseDirection;
        if (this.opacity > 0.8 || this.opacity < 0.15) {
          this.pulseDirection = -this.pulseDirection;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = `rgba(0, 240, 255, ${this.opacity})`;
        c.shadowColor = '#00f0ff';
        c.shadowBlur = 4;
        c.fill();
        c.shadowBlur = 0; // reset
      }
    }

    // Grid nodes
    const particles: Particle[] = Array.from({ length: 65 }, () => new Particle());

    // Falling cosmic data streams
    const streams: { x: number; y: number; speed: number; chars: string[]; len: number }[] = Array.from(
      { length: 14 },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height - height,
        speed: Math.random() * 2.5 + 1.2,
        len: Math.floor(Math.random() * 8) + 4,
        chars: Array.from({ length: 12 }, () => 
          Math.random() > 0.5 ? '25' : String.fromCharCode(0x30A0 + Math.random() * 96)
        )
      })
    );

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Render loop
    const render = () => {
      ctx.fillStyle = 'rgba(2, 4, 15, 0.15)'; // trails
      ctx.fillRect(0, 0, width, height);

      // 1. Draw digital circuit grids in faint background
      ctx.strokeStyle = 'rgba(6, 30, 60, 0.15)';
      ctx.lineWidth = 1;
      const gridSize = 65;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Draw telemetry radar circle accents
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(12, 45, 90, 0.05)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Draw and connect nodes
      particles.forEach((p) => {
        p.update();
        p.draw(ctx);
      });

      // Connect near network nodes
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 115) {
            const alpha = (1 - dist / 115) * 0.14;
            ctx.strokeStyle = `rgba(0, 168, 255, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw falling digital data streams
      streams.forEach((s) => {
        s.y += s.speed;
        if (s.y > height) {
          s.y = -200;
          s.x = Math.random() * width;
        }

        ctx.font = 'bold 9px monospace';
        for (let i = 0; i < s.len; i++) {
          const charY = s.y - i * 15;
          const alpha = (1 - i / s.len) * 0.35;
          ctx.fillStyle = `rgba(0, 255, 180, ${alpha})`;
          ctx.fillText(s.chars[i % s.chars.length], s.x, charY);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none z-0 block bg-[#01030a]"
    />
  );
}

function TypewriterText({ text, speed = 25 }: { text: string; speed?: number }) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let active = true;
    setDisplayedText('');
    let index = 0;
    const interval = setInterval(() => {
      if (!active) return;
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) {
        clearInterval(interval);
      }
    }, speed);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [text, speed]);

  return (
    <p className="text-xs md:text-sm text-slate-200 font-sans leading-relaxed text-right whitespace-pre-wrap">
      {displayedText}
    </p>
  );
}

export default function App() {
  // Navigation for the exactly 3 user-facing interfaces
  const [activeTab, setActiveTab] = useState<'participants' | 'cohort' | 'scenarios'>('participants');

  // Compute live ticker events based on real-time system state
  const getLiveNewsMessages = () => {
    if (!state) {
      return [
        "✔ النظام في وضع الاستعداد بانتظار اتصال المجموعات والفرق القيادية.",
        "✔ يرجى الدخول إلى بوابات الانتساب وبدء صياغة الحلول التعليمية.",
        "✔ التكامل القيادي وتدفق القيمة يتفعل عند التشبيك تزامناً."
      ];
    }
    const list: string[] = [];
    
    // Determine dynamic leader for real-time leader updates
    const leaderInfo = getLeadingTeam();

    [1, 2, 3, 4, 5, 6].forEach(id => {
      const g = state.groups?.[id];
      if (g) {
        if (g.isSubmitted) {
          list.push(`المجموعة ${id} أكملت المهمة ✔`);
        } else if (g.answer && g.answer.trim().length > 0) {
          const isDefaultName = g.name === `Group 0${g.id}` || g.name === `Group ${g.id}`;
          if (!isDefaultName) {
            list.push(`المجموعة ${id} فعّلت جسر المعرفة ✔`);
          } else {
            list.push(`المجموعة ${id} أرسلت إجابة للمراجعة ✔`);
          }
        } else {
          const isNotDefault = g.name && g.name !== `Group 0${id}` && g.name !== `Group ${id}`;
          const hasParticipants = g.participantsCount && g.participantsCount > 0;
          if (isNotDefault || hasParticipants) {
            list.push(`تم استقبال إشارة المجموعة ${id} ✔`);
          }
        }
      }
    });

    if (state.exchanges && state.exchanges.length > 0) {
      state.exchanges.forEach(ex => {
        list.push(`تم تفعيل شبكة تروس وبوابات الاتصال بين المجموعة ${ex.fromId} والمجموعة ${ex.toId} ✔`);
      });
      list.push("تم تفعيل شبكة التعاون ✔");
    }

    if (state.isMerged) {
      list.push("تم دمج نتائج المجموعات ✔");
    }

    if (leaderInfo && leaderInfo.value > 35) {
      list.push(`انتقال الصدارة إلى المجموعة ${leaderInfo.id} ✔`);
    }

    if (list.length === 0) {
      return [
        "✔ المنصة بانتظار تلقي إجابات المجموعات الست من بوابات المنتسبين.",
        "✔ يرجى فتح واجهة الفريق في المحطات وبدء إدراج مخرجات دراسة الحالة الصفية.",
        "✔ تكامل تروس الأثر وقوة التدفق يتفعل عند شبك كامل المنظومة تزامناً لمواجهة فجوة الفهم."
      ];
    }
    return list;
  };
  
  // Admin Mode state
  const [isAdmin, setIsAdmin] = useState(false);

  // Secret Admin states
  const [showSecretAdminModal, setShowSecretAdminModal] = useState(false);
  const [secretAdminPassword, setSecretAdminPassword] = useState('');
  const [secretAdminError, setSecretAdminError] = useState('');
  const [titleClickCount, setTitleClickCount] = useState(0);

  // Auto redirect participant users to 'participants' tab if they find themselves in 'cohort'
  useEffect(() => {
    if (!isAdmin && activeTab === 'cohort') {
      setActiveTab('participants');
    }
  }, [isAdmin, activeTab]);

  // Hidden admin/archive gateways
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showScenarioArchive, setShowScenarioArchive] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [archivePassword, setArchivePassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [archiveError, setArchiveError] = useState('');

  // Hidden Gateways using unified passcode targets
  const [showPasscodeModal, setShowPasscodeModal] = useState(false);
  const [passcodeTarget, setPasscodeTarget] = useState<'admin' | 'archive' | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [isFirebaseLogin, setIsFirebaseLogin] = useState(false);
  const [showScenarioArchiveModal, setShowScenarioArchiveModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Cinematic merges steps: 0 (idle) to 7 (final connects)
  const [cinematicStep, setCinematicStep] = useState(0);

  // Holographic Climax overlay trigger state
  const [showFinalHologramReveal, setShowFinalHologramReveal] = useState(false);
  const [showContributionForm, setShowContributionForm] = useState(false);
  const [activeRevealLineIndex, setActiveRevealLineIndex] = useState(-1);
  const [isFinalRevealPulseActive, setIsFinalRevealPulseActive] = useState(false);
  const [increasedCenterGearGlow, setIncreasedCenterGearGlow] = useState(false);

  // Custom Edit state for experiences
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [selectedExperienceDetails, setSelectedExperienceDetails] = useState<Experience | null>(null);
  const [editExpTitle, setEditExpTitle] = useState('');
  const [editExpAuthor, setEditExpAuthor] = useState('');
  const [editExpRole, setEditExpRole] = useState('');
  const [editExpDesc, setEditExpDesc] = useState('');
  const [editExpCohort, setEditExpCohort] = useState('دفعة 25');
  const [editExpImpact, setEditExpImpact] = useState('');
  const [editExpCollaboration, setEditExpCollaboration] = useState('');
  const [editExpImageUrl, setEditExpImageUrl] = useState('');
  const [editExpVideoUrl, setEditExpVideoUrl] = useState('');
  const [editExpDocUrl, setEditExpDocUrl] = useState('');

  // Custom logo uploaded state with local persistence
  const [customLogo, setCustomLogo] = useState<string>(() => {
    return localStorage.getItem('tfq_custom_logo') || '';
  });
  
  const handleImportScenariosFile = async (file: File) => {
    try {
      showDebugMessage(
        "يرجى الانتظار.. يتم حالياً تحليل ومعالجة ملف السيناريوهات تلقائياً...",
        "Please wait, parsing scenario documents...",
        "info"
      );

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const contents = e.target?.result as string;
          const parsed = JSON.parse(contents);
          
          let list: any[] = [];
          if (Array.isArray(parsed)) {
            list = parsed;
          } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.scenarios)) {
              list = parsed.scenarios;
            } else if (Array.isArray(parsed.experiences)) {
              list = parsed.experiences;
            } else {
              const arrayKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
              if (arrayKey) {
                list = parsed[arrayKey];
              } else {
                list = [parsed];
              }
            }
          }

          const normalized = list.map(item => {
            const getField = (arabicKeys: string[], englishKeys: string[]) => {
              for (const k of arabicKeys) {
                if (item[k] !== undefined) return item[k];
              }
              for (const k of englishKeys) {
                if (item[k] !== undefined) return item[k];
              }
              return undefined;
            };

            return {
              title: getField(["عنوان السيناريو", "عنوان", "السيناريو"], ["title", "scenarioTitle"]) || "",
              imageUrl: getField(["صورة السيناريو", "صورة", "الرابط", "رابط الصورة"], ["imageUrl", "scenarioImage", "cardImage"]) || "",
              description: getField(["الموقف", "الموقف كاملا", "الموقف كاملاً"], ["description", "situation", "context"]) || "",
              impact: getField(["الأثر", "الأثر كاملا", "الأثر كاملاً"], ["impact", "results"]) || "",
              collaboration: getField(["دور التعاون أو القيادة", "التشارك", "التعاون", "دور التعاون أو القيادة كاملا", "دور التعاون أو القيادة كاملاً"], ["collaboration", "leadership", "role"]) || "",
              author: getField(["اسم صاحب الأثر", "صاحب الأثر", "المعلم"], ["author", "teacherName", "name"]) || "منتسب الدفعة السنوية",
              cohort: getField(["الدفعة"], ["cohort"]) || "دفعة ٢٥"
            };
          }).filter(item => item.title);

          if (normalized.length === 0) {
            throw new Error("لم نجد أي سيناريوهات صالحة داخل الملف المرفوع.");
          }

          console.log(`[Importer Client] Normalised ${normalized.length} records. Sending to database...`);

          const res = await fetch("/api/experiences/import-bulk", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ experiences: normalized })
          });

          if (res.ok) {
            const resData = await res.json();
            showDebugMessage(
              `تم استيراد ${resData.addedCount} بطاقات جديدة وتحديث ${resData.updatedCount} بنجاح! ✨`,
              `Successfully imported ${resData.addedCount} and updated ${resData.updatedCount} scenarios! ✨`,
              "success"
            );
            fetchState();
            if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
          } else {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.error || "خطأ أثناء حفظ السجلات بالخادم");
          }
        } catch (innerErr: any) {
          console.error("Error reading scenario file:", innerErr);
          showDebugMessage(
            `فشل تحليل الملف: ${innerErr.message || innerErr}`,
            `JSON Parsing of file failed: ${innerErr.message || innerErr}`,
            "error"
          );
        }
      };
      
      reader.onerror = () => {
        showDebugMessage("خطأ أثناء قراءة الملف من الجهاز", "Error reading file offline", "error");
      };

      reader.readAsText(file);
    } catch (err: any) {
      console.error(err);
      showDebugMessage(`فشل الاستيراد: ${err.message || err}`, `Import exception: ${err.message || err}`, "error");
    }
  };

  const handleAffiliateFileImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        let parsed: any;
        try {
          parsed = JSON.parse(text);
        } catch {
          throw new Error("تنسيق الملف غير مدعوم، يرجى رفع ملف JSON يحتوي على مصفوفة بيانات آثار المنتسبين.");
        }

        let list: any[] = [];
        if (Array.isArray(parsed)) {
          list = parsed;
        } else if (parsed && typeof parsed === 'object') {
          const arrKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
          if (arrKey) {
            list = parsed[arrKey];
          } else {
            list = [parsed];
          }
        }

        const normalized = list.map((item, idx) => {
          const getField = (arabicKeys: string[], englishKeys: string[]) => {
            for (const k of arabicKeys) {
              if (item[k] !== undefined) return item[k];
            }
            for (const k of englishKeys) {
              if (item[k] !== undefined) return item[k];
            }
            return undefined;
          };

          return {
            id: item.id || idx + 1,
            groupNum: item.groupNum || idx + 1,
            title: getField(["عنوان الأثر", "عنوان السيناريو", "عنوان", "السيناريو"], ["title", "scenarioTitle", "impactTitle"]) || "عنوان أثر غير معنون",
            cardImage: getField(["صورة السيناريو", "صورة", "الرابط", "رابط الصورة"], ["imageUrl", "scenarioImage", "cardImage", "image"]) || "",
            description: getField(["الموقف", "الموقف كامل", "الموقف كاملا", "الموقف كاملاً"], ["description", "situation", "context"]) || "موقف غير مسجل",
            impact: getField(["الأثر", "الأثر كامل", "الأثر كاملا", "الأثر كاملاً"], ["impact", "results"]) || "أثر غير مسجل",
            collaboration: getField(["دور التعاون أو القيادة", "التشارك", "التعاون", "دور التعاون أو القيادة كامل", "دور التعاون أو القيادة كاملا", "دور التعاون أو القيادة كاملاً"], ["collaboration", "leadership", "role"]) || "دور تعاون غير مسجل",
            cohort: getField(["الدفعة"], ["cohort"]) || "دفعة ٢٥"
          };
        });

        if (normalized.length === 0) {
          throw new Error("لم نجد أي سجلات صالحة لتجارب الأثر داخل الملف.");
        }

        setExtractedRecords(normalized);
        setShowImportConfirmation(true);
        if (isSoundEnabled) audioSynth.playDigitalUnlock();

      } catch (err: any) {
        showDebugMessage(`خطأ في قراءة ملف الأثر: ${err.message || err}`, "Error reading file", "error");
      }
    };
    reader.readAsText(file);
  };

  // Scenario sub-view inside Tab 3: 'cards' or 'imprint' (Experiences)
  const [scenarioSubSection, setScenarioSubSection] = useState<'cards' | 'imprint'>('imprint');

  // Client-side file import state for affiliate impacts
  const [extractedRecords, setExtractedRecords] = useState<any[]>([]);
  const [showImportConfirmation, setShowImportConfirmation] = useState(false);
  const [importReport, setImportReport] = useState<{
    count: number;
    names: string[];
    source: string;
  } | null>(null);
  const [customScenarios, setCustomScenarios] = useState<any[]>([]);

  // Overall database activity state
  const [state, setState] = useState<ActivityState | null>(null);

  // Sound control parameters
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [systemTime, setSystemTime] = useState('');

  // 1- Participant gate states
  const [timerRemaining, setTimerRemaining] = useState<number>(180);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [groupNameInput, setGroupNameInput] = useState<string>('');
  const [activeSubmittedGroupIndex, setActiveSubmittedGroupIndex] = useState<number>(0);

  const [groupLoginNum, setGroupLoginNum] = useState<number>(1);
  const [isGroupLoggedIn, setIsGroupLoggedIn] = useState(false);
  const [participantAnswer, setParticipantAnswer] = useState('');
  const [participantAnswer2, setParticipantAnswer2] = useState('');
  const [successSubmit, setSuccessSubmit] = useState(false);
  const [participantErrorMsg, setParticipantErrorMsg] = useState('');
  const [participantSuccessMsg, setParticipantSuccessMsg] = useState('');
  
  // Inter-group connection states
  const [targetExchangeGroupNum, setTargetExchangeGroupNum] = useState<number>(2);
  const [isExchanged, setIsExchanged] = useState(false);
  const [finalHypothesis, setFinalHypothesis] = useState('');
  const [isFinalSubmitted, setIsFinalSubmitted] = useState(false);

  // 2- Cohort View passcode protection ('ola')
  const [cohortPasswordCode, setCohortPasswordCode] = useState('');
  const [isCohortUnlocked, setIsCohortUnlocked] = useState(false);
  const [cohortPasswordError, setCohortPasswordError] = useState('');

  // Projector Notification and Exchange queues
  const [neonNotification, setNeonNotification] = useState<{ text: string; subText: string } | null>(null);
  const [interGroupMessage, setInterGroupMessage] = useState<string | null>(null);
  const [exchangeCount, setExchangeCount] = useState<number>(0);

  // Archival upload simulator States
  const [uploadedFile, setUploadedFile] = useState<{name: string, size: string} | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Custom Experience Uploader simulation states
  const [activeUploadField, setActiveUploadField] = useState<'edit-img' | 'edit-vid' | 'edit-doc' | 'new-img' | 'new-vid' | 'new-doc' | null>(null);
  const [fieldUploadProgress, setFieldUploadProgress] = useState(0);

  // Admin save success confirmation state
  const [adminSaveSuccess, setAdminSaveSuccess] = useState(false);
  const triggerSaveConfirmation = () => {
    setAdminSaveSuccess(true);
    setTimeout(() => {
      setAdminSaveSuccess(false);
    }, 3500);
  };

  // Image Selector & Save Dynamic Banner
  const [imageDebugMsg, setImageDebugMsg] = useState<{ textAr: string; textEn: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showDebugMessage = (textAr: string, textEn: string, type: 'success' | 'info' | 'error') => {
    setImageDebugMsg({ textAr, textEn, type });
    setTimeout(() => {
      setImageDebugMsg(null);
    }, 4500);
  };

  // Helper utility to convert file to compressed base64 data url for instant offline preview and fallback
  const helperCompressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string || '');
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
          } else {
            resolve(e.target?.result as string || '');
          }
        };
        img.onerror = () => {
          resolve(e.target?.result as string || '');
        };
        img.src = e.target?.result as string;
      };
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const handleFieldUploadReal = (field: 'edit-img' | 'edit-vid' | 'edit-doc' | 'new-img' | 'new-vid' | 'new-doc', file: File) => {
    setActiveUploadField(field);
    setFieldUploadProgress(0);
    
    console.log(`[Diagnostic Log] [Step 1: File selection] File details: name="${file.name}", size=${file.size} bytes, type="${file.type}", field="${field}"`);
    showDebugMessage(
      `تم اختيار ملف: ${file.name} - حجمه: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
      `File selected: ${file.name} - Size: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
      'info'
    );

    const isImage = field === 'edit-img' || field === 'new-img';

    // 15 seconds timeout track for each step
    let activeTimer: NodeJS.Timeout | null = null;
    const startStepTimer = (stepName: string, durationMs: number = 15000) => {
      if (activeTimer) clearTimeout(activeTimer);
      activeTimer = setTimeout(() => {
        const errorMsg = `[HUNG STEP DETECTED] Step "${stepName}" has been running for more than ${durationMs/1000} seconds and is considered stuck. Attempting local backup.`;
        console.error(errorMsg);
        showDebugMessage(
          `تنبيه: خطأ/انتهاء وقت الخطوة: ${stepName}. جاري محاولة الرفع الاحتياطي...`,
          `Error: Step "${stepName}" timed out after 15s. Triggering local backup upload.`,
          'error'
        );
        runLocalBackupUpload(stepName);
      }, durationMs);
    };

    const clearStepTimer = () => {
      if (activeTimer) {
        clearTimeout(activeTimer);
        activeTimer = null;
      }
    };

    const handleSuccessCompletion = async (downloadUrl: string) => {
      clearStepTimer();
      console.log(`[Diagnostic Log] [Step 5: Firestore write started] URL: ${downloadUrl}`);
      showDebugMessage(
        "بدء كتابة ببيانات المبادرة في قاعدة البيانات...",
        "Firestore write started...",
        "info"
      );
      startStepTimer("Firestore write to DB");

      if (field === 'edit-img') {
        setEditExpImageUrl(downloadUrl);
        setEditExpVideoUrl(''); // erase obsolete video so standard renders image instantly
        if (editingExperience) {
          try {
            await fetch('/api/experiences/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingExperience.id, field: 'imageUrl', value: downloadUrl })
            });
            await fetch('/api/experiences/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingExperience.id, field: 'videoUrl', value: '' })
            });
            fetchState();
            triggerSaveConfirmation();
          } catch (err: any) {
            console.error("[Diagnostic Log] Firestore write failed:", err);
            showDebugMessage(
              `فشل تعديل البيانات: ${err.message || err}`,
              `Firestore field update failed: ${err.message || err}`,
              'error'
            );
          }
        }
      } else if (field === 'edit-vid') {
        setEditExpVideoUrl(downloadUrl);
        if (editingExperience) {
          try {
            await fetch('/api/experiences/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingExperience.id, field: 'videoUrl', value: downloadUrl })
            });
            fetchState();
            triggerSaveConfirmation();
          } catch (err: any) {
            console.error("[Diagnostic Log] Firestore write failed:", err);
          }
        }
      } else if (field === 'edit-doc') {
        setEditExpDocUrl(downloadUrl);
        if (editingExperience) {
          try {
            await fetch('/api/experiences/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingExperience.id, field: 'docUrl', value: downloadUrl })
            });
            fetchState();
            triggerSaveConfirmation();
          } catch (err: any) {
            console.error("[Diagnostic Log] Firestore write failed:", err);
          }
        }
      } else if (field === 'new-img') {
        setNewExpImageUrl(downloadUrl);
        setNewExpVideoUrl(''); // clear videoUrl so image preview displays
      } else if (field === 'new-vid') {
        setNewExpVideoUrl(downloadUrl);
      } else if (field === 'new-doc') {
        setNewExpDocUrl(downloadUrl);
      }

      clearStepTimer();
      console.log(`[Diagnostic Log] [Step 5: Firestore write completed] Successful upload completed! Url:`, downloadUrl);
      showDebugMessage(
        "تم اكتمال كتابة البيانات وحفط الملف بنجاح! ✨",
        "Firestore write completed! File saved successfully! ✨",
        "success"
      );

      if (isSoundEnabled) audioSynth.playDigitalUnlock();
      setActiveUploadField(null);
    };

    const runLocalBackupUpload = async (stuckStep: string) => {
      clearStepTimer();
      console.log(`[Backup System] Triggered backup uploader due to stickiness or error in "${stuckStep}"`);
      showDebugMessage(
        "جاري إرسال الملف للخادم الداخلي كخيار بديل...",
        "Triggering local server fallback upload...",
        "info"
      );
      startStepTimer("Backup Server Upload");

      try {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const fileData = e.target?.result as string;
          if (!fileData) {
            console.error("[Backup System] Failed to load local file data");
            showDebugMessage("فشل قراءة الملف محلياً", "Local file loading failure", "error");
            clearStepTimer();
            setActiveUploadField(null);
            return;
          }

          try {
            const res = await fetch("/api/upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                fileName: file.name,
                fileData: fileData
              })
            });

            if (res.ok) {
              const resData = await res.json();
              if (resData.success && resData.downloadUrl) {
                console.log("[Backup System] Uploaded server-side successfully. Local URL:", resData.downloadUrl);
                await handleSuccessCompletion(resData.downloadUrl);
              } else {
                throw new Error("Invalid server download URL response");
              }
            } else {
              const errText = await res.text();
              throw new Error(errText || "HTTP Error during local server post");
            }
          } catch (err: any) {
            clearStepTimer();
            console.error("[Backup System Error] Backup server upload also failed:", err);
            showDebugMessage(
              `فشل ذريع بالرفع: ${err.message || err}`,
              `Both Firebase & Backup uploads failed: ${err.message || err}`,
              "error"
            );
            setActiveUploadField(null);
          }
        };
        reader.onerror = () => {
          clearStepTimer();
          console.error("[Backup System] Local reader failed");
          setActiveUploadField(null);
        };
        reader.readAsDataURL(file);
      } catch (err: any) {
        clearStepTimer();
        console.error("[Backup System] Critical exception:", err);
        setActiveUploadField(null);
      }
    };

    if (isImage) {
      console.log("[Diagnostic Log] [Step 2: Image compression started]");
      startStepTimer("Image compression");
      helperCompressImage(file).then(async (base64Url) => {
        clearStepTimer();
        console.log(`[Diagnostic Log] [Step 2: Image compression completed] Compressed into base64 length: ${base64Url.length}`);
        
        if (field === 'edit-img') {
          setEditExpImageUrl(base64Url);
          setEditExpVideoUrl(''); 
        } else if (field === 'new-img') {
          setNewExpImageUrl(base64Url);
          setNewExpVideoUrl('');
        }
        
        startFirebaseUpload();
      }).catch((err) => {
        clearStepTimer();
        console.error("[Diagnostic Log] [Step 2: Image compression failed]", err);
        showDebugMessage(
          `فشل ضغط الصورة: ${err.message || err}`,
          `Image compression failed: ${err.message || err}`,
          "error"
        );
        runLocalBackupUpload("Image compression");
      });
    } else {
      console.log("[Diagnostic Log] Non-image file, skipping compression.");
      startFirebaseUpload();
    }

    function startFirebaseUpload() {
      console.log("[Diagnostic Log] [Step 3: Firebase Storage upload started]");
      showDebugMessage(
        "بداية الرفع...",
        "Upload started...",
        "info"
      );
      setFieldUploadProgress(1);

      startStepTimer("Firebase Storage upload");

      try {
        const safeName = file.name.replace(/\s+/g, '_');
        const storagePath = `uploads/${Date.now()}_${safeName}`;
        const fileRef = storageRef(storage, storagePath);
        const uploadTask = uploadBytesResumable(fileRef, file);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            console.log(`[Diagnostic Log] [Step 3: Upload percentage: ${progress}%] Transferred: ${snapshot.bytesTransferred}/${snapshot.totalBytes}`);
            setFieldUploadProgress(progress);
            showDebugMessage(
              `جاري الرفع: ${progress}%`,
              `Upload percentage: ${progress}%`,
              'info'
            );
            
            if (snapshot.bytesTransferred > 0) {
              startStepTimer("Firebase Storage upload (active)");
            }
          }, 
          (error) => {
            clearStepTimer();
            console.error("[Diagnostic Log] [Step 3: Firebase Storage Upload Error]", error);
            showDebugMessage(
              `فشل الرفع لمستودع Firebase: ${error.message || error}`,
              `Firebase Storage upload failed: ${error.message || error}`,
              'error'
            );
            runLocalBackupUpload("Firebase Storage upload error callback");
          }, 
          async () => {
            clearStepTimer();
            console.log("[Diagnostic Log] [Step 4: Download URL retrieval started]");
            showDebugMessage(
              "تم استلام رابط التحميل...",
              "Download URL received...",
              "info"
            );
            startStepTimer("Getting download URL");

            try {
              const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
              clearStepTimer();
              console.log("[Diagnostic Log] [Step 4: Download URL received successfully]", downloadUrl);
              
              await handleSuccessCompletion(downloadUrl);
            } catch (err: any) {
              clearStepTimer();
              console.error("[Diagnostic Log] [Step 4: Getting download URL failed]", err);
              showDebugMessage(
                `فشل استلام الرابط: ${err.message || err}`,
                `Getting download URL failed: ${err.message || err}`,
                'error'
              );
              runLocalBackupUpload("Getting download URL exception");
            }
          }
        );
      } catch (err: any) {
        clearStepTimer();
        console.error("[Diagnostic Log] [Step 3: Fatal start upload exception]", err);
        showDebugMessage(
          `فشل تهيئة الرفع: ${err.message || err}`,
          `Fatal starting upload: ${err.message || err}`,
          'error'
        );
        runLocalBackupUpload("Start Firebase upload exception");
      }
    }
  };


  // Imprint/Reflections Inputs inside Scenario Bank
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAuthor, setNewExpAuthor] = useState('');
  const [newExpDesc, setNewExpDesc] = useState('');
  const [newExpCohort, setNewExpCohort] = useState('دفعة 25');
  const [newExpImpact, setNewExpImpact] = useState('');
  const [newExpCollaboration, setNewExpCollaboration] = useState('');
  const [newExpImageUrl, setNewExpImageUrl] = useState('');
  const [newExpVideoUrl, setNewExpVideoUrl] = useState('');
  const [newExpDocUrl, setNewExpDocUrl] = useState('');

  // Scenario Cards Inputs inside Scenario Bank
  const [showAddScenario, setShowAddScenario] = useState(false);
  const [scenarioForm, setScenarioForm] = useState<ScenarioForm>({
    title: '',
    description: '',
    mission: '',
    word: '',
    code: '',
    groupNum: 1,
    teacherName: '',
    galleryImages: '',
    notes: '',
    comments: '',
    cardImage: '',
    videoUrl: ''
  });
  const [editingScenarioId, setEditingScenarioId] = useState<number | null>(null);

  // Cinematic FX Layers
  const [showBlackout, setShowBlackout] = useState(false);
  const [showFlash, setShowFlash] = useState(false);

  const calculateGroupEnergy = (group: any, exchanges: any[] = []) => {
    if (!group) return 35;
    let energy = 35; // base default

    // 1. group joins: logs in or has active members
    const isDefaultName = group.name === `Group 0${group.id}` || group.name === `Group ${group.id}`;
    const hasJoined = !isDefaultName || (group.participantsCount && group.participantsCount > 0);
    if (hasJoined) {
      energy += 25; // +25%
    }

    // 2. group interacts: active in exchanges or interactions
    const interactionBonus = (group.interactionScore || 0) * 4;
    const groupExchanges = exchanges.filter(ex => ex.fromId === group.id || ex.toId === group.id).length;
    const exchangeBonus = groupExchanges * 6;
    if (interactionBonus > 0 || exchangeBonus > 0) {
      energy += Math.min(20, interactionBonus + exchangeBonus); // up to +20%
    }

    // 3. group submits: provides draft answer or full response
    const hasAnswer = group.answer && group.answer.trim().length > 0;
    if (hasAnswer) {
      energy += 20; // +20%
    }

    // 4. group completes: marks task as verified/submitted
    if (group.isSubmitted) {
      energy += 20; // +20%
    }

    return Math.min(100, energy);
  };

  // Interactive Live energy percentages (dynamic battery level)
  const [teamEnergies, setTeamEnergies] = useState<{ [key: number]: number }>({
    1: 45, 2: 50, 3: 65, 4: 40, 5: 60, 6: 48
  });

  // Persistent active scenarios manager
  const [activeScenarios, setActiveScenarios] = useState<{ [key: number]: boolean }>(() => {
    try {
      const saved = localStorage.getItem('activeScenarios');
      return saved ? JSON.parse(saved) : { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true };
    } catch {
      return { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true };
    }
  });

  const toggleScenarioActivation = (id: number) => {
    const next = { ...activeScenarios, [id]: !activeScenarios[id] };
    setActiveScenarios(next);
    localStorage.setItem('activeScenarios', JSON.stringify(next));
    if (isSoundEnabled) {
      audioSynth.playDigitalUnlock();
    }
  };

  // Bottom presenter control drawer status
  const [isPresenterDrawerExpanded, setIsPresenterDrawerExpanded] = useState(false);
  const [isPresenterDrawerVisible, setIsPresenterDrawerVisible] = useState(true);

  // Group to Scenario custom assignments map
  const [groupScenarioMap, setGroupScenarioMap] = useState<{ [key: number]: number }>(() => {
    try {
      const saved = localStorage.getItem('groupScenarioMap');
      // Default: Group 1+2 -> Scenario 1, Group 3+4 -> Scenario 2, Group 5+6 -> Scenario 3
      return saved ? JSON.parse(saved) : { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 };
    } catch {
      return { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 };
    }
  });

  const updateGroupScenarioMapping = async (groupId: number, scenarioId: number) => {
    const next = { ...groupScenarioMap, [groupId]: scenarioId };
    setGroupScenarioMap(next);
    localStorage.setItem('groupScenarioMap', JSON.stringify(next));
    if (isSoundEnabled) {
      audioSynth.playDigitalUnlock();
    }
    try {
      await fetch('/api/group-scenarios/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId, scenarioId })
      });
      triggerSaveConfirmation();
    } catch (err) {
      console.error("Error updating group scenario mapping:", err);
    }
  };

  // Track state transition for audio synthesis cues in absolute real-time
  const prevStateRef = useRef<ActivityState | null>(null);

  // Fetch status from backend
  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data: ActivityState = await res.json();
        
        // Detect transitions to play high-end procedural audio sweeps
        if (prevStateRef.current) {
          const prev = prevStateRef.current;
          
          // Reset action detected
          if (data.isReset && !prev.isReset) {
            setSuccessSubmit(false);
            setParticipantErrorMsg('');
            setIsExchanged(false);
            setParticipantAnswer('');
            setParticipantAnswer2('');
            setUploadedFile(null);
            setNeonNotification(null);
            setInterGroupMessage(null);
            setExchangeCount(0);
          }
          
          // Submission detected on projector mode
          const prevSubmitted = (Object.values(prev.groups) as any[]).filter(g => g.isSubmitted).length;
          const currentSubmitted = (Object.values(data.groups) as any[]).filter(g => g.isSubmitted).length;
          
          if (currentSubmitted > prevSubmitted) {
            if (isSoundEnabled) {
              audioSynth.playGroupCompletionSound();
            }

            // Find the newly unlocked team
            const targetId = ([1, 2, 3, 4, 5, 6] as number[]).find(
              id => data.groups[id]?.isSubmitted && !prev.groups[id]?.isSubmitted
            );
            if (targetId) {
              const arWord = groupValuesMap[targetId]?.ar || data.groups[targetId]?.word;
              const enWord = groupValuesMap[targetId]?.en || "Unlocked";
              
              // Trigger big neon center notification for exactly 10 seconds
              setNeonNotification({
                text: "تم تأكيد إنجاز المجموعة",
                subText: `المجموعة ${String(targetId).padStart(2, '0')} • الكفاءة: ${arWord}`
              });

              setTimeout(() => {
                setNeonNotification(null);
              }, 10000);
            }

            // If ALL 6 groups are now submitted, immediately trigger "Data Incomplete / البيانات غير مكتملة" for 10s
            if (currentSubmitted === 6 && prevSubmitted < 6) {
              setTimeout(() => {
                if (isSoundEnabled) {
                  audioSynth.playWarningAlert();
                }
                setNeonNotification({
                  text: "Data Incomplete",
                  subText: "البيانات غير مكتملة"
                });
                setTimeout(() => {
                  setNeonNotification(null);
                }, 10000);
              }, 1200);
            }
          }

          // Live command center radar audio triggers
          const prevEnteredIds = [1, 2, 3, 4, 5, 6].filter(id => prev?.groups[id]?.hasEntered === true);
          const currentEnteredIds = [1, 2, 3, 4, 5, 6].filter(id => data?.groups[id]?.hasEntered === true);

          if (currentEnteredIds.length > prevEnteredIds.length) {
            // New unit detected on telemetry radar!
            if (isSoundEnabled) {
              audioSynth.playRadarConfirmSound();
            }

            // All 6 units detected online
            if (currentEnteredIds.length === 6 && prevEnteredIds.length < 6) {
              if (isSoundEnabled) {
                audioSynth.playAllGroupsReadySound();
              }
            }
          }

          // Step changes on Merge Progression
          if (data.currentStepIndex !== prev.currentStepIndex) {
            if (isSoundEnabled) {
              if (data.currentStepIndex === 1) audioSynth.playMergeStage2();
              if (data.currentStepIndex === 2) { /* silent */ }
              if (data.currentStepIndex === 3) { /* silent */ }
              if (data.currentStepIndex === 4) {
                audioSynth.playMergeStage3();
                // Screen shake
                setShowFlash(true);
                setTimeout(() => setShowFlash(false), 900);
              }
            }
          }
        }
        
        setState(data);
        if (data.groupScenarioMap) {
          setGroupScenarioMap(data.groupScenarioMap);
        }

        // Recalculate team energies based on live state data!
        const nextEnergies: { [key: number]: number } = {};
        [1, 2, 3, 4, 5, 6].forEach(id => {
          const group = data?.groups?.[id];
          nextEnergies[id] = calculateGroupEnergy(group, data?.exchanges || []);
        });
        setTeamEnergies(nextEnergies);

        prevStateRef.current = data;
      }
    } catch (err) {
      console.error("Connectivity failure with server telemetry:", err);
    }
  };

  // Keep energy levels pulsing beautifully to represent live activities
  useEffect(() => {
    const pulseInterval = setInterval(() => {
      setTeamEnergies(prev => {
        const next = { ...prev };
        [1, 2, 3, 4, 5, 6].forEach(id => {
          const group = state?.groups?.[id];
          const calculatedBase = group ? calculateGroupEnergy(group, state?.exchanges || []) : 35;
          // Pulse ±2 around the real calculated base
          const variation = Math.floor(Math.random() * 5) - 2;
          next[id] = Math.max(35, Math.min(100, calculatedBase + variation));
        });
        return next;
      });
      setSystemTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 2800);

    return () => clearInterval(pulseInterval);
  }, [state]);

  // Sync state loops
  useEffect(() => {
    fetchState();
    
    if (isSoundEnabled) {
      audioSynth.playDeepBassPulse();
    }

    const interval = setInterval(() => {
      fetchState();
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // Unified Synchronized Countdown Timer Loop
  useEffect(() => {
    const updateTimer = () => {
      if (state?.timerStartTimestamp && !state?.isReset && state?.timerStartTimestamp > 0) {
        const elapsedSec = Math.floor((Date.now() - state.timerStartTimestamp) / 1000);
        const duration = state.timerDuration || 180;
        const remaining = Math.max(0, duration - elapsedSec);
        setTimerRemaining(remaining);
        setTimerActive(remaining > 0);
      } else {
        setTimerRemaining(180);
        setTimerActive(false);
      }
    };

    updateTimer(); // Initial calculation
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [state?.timerStartTimestamp, state?.timerDuration, state?.isReset]);

  // Handle warning sound effects during the last 30 seconds
  useEffect(() => {
    if (!timerActive || !isSoundEnabled) return;
    if (timerRemaining === 30) {
      audioSynth.playWarningAlert();
    } else if (timerRemaining < 30 && timerRemaining > 0 && timerRemaining % 10 === 0) {
      // Pulse high-tech alert ping every 10 seconds in the final stretch
      audioSynth.playWarningAlert();
    }
  }, [timerRemaining, timerActive, isSoundEnabled]);

  // Rotational indexing for dynamic responses rotating carousel
  const submittedGroupsList = state ? (Object.values(state.groups) as any[]).filter(g => g.isSubmitted && g.answer) : [];
  useEffect(() => {
    if (submittedGroupsList.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSubmittedGroupIndex(prev => (prev + 1) % submittedGroupsList.length);
    }, 9000); // Shift every 9 seconds
    return () => clearInterval(interval);
  }, [submittedGroupsList.length]);

  // Synchronize Firebase auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Synchronized hologram step progression for Merger Final Reveal
  useEffect(() => {
    if (state?.isMerged) {
      setCinematicStep(1);
      if (isSoundEnabled) {
        audioSynth.playMergeStage2();
      }
      
      // Open the cinematic final reveal overlay automatically (no auto-closing timeout)
      setShowFinalHologramReveal(true);

      const intervals = [
        { step: 2, delay: 2500, sound: () => {} },
        { step: 3, delay: 5000, sound: () => {} },
        { step: 4, delay: 7500, sound: () => {} },
        { step: 5, delay: 10000, sound: () => {} },
        { step: 6, delay: 12500, sound: () => {} },
        { step: 7, delay: 15000, sound: () => {} },
        { step: 8, delay: 17500, sound: () => {} },
        { step: 9, delay: 20000, sound: () => {} },
        { step: 10, delay: 22500, sound: () => {} }
      ];

      const timers = intervals.map(({ step, delay, sound }) => {
        return setTimeout(() => {
          setCinematicStep(step);
          if (isSoundEnabled) sound();
        }, delay);
      });

      return () => {
        timers.forEach(clearTimeout);
      };
    } else {
      setCinematicStep(0);
      setShowFinalHologramReveal(false);
    }
  }, [state?.isMerged, isSoundEnabled]);

  // Manage the line-by-line reveal sequence with exact timing requested by user
  useEffect(() => {
    if (!showFinalHologramReveal) {
      setActiveRevealLineIndex(-1);
      setIncreasedCenterGearGlow(false);
      setIsFinalRevealPulseActive(false);
      return;
    }

    // Line 0 appears instantly when hologram opens
    setActiveRevealLineIndex(0);
    setIncreasedCenterGearGlow(false);
    setIsFinalRevealPulseActive(false);
    if (isSoundEnabled) {
      audioSynth.playCampaignClimaxStep(0);
    }

    const timingSequence = [
      { delay: 2000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(1); } }, // go to Line 1 ("تم اكتشاف الرابط المشترك...") after 2s
      { delay: 4000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(2); } }, // go to Line 2 ("رغم اختلاف المواقف...") after 4s
      { delay: 6000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(3); } }, // go to Line 3 ("ورغم اختلاف التحديات...") after 6s
      { delay: 8000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(4); } }, // go to Line 4 ("توصلت جميع المجموعات إلى النتيجة نفسها.") after 8s
      { delay: 11000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(5); } }, // go to Line 5 ("لكن الحقيقة لا تكمن في النتيجة...") after 11s
      { delay: 14000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(6); } }, // go to Line 6 ("بل في الرحلة التي قادت إليها.") after 14s
      { delay: 17000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(7); } }, // go to Line 7 ("والآن...") after 17s
      { delay: 19000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(8); } }, // go to Line 8 ("لنعد إلى البداية...") after 19s
      { delay: 21000, sound: () => { if (isSoundEnabled) audioSynth.playCampaignClimaxStep(9); } } // go to Line 9 ("ولنكشف القصص...") after 21s (keeps showing indefinitely)
    ];

    const timers = timingSequence.map((item, idx) => {
      return setTimeout(() => {
        setActiveRevealLineIndex(idx + 1);
        if (isSoundEnabled && item.sound) {
          item.sound();
        }

        // After the final sentence (which is line index 9):
        if (idx + 1 === 9) {
          setIncreasedCenterGearGlow(true);
          setIsFinalRevealPulseActive(true);
        }
      }, item.delay);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [showFinalHologramReveal, isSoundEnabled]);

  const toggleSound = () => {
    setIsSoundEnabled(!isSoundEnabled);
    if (!isSoundEnabled) {
      audioSynth.playDeepBassPulse();
    }
  };

  // Trainee ENTER MISSION select door
  const handleEnterMissionGate = async () => {
    if (!state) return;
    
    const group = state.groups[groupLoginNum];

    setParticipantErrorMsg('');
    setParticipantSuccessMsg('');
    setIsGroupLoggedIn(true);
    setSuccessSubmit(group?.isSubmitted || false);
    
    // Start timer! Set start timestamp in localStorage
    const timerKey = `tfq_timer_start_${groupLoginNum}`;
    localStorage.setItem(timerKey, Date.now().toString());

    // Restore states for this logged-in group ID
    const savedExchanged = localStorage.getItem(`tfq_exchanged_group_${groupLoginNum}`) === 'true';
    setIsExchanged(savedExchanged);

    // Notify server of group entering the challenge to elevate energy live
    try {
      await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: groupLoginNum, name: `المجموعة ${groupLoginNum}` })
      });
      fetchState();
    } catch (err) {
      console.error("Error logging in group on server:", err);
    }
    
    const savedHypothesis = group?.answer2 || localStorage.getItem(`tfq_hypothesis_${groupLoginNum}`) || '';
    setFinalHypothesis(savedHypothesis);
    
    const savedFinalSubmitted = !!group?.answer2 || localStorage.getItem(`tfq_final_submitted_${groupLoginNum}`) === 'true';
    setIsFinalSubmitted(savedFinalSubmitted);

    setParticipantAnswer(group?.answer || '');
    setParticipantAnswer2(group?.answer2 || '');
    
    if (isSoundEnabled) {
      audioSynth.playGroupEntrySound();
    }
  };

  // Participant Submitting Answer
  const handleTraineeSubmitAnswer = async () => {
    if (!state) return;
    setParticipantErrorMsg('');
    setParticipantSuccessMsg('');

    const targetGroup = state.groups[groupLoginNum];
    const cleanedAnswer = participantAnswer.trim();
    const cleanedAnswer2 = participantAnswer2.trim();

    if (!cleanedAnswer || cleanedAnswer.length < 5) {
      setParticipantErrorMsg('⚠️ يرجى كتابة تحليل متكامل وصياغة إجابة مقنعة لمجموعتكم لفيلد (مربع الإجابة الأول).');
      if (isSoundEnabled) audioSynth.playWarningAlert();
      return;
    }

    if (!cleanedAnswer2) {
      setParticipantErrorMsg('⚠️ يرجى كتابة الكفاءة المشتركة المتوقعة بمربع الإجابة الثاني (الكفاءة المشتركة).');
      if (isSoundEnabled) audioSynth.playWarningAlert();
      return;
    }

    if (timerRemaining <= 0) {
      setParticipantErrorMsg('⚠️ عذرًا، انتهى الوقت المخصص للتفكير والمشاركة ولا يمكن تعديل أو إرسال الإجابة حالياً.');
      if (isSoundEnabled) audioSynth.playWarningAlert();
      return;
    }

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: groupLoginNum, answer: cleanedAnswer, answer2: cleanedAnswer2 })
      });

      if (res.ok) {
        setSuccessSubmit(true);
        // Boost this team's live energy score to high levels
        setTeamEnergies(prev => ({ ...prev, [groupLoginNum]: Math.min(100, (prev[groupLoginNum] || 50) + 20) }));
        setParticipantSuccessMsg("تم تشبيك الترس وإرسال حل المهمة بنجاح! راقب شاشة العرض والبروجكتر لرصد تدوير الترس بنظام إعصار القيمة.");
        
        if (isSoundEnabled) {
          audioSynth.playGroupCompletionSound();
        }
        fetchState();
      }
    } catch (err) {
      console.error(err);
      setParticipantErrorMsg("⚠️ تعذر الاتصال بمجال المنصة لإرسال المخرجات.");
    }
  };

  // Intergroup Knowledge Sharing connection trigger
  const handleGroupPartnershipExchange = async () => {
    if (!state || targetExchangeGroupNum === groupLoginNum) return;

    try {
      // Post exchange telemetry
      const res = await fetch('/api/exchange', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromId: groupLoginNum, toId: targetExchangeGroupNum })
      });

      if (res.ok) {
        setIsExchanged(true);
        localStorage.setItem(`tfq_exchanged_group_${groupLoginNum}`, 'true');
        
        // Increase data flow level for both teams
        setTeamEnergies(prev => ({
          ...prev,
          [groupLoginNum]: Math.min(100, (prev[groupLoginNum] || 50) + 10),
          [targetExchangeGroupNum]: Math.min(100, (prev[targetExchangeGroupNum] || 50) + 12),
        }));

        if (isSoundEnabled) {
          audioSynth.playQuantumDataTransfer();
        }
        
        // Dispatch sequential knowledge messages to show on projector for exactly 10s
        const promptSteps = [
          "Knowledge Exchange Detected • تم تبادل المعرفة",
          "New Connection Established • تم إنشاء رابط جديد",
          "Pattern Emerging • بدأ النمط بالظهور",
          "Shared Understanding Increasing • يزداد الفهم المشترك"
        ];
        
        // Cycle stream according to custom counter
        const msgToShow = promptSteps[exchangeCount % promptSteps.length];
        setInterGroupMessage(msgToShow);
        setExchangeCount(prev => prev + 1);

        // Disappear after 10 seconds automatically
        setTimeout(() => {
          setInterGroupMessage(null);
        }, 10000);

        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinalHypothesisSubmit = async () => {
    const cleaned = finalHypothesis.trim();
    if (!cleaned) return;
    
    if (timerRemaining <= 0) {
      setParticipantErrorMsg('⚠️ عذرًا، انتهى الوقت المخصص للتفكير والمشاركة ولا يمكن إرسال الفرضية حالياً.');
      if (isSoundEnabled) audioSynth.playWarningAlert();
      return;
    }

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: groupLoginNum, answer2: cleaned })
      });

      if (res.ok) {
        setIsFinalSubmitted(true);
        localStorage.setItem(`tfq_final_submitted_${groupLoginNum}`, 'true');
        localStorage.setItem(`tfq_hypothesis_${groupLoginNum}`, cleaned);
        
        // Play communication/alert sound
        if (isSoundEnabled) {
          audioSynth.playNeuralNetworkPulse();
        }
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Cohort view credential check
  const handleCohortUnlock = () => {
    if (cohortPasswordCode.trim() === 'ola') {
      setIsCohortUnlocked(true);
      setCohortPasswordError('');
      if (isSoundEnabled) {
        audioSynth.playDeepBassPulse();
      }
    } else {
      setCohortPasswordError('كلمة المرور المدخلة غير صحيحة للتخويل.');
      if (isSoundEnabled) {
        audioSynth.playWarningAlert();
      }
    }
  };

  // Start manual countdown and synchronize timers
  const handleStartMissionTimer = async () => {
    try {
      const res = await fetch('/api/start-timer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setState(data.state);
        if (isSoundEnabled) {
          audioSynth.playNeuralNetworkPulse();
          audioSynth.playDigitalUnlock();
        }
      }
    } catch (err) {
      console.error("Timer start trigger failed:", err);
    }
  };

  // Facilitator Master Merger Command Loop (Cinematic Sequence)
  const handleGrandMerge = async () => {
    if (isSoundEnabled) {
      audioSynth.playMergeStage1();
    }

    // 1. Instantly trigger blackout overlay for exactly 500ms
    setShowBlackout(true);
    setTimeout(() => {
      setShowBlackout(false);
    }, 500);

    try {
      // 2. Submit server merge state
      await fetch('/api/merge', { method: 'POST' });
      fetchState();

      // 3. Step 1: System analysis
      await fetch('/api/progress-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepIndex: 1 })
      });
      fetchState();

      // 4. Step 2: Pattern Identified
      setTimeout(async () => {
        await fetch('/api/progress-step', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stepIndex: 2 })
        });
        fetchState();
      }, 2500);

      // 5. Step 3: Common Element Identified (Ready for dramatic pause)
      setTimeout(async () => {
        await fetch('/api/progress-step', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stepIndex: 3 })
        });
        fetchState();
      }, 5500);

      // 6. Step 4: Cinematic Holographic Climax Reveal Sequence
      setTimeout(async () => {
        await fetch('/api/progress-step', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stepIndex: 4 })
        });
        fetchState();
      }, 9500);

    } catch (err) {
      console.error(err);
    }
  };

  // Completely reboot platform metrics
  const handleResetCore = async () => {
    if (isSoundEnabled) {
      audioSynth.playCinematicImpact();
    }
    try {
      [1, 2, 3, 4, 5, 6].forEach(g => {
        localStorage.removeItem(`tfq_exchanged_group_${g}`);
        localStorage.removeItem(`tfq_final_submitted_${g}`);
        localStorage.removeItem(`tfq_hypothesis_${g}`);
      });
      setIsExchanged(false);
      setIsFinalSubmitted(false);
      setFinalHypothesis('');

      await fetch('/api/reset', { method: 'POST' });
      fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // Archival Upload triggers
  const handleScenarioFileReal = (file: File, explicitType?: 'image' | 'video') => {
    setIsUploading(true);
    setUploadProgress(0);

    console.log(`[Scenario Upload Trace] [Step 1: File selection] File details: name="${file.name}", size=${file.size} bytes, explicitType="${explicitType || 'auto'}"`);
    showDebugMessage(
      `تم اختيار ملف السيناريو: ${file.name} - حجمه: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
      `Scenario selected: ${file.name} - Size: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
      'info'
    );

    const isVideo = explicitType === 'video' || (explicitType === undefined && file.type.startsWith('video/'));
    const isImage = !isVideo;

    let activeTimer: NodeJS.Timeout | null = null;
    const startStepTimer = (stepName: string, durationMs: number = 15000) => {
      if (activeTimer) clearTimeout(activeTimer);
      activeTimer = setTimeout(() => {
        const errorMsg = `[HUNG STEP DETECTED] Step "${stepName}" for scenario upload stuck. Attempting local backup.`;
        console.error(errorMsg);
        showDebugMessage(
          `تنبيه: خطأ/انتهاء وقت خطوة: ${stepName}. جاري تشغيل الرفع الاحتياطي...`,
          `Error: Step "${stepName}" took more than 15s. Running local backup upload.`,
          'error'
        );
        runLocalBackupUpload(stepName);
      }, durationMs);
    };

    const clearStepTimer = () => {
      if (activeTimer) {
        clearTimeout(activeTimer);
        activeTimer = null;
      }
    };

    const handleSuccessCompletion = async (downloadUrl: string) => {
      clearStepTimer();
      console.log(`[Scenario Upload Trace] [Step 5: Firestore write started] URL: ${downloadUrl}`);
      showDebugMessage(
        "بدء كتابة بيانات السيناريو في قاعدة البيانات...",
        "Firestore write started...",
        "info"
      );
      startStepTimer("Firestore write to DB");

      setIsUploading(false);
      setUploadedFile({ name: file.name, size: `${(file.size / (1024 * 1024)).toFixed(1)} MB` });

      if (isVideo) {
        setScenarioForm(prev => ({ ...prev, videoUrl: downloadUrl }));
        if (editingScenarioId) {
          try {
            await fetch('/api/scenarios/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingScenarioId, field: 'videoUrl', value: downloadUrl })
            });
            fetchState();
            triggerSaveConfirmation();
          } catch (err) {
            console.error("[Scenario Upload Trace] Auto-save video url error:", err);
          }
        }
      } else {
        setScenarioForm(prev => ({ ...prev, cardImage: downloadUrl, videoUrl: "" }));
        if (editingScenarioId) {
          try {
            await fetch('/api/scenarios/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingScenarioId, field: 'cardImage', value: downloadUrl })
            });
            await fetch('/api/scenarios/update-field', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: editingScenarioId, field: 'videoUrl', value: "" })
            });
            fetchState();
            triggerSaveConfirmation();
          } catch (err) {
            console.error("[Scenario Upload Trace] Auto-save cover image error:", err);
          }
        }
      }

      clearStepTimer();
      console.log(`[Scenario Upload Trace] [Step 5: Firestore write completed] Dynamic update done for scenario file:`, downloadUrl);
      showDebugMessage(
        "تم حفظ ملف السيناريو وتثبيت التعديلات بنجاح! ✨",
        "Scenario file and Firestore write completed successfully! ✨",
        "success"
      );

      if (isSoundEnabled) audioSynth.playDigitalUnlock();
    };

    const runLocalBackupUpload = async (stuckStep: string) => {
      clearStepTimer();
      console.log(`[Scenario Backup System] Fallback triggered due to stickiness or error in "${stuckStep}"`);
      showDebugMessage(
        "جاري رفع ملف الأرشفة للخادم الاحتياطي...",
        "Uploading scenario to local backup server...",
        "info"
      );
      startStepTimer("Scenario Backup Upload");

      try {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const fileData = e.target?.result as string;
          if (!fileData) {
            console.error("[Scenario Backup System] Failed to load local file data");
            showDebugMessage("فشل قراءة ملف السيناريو محلياً", "Local loading failure", "error");
            clearStepTimer();
            setIsUploading(false);
            return;
          }

          try {
            const res = await fetch("/api/upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                fileName: file.name,
                fileData: fileData
              })
            });

            if (res.ok) {
              const resData = await res.json();
              if (resData.success && resData.downloadUrl) {
                console.log("[Scenario Backup System] Uploaded server-side successfully. Local URL:", resData.downloadUrl);
                await handleSuccessCompletion(resData.downloadUrl);
              } else {
                throw new Error("Invalid server download URL response");
              }
            } else {
              const errText = await res.text();
              throw new Error(errText || "HTTP error during local post");
            }
          } catch (err: any) {
            clearStepTimer();
            console.error("[Scenario Backup System Error] Backup upload also failed:", err);
            showDebugMessage(
              `فشل الرفع البديل: ${err.message || err}`,
              `Both uploads failed: ${err.message || err}`,
              "error"
            );
            setIsUploading(false);
          }
        };
        reader.onerror = () => {
          clearStepTimer();
          console.error("[Scenario Backup System] Local reader failure");
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      } catch (err: any) {
        clearStepTimer();
        console.error("[Scenario Backup System] Critical read error:", err);
        setIsUploading(false);
      }
    };

    if (isImage) {
      console.log("[Scenario Upload Trace] [Step 2: Image compression started]");
      startStepTimer("Image compression");
      helperCompressImage(file).then(async (base64Url) => {
        clearStepTimer();
        console.log(`[Scenario Upload Trace] [Step 2: Image compression completed] length: ${base64Url.length}`);
        setScenarioForm(prev => ({ ...prev, cardImage: base64Url, videoUrl: "" }));
        
        startFirebaseUpload();
      }).catch((err) => {
        clearStepTimer();
        console.error("[Scenario Upload Trace] [Step 2: Image compression failed]", err);
        showDebugMessage(
          `فشل ضغط الصورة: ${err.message || err}`,
          `Compression failed: ${err.message || err}`,
          "error"
        );
        runLocalBackupUpload("Image compression");
      });
    } else {
      console.log("[Scenario Upload Trace] Non-image file, skipping compression.");
      startFirebaseUpload();
    }

    function startFirebaseUpload() {
      console.log("[Scenario Upload Trace] [Step 3: Firebase Storage upload started]");
      showDebugMessage(
        "بداية الرفع...",
        "Upload started...",
        "info"
      );
      setUploadProgress(1);

      startStepTimer("Scenario Firebase Storage upload");

      try {
        const safeName = file.name.replace(/\s+/g, '_');
        const storagePath = `scenarios/${Date.now()}_${safeName}`;
        const fileRef = storageRef(storage, storagePath);
        const uploadTask = uploadBytesResumable(fileRef, file);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            console.log(`[Scenario Upload Trace] [Step 3: Upload percentage: ${progress}%]`);
            setUploadProgress(progress);
            showDebugMessage(
              `جاري الرفع: ${progress}%`,
              `Upload percentage: ${progress}%`,
              'info'
            );

            if (snapshot.bytesTransferred > 0) {
              startStepTimer("Scenario Firebase Storage upload (progressing)");
            }
          }, 
          (error) => {
            clearStepTimer();
            console.error("[Scenario Upload Trace] [Step 3: Firebase Storage upload failed callback]", error);
            showDebugMessage(
              `فشل رفع السيناريو: ${error.message || error}`,
              `Firebase Storage upload failed: ${error.message || error}`,
              'error'
            );
            runLocalBackupUpload("Scenario Firebase Storage upload callback error");
          }, 
          async () => {
            clearStepTimer();
            console.log("[Scenario Upload Trace] [Step 4: Download URL retrieval started]");
            showDebugMessage(
              "تم استلام رابط التحميل...",
              "Download URL received...",
              "info"
            );
            startStepTimer("Scenario get download URL");

            try {
              const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
              clearStepTimer();
              console.log("[Scenario Upload Trace] [Step 4: Download URL received successfully]", downloadUrl);
              
              await handleSuccessCompletion(downloadUrl);
            } catch (err: any) {
              clearStepTimer();
              console.error("[Scenario Upload Trace] [Step 4: Getting download URL failed]", err);
              showDebugMessage(
                `فشل استلام الرابط: ${err.message || err}`,
                `Scenario download URL failed: ${err.message || err}`,
                'error'
              );
              runLocalBackupUpload("Scenario get download URL error");
            }
          }
        );
      } catch (err: any) {
        clearStepTimer();
        console.error("[Scenario Upload Trace] [Step 3: Fatal storage upload start error]", err);
        showDebugMessage(
          `فشل تهيئة الرفع: ${err.message || err}`,
          `Fatal upload starting: ${err.message || err}`,
          'error'
        );
        runLocalBackupUpload("Scenario start Firebase upload exception");
      }
    }
  };


  // Scenario Admin form submission
  const handleScenarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioForm.title.trim()) return;

    const endpoint = editingScenarioId ? '/api/scenarios/update' : '/api/scenarios/add';
    const parsedImages = scenarioForm.galleryImages.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      ...scenarioForm,
      galleryImages: parsedImages
    };
    const body = editingScenarioId 
      ? { id: editingScenarioId, ...payload, cohort: newExpCohort }
      : { ...payload, cohort: newExpCohort };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setScenarioForm({ 
          title: '', 
          description: '', 
          mission: '', 
          word: '', 
          code: '', 
          groupNum: 1,
          teacherName: '',
          galleryImages: '',
          notes: '',
          comments: '',
          cardImage: '',
          videoUrl: ''
        });
        setShowAddScenario(false);
        setEditingScenarioId(null);
        if (isSoundEnabled) audioSynth.playDigitalUnlock();
        fetchState();
        triggerSaveConfirmation();
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error || 'Unknown server error';
        console.error("Scenario save failed response:", errData);
        showDebugMessage(`فشل في حفظ التعديلات: ${errMsg}`, `Failed to save changes: ${errMsg}`, 'error');
      }
    } catch (err: any) {
      console.error("Scenario save client error:", err);
      showDebugMessage(`فشل في حفظ التعديلات: ${err.message || err}`, `Failed to save changes: ${err.message || err}`, 'error');
    }
  };

  const handleEditScenario = (sc: Scenario) => {
    setScenarioForm({
      title: sc.title,
      description: sc.description,
      mission: sc.mission,
      word: sc.word,
      code: sc.code,
      groupNum: sc.groupNum,
      teacherName: sc.teacherName || '',
      galleryImages: sc.galleryImages ? sc.galleryImages.join(', ') : '',
      notes: sc.notes || '',
      comments: sc.comments || '',
      cardImage: sc.cardImage || '',
      videoUrl: sc.videoUrl || ''
    });
    setEditingScenarioId(sc.id);
    setNewExpCohort(sc.cohort);
    setShowAddScenario(true);
    if (isSoundEnabled) audioSynth.playDigitalUnlock();
  };

  const handleDeleteScenario = async (id: number) => {
    try {
      const res = await fetch('/api/scenarios/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

   // Add legacy entry reflection to timeline
  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpTitle.trim() || !newExpDesc.trim()) return;

    try {
      const res = await fetch('/api/experiences/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newExpTitle,
          author: newExpAuthor || "مشارك ملهم",
          role: "منتسب الدفعة",
          cohort: newExpCohort,
          description: newExpDesc,
          impact: newExpImpact,
          collaboration: newExpCollaboration,
          imageUrl: newExpImageUrl,
          videoUrl: newExpVideoUrl,
          docUrl: newExpDocUrl
        })
      });

      if (res.ok) {
        setNewExpTitle('');
        setNewExpAuthor('');
        setNewExpDesc('');
        setNewExpImpact('');
        setNewExpCollaboration('');
        setNewExpImageUrl('');
        setNewExpVideoUrl('');
        setNewExpDocUrl('');
        if (isSoundEnabled) audioSynth.playDigitalUnlock();
        fetchState();
        triggerSaveConfirmation();
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error || 'Unknown server error';
        console.error("Experience add failed response:", errData);
        showDebugMessage(`فشل في حفظ التعديلات: ${errMsg}`, `Failed to save changes: ${errMsg}`, 'error');
      }
    } catch (err: any) {
      console.error("Experience add client error:", err);
      showDebugMessage(`فشل في حفظ التعديلات: ${err.message || err}`, `Failed to save changes: ${err.message || err}`, 'error');
    }
  };

  const handleEditExperienceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExperience || !editExpTitle.trim() || !editExpDesc.trim()) return;

    try {
      const res = await fetch('/api/experiences/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingExperience.id,
          title: editExpTitle,
          author: editExpAuthor,
          role: editExpRole,
          cohort: editExpCohort,
          description: editExpDesc,
          impact: editExpImpact,
          collaboration: editExpCollaboration,
          imageUrl: editExpImageUrl,
          videoUrl: editExpVideoUrl,
          docUrl: editExpDocUrl
        })
      });

      if (res.ok) {
        setEditingExperience(null);
        if (isSoundEnabled) audioSynth.playDigitalUnlock();
        fetchState();
        triggerSaveConfirmation();
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error || 'Unknown server error';
        console.error("Experience update failed response:", errData);
        showDebugMessage(`فشل في حفظ التعديلات: ${errMsg}`, `Failed to save changes: ${errMsg}`, 'error');
      }
    } catch (err: any) {
      console.error("Experience update client error:", err);
      showDebugMessage(`فشل في حفظ التعديلات: ${err.message || err}`, `Failed to save changes: ${err.message || err}`, 'error');
    }
  };

  const handleTitleClick = () => {
    setTitleClickCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setShowSecretAdminModal(true);
        setSecretAdminPassword('');
        setSecretAdminError('');
        if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
        return 0;
      }
      return next;
    });
  };

  useEffect(() => {
    if (titleClickCount > 0) {
      const timer = setTimeout(() => {
        setTitleClickCount(0);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [titleClickCount]);

  const handleSecretPasswordSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const normalized = secretAdminPassword.trim().toLowerCase();
    
    if (normalized === 'ola' || normalized === 'admin' || normalized === 'admin123' || normalized === 'tfq2025' || normalized === '2025' || normalized === 'أثر') {
      setIsAdmin(true);
      setShowSecretAdminModal(false);
      setSecretAdminPassword('');
      setSecretAdminError('');
      if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
    } else {
      setSecretAdminError('غير مصرح بالوصول');
      if (isSoundEnabled) audioSynth.playWarningAlert();
    }
  };

  const handlePasscodeSubmit = () => {
    if (passcodeInput.trim() === 'ola') {
      setShowPasscodeModal(false);
      setPasscodeError('');
      if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
      
      if (passcodeTarget === 'admin' || passcodeTarget === 'admin-legacy') {
        setIsAdmin(true);
      } else if (passcodeTarget === 'archive') {
        setShowScenarioArchiveModal(true);
      }
    } else {
      setPasscodeError('الرمز السري غير صحيح.');
      if (isSoundEnabled) audioSynth.playWarningAlert();
    }
  };

  const handleFirebaseLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!adminEmail || !adminPasswordInput) {
      setPasscodeError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }
    try {
      setPasscodeError('');
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, adminEmail, adminPasswordInput);
      } catch (err: any) {
        if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
          // Automatic bootstrap signup for easy first-time setups
          userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPasswordInput);
        } else {
          throw err;
        }
      }
      
      if (userCredential && userCredential.user) {
        setIsAdmin(true);
        setShowPasscodeModal(false);
        setPasscodeError('');
        if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
      }
    } catch (err: any) {
      console.error(err);
      setPasscodeError(`عذرًا، فشل التحقق السحابي: ${err.message || err.code}`);
      if (isSoundEnabled) audioSynth.playWarningAlert();
    }
  };

  // Find leading team for crown overlay calculation
  const getLeadingTeam = () => {
    let leadingId = 1;
    let maxEnergy = -1;
    [1, 2, 3, 4, 5, 6].forEach(id => {
      const val = teamEnergies[id] || 0;
      if (val > maxEnergy) {
        maxEnergy = val;
        leadingId = id;
      }
    });
    return { id: leadingId, value: maxEnergy };
  };

  const leader = getLeadingTeam();
  const activeUnlocks = state ? (Object.values(state.groups) as any[]).filter(g => g.isSubmitted).length : 0;
  const currentStep = state?.currentStepIndex || 0;

  // Track colors
  const groupColors: { [key: number]: string } = {
    1: '#3b82f6', // Electric Blue
    2: '#00f0ff', // Cyan
    3: '#b026ff', // Neon Purple
    4: '#ffd700', // Golden Yellow
    5: '#10b981', // Emerald Green
    6: '#f97316'  // Orange Glow
  };

  return (
    <div className="min-h-screen bg-[#010309] text-slate-100 font-sans relative overflow-x-hidden select-none pb-12">
      
      {/* FUTURISTIC LIVE ANIMATED BACKGROUND GRID */}
      <FuturisticCanvasBackground />

      {/* 1. CINEMATIC BLACKOUT FX OVERLAY */}
      <AnimatePresence>
        {showBlackout && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black z-50 flex items-center justify-center text-center"
          >
            <div className="space-y-4">
              <RefreshCw size={44} className="text-[#00f0ff] animate-spin mx-auto opacity-75" />
              <p className="text-sm tracking-widest font-mono text-[#00f0ff] uppercase animate-pulse">
                SYSTEM REDIRECTING ENGINE CONNECTIONS...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. CINEMATIC FLASH FX OVERLAY */}
      <AnimatePresence>
        {showFlash && (
          <motion.div 
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 bg-cyan-400 z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* 3. SCI-FI RADIANT NEON BACKDROPS (SUBTLE LIGHT MAPS) */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[10%] left-[15%] w-80 h-80 rounded-full bg-blue-500/5 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[15%] w-[380px] h-[380px] rounded-full bg-purple-500/5 blur-[140px]" />
      </div>

      {/* 4. EXECUTIVE LEVEL HEADER CONTROL HUB */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 pt-5 pb-3">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#02050f]/75 backdrop-blur-xl border border-cyan-950/40 p-4 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/25 to-transparent" />
          
          <div className="flex items-center justify-center shrink-0">
            {/* Logo image rendered in the header flow to ensure no overlapping on any screen size */}
            <img 
              onClick={handleTitleClick}
              src="/uploads/logo.svg" 
              alt="Teach For Qatar" 
              referrerPolicy="no-referrer"
              className="h-11 md:h-13 lg:h-15 w-auto object-contain cursor-pointer select-none active:scale-[0.97] transition-all" 
            />
          </div>

          {/* SYSTEM TELEMETRY DOCKS */}
          <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto border-t border-slate-900/60 md:border-none pt-3 md:pt-0">
            {/* Typography layout strictly as requested, dynamically tailored for Admin vs Participant privacy */}
            <div 
              onClick={handleTitleClick} 
              className="flex flex-col text-center md:text-right cursor-pointer select-none active:scale-[0.99] transition-transform"
            >
              {isAdmin ? (
                <>
                  {/* دفعة 25 */}
                  <span className="text-lg md:text-2xl font-black text-white font-sans tracking-wide drop-shadow-[0_0_10px_rgba(255,255,255,0.15)]">
                    دفعة 25
                  </span>

                  {/* Cohort 25 */}
                  <span className="text-xs md:text-sm font-black text-cyan-400 tracking-[0.1em] uppercase font-mono mt-0.5">
                    Cohort 25
                  </span>
                </>
              ) : (
                <>
                  {/* غرفة تحكم قادة الأثر */}
                  <span className="text-lg md:text-2xl font-black text-white font-sans tracking-wide drop-shadow-[0_0_10px_rgba(255,255,255,0.15)]">
                    غرفة تحكم قادة الأثر
                  </span>

                  {/* Teach For Qatar */}
                  <span className="text-xs md:text-sm font-black text-cyan-400 tracking-[0.1em] uppercase font-mono mt-0.5">
                    Teach For Qatar
                  </span>
                </>
              )}

              {/* مركز القيادة الرقمي */}
              <span className="text-[10px] md:text-xs font-extrabold text-[#00f0ff] tracking-wider mt-1">
                مركز القيادة الرقمي
              </span>
            </div>
            
            <button
              onClick={toggleSound}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                isSoundEnabled 
                  ? 'bg-cyan-950/30 border-cyan-500/25 text-cyan-400 hover:bg-cyan-900/30' 
                  : 'bg-slate-950 border-slate-900 text-slate-600 hover:bg-slate-900'
              }`}
              title={isSoundEnabled ? "كتم الصوت المؤمّن" : "تشغيل الصوتي السمعي"}
            >
              {isSoundEnabled ? <Volume2 size={14} className="animate-pulse" /> : <VolumeX size={14} />}
            </button>
          </div>
        </header>

        {/* SLOW-SCROLLING FUTURISTIC NEWS TICKER */}
        <div className="mt-4 bg-[#02050e]/80 border border-cyan-950/40 p-2.5 rounded-xl flex items-center select-none overflow-hidden relative shadow-md">
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#010309] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#010309] to-transparent z-10 pointer-events-none" />
          
          <div className="flex gap-2 text-cyan-400 font-mono text-[9px] font-black uppercase tracking-wider px-3 shrink-0 bg-[#02050e] z-20 border-r border-cyan-500/10">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse self-center mr-1" />
            LIVE CHRONICLES
          </div>
          
          <div className="overflow-hidden relative w-full h-[18px]">
            <div className="absolute flex whitespace-nowrap gap-20 animate-slow-ticker hover:[animation-play-state:paused]" style={{ direction: 'rtl' }}>
              {(() => {
                const messages = getLiveNewsMessages();
                const text = messages.join("     |     ");
                return (
                  <>
                    <span className="text-[11px] text-slate-200 font-bold font-sans">{text}</span>
                    <span className="text-[11px] text-slate-200 font-bold font-sans">{text}</span>
                  </>
                );
              })()}
            </div>
          </div>
        </div>

        {/* PERSISTENT NAVIGATION RAILS */}
        <div className="mt-5 mb-6 flex justify-center bg-[#02050f]/80 p-1 rounded-xl max-w-sm mx-auto border border-cyan-950/30 relative shadow-xl">
          <div className={`grid ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'} gap-0.5 w-full text-center`}>
            
            <button
              onClick={() => { setActiveTab('participants'); }}
              className={`py-2 text-[11px] font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'participants'
                  ? 'bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)]'
                  : 'text-slate-400 hover:text-slate-200 bg-transparent'
              }`}
            >
              <Smartphone size={12} />
              <span>غرفة تحكم قادة الأثر (المنتسبين)</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => { setActiveTab('cohort'); }}
                className={`py-2 text-[11px] font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'cohort'
                    ? 'bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)]'
                    : 'text-slate-400 hover:text-slate-200 bg-transparent'
                }`}
              >
                <Tv size={12} />
                <span>غرفة تحكم قادة الأثر (دفعة ٢٥)</span>
              </button>
            )}

            <button
              onClick={() => { setActiveTab('scenarios'); }}
              className={`py-2 text-[11px] font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'scenarios'
                  ? 'bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)]'
                  : 'text-slate-400 hover:text-slate-200 bg-transparent'
              }`}
            >
              <Layers size={12} />
              <span>أثرنا | Our Legacy</span>
            </button>

          </div>
        </div>

        {/* ACTIVE COGNITIVE MODULE RENDER */}
        <div className="relative">
          <AnimatePresence mode="wait">

            {/* ====================================================
                1. PORTAL: واجهة المنتسبين (PARTICIPANT GATEWAY)
                ==================================================== */}
            {activeTab === 'participants' && (
              <motion.div
                key="participants-deck"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="max-w-md mx-auto bg-[#030613]/95 border border-cyan-950/45 rounded-2xl p-5 md:p-6 shadow-2xl relative"
              >
                {!isGroupLoggedIn ? (
                  // Select Group Gate door
                  <div className="space-y-5 text-center">
                    <div className="w-12 h-12 rounded-full border border-cyan-500/15 bg-cyan-950/10 flex items-center justify-center text-cyan-400 mx-auto">
                      <Users size={18} className="animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-white font-sans">غرفة تحكم قادة الأثر</h2>
                      <p className="text-slate-400 text-[11px] mt-1 font-mono uppercase tracking-wide">
                        CHOOSE YOUR GROUP • اختر المجموعة لبدء المهمة
                      </p>
                    </div>

                    {/* Highly stylized minimal 1 to 6 select nodes with live data */}
                    <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto text-right">
                      {[1, 2, 3, 4, 5, 6].map((id) => {
                        const isSelected = groupLoginNum === id;
                        const group = state?.groups?.[id];
                        const isSubmitted = group?.isSubmitted || false;
                        
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setGroupLoginNum(id);
                              setParticipantErrorMsg('');
                              if (isSoundEnabled) audioSynth.playDigitalUnlock();
                            }}
                            className={`p-3 rounded-xl border transition-all duration-300 flex flex-col items-center justify-between min-h-[72px] relative cursor-pointer overflow-hidden ${
                              isSelected 
                                ? 'bg-cyan-950/25 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(0,240,255,0.2)] scale-[1.02]' 
                                : 'bg-[#02040b]/90 border-slate-900/60 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                            }`}
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="text-[9px] font-mono tracking-wider font-extrabold text-[#00f0ff] uppercase">
                                G0{id}
                              </span>
                              <span 
                                className="w-2 h-2 rounded-full block border border-white/5" 
                                style={{ backgroundColor: isSubmitted ? '#10b981' : '#475569' }} 
                              />
                            </div>
                            
                            <span className="text-[10px] font-sans font-bold leading-tight line-clamp-1 mt-1 text-slate-200">
                              المجموعة {id}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {participantErrorMsg && (
                      <p className="text-[10px] text-red-400 font-bold animate-pulse text-center">
                        {participantErrorMsg}
                      </p>
                    )}

                    <button
                      onClick={handleEnterMissionGate}
                      className="w-full max-w-xs mx-auto py-3 bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 hover:border-[#f49272]/50 hover:shadow-[0_0_20px_rgba(244,146,114,0.45)] shadow-[0_0_15px_rgba(244,146,114,0.3)] transition-all cursor-pointer font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 tracking-wider"
                    >
                      ENTER MISSION
                    </button>
                  </div>
                ) : (
                  // Logged division panel
                  <div className="space-y-5">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black font-mono border"
                          style={{
                            backgroundColor: `${groupColors[groupLoginNum]}10`,
                            borderColor: groupColors[groupLoginNum],
                            color: groupColors[groupLoginNum]
                          }}
                        >
                          G0{groupLoginNum}
                        </div>
                        <div>
                          <h3 className="text-xs font-black text-white font-mono">
                            {state?.groups[groupLoginNum]?.name || `Group 0${groupLoginNum}`}
                          </h3>
                          <span className="text-[8px] font-mono text-cyan-300 tracking-wider block">MISSION PROFILE LOGGED</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => { setIsGroupLoggedIn(false); setSuccessSubmit(false); }}
                        className="text-[10px] text-red-400 hover:text-red-300 cursor-pointer font-bold transition-all"
                      >
                        خروج
                      </button>
                    </div>

                    {/* Participant Timer Countdown Widget */}
                    <div className={`p-4 rounded-xl border transition-all duration-300 ${
                      timerRemaining <= 30 && timerRemaining > 0
                        ? 'bg-red-950/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.25)] animate-pulse'
                        : 'bg-[#f49272]/5 border-[#f49272]/20 shadow-[0_0_15px_rgba(244,146,114,0.15)]'
                    }`}>
                      <div className="flex justify-between items-center header-row-rtl" style={{ direction: 'rtl' }}>
                        <div className="text-right">
                          <span className={`text-[8.5px] font-mono tracking-widest block uppercase font-black ${
                            timerRemaining <= 30 && timerRemaining > 0 ? 'text-red-400' : 'text-[#f49272]'
                          }`}>
                            ⏳ COUNTDOWN TIMELINE • زمن التفكير المتبقي
                          </span>
                          <span className="text-[10px] text-slate-400">يرجى صياغة وتعديل الحل قبل انتهاء الزمن</span>
                        </div>
                        <div className={`font-mono text-base font-black px-2.5 py-1 rounded-lg border ${
                          timerRemaining <= 30 && timerRemaining > 0
                            ? 'bg-red-950 text-red-500 border-red-500/30'
                            : 'bg-[#f49272]/10 text-[#f49272] border-[#f49272]/35 shadow-[0_0_12px_rgba(244,146,114,0.25)]'
                        }`}>
                          {Math.floor(timerRemaining / 60)}:{(timerRemaining % 60).toString().padStart(2, '0')}
                        </div>
                      </div>
                      
                      {timerRemaining <= 30 && timerRemaining > 0 && (
                        <div className="mt-2 text-center text-red-400 text-[10px] font-bold animate-pulse">
                          ⚠️ تحذير: شارف الوقت على الانتهاء! تبقى أقل من 30 ثانية
                        </div>
                      )}
                      
                      {!timerActive && timerRemaining === 180 && (
                        <div className="mt-2 text-center text-[#f49272] text-[10.5px] font-bold animate-pulse">
                          ⏳ بانتظار إعلان البدء من ميسّر الجلسة لإطلاق المهمة...
                        </div>
                      )}
                      
                      {timerRemaining <= 0 && (
                        <div className="mt-2 text-center text-red-500 text-[10px] font-black uppercase tracking-wider">
                          🔒 انتهى الوقت المحدد (3 دقائق) - تم إغلاق وحظر إمكانية تحرير الحل
                        </div>
                      )}
                    </div>

                    {/* Mission file display */}
                    {(() => {
                      const assignedScenarioId = groupScenarioMap[groupLoginNum];
                      const currentScenario = state?.scenarios.find(s => s.id === assignedScenarioId) || state?.scenarios.find(s => s.groupNum === groupLoginNum);
                      const scenarioTitle = currentScenario?.title || `سيناريو المعركة القيادية`;
                      const scenarioDesc = currentScenario?.description || state?.groups[groupLoginNum]?.desc;
                      const scenarioImage = currentScenario?.cardImage || '';

                      return (
                        <div className="p-4 bg-slate-950 border border-cyan-950/30 rounded-xl space-y-3 relative overflow-hidden">
                          <span className="text-[8px] font-mono font-black text-cyan-400 tracking-widest block uppercase font-bold">SCENARIO SYNOPSIS</span>
                          
                          <h4 className="text-xs font-bold text-slate-100">{scenarioTitle}</h4>

                          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{scenarioDesc}</p>

                          {/* Scenario blueprint photo or video player */}
                          {(() => {
                            const isScenarioVid = currentScenario?.videoUrl && !currentScenario.videoUrl.includes("youtube.com") && !currentScenario.videoUrl.includes("youtu.be") && !currentScenario.videoUrl.includes("dQw4w9WgXcQ");
                            const hasCover = currentScenario?.cardImage;
                            if (!isScenarioVid && !hasCover) return null;

                            return (
                              <div className="h-44 rounded-lg border border-slate-900 bg-slate-950 overflow-hidden relative group">
                                {isScenarioVid ? (
                                  <video
                                    src={currentScenario.videoUrl}
                                    className="w-full h-full object-cover"
                                    controls
                                    preload="metadata"
                                    playsInline
                                    poster={currentScenario.cardImage || undefined}
                                  />
                                ) : currentScenario?.cardImage ? (
                                  <>
                                    <img 
                                      src={currentScenario.cardImage} 
                                      alt="Scenario blueprint" 
                                      className="w-full h-full object-cover opacity-65 hover:scale-105 transition-all duration-700" 
                                    />
                                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center pointer-events-none">
                                      <span className="text-[9px] font-mono bg-[#020510]/95 border border-cyan-500/20 px-2.5 py-1 text-cyan-300 rounded uppercase tracking-wider font-bold z-10">
                                        Blueprint Active
                                      </span>
                                    </div>
                                  </>
                                ) : null}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })()}

                    {/* Mission Dilemma Goal Question & Submit Panel */}
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-cyan-950/10 to-slate-950 p-4 rounded-xl border border-cyan-500/10">
                        <span className="text-[10px] font-black text-cyan-400 block mb-1">⚡ سؤال التحدي المعرفي:</span>
                        <p className="text-xs text-slate-200 font-medium leading-relaxed font-sans">
                          {(() => {
                            const assignedScenarioId = groupScenarioMap[groupLoginNum];
                            const currentScenario = state?.scenarios.find(s => s.id === assignedScenarioId) || state?.scenarios.find(s => s.groupNum === groupLoginNum);
                            return currentScenario?.mission || state?.groups[groupLoginNum]?.mission;
                          })()}
                        </p>
                      </div>

                      {!successSubmit && !state?.isMerged ? (
                        <div className="space-y-4 text-right" style={{ direction: 'rtl' }}>
                          {/* 2. مربع الإجابة الأول */}
                          <div className="space-y-1.5">
                            <label className="text-[11px] text-slate-300 block font-bold font-sans">مربع الإجابة الأول: الحل المقترح للسيناريو</label>
                            <textarea
                              value={participantAnswer}
                              onChange={(e) => setParticipantAnswer(e.target.value)}
                              disabled={timerRemaining <= 0}
                              rows={3}
                              placeholder={timerRemaining <= 0 ? "🔒 انتهى الوقت. تم قفل إمكانية كتابة الإجابة." : "اكتب خلاصة المقترح وعناوين مخرجات الحل لمجهود مجموعتكم..."}
                              className="w-full bg-[#02040b] border border-cyan-950/50 focus:border-cyan-400/80 p-3 text-xs text-slate-100 rounded-lg focus:outline-none placeholder:text-slate-700 transition-all font-sans leading-relaxed resize-none disabled:opacity-50 disabled:cursor-not-allowed text-right"
                            />
                          </div>

                          {/* 3. جسر المعرفة و تعليمات التواصل */}
                          <div className="p-4 bg-slate-950/90 border border-cyan-950/50 rounded-xl space-y-3.5 text-right">
                            {/* جسر المعرفة */}
                            <div className="flex items-center gap-1.5 justify-end">
                              <Radio size={12} className="text-cyan-400 animate-pulse" />
                              <span className="text-xs font-black text-cyan-400 font-sans">جسر المعرفة</span>
                            </div>

                            {/* تعليمات التواصل */}
                            <div className="bg-[#020510]/50 border border-cyan-900/10 p-3 rounded-lg text-xs space-y-1.5 leading-relaxed text-slate-300 font-sans">
                              <p className="font-bold text-cyan-400 text-[11px]">تعليمات التواصل:</p>
                              <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[10.5px]">
                                <li>تواصلوا مع مجموعة أخرى لمناقشة الحل.</li>
                                <li>حاولوا اكتشاف الكفاءة أو القيمة المشتركة بين السيناريوهات والتحديات.</li>
                              </ol>
                            </div>

                            {/* زر تواصل مع مجموعة */}
                            <div className="pt-1 select-none">
                              <div className="flex gap-2">
                                <select
                                  value={targetExchangeGroupNum}
                                  onChange={(e) => setTargetExchangeGroupNum(parseInt(e.target.value, 10))}
                                  className="bg-[#020510] border border-cyan-950/50 text-slate-200 text-xs p-2 rounded-lg focus:outline-none flex-1 text-right font-sans"
                                >
                                  {[1, 2, 3, 4, 5, 6]
                                    .filter(id => id !== groupLoginNum)
                                    .map(id => (
                                      <option key={id} value={id}>المجموعة {String(id).padStart(2, '0')}</option>
                                    ))
                                  }
                                </select>
                                <button
                                  onClick={handleGroupPartnershipExchange}
                                  className="px-4 py-2 bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)] hover:border-[#f49272]/50 hover:shadow-[0_0_20px_rgba(244,146,114,0.45)] font-extrabold rounded-lg text-[10.5px] cursor-pointer tracking-wider font-sans whitespace-nowrap transition-all"
                                >
                                  تواصل مع مجموعة
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* 4. الكفاءة المشتركة */}
                          <div className="space-y-1.5">
                            <label className="text-[11px] text-slate-300 block font-bold font-sans">الكفاءة المشتركة</label>
                            <textarea
                              value={participantAnswer2}
                              onChange={(e) => setParticipantAnswer2(e.target.value)}
                              disabled={timerRemaining <= 0}
                              rows={2}
                              placeholder={timerRemaining <= 0 ? "🔒 انتهى الوقت. تم قفل إمكانية كتابة الكفاءة." : "أدخل الكفاءة أو القيمة المشتركة المقترحة المتوقعة والمؤثرة..."}
                              className="w-full bg-[#02040b] border border-cyan-950/50 focus:border-cyan-400/80 p-3 text-xs text-slate-100 rounded-lg focus:outline-none placeholder:text-slate-700 transition-all font-sans leading-relaxed resize-none disabled:opacity-50 disabled:cursor-not-allowed text-right"
                            />
                          </div>

                          {participantErrorMsg && (
                            <p className="text-[10px] text-red-400 flex items-center justify-end gap-1 font-bold animate-pulse">
                              <AlertTriangle size={11} /> {participantErrorMsg}
                            </p>
                          )}

                          {/* 6. إرسال الإجابة للنظام */}
                          <button
                            onClick={handleTraineeSubmitAnswer}
                            disabled={timerRemaining <= 0}
                            className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg border border-cyan-400/20 disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <Send size={11} />
                            إرسال الإجابة للنظام 🚀
                          </button>
                        </div>
                      ) : (
                        // SUCCESSFUL DECLASSIFIED PORTAL WITH INTERGROUP KNOWLEDGE SHARE (VIEW MODE)
                        <div className="space-y-4">
                          <div className="p-4 bg-cyan-950/10 border border-cyan-500/25 rounded-xl text-center space-y-2">
                            <CheckCircle size={22} className="text-cyan-400 mx-auto animate-bounce" />
                            <h4 className="text-xs font-black text-white">تم استلام مخرجات مجموعتكم بنجاح!</h4>
                            <p className="text-[10.5px] text-slate-400 leading-relaxed font-sans mt-0.5">
                              تم إرسال الحل بالكامل إلى لوحة التروس المركزية بنظام تشفير آمن. القيمة الآن مخبأة بالمركز وستدور وتظهر بلون ساطع وتفاصيل كاملة على شاشة البروجكتر عند العرض.
                            </p>

                            <div className="bg-[#020510] border border-cyan-950/50 p-4 rounded-lg text-right text-xs space-y-3 text-slate-300" style={{ direction: 'rtl' }}>
                              <div>
                                <strong className="text-cyan-400 block mb-1">مربع الإجابة الأول (الحل المقترح):</strong>
                                <p className="text-slate-300 whitespace-pre-wrap">{participantAnswer}</p>
                              </div>
                              <div className="border-t border-cyan-950/45 pt-2.5">
                                <strong className="text-cyan-400 block mb-1">مربع الإجابة الثاني (الكفاءة المشتركة):</strong>
                                <p className="text-slate-300 whitespace-pre-wrap">{participantAnswer2 || 'لا يوجد'}</p>
                              </div>
                            </div>

                            {timerRemaining > 0 && (
                              <button
                                onClick={() => setSuccessSubmit(false)}
                                className="mt-1 text-xs text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer"
                              >
                                تعديل الحل والإجابة ✏️
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </motion.div>
            )}

            {/* ====================================================
                2. PORTAL: واجهة دفعة 25 (COHORT MAIN PROJECTOR SCREEN)
                ==================================================== */}
            {activeTab === 'cohort' && (
              <motion.div
                key="cohort-deck"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-6"
              >
                {!isCohortUnlocked ? (
                  // Fast passcode screening
                  <div className="max-w-xs mx-auto bg-[#030613]/95 border border-cyan-950/50 rounded-2xl p-6 text-center shadow-2xl relative">
                    <div className="w-12 h-12 rounded-full border border-cyan-500/15 bg-cyan-950/10 flex items-center justify-center text-cyan-400 mx-auto mb-3 animate-pulse">
                      <Lock size={18} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-sm font-black text-white tracking-widest uppercase">PROJECTION SHIELD</h2>
                    <p className="text-slate-500 text-[10px] font-mono mt-1 uppercase">
                      Enter passcode to unleash command radar
                    </p>
                    
                    <div className="mt-4 space-y-3">
                      <input 
                        type="password"
                        value={cohortPasswordCode}
                        onChange={(e) => setCohortPasswordCode(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleCohortUnlock(); }}
                        placeholder="أدخل الرمز السري"
                        className="w-full bg-[#02040b] border border-cyan-950/40 p-2 text-center text-xs text-white rounded-lg focus:outline-none focus:border-cyan-500 font-mono tracking-widest"
                      />
                      {cohortPasswordError && (
                        <p className="text-[9px] text-red-400 font-bold animate-pulse">{cohortPasswordError}</p>
                      )}
                      
                      <button
                        onClick={handleCohortUnlock}
                        className="w-full py-2 bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)] hover:border-[#f49272]/50 hover:shadow-[0_0_20px_rgba(244,146,114,0.45)] transition-all cursor-pointer text-xs font-extrabold rounded-lg tracking-wider"
                      >
                        UNLOCK RADAR
                      </button>
                    </div>
                  </div>
                ) : (
                  // Connected luxury cinematic layout
                  <div className="space-y-6 relative">

                    {/* Synchronized 3-Minute Timer Control Widget */}
                    <div className={`p-4 rounded-xl border transition-all duration-300 max-w-xl mx-auto shadow-xl ${
                      timerRemaining <= 30 && timerRemaining > 0
                        ? 'bg-red-950/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.25)] animate-pulse'
                        : 'bg-[#020512]/90 border-[#f49272]/30 shadow-[0_0_20px_rgba(244,146,114,0.15)]'
                    }`}>
                      <div className="flex justify-between items-center header-row-rtl" style={{ direction: 'rtl' }}>
                        <div className="text-right">
                          <span className={`text-[9px] font-sans tracking-widest block uppercase font-black ${
                            timerRemaining <= 30 && timerRemaining > 0 ? 'text-red-400' : 'text-[#f49272]'
                          }`}>
                            ⏳ غرفة تحكم قادة الأثر • المخطط الزمني للمهمة الدفعة ٢٥
                          </span>
                          <span className="text-[10.5px] text-slate-300 font-sans block mt-1">
                            {!timerActive && timerRemaining === 180 
                              ? "المهمة جاهزة للانطلاق. بانتظار إشارة القائد الأكاديمي."
                              : "يرجى صياغة وتعديل الحل قبل انتهاء الزمن المحدد للجلسة"
                            }
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {/* Administrators starting trigger button helper */}
                          {(!state?.timerStartTimestamp || state?.isReset) && isAdmin && (
                            <button
                              onClick={handleStartMissionTimer}
                              className="px-4 py-2 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-600 hover:from-pink-500 hover:to-orange-500 text-white font-black rounded-lg text-xs transition-all shadow-[0_0_12px_rgba(244,146,114,0.3)] cursor-pointer"
                            >
                              بدء المهمة
                            </button>
                          )}
                          
                          <div className={`font-mono text-xl font-black px-3.5 py-1.5 rounded-lg border leading-none ${
                            timerRemaining <= 30 && timerRemaining > 0
                              ? 'bg-red-950 text-red-500 border-red-500/30'
                              : 'bg-[#f49272]/10 text-[#f49272] border-[#f49272]/35 shadow-[0_0_12px_rgba(244,146,114,0.25)]'
                          }`}>
                            {Math.floor(timerRemaining / 60)}:{(timerRemaining % 60).toString().padStart(2, '0')}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* UPPER NEON POPUP ENGINES IN MAIN VIEW (10 SECONDS NOTIFICATION OVERLAY OR INTERGROUP MESSAGE OVERLAY) */}
                    <div className="flex justify-center min-h-[46px] items-center">
                      <AnimatePresence mode="wait">
                        {neonNotification && (
                          <motion.div
                            key="neon-notif"
                            initial={{ opacity: 0, y: -15, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 15, scale: 0.95 }}
                            className="bg-[#020512]/95 border-2 border-cyan-400/80 rounded-xl px-6 py-2.5 text-center shadow-[0_0_25px_rgba(0,240,255,0.4)] mx-auto max-w-sm"
                          >
                            <span className="text-[10px] font-mono font-black text-cyan-400 tracking-widest block uppercase mb-0.5">
                              {neonNotification.text}
                            </span>
                            <span className="text-sm font-black text-white block">
                              {neonNotification.subText}
                            </span>
                          </motion.div>
                        )}

                        {!neonNotification && interGroupMessage && (
                          <motion.div
                            key="exchange-notif"
                            initial={{ opacity: 0, y: -15, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 15, scale: 0.95 }}
                            className="bg-[#020410]/95 border border-purple-500/50 rounded-xl px-6 py-2.5 text-center shadow-[0_0_20px_rgba(168,85,247,0.3)] mx-auto max-w-md"
                          >
                            <span className="text-[9px] font-mono font-bold text-purple-400 tracking-widest block uppercase mb-0.5">
                              DATA TRANSACTION STREAM
                            </span>
                            <span className="text-xs font-black text-slate-100 font-sans block">
                              {interGroupMessage}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* MAIN RADIAL MAPPING CONTAINER */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      
                      {/* Left Block: LIVE INTERACTING TEAM ENERGY - REPLACES OLD DEPRECATED RECHARTS */}
                      <div className="lg:col-span-4 flex flex-col justify-between bg-[#02050e]/85 backdrop-blur-xl border border-cyan-950/40 p-4 rounded-xl shadow-xl">
                        <div className="space-y-4">
                          {/* Crown element directly visible */}
                          <div className="bg-[#030718] border border-cyan-500/10 p-3 rounded-lg text-center relative overflow-hidden flex items-center justify-between">
                            <div className="text-right">
                              <span className="text-[10px] font-sans font-black text-amber-400 block tracking-wide">
                                🏆 المجموعة المتصدرة
                              </span>
                              <h4 className="text-xs font-black text-slate-100 mt-1 font-sans">
                                المجموعة {leader.id}
                              </h4>
                            </div>
                            
                            {/* Gold pulsing crown */}
                            <motion.div 
                              animate={{ y: [0, -4, 0], rotate: [0, 4, -4, 0] }}
                              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                              className="text-amber-400"
                            >
                              <Award size={26} className="filter drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                            </motion.div>
                          </div>

                          {/* COHORT 25 COMMAND CENTER MONITOR & RADAR STATUS LIST */}
                          {(() => {
                            const connectedCount = state?.groups ? [1, 2, 3, 4, 5, 6].filter(id => state.groups[id]?.hasEntered === true).length : 0;
                            return (
                              <div className="bg-[#030613]/90 border border-cyan-500/20 p-3 rounded-lg text-right space-y-3 shadow-inner">
                                {/* Admin Readiness Indicator */}
                                <div className="flex items-center justify-between pb-2 border-b border-cyan-950/45 text-xs">
                                  {connectedCount === 6 ? (
                                    <div className="flex items-center gap-2 text-emerald-400 font-bold font-sans">
                                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                      <span>جميع المجموعات جاهزة لبدء المهمة</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-cyan-400 font-bold font-sans">
                                      <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                                      <span>عدد المجموعات المتصلة: {connectedCount} من 6</span>
                                    </div>
                                  )}
                                  <span className="text-[10px] text-slate-400 font-sans tracking-tight">رادار كشف المجموعات</span>
                                </div>

                                {/* Group Status List inside the Radar */}
                                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                                  {[1, 2, 3, 4, 5, 6].map((id) => {
                                    const g = state?.groups?.[id];
                                    const hasEntered = g?.hasEntered || false;
                                    const isSubmitted = g?.isSubmitted || false;
                                    const answer2 = g?.answer2 || '';

                                    let statusIcon = "⚪";
                                    let statusText = "لم تدخل بعد";
                                    let statusColor = "text-slate-400";
                                    let bgStyle = "bg-[#02040b]/40 border-cyan-950/20";

                                    if (hasEntered) {
                                      if (!isSubmitted) {
                                        statusIcon = "🟢";
                                        statusText = "متصلة";
                                        statusColor = "text-emerald-400 font-black";
                                        bgStyle = "bg-emerald-950/20 border-emerald-500/20";
                                      } else if (!answer2 || !answer2.trim()) {
                                        statusIcon = "🔵";
                                        statusText = "بدأت المهمة";
                                        statusColor = "text-blue-400 font-black";
                                        bgStyle = "bg-blue-950/20 border-blue-500/20";
                                      } else {
                                        statusIcon = "✅";
                                        statusText = "أكملت المهمة";
                                        statusColor = "text-emerald-500 font-black";
                                        bgStyle = "bg-emerald-900/10 border-emerald-500/30";
                                      }
                                    }

                                    return (
                                      <div 
                                        key={`radar-group-${id}`}
                                        className={`flex items-center justify-between p-2 border rounded-lg transition-all duration-300 ${bgStyle}`}
                                      >
                                        <span className={`text-[10px] font-sans ${statusColor}`}>
                                          {statusText} {statusIcon}
                                        </span>
                                        <span className="font-sans font-extrabold text-slate-200">
                                          المجموعة {id}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          <h3 className="text-xs font-black text-cyan-300 font-sans border-b border-white/5 pb-2 uppercase tracking-wider flex justify-between">
                            <span>⚡ LIVE TEAM ENERGY (تدفق الطاقة)</span>
                            <span className="text-[9px] font-mono text-slate-500">PARTICIPATION: {Math.round((Object.values(state?.groups || {}).filter((g: any) => g.isSubmitted).length / 6) * 100)}%</span>
                          </h3>

                          {/* Horizontal charging battery tracks for groups */}
                          <div className="space-y-3 pt-1">
                            {(() => {
                              // Sort groups by energy to establish Interaction Ranking
                              const rankedGroupIds = [1, 2, 3, 4, 5, 6].map(id => ({
                                id,
                                energy: teamEnergies[id] || 50,
                                isSubmitted: state?.groups[id]?.isSubmitted || false
                              })).sort((a, b) => b.energy - a.energy);

                              return [1, 2, 3, 4, 5, 6].map((id) => {
                                const energyVal = teamEnergies[id] || 50;
                                const isSubmitted = state?.groups[id]?.isSubmitted || false;
                                const barColor = groupColors[id];
                                const rankIndex = rankedGroupIds.findIndex(item => item.id === id) + 1;

                                return (
                                  <div 
                                    key={id} 
                                    className={`space-y-1 p-2 rounded-xl transition-all duration-500 border ${
                                      isSubmitted 
                                        ? 'border-cyan-500/40 bg-cyan-950/20 shadow-[0_0_15px_rgba(0,240,255,0.3)] animate-pulse' 
                                        : 'border-transparent bg-transparent'
                                    }`}
                                  >
                                    <div className="flex justify-between items-center text-[10px]">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-extrabold text-[#00f0ff] font-mono">G0{id}</span>
                                        <span className="text-[8px] bg-slate-900 border border-cyan-500/10 px-1 py-0.2 rounded text-slate-400 font-mono font-bold">
                                          Rank #{rankIndex}
                                        </span>
                                      </div>
                                      <span className="text-[#00f0ff] font-mono text-[10px]">
                                        Group 0{id}
                                      </span>
                                      <span className="font-mono text-[9px] font-bold text-slate-400">
                                        {energyVal}%
                                      </span>
                                    </div>
                                    
                                    {/* Dynamic battery bar */}
                                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-[1px] border border-slate-900">
                                      <motion.div
                                        initial={{ width: '30%' }}
                                        animate={{ width: `${energyVal}%` }}
                                        transition={{ duration: 0.9 }}
                                        className="h-full rounded-full relative overflow-hidden"
                                        style={{ backgroundColor: barColor }}
                                      >
                                        {/* Moving laser light pattern inside battery */}
                                        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] w-1/2 h-full animate-[batteryRefreq_1.2s_linear_infinite]" />
                                      </motion.div>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>

                          {/* Dynamic SVG Interaction Chart based on actual participation statistics */}
                          <div className="bg-[#01030a]/80 border border-cyan-950/40 p-3 rounded-lg text-right space-y-2">
                            <div className="flex justify-between items-center pb-1.5 border-b border-cyan-950/25">
                              <span className="text-[7.5px] font-mono text-cyan-400 font-black uppercase tracking-widest">
                                REAL-TIME PARTICIPATION METRICS
                              </span>
                              <h4 className="text-[10px] font-black text-slate-200">
                                رادار التفاعل والمشاركة (INTERACTION CHART)
                              </h4>
                            </div>

                            {/* Column bars chart */}
                            <div className="h-28 flex items-end justify-between px-1 pt-4 relative">
                              {/* Grid lines */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-[0.03]">
                                <div className="border-t border-cyan-400 w-full" />
                                <div className="border-t border-cyan-400 w-full" />
                                <div className="border-t border-cyan-400 w-full" />
                              </div>

                              {[1, 2, 3, 4, 5, 6].map((id) => {
                                const group = state?.groups?.[id];
                                const isSubmitted = group?.isSubmitted || false;
                                const energyVal = teamEnergies[id] || 35; // Participation Level
                                
                                // Response activity: character count of answer, scaled cleanly
                                const answerText = group?.answer || '';
                                const responseActivityVal = answerText ? Math.min(100, Math.round(answerText.trim().length / 3)) : 0;
                                const groupColor = groupColors[id] || '#3b82f6';

                                return (
                                  <div key={id} className="flex flex-col items-center gap-1 h-full relative group/chart">
                                    {/* Tooltip on hover */}
                                    <div className="absolute bottom-full mb-1 bg-[#02040a] border border-cyan-500/20 text-[8px] p-1.5 rounded text-white font-sans opacity-0 group-hover/chart:opacity-100 transition-opacity duration-200 z-10 pointer-events-none w-24 text-center space-y-0.5 shadow-lg">
                                      <p className="font-bold text-cyan-400">Group 0{id}</p>
                                      <p>المشاركة: {energyVal}%</p>
                                      <p>النشاط: {responseActivityVal}%</p>
                                      <p>{isSubmitted ? '✅ مكتمل' : '⏳ قيد التحليل'}</p>
                                    </div>

                                    {/* Vertical bars */}
                                    <div className="flex gap-0.5 h-16 items-end">
                                      {/* Participation energy bar */}
                                      <div 
                                        style={{ height: `${energyVal}%`, backgroundColor: groupColor }} 
                                        className="w-1.5 rounded-t transition-all duration-700 relative overflow-hidden"
                                      >
                                        <div className="absolute inset-0 bg-white/10 animate-pulse" />
                                      </div>

                                      {/* Response activity bar */}
                                      <div 
                                        style={{ height: `${responseActivityVal}%` }} 
                                        className="w-1.5 rounded-t bg-emerald-500/80 transition-all duration-700"
                                      />
                                    </div>

                                    {/* Completed group dot indicator */}
                                    <div className="relative mt-0.5">
                                      <span 
                                        style={{ backgroundColor: isSubmitted ? groupColor : '#1e293b' }} 
                                        className={`w-2 h-2 rounded-full block border border-white/5 ${isSubmitted ? 'animate-pulse' : ''}`} 
                                      />
                                    </div>

                                    <span className="text-[8px] font-mono text-slate-500">G0{id}</span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Chart Legend */}
                            <div className="flex justify-between items-center text-[7px] text-slate-500 pt-1 border-t border-cyan-950/25 font-sans">
                              <div className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span>نشاط الإجابة (Response Activity)</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                <span>مستوى المشاركة (Participation)</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#1e293b]" />
                                <span>اكتمال الربط (Completed)</span>
                              </div>
                            </div>
                          </div>

                          {/* Extra interactive stats table below group list */}
                          <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-950/70 p-2.5 rounded-lg border border-cyan-950/40 text-right">
                            <div>
                              <span className="text-[7.5px] font-mono text-slate-500 uppercase block">COMMUNICATION COUNT</span>
                              <span className="text-xs font-black text-cyan-400 font-mono">
                                {Object.values(state?.groups || {}).filter((g: any) => g.isSubmitted).length * 3 + 8} Data Pipes
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-slate-500 uppercase block">المجموعة الأكثر تميزاً</span>
                              <span className="text-xs font-black text-amber-400 font-sans">
                                المجموعة {leader?.id || "1"} (المرتبة #1)
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Facilitator Drawer Console Panel for Trainers */}
                        <div className="border-t border-slate-900 pt-3 mt-4 text-center">
                          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-2.5">
                            FACILITATOR CONTROL DOCK
                          </span>

                          <div className="flex flex-wrap gap-2 justify-center">
                            {/* Merge Data visible conditionally */}
                            {activeUnlocks >= 6 && !state?.isMerged && (
                              <button
                                onClick={handleGrandMerge}
                                className="px-5 py-2 rounded bg-gradient-to-r from-cyan-600 to-indigo-600 font-extrabold text-[10px] tracking-wide text-white hover:from-cyan-500 hover:to-indigo-500 shadow-md transition-all animate-bounce cursor-pointer"
                              >
                                MERGE DATA (دمج القيم)
                              </button>
                            )}

                            {state?.isMerged && (
                              <div className="w-full text-center py-1 font-mono text-[10px] text-emerald-400 font-bold bg-emerald-950/10 border border-emerald-500/25 rounded-md uppercase tracking-wide">
                                CORE ACTIVE • CINEMA AT PEAK
                              </div>
                            )}

                            <button
                              onClick={handleResetCore}
                              className="px-3 py-1.5 rounded border border-red-500/25 bg-red-950/10 text-[9px] font-bold text-red-400 hover:bg-red-950/30 font-mono tracking-wider cursor-pointer"
                            >
                              RESET SYSTEM
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Right Block: THE GIANT NEON TRIPLE DIODE MOTOR */}
                      <div className="lg:col-span-8 bg-[#02050f]/50 backdrop-blur-xl border border-cyan-950/40 p-5 rounded-2xl relative flex flex-col justify-center items-center min-h-[480px]">
                        
                        {/* Sci fi tech corners overlay */}
                        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#00f0ff]/20 rounded-tr-xl" />
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-[#00f0ff]/20 rounded-bl-xl" />

                        <div className="relative">
                          {/* Radial Core element */}
                          <GearsVisualizer 
                            groups={state?.groups || {}} 
                            isMerged={state?.isMerged || false} 
                            currentStepIndex={currentStep} 
                            exchanges={state?.exchanges || []}
                            stopMovement={showFinalHologramReveal}
                            increasedGlow={showFinalHologramReveal || increasedCenterGearGlow}
                          />
                        </div>

                      </div>

                    </div>

                    {/* Dedicated answers panel strictly below the Cohort 25 interface grid */}
                    <div className="p-6 bg-[#02050f]/85 backdrop-blur-xl border border-cyan-500/15 rounded-2xl shadow-2xl relative w-full mt-6">
                      <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
                      
                      <div className="flex justify-between items-center pb-3 mb-5 border-b border-cyan-950/40">
                        <span className="text-[9px] font-mono text-cyan-400 font-extrabold tracking-wider">
                          REAL-TIME ANSWER DATA SYSTEM • بث واستقبال حلول الفئات الست
                        </span>
                        <h4 className="text-xs font-black text-slate-100 font-sans flex items-center gap-2">
                          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          مخرجات وحلول المجموعات بالتحديث اللحظي الموحد
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {[1, 2, 3, 4, 5, 6].map((id) => {
                          const groupObj = state?.groups?.[id];
                          const answer = groupObj?.answer || '';
                          const answer2 = groupObj?.answer2 || '';
                          const isSubmitted = groupObj?.isSubmitted || false;
                          
                          return (
                            <div 
                              key={`cohort-bottom-ans-${id}`} 
                              className="p-5 rounded-xl border border-cyan-500/20 bg-[#030612]/90 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                            >
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-[8px] font-mono font-bold text-slate-500">
                                  {isSubmitted ? '✓ RECEIVED LIVE' : '⏳ ACTIVE SESSION'}
                                </span>
                                <span 
                                  className="px-3 py-1 rounded-full text-xs font-black text-white shadow-sm font-sans" 
                                  style={{ backgroundColor: groupColors[id] || '#3b82f6' }}
                                >
                                  المجموعة {id}
                                </span>
                              </div>
                              
                              <div className="space-y-4 text-right">
                                <span className="text-sm font-black text-slate-100 font-sans block">
                                  المجموعة {id}
                                </span>

                                <div className="space-y-1">
                                  <span className="text-[10px] text-slate-400 font-sans block font-bold">
                                    إجابة المربع الأول:
                                  </span>
                                  {answer.trim() ? (
                                    <p className="text-slate-100 font-sans text-xs font-normal leading-relaxed select-text break-words whitespace-pre-line bg-[#02040b] p-2.5 rounded border border-cyan-950/50" dir="rtl">
                                      "{answer.trim()}"
                                    </p>
                                  ) : (
                                    <p className="text-slate-600 font-sans text-[11px] italic" dir="rtl">
                                      (لم تكتب إجابة بعد)
                                    </p>
                                  )}
                                </div>

                                <div className="space-y-1 border-t border-cyan-950/30 pt-3">
                                  <span className="text-[10px] text-slate-400 font-sans block font-bold">
                                    إجابة المربع الثاني:
                                  </span>
                                  {answer2.trim() ? (
                                    <p className="text-slate-100 font-sans text-xs font-normal leading-relaxed select-text break-words whitespace-pre-line bg-[#02040b] p-2.5 rounded border border-cyan-950/50" dir="rtl">
                                      "{answer2.trim()}"
                                    </p>
                                  ) : (
                                    <p className="text-slate-600 font-sans text-[11px] italic" dir="rtl">
                                      (لم تكتب إجابة بعد)
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}

                {/* Cohort 25 Footer */}
                <div className="mt-12 mb-4 flex flex-col items-center justify-center pointer-events-none select-none">
                  <div className="h-[1px] w-28 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent mb-3" />
                  <span className="text-[11px] font-black text-cyan-400/80 tracking-[0.2em] font-sans text-center uppercase [text-shadow:0_0_8px_rgba(34,211,238,0.3)]">
                    غرفة تحكم قادة الأثر
                  </span>
                  <p className="text-[8.5px] text-slate-500 font-mono tracking-[0.3em] uppercase mt-1">
                    impact leaders control panel
                  </p>
                </div>
              </motion.div>
            )}

            {/* ====================================================
                3. PORTAL: بنك السيناريوهات (SCENARIO LIBRARY AND TIMELINES)
                ==================================================== */}
            {activeTab === 'scenarios' && (
              <motion.div
                key="scenarios-deck"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                {/* Admin Sub-navigation to toggle between Stories Exhibit (Imprint) and Scenario Deck (Cards Management) */}
                {isAdmin && (
                  <div className="flex justify-center mb-6">
                    <div className="bg-[#020510]/95 border border-cyan-500/25 p-1 rounded-xl flex gap-1 font-sans">
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioSubSection('imprint');
                          if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
                        }}
                        className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                          scenarioSubSection === 'imprint'
                            ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        أثرنا والدفعات القادمة
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioSubSection('cards');
                          if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
                        }}
                        className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                          scenarioSubSection === 'cards'
                            ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        إدارة السيناريوهات القيادية
                      </button>
                    </div>
                  </div>
                )}

                {scenarioSubSection === 'cards' && isAdmin ? (
                  // Scenario Card deck lists
                  <div className="space-y-6">
                    <div className="flex justify-between items-center bg-[#020510]/80 p-4 border border-cyan-950/30 rounded-xl">
                      <div>
                        <h3 className="text-sm font-black text-slate-100 font-sans">أرشيف وإعداد السيناريوهات القيادية</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">قسم خاص للدفعات المتعاقبة وصناع الأثر للتعديل والأرشفة الهيكلية</p>
                      </div>
                      
                      <button
                        onClick={() => setShowAddScenario(!showAddScenario)}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-extrabold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all hover:scale-105"
                      >
                        <Plus size={12} /> سيناريو جديد
                      </button>
                    </div>

                    {/* Scenario Creation Form */}
                    <AnimatePresence>
                      {showAddScenario && (
                        <motion.form
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleScenarioSubmit}
                          className="bg-[#030613]/90 border border-cyan-950 p-4 rounded-xl space-y-4 overflow-hidden"
                        >
                          <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                            <h4 className="text-xs font-black text-cyan-300">
                              {editingScenarioId ? 'تعديل بيانات السيناريو' : 'إضافة سيناريو جديد للدفعات'}
                            </h4>
                            <button 
                              type="button" 
                              onClick={() => { setShowAddScenario(false); setEditingScenarioId(null); }}
                              className="text-slate-500 hover:text-white"
                            >
                              <X size={14} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans">عنوان المعضلة / السيناريو:</label>
                              <input 
                                type="text"
                                required
                                value={scenarioForm.title}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, title: e.target.value })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-none focus:border-cyan-500 text-right font-sans"
                                placeholder="مثال: جسر الثقة والتعلم بمادة الفيزياء"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans font-mono animate-pulse">كود التحقق الخاص بالفريق (Secret Key Code):</label>
                              <input 
                                type="text"
                                required
                                value={scenarioForm.code}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, code: e.target.value.toUpperCase() })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-cyan-300 focus:outline-none focus:border-cyan-500 tracking-wider font-mono text-center uppercase"
                                placeholder="..."
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans">المجموعة المستهدفة:</label>
                              <select
                                value={scenarioForm.groupNum}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, groupNum: parseInt(e.target.value, 10) })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none"
                              >
                                {[1, 2, 3, 4, 5, 6].map(id => (
                                  <option key={id} value={id}>Group 0{id}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans">قيمة الترس المصاحبة:</label>
                              <input 
                                type="text"
                                required
                                value={scenarioForm.word}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, word: e.target.value })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500"
                                placeholder="مثال: Group 01, Group 02"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans">اسم المعلم المنفذ (Teacher Name):</label>
                              <input 
                                type="text"
                                value={scenarioForm.teacherName}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, teacherName: e.target.value })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500"
                                placeholder="أدخل اسم المعلم..."
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-400 block font-bold font-sans">روابط معرض الصور (مفصولة بفواصل):</label>
                              <input 
                                type="text"
                                value={scenarioForm.galleryImages}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, galleryImages: e.target.value })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500"
                                placeholder="روابط صور مفصولة بفواصل..."
                              />
                            </div>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[10px] text-slate-400 block font-bold font-sans">وصف السيناريو وتفاصيل المعضلة القيادية:</label>
                            <textarea 
                              rows={2}
                              value={scenarioForm.description}
                              onChange={(e) => setScenarioForm({ ...scenarioForm, description: e.target.value })}
                              className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                              placeholder="صياغة الموقف وتحدي العرض..."
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[10px] text-slate-400 block font-bold font-sans">سؤال المهمة القيادية ومحرك الحل:</label>
                            <textarea 
                              rows={2}
                              value={scenarioForm.mission}
                              onChange={(e) => setScenarioForm({ ...scenarioForm, mission: e.target.value })}
                              className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                              placeholder="ما هي الخطوة والآلية المناسبة لـ..."
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[10px] text-slate-400 block font-bold font-sans">ملاحظات المدربين (Notes):</label>
                            <textarea 
                              rows={2}
                              value={scenarioForm.notes}
                              onChange={(e) => setScenarioForm({ ...scenarioForm, notes: e.target.value })}
                              className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                              placeholder="أدخل أي ملاحظات استرشادية..."
                            />
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[10px] text-slate-400 block font-bold font-sans">تعليقات المادة والتقييم الذاتي (Comments/Feedback):</label>
                            <textarea 
                              rows={2}
                              value={scenarioForm.comments}
                              onChange={(e) => setScenarioForm({ ...scenarioForm, comments: e.target.value })}
                              className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                              placeholder="أدخل تعليقات أو ردود أفعال..."
                            />
                          </div>

                          {/* Explicit Video Control Fields inside Admin Scenario Management Form */}
                          <div className="grid grid-cols-1 gap-4 text-right border-t border-slate-900/60 pt-3 col-span-full">
                            {/* Scenario Video Control */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center flex-row-reverse text-right">
                                <span className="text-[10px] text-slate-400 block font-bold font-sans">فيديو السيناريو (Scenario Video):</span>
                                <div className="flex gap-1.5 justify-end">
                                  <label className="text-[8.5px] bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/20 px-2 py-0.5 rounded text-cyan-400 cursor-pointer flex items-center gap-1 font-bold">
                                    <Upload size={10} /> {scenarioForm.videoUrl ? "استبدال الفيديو" : "رفع فيديو"}
                                    <input 
                                      type="file" 
                                      accept="video/*" 
                                      className="hidden" 
                                      onChange={(e) => { 
                                        const file = e.target.files?.[0]; 
                                        if (file) handleScenarioFileReal(file, 'video'); 
                                      }} 
                                    />
                                  </label>
                                  {scenarioForm.videoUrl && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setScenarioForm(prev => ({ ...prev, videoUrl: '' }));
                                        if (isSoundEnabled) audioSynth.playWarningAlert();
                                      }}
                                      className="text-[8.5px] bg-red-950/45 hover:bg-red-900/40 border border-red-500/20 px-2 py-0.5 rounded text-red-400 font-bold cursor-pointer"
                                    >
                                      حذف الفيديو
                                    </button>
                                  )}
                                </div>
                              </div>
                              <input 
                                type="text"
                                value={scenarioForm.videoUrl || ''}
                                onChange={(e) => setScenarioForm({ ...scenarioForm, videoUrl: e.target.value })}
                                className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-300 focus:outline-none focus:border-cyan-500 font-mono text-left"
                                placeholder="https://..."
                              />
                              {scenarioForm.videoUrl && (
                                <div className="text-[9.5px] text-cyan-400 font-bold text-right font-mono p-1 bg-cyan-950/10 border border-cyan-950/25 rounded">
                                  ✓ تسجيل مرئي نشط لمجموعة العرض • Video Track Active
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Submit Actions and Progress Indicators */}
                          <div className="flex border-t border-slate-900 pt-3 flex-wrap md:flex-nowrap gap-3 items-center justify-between col-span-full">
                            <div className="w-full md:w-auto text-right text-[10px] text-slate-500">
                              تمكين حفظ وإرسال الوسائط للسحابة الرقمية الآمنة لـ علّم لأجل قطر
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={isUploading}
                                className={`px-6 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold rounded text-[11px] shadow-md transition-all hover:opacity-90 ${isUploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                              >
                                {isUploading ? 'جاري رفع الملفات...' : (editingScenarioId ? 'تأكيد تحديث السيناريو' : 'تثبيت أرشفة السيناريو المعرفي')}
                              </button>
                            </div>
                          </div>

                          {/* Upload bar status */}
                          {isUploading && (
                            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden col-span-full">
                              <div className="bg-cyan-400 h-full transition-all duration-100" style={{ width: `${uploadProgress}%` }} />
                            </div>
                          )}

                          {uploadedFile && (
                            <div className="text-[10px] text-cyan-300 text-right font-mono col-span-full">
                              ✓ تم ربط الملف المباشر بنجاح: {uploadedFile.name} ({uploadedFile.size})
                            </div>
                          )}
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Standard cards grid representation of affiliate impacts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {((customScenarios.length > 0 ? customScenarios : (state?.scenarios || []))).map((sc, index) => (
                        <motion.div 
                          key={sc.id}
                          whileHover={{ y: -6, scale: 1.01 }}
                          transition={{ duration: 0.3 }}
                          onClick={() => {
                            setSelectedExperienceDetails({
                              id: sc.id,
                              title: sc.title,
                              cohort: sc.cohort,
                              author: "صانع أثر",
                              role: "منتسب",
                              date: "٢٠٢٦",
                              description: sc.description,
                              impact: sc.impact || "",
                              collaboration: sc.collaboration || "",
                              imageUrl: sc.cardImage || ""
                            });
                            if (isSoundEnabled) audioSynth.playDigitalUnlock();
                          }}
                          className="bg-[#02050f]/90 border border-cyan-950/45 rounded-xl overflow-hidden shadow-xl hover:shadow-[0_0_30px_rgba(0,240,255,0.1)] transition-all cursor-pointer flex flex-col justify-between group"
                        >
                          <div>
                            {/* Graphic top with image */}
                            {sc.cardImage && (
                              <div className="h-48 bg-slate-950 relative overflow-hidden border-b border-cyan-950/30">
                                <img 
                                  src={sc.cardImage} 
                                  alt={sc.title} 
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover opacity-65 group-hover:opacity-85 group-hover:scale-105 transition-all duration-700" 
                                />
                                <div className="absolute top-2.5 right-2.5 bg-slate-950/95 border border-cyan-500/20 px-2.5 py-0.5 rounded text-[10px] font-sans text-cyan-400 font-bold shadow-md">
                                  {sc.cohort}
                                </div>
                              </div>
                            )}

                            <div className="p-5 space-y-3.5 text-right font-sans">
                              <h4 className="text-base font-black text-slate-100 leading-snug group-hover:text-[#00f0ff] transition-colors" dir="rtl">
                                {sc.title}
                              </h4>
                              
                              <div className="space-y-1">
                                <span className="text-[10px] font-extrabold text-[#00f0ff] block" dir="rtl">الموقف الميداني الحقيقي:</span>
                                <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans line-clamp-3 text-right" dir="rtl">{sc.description}</p>
                              </div>

                              {sc.impact && (
                                <div className="pt-2 text-right">
                                  <span className="text-[10px] text-emerald-400 font-bold block mb-0.5" dir="rtl">✓ الأثر المتحقق بالفصول:</span>
                                  <p className="text-[11px] text-slate-300 font-sans line-clamp-2 text-right" dir="rtl">{sc.impact}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="p-4 bg-slate-950/50 border-t border-cyan-950/10 flex items-center justify-between text-[11px] font-sans">
                            <span className="text-cyan-400 hover:underline flex items-center gap-1 font-bold">
                              عرض تفاصيل التجربة بالكامل ←
                            </span>
                            <span className="text-slate-500 font-bold">بصمة أثر المعلم</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  // Imprint Reflections Section (Digital Museum & Experience Gallery)
                  <div className="space-y-10">
                    
                    {/* Branded Section Header */}
                    <div className="text-center bg-[#02050f]/60 backdrop-blur-md border border-cyan-950/30 p-6 rounded-2xl relative shadow-2xl overflow-hidden">
                      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00f0ff] to-transparent animate-pulse" />
                      
                      {/* Elegant and subtle settings icon */}
                      <button
                        onClick={() => {
                          setPasscodeTarget('admin-legacy');
                          setShowPasscodeModal(true);
                          if (isSoundEnabled) audioSynth.playDigitalUnlock();
                        }}
                        className="absolute top-4 right-4 text-slate-500 hover:text-[#00f0ff] hover:bg-cyan-950/20 transition-all p-1.5 rounded-md cursor-pointer group"
                        title="لوحة إدارة أثرنا"
                      >
                        <Settings size={14} className="animate-spin-slow transition-transform hover:rotate-90 duration-500" />
                      </button>

                      <div className="flex flex-col items-center gap-1.5 font-sans">
                        <h2 className="text-[10px] font-mono font-black text-cyan-400 tracking-[0.3em] uppercase">
                          CULTURE & HERITAGE MUSEUM
                        </h2>
                        <h3 className="text-xl font-black text-slate-100 tracking-wide">
                          أثرنا • معرض تجارب علّم لأجل قطر الرقمي
                        </h3>
                        <p className="text-slate-400 text-xs max-w-xl leading-relaxed mt-1 text-center" dir="rtl" style={{ direction: 'rtl', unicodeBidi: 'embed' }}>
                          توثيق حي للخبرات الميدانية الملهمة وصياغة للتغيير التربوي بقيادة كوادر دفعة ٢٥ والدفعات المتلاحقة في قطر.
                        </p>
                      </div>
                    </div>

                    {/* Admin Control Panel Section */}
                    {isAdmin && (
                      <div className="bg-gradient-to-r from-cyan-950/40 to-slate-900/40 backdrop-blur-md border border-cyan-500/40 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between text-right font-sans shadow-lg shadow-cyan-500/10">
                        <div className="flex items-center gap-3 w-full md:w-auto justify-end order-2 md:order-1">
                          <button
                            onClick={() => {
                              setEditingExperience({
                                id: 0,
                                title: '',
                                cohort: 'دفعة 25',
                                author: '',
                                role: '',
                                description: '',
                                impact: '',
                                collaboration: '',
                                imageUrl: '',
                                videoUrl: '',
                                docUrl: '',
                                date: new Date().toISOString().split('T')[0]
                              });
                              setEditExpTitle('');
                              setEditExpAuthor('');
                              setEditExpRole('');
                              setEditExpDesc('');
                              setEditExpCohort('دفعة 25');
                              setEditExpImpact('');
                              setEditExpCollaboration('');
                              setEditExpImageUrl('');
                              setEditExpVideoUrl('');
                              setEditExpDocUrl('');
                              setShowAdminModal(true);
                              if (isSoundEnabled) audioSynth.playDigitalUnlock();
                            }}
                            className="bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 border border-[#00f0ff]/30 text-[#00f0ff] font-extrabold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-2"
                          >
                            <Plus size={14} /> إضافة قصة أثر جديدة (الدفعة ٢٥)
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await signOut(auth);
                              } catch (err) {
                                console.error(err);
                              }
                              setIsAdmin(false);
                              if (isSoundEnabled) audioSynth.playWarningAlert();
                            }}
                            className="bg-red-950/30 hover:bg-red-950/50 border border-red-500/30 text-red-500 text-xs px-3 py-2 rounded-lg transition-all cursor-pointer"
                          >
                            إنهاء الجلسة • الخروج
                          </button>
                        </div>
                        <div className="flex flex-col items-end w-full md:w-auto order-1 md:order-2">
                          <div className="flex items-center gap-1.5 justify-end">
                            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                              لوحة إدارة أثرنا نشطة • CP Active
                            </h4>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            أهلاً بك Ola في لوحة تغيير التراث الرقمي للدفعة السنوية الأثرية ٢٥ والتحكم بالقصص.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* SECTION 1: أثرنا | Cohort 25 Legacy */}
                    <div className="space-y-6 text-right pb-10">
                      <div className="border-r-4 border-amber-500 pr-3 font-sans">
                        <div className="flex items-center gap-2 justify-end">
                          <h3 className="text-base font-black text-slate-100">أثرنا • Cohort 25 Legacy</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed font-sans" dir="rtl" style={{ direction: 'rtl' }}>
                          هنا يتم تخليد تجارب كوكبة المعلمين الحقيقيين لدفعة ٢٥، ممارساتهم الميدانية، صورهم الملهمة، لحظات التغيير، والقصص الحقيقية من المدارس بقطر.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(customScenarios.length > 0 
                          ? customScenarios.map(sc => ({
                              id: sc.id,
                              title: sc.title,
                              cohort: sc.cohort,
                              author: "صانع أثر",
                              role: "منتسب",
                              date: "٢٠٢٦",
                              description: sc.description,
                              impact: sc.impact || "",
                              collaboration: sc.collaboration || "",
                              imageUrl: sc.cardImage || ""
                            }))
                          : (state?.experiences?.filter(exp => exp.cohort.includes("25") || exp.cohort.includes("٢٥")) || [])
                        ).map((exp) => (
                          <StoryCard
                            key={exp.id}
                            exp={exp as any}
                            isAdmin={isAdmin}
                            onViewDetails={(x) => {
                              setSelectedExperienceDetails(x);
                              if (isSoundEnabled) audioSynth.playDigitalUnlock();
                            }}
                            onEdit={(x) => {
                              setEditingExperience(x);
                              setEditExpTitle(x.title);
                              setEditExpAuthor(x.author);
                              setEditExpRole(x.role || '');
                              setEditExpDesc(x.description);
                              setEditExpCohort(x.cohort);
                              setEditExpImpact(x.impact || '');
                              setEditExpCollaboration(x.collaboration || '');
                              setEditExpImageUrl(x.imageUrl || '');
                              setEditExpVideoUrl(x.videoUrl || '');
                              setEditExpDocUrl(x.docUrl || '');
                              setShowAdminModal(true);
                            }}
                            onDelete={async (id) => {
                              if (confirm("هل أنت متأكد من حذف هذه التجربة التاريخية من المعرض؟")) {
                                try {
                                  const res = await fetch(`/api/experiences/delete/${id}`, { method: 'DELETE' });
                                  if (res.ok) {
                                    if (isSoundEnabled) audioSynth.playWarningAlert();
                                    fetchState();
                                  }
                                } catch (err) {
                                  console.error(err);
                                }
                              }
                            }}
                            isSoundEnabled={isSoundEnabled}
                          />
                        ))}
                      </div>
                    </div>

                    {/* SECTION 2: مساهمات الدفعات القادمة */}
                    <div className="space-y-6 pt-6 border-t border-slate-900 text-right">
                      <div className="border-r-4 border-cyan-500 pr-3 font-sans">
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/35 px-2 py-0.5 rounded text-cyan-300 font-extrabold uppercase">إسهامات الأجيال القادمة</span>
                          <h3 className="text-base font-black text-slate-100">مساهمات وتجارب الدفعات القادمة</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-sans">
                          مساحة لنقل الخبرات والتجارب الميدانية واستدامة الأثر عبر الأجيال.
                        </p>
                      </div>
                    </div>

                    {/* EXPERIENCE GALLERY / DIGITAL MUSEUM GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-right">
                      {state?.experiences && state.experiences.filter(exp => !(exp.cohort.includes("25") || exp.cohort.includes("٢٥"))).map((exp) => {
                        const isCohort25 = exp.cohort.includes("25");
                        const canManage = isAdmin;

                        const cardImages = exp.imageUrl ? exp.imageUrl.split(',').map(s => s.trim()).filter(Boolean) : [];
                        const cardVideos = exp.videoUrl ? exp.videoUrl.split(',').map(s => s.trim()).filter(Boolean) : [];
                        const cleanCardVideos = cardVideos.filter(
                          (v) => v && !v.includes("youtube.com") && !v.includes("youtu.be") && !v.includes("dQw4w9WgXcQ")
                        );
                        const hasCardUploadedVideo = cleanCardVideos.length > 0;

                        return (
                          <div 
                            key={exp.id} 
                            className="bg-[#020510]/85 border border-cyan-950/40 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between relative group select-text hover:border-cyan-500/20 transition-all duration-300"
                          >
                            <div>
                              {/* Media Container with Priority Order: 1. Video, 2. Image, 3. Nothing */}
                              {hasCardUploadedVideo ? (
                                <div className="h-44 bg-slate-950 relative overflow-hidden">
                                  <video
                                    src={cleanCardVideos[0]}
                                    className="w-full h-full object-cover"
                                    controls
                                    preload="metadata"
                                    playsInline
                                    poster={cardImages[0] || undefined}
                                  />
                                  <div className="absolute top-2.5 right-2.5 bg-slate-950/90 border border-cyan-500/30 px-2.5 py-1 rounded text-[9px] font-sans font-bold text-cyan-400 uppercase tracking-widest shadow-md z-15 pointer-events-none">
                                    {exp.cohort}
                                  </div>
                                </div>
                              ) : cardImages.length > 0 ? (
                                <div className="h-44 bg-slate-950 relative overflow-hidden">
                                  <img 
                                    src={cardImages[0]} 
                                    alt={exp.title} 
                                    className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-all duration-500" 
                                  />
                                  <div className="absolute top-2.5 right-2.5 bg-slate-950/90 border border-cyan-500/30 px-2.5 py-1 rounded text-[9px] font-sans font-bold text-cyan-400 uppercase tracking-widest shadow-md">
                                    {exp.cohort}
                                  </div>
                                </div>
                              ) : null}

                              {/* Card Content details */}
                              <div className="p-4 space-y-4">
                                <div className="flex justify-between items-start gap-2">
                                  <span className="text-[9px] text-slate-500 font-mono self-start mt-0.5">{exp.date}</span>
                                  <h4 className="text-sm font-black text-slate-100 font-sans leading-snug">{exp.title}</h4>
                                </div>

                                <div className="border-t border-slate-900 pt-3 space-y-3 font-sans">
                                  {/* Real Situation */}
                                  <div className="space-y-0.5 text-right">
                                    <span className="text-[8.5px] font-bold text-cyan-400 block">الموقف الميداني الحقيقي:</span>
                                    <p className="text-[11.5px] text-slate-300 leading-relaxed font-semibold">{exp.description}</p>
                                  </div>

                                  {/* Impact Description */}
                                  {exp.impact ? (
                                    <div className="space-y-0.5 text-right">
                                      <span className="text-[8.5px] font-bold text-emerald-400 block">الأثر المتحقق بالفصول والطلاب:</span>
                                      <p className="text-[11px] text-slate-300 leading-relaxed bg-[#10b981]/5 border border-[#10b981]/10 p-1.5 rounded">{exp.impact}</p>
                                    </div>
                                  ) : null}

                                  {/* Collaboration Effect */}
                                  {exp.collaboration ? (
                                    <div className="space-y-0.5 text-right">
                                      <span className="text-[8.5px] font-bold text-indigo-400 block">كيف تم تطبيق التعاون؟</span>
                                      <p className="text-[11px] text-slate-350 leading-relaxed bg-[#6366f1]/5 border border-[#6366f1]/10 p-1.5 rounded">{exp.collaboration}</p>
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            </div>

                            {/* Footer links / Video triggers */}
                            <div className="p-3 bg-slate-950/60 border-t border-slate-900 flex justify-between items-center flex-wrap gap-2">
                              <div className="flex gap-1.5 items-center">
                                {/* Video badge status */}
                                {hasCardUploadedVideo ? (
                                  <span 
                                    className="px-2.5 py-1 bg-cyan-950/50 border border-cyan-500/20 rounded text-[9px] text-cyan-400 flex items-center gap-1 text-right font-sans font-bold select-none"
                                  >
                                    <span>تسجيل مرئي نشط 📹</span>
                                  </span>
                                ) : null}

                                {exp.docUrl && (
                                  <a 
                                    href={exp.docUrl} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="px-2.5 py-1 bg-cyan-950 border border-cyan-500/30 rounded text-[9px] hover:bg-cyan-900 text-cyan-400 flex items-center gap-1 text-right transition-all font-sans font-bold cursor-pointer"
                                    title="عرض المستند أو الملف المرفق"
                                  >
                                    <span>📄 مستند مرفق</span>
                                  </a>
                                )}
                              </div>

                              {/* Author & role profile badge */}
                              <div className="flex gap-1.5 items-center text-[10px] text-slate-400">
                                <span className="text-slate-500 font-mono text-[9px]">{exp.role || "منتسب"}</span>
                                <span className="font-extrabold text-[#00f0ff] font-sans">{exp.author}</span>
                              </div>
                            </div>

                            {/* Admin/User actions (Delete/Edit allowed ONLY if isAdmin or canManage) */}
                            {canManage && (
                              <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-slate-950/80 p-0.5 rounded border border-cyan-950/40">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingExperience(exp);
                                    setEditExpTitle(exp.title);
                                    setEditExpAuthor(exp.author);
                                    setEditExpRole(exp.role || '');
                                    setEditExpDesc(exp.description);
                                    setEditExpCohort(exp.cohort);
                                    setEditExpImpact(exp.impact || '');
                                    setEditExpCollaboration(exp.collaboration || '');
                                    setEditExpImageUrl(exp.imageUrl || '');
                                    setEditExpVideoUrl(exp.videoUrl || '');
                                    setEditExpDocUrl(exp.docUrl || '');
                                    setShowAdminModal(true);
                                  }}
                                  className="p-1 bg-cyan-950 border border-cyan-500 text-cyan-400 hover:text-white rounded cursor-pointer"
                                  title="تعديل القصة"
                                >
                                  <Edit3 size={10} />
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (confirm("هل أنت متأكد من رغبتك في حذف هذه التجربة من المعرض؟")) {
                                      try {
                                        const res = await fetch(`/api/experiences/delete/${exp.id}`, { method: 'DELETE' });
                                        if (res.ok) {
                                          if (isSoundEnabled) audioSynth.playWarningAlert();
                                          fetchState();
                                        }
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  className="p-1 bg-red-950 border border-red-500 text-red-400 hover:text-white rounded cursor-pointer"
                                  title="حذف من المعرض"
                                >
                                  <Trash2 size={10} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* FUTURE COHORT CONTRIBUTIONS SECTION */}
                    <div className="border-t border-slate-900 pt-8 mt-12 text-right">
                      {!showContributionForm ? (
                        <div className="flex justify-center py-6">
                          <button
                            type="button"
                            onClick={() => {
                              setShowContributionForm(true);
                              if (isSoundEnabled) audioSynth.playDigitalUnlock();
                            }}
                            className="bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)] hover:border-[#f49272]/50 hover:shadow-[0_0_20px_rgba(244,146,114,0.45)] text-sm px-6 py-3 rounded-lg transition-all cursor-pointer flex items-center gap-2 font-extrabold"
                          >
                            <Plus size={16} /> إضافة مساهمة جديدة
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                          
                          {/* Interactive Contribution Form */}
                          <div className="lg:col-span-5 bg-[#02050f]/80 border-2 border-indigo-950/40 p-5 rounded-xl space-y-4 text-right shadow-2xl relative">
                            <div className="absolute inset-x-0 top-0 h-[1.5px] bg-[#6366f1]/20 animate-pulse" />
                            
                            <div>
                              <h4 className="text-xs font-black text-[#818cf8] uppercase tracking-wider font-mono">
                                CONTRIBUTIONS / مساهمات الدفعات القادمة
                              </h4>
                              <h3 className="text-base font-black text-slate-100 font-sans mt-0.5">
                                مساهمات الدفعات القادمة • لوحة تسجيل الأثر
                              </h3>
                              <p className="text-[10px] text-slate-400 mt-0.5 font-sans leading-relaxed" dir="rtl" style={{ direction: 'rtl' }}>
                                قسم مخصص لأعضاء الدفعات القادمة (دعاة الأثر) لإدراج وتخليد مشاريعهم ومبادرات التغيير القيادي التي قادوها ميدانياً.
                              </p>
                            </div>

                            <form onSubmit={handleAddExperience} className="space-y-3 pt-2 font-sans">
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-350 block font-bold">اسم المبادرة / العنوان الموجه:</label>
                                <input 
                                  type="text"
                                  required
                                  value={newExpTitle}
                                  onChange={(e) => setNewExpTitle(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-none focus:border-cyan-500 text-right font-sans"
                                  placeholder="مثال: تبسيط مادة الكيمياء بالتلفزة الذكية..."
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-350 block font-bold">اسم صاحب الأثر (المعلم):</label>
                                  <input 
                                    type="text"
                                    required
                                    value={newExpAuthor}
                                    onChange={(e) => setNewExpAuthor(e.target.value)}
                                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-none focus:border-cyan-500 text-right font-sans"
                                    placeholder="الاسم الثلاثي..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-335 block font-bold">الدفعة التربوية (Cohort):</label>
                                  <select
                                    value={newExpCohort}
                                    onChange={(e) => setNewExpCohort(e.target.value)}
                                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-350 text-right focus:outline-none focus:border-cyan-500"
                                  >
                                    {isAdmin && <option value="دفعة 25">دفعة ٢٥</option>}
                                    <option value="دفعة 26">دفعة ٢٦ (القادمة)</option>
                                    <option value="دفعة 27">دفعة ٢٧ (المستقبلية)</option>
                                    <option value="دفعة 28">دفعة ٢٨</option>
                                    <option value="خريجي دفعة 24">دفعة ٢٤ (خريج)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-350 block font-bold">الموقف الميداني الحقيقي:</label>
                                <textarea 
                                  rows={2}
                                  required
                                  value={newExpDesc}
                                  onChange={(e) => setNewExpDesc(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                                  placeholder="صف التحدي أو الموقف التعليمي الذي واجهته بالفصول..."
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-350 block font-bold">الأثر المتحقق مع الطلاب:</label>
                                <textarea 
                                  rows={2}
                                  required
                                  value={newExpImpact}
                                  onChange={(e) => setNewExpImpact(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                                  placeholder="ما التغيير السلوكي أو التحصيلي الذي تم قياسه؟..."
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-350 block font-bold">كيف تم تطبيق التعاون؟</label>
                                <textarea 
                                  rows={2}
                                  required
                                  value={newExpCollaboration}
                                  onChange={(e) => setNewExpCollaboration(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 text-right focus:outline-none focus:border-cyan-500 font-sans resize-none"
                                  placeholder="..."
                                />
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] text-slate-355 font-bold block">توثيق مقطع الفيديو:</span>
                                  <label className="text-[8px] bg-cyan-950/40 hover:bg-cyan-955 border border-cyan-500/20 px-1 py-0.5 rounded text-cyan-400 cursor-pointer">
                                    <span>{activeUploadField === 'new-vid' ? `رفع ${fieldUploadProgress}%` : 'رفع ملف'}</span>
                                    <input
                                      type="file"
                                      accept="video/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleFieldUploadReal('new-vid', file);
                                      }}
                                      disabled={activeUploadField !== null}
                                    />
                                  </label>
                                </div>
                                <input 
                                  type="text"
                                  value={newExpVideoUrl}
                                  onChange={(e) => setNewExpVideoUrl(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-[#00f0ff] text-right font-sans"
                                  placeholder="https://..."
                                />
                              </div>

                              <div className="space-y-1 font-sans">
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] text-slate-355 font-bold block">روابط الوثائق والملفات المرفقة (Documents):</span>
                                  <label className="text-[8px] bg-cyan-950/40 hover:bg-cyan-955 border border-cyan-500/20 px-1 py-0.5 rounded text-cyan-400 cursor-pointer">
                                    <span>{activeUploadField === 'new-doc' ? `رفع ${fieldUploadProgress}%` : 'رفع ملف'}</span>
                                    <input
                                      type="file"
                                      accept=".pdf,.doc,.docx,.xls,.xlsx"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleFieldUploadReal('new-doc', file);
                                      }}
                                      disabled={activeUploadField !== null}
                                    />
                                  </label>
                                </div>
                                <input 
                                  type="text"
                                  value={newExpDocUrl}
                                  onChange={(e) => setNewExpDocUrl(e.target.value)}
                                  className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-[#00f0ff] text-right font-sans"
                                  placeholder="https://..."
                                />
                              </div>

                              <button
                                type="submit"
                                disabled={activeUploadField !== null}
                                className={`w-full py-2 bg-[#4f46e5] font-extrabold text-[#ffffff] rounded-lg shadow-md tracking-wider font-sans hover:bg-[#4338ca] flex items-center justify-center gap-1.5 transition-all ${activeUploadField !== null ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                              >
                                <span>{activeUploadField !== null ? 'جاري رفع الملفات...' : 'تأكيد تسجيل الفكرة الإبداعية بالمعرض ✨'}</span>
                              </button>
                            </form>
                          </div>

                          {/* Museum Guidelines & Digital Credentials */}
                          <div className="lg:col-span-7 bg-[#02050f]/30 backdrop-blur-md rounded-xl p-5 border border-cyan-950/30 text-right space-y-4 flex flex-col justify-center">
                            <h4 className="text-sm font-black text-slate-100 font-sans">مبادئ الإلمام بالمتحف الرقمي لـ علّم لأجل قطر</h4>
                            <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
                              تمتلك علّم لأجل قطر إرثاً تربوياً استثنائياً يتكامل عبر الدفعات القيادية. يهدف هذا الرواق إلى إبراز الجسر العملي الذي يربط خطط الكفاءات النظرية بالتحول الفعلي داخل الفصول الدراسية بدولة قطر.
                            </p>

                            <div className="space-y-2 pt-1 font-sans">
                              <div className="flex gap-2 items-start justify-end">
                                <span className="text-xs text-slate-300 font-semibold">تسمح المنظومة للدفعات المتعاقبة بإنشاء معارض مماثلة في مساحتها الفرعية لإثراء التبادل المعرفي المفتوح.</span>
                                <span className="text-[#00f0ff] font-bold mt-1 text-[8.5px]">◆</span>
                              </div>
                              <div className="flex gap-2 items-start justify-end">
                                <span className="text-xs text-slate-300 font-semibold">يسهم توثيق الصور ومقاطع الفيديو في التحقق الحسي من حجم الأثر ونقله لكافة الشركاء والمدارس بنجاح وسهولة.</span>
                                <span className="text-[#00f0ff] font-bold mt-1 text-[8.5px]">◆</span>
                              </div>
                            </div>
                          </div>

                        </div>
                      )}
                    </div>

                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* FOOTER LUXURIOUS COMPASS WITH ARABIC SENTENCE */}
      <footer className="relative z-10 w-full max-w-xl mx-auto mt-20 px-4 text-center select-none">
        <div className="flex flex-col items-center gap-3">
          <div className="w-[1px] h-10 bg-gradient-to-down from-transparent via-[#00f0ff]/40 to-transparent animate-pulse" />
          
          <h2 className="text-sm md:text-base font-black tracking-widest text-[#00f0ff] animate-pulse font-sans">
            "بعض الآثار لا تُرى... لكنها تغيّر كل شيء."
          </h2>
          
          <p 
            onDoubleClick={() => {
              setPasscodeTarget('admin');
              setPasscodeInput('');
              setPasscodeError('');
              setShowPasscodeModal(true);
              if (isSoundEnabled) audioSynth.playDigitalUnlock();
            }}
            className="text-[8px] font-mono uppercase tracking-[0.3em] text-slate-600 mt-0.5 cursor-pointer hover:text-slate-400 transition-colors"
            title="..."
          >
            Teach For Qatar • Cohort 25 Command Hub
          </p>
        </div>
      </footer>

      {isAdmin && (
        <div className="w-full flex justify-center mt-6 mb-12 relative z-10 font-sans">
          <button
            onClick={() => {
              setActiveTab('scenarios');
              setScenarioSubSection('imprint');
              if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
            }}
            className="px-6 py-2 border-2 border-cyan-500/20 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/40 hover:text-white rounded-xl text-xs font-black shadow-lg transition-all duration-300 font-sans cursor-pointer tracking-wide"
          >
            [ تعديل محتوى أثرنا ]
          </button>
        </div>
      )}

      {/* 5. DYNAMIC CINEMATIC PRESENTER CABINET / FIXED BOTTOM CONTROL CONTAINER */}
      {activeTab === 'cohort' && (
        <>
          {/* Hidden toggle keyhole trigger (subtle float in the bottom right corner) */}
          <div className="fixed bottom-2.5 right-2.5 z-55 select-none">
            <button
              onClick={() => {
                setIsPresenterDrawerVisible(!isPresenterDrawerVisible);
                if (isSoundEnabled) audioSynth.playDigitalUnlock();
              }}
              className="p-1 px-2.5 bg-[#020510]/95 border border-cyan-800/35 rounded text-[9.5px] font-mono text-cyan-400 hover:text-white transition-all opacity-20 hover:opacity-100 flex items-center gap-1.5 cursor-pointer shadow-lg"
              title="Toggle Presenter Desk Visibility"
            >
              <Settings size={10} className={isPresenterDrawerVisible ? "animate-spin" : ""} />
              <span>{isPresenterDrawerVisible ? "HIDE MOD PANEL" : "MOD PANEL"}</span>
            </button>
          </div>

          {isPresenterDrawerVisible && (
            <motion.div
              layout
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              className={`fixed bottom-0 inset-x-0 z-45 bg-[#030612]/98 border-t border-cyan-500/30 text-slate-100 font-sans shadow-[0_-8px_30px_rgba(0,0,0,0.92)] transition-all overflow-hidden ${
                isPresenterDrawerExpanded ? 'max-h-[360px]' : 'max-h-[44px]'
              }`}
            >
              {/* Slender status bar shown persistently on drawer bottom */}
              <div className="bg-[#02040b] px-4 py-2 flex items-center justify-between border-b border-cyan-950/40 relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                  </span>
                  <span className="text-[10px] font-sans font-black text-cyan-400 uppercase tracking-widest font-extrabold">
                    غرفة تحكم قادة الأثر
                  </span>
                  <span className="hidden md:inline text-[9px] text-slate-500 font-mono">
                    Active Scenarios: {Object.values(activeScenarios).filter(Boolean).length}/6 • Merged: {state?.isMerged ? "TRUE" : "FALSE"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPresenterDrawerExpanded(!isPresenterDrawerExpanded)}
                    className="px-2.5 py-1 text-[9px] font-bold font-mono tracking-wider bg-cyan-950/30 border border-cyan-500/20 text-cyan-300 rounded hover:bg-cyan-900/40 transition-all cursor-pointer uppercase flex items-center gap-1"
                  >
                    {isPresenterDrawerExpanded ? <Minimize2 size={10} /> : <Maximize2 size={10} />}
                    <span>{isPresenterDrawerExpanded ? "Collapse" : "Expand Panel"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsPresenterDrawerVisible(false);
                      if (isSoundEnabled) audioSynth.playDigitalUnlock();
                    }}
                    className="px-2 py-1 text-[9px] font-bold font-mono tracking-wider bg-red-950/20 border border-red-500/15 text-red-400 rounded hover:bg-red-900/30 transition-all cursor-pointer font-bold"
                  >
                    Hide Panel
                  </button>
                </div>
              </div>

              {/* Substantive Expanded Management Core Panel */}
              {isPresenterDrawerExpanded && (
                <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-5 bg-[#030612] text-right max-h-[300px] overflow-y-auto">
                  
                  {/* Column 1: Active scenarios selection toggles */}
                  <div className="md:col-span-5 bg-[#010309]/85 border border-cyan-950/60 p-3 rounded-xl space-y-2.5">
                    <div className="border-b border-cyan-950 pb-1.5 flex justify-between items-center">
                      <span className="text-[9px] font-mono text-slate-500">TOGGLE SCENARIOS 1-6</span>
                      <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-wider font-mono font-extrabold">
                        Scenario Control (تفعيل السيناريوهات)
                      </h4>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((id) => {
                        const isActive = activeScenarios[id];
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleScenarioActivation(id)}
                            className={`p-2 rounded border flex flex-col items-center justify-center transition-all cursor-pointer font-sans ${
                              isActive 
                                ? 'bg-cyan-950/20 border-cyan-500/40 text-cyan-300' 
                                : 'bg-[#010206] border-slate-900 text-slate-600 hover:border-slate-800'
                            }`}
                          >
                            <span className="text-[9px] font-mono font-bold">SCENARIO {id}</span>
                            <span className="text-[10px] font-bold mt-1">
                              {isActive ? "✓ نشِط" : "✗ مُعطّل"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[8.5px] text-slate-500 leading-relaxed font-sans">
                      * السيناريو المعطل سيتم حجبه من بوابة تصويت الأعضاء لتسهيل ميسّر الورشة.
                    </p>
                  </div>

                  {/* Column 2: Scenario and group assignment mappings dropdown editable tool */}
                  <div className="md:col-span-7 bg-[#010309]/85 border border-cyan-950/60 p-3 rounded-xl space-y-2.5">
                    <div className="border-b border-cyan-950 pb-1.5 flex justify-between items-center">
                      <span className="text-[9px] font-mono text-slate-500">ASSIGN SCENARIOS TO GROUPS</span>
                      <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-wider font-mono font-extrabold">
                        Scenario Assignment (تعديل إسناد المجموعات)
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pb-1 text-right">
                      {[1, 2, 3, 4, 5, 6].map((gId) => {
                        const assignedSId = groupScenarioMap[gId];
                        return (
                          <div key={gId} className="space-y-1">
                            <label className="text-[9.5px] font-bold text-slate-400 block font-sans">
                              المجموعة {gId} (G{gId}):
                            </label>
                            <select
                              value={assignedSId}
                              onChange={(e) => updateGroupScenarioMapping(gId, parseInt(e.target.value, 10))}
                              className="w-full bg-[#02040b] border border-cyan-950 p-1 text-[10px] rounded text-slate-300 focus:outline-none focus:border-cyan-500 text-right font-sans"
                            >
                              {state?.scenarios.map((s) => (
                                <option key={s.id} value={s.id} className="text-right">
                                  {s.title.substring(0, 18)}...
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex gap-2 items-center justify-between pt-1 border-t border-cyan-950">
                      <span className="text-[8.5px] text-slate-500">
                        * حرية الإرساء: يمكنك ربط أي مجموعة بأي سيناريو تريده.
                      </span>
                      
                      {/* Quick System Actions */}
                      <div className="flex gap-1.5 flex-wrap">
                        {(!state?.timerStartTimestamp || state?.isReset) && (
                          <button
                            onClick={handleStartMissionTimer}
                            className="px-2.5 py-1 bg-gradient-to-r from-emerald-600 to-teal-600 font-extrabold text-[9px] text-white rounded hover:opacity-95 cursor-pointer font-sans"
                          >
                            بدء المهمة (START)
                          </button>
                        )}
                        {activeUnlocks >= 6 && !state?.isMerged && (
                          <button
                            onClick={handleGrandMerge}
                            className="px-2.5 py-1 bg-gradient-to-r from-cyan-600 to-indigo-600 font-extrabold text-[9px] text-white rounded hover:opacity-90 cursor-pointer"
                          >
                            MERGE DATA
                          </button>
                        )}
                        <button
                          onClick={handleResetCore}
                          className="px-2 py-1 bg-red-950/20 border border-red-500/25 text-[9px] text-red-400 rounded font-mono hover:bg-red-950/40 cursor-pointer"
                        >
                          RESET SYSTEM
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </motion.div>
          )}
        </>
      )}

      {/* Secret Admin Passcode Modal */}
      <AnimatePresence>
        {showSecretAdminModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md text-right font-sans"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#040815] border border-cyan-500/30 p-6 md:p-8 rounded-2xl w-full max-w-sm shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center border-b border-cyan-950 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSecretAdminModal(false);
                    setSecretAdminPassword('');
                    setSecretAdminError('');
                  }}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
                <div className="text-right">
                  <h3 className="text-sm font-black text-[#00f0ff] font-sans tracking-wide">
                    كلمة مرور المشرف
                  </h3>
                  <span className="text-[9px] text-slate-500 block font-mono">Master Administrator Verification</span>
                </div>
              </div>

              <form onSubmit={handleSecretPasswordSubmit} className="space-y-4 text-right">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block font-bold font-sans">
                    الرمز السري الخاص بالمشرف:
                  </label>
                  <input
                    type="password"
                    value={secretAdminPassword}
                    onChange={(e) => {
                      setSecretAdminPassword(e.target.value);
                      setSecretAdminError('');
                    }}
                    placeholder="أدخل الرمز الإداري"
                    autoFocus
                    className="w-full bg-[#02040b] border border-cyan-950/60 focus:border-cyan-500 p-3 text-center text-xs text-white rounded-lg focus:outline-none font-sans"
                  />
                </div>

                {secretAdminError && (
                  <p className="text-xs text-red-500 font-extrabold text-center py-1">
                    ⚠️ {secretAdminError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-pink-500/10 via-red-500/10 via-purple-600/10 to-orange-500/10 text-[#f49272] border border-[#f49272]/30 shadow-[0_0_15px_rgba(244,146,114,0.3)] hover:border-[#f49272]/50 hover:shadow-[0_0_20px_rgba(244,146,114,0.45)] transition-all cursor-pointer text-xs font-extrabold rounded-lg tracking-wider"
                >
                  تأكيد الدخول المشرف
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Passcode Modal Triggered by Footer Double Click */}
      <AnimatePresence>
        {showPasscodeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md text-right font-sans"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#040815] border border-cyan-500/30 p-6 md:p-8 rounded-2xl w-full max-w-sm shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center border-b border-cyan-950 pb-2">
                <button
                  onClick={() => {
                    setShowPasscodeModal(false);
                    setPasscodeInput('');
                    setPasscodeError('');
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
                <h3 className="text-xs font-black text-slate-100 font-sans tracking-wide">
                  {passcodeTarget === 'admin-legacy' ? (
                    <div className="text-right">
                      <div className="text-sm font-black text-[#00f0ff]">لوحة إدارة أثرنا</div>
                      <div className="text-[10px] text-slate-400 font-mono">Admin Access</div>
                    </div>
                  ) : (
                    "MASTER CONTROLLER LOGIN"
                  )}
                </h3>
              </div>

              {/* Tab Selector inside the Modal */}
              <div className="flex bg-[#02040c] p-1 rounded-lg border border-cyan-950 gap-1 font-sans">
                <button
                  type="button"
                  onClick={() => setIsFirebaseLogin(false)}
                  className={`flex-1 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${!isFirebaseLogin ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-slate-400 hover:text-white"}`}
                >
                  رمز الدخول (Passcode)
                </button>
                <button
                  type="button"
                  onClick={() => setIsFirebaseLogin(true)}
                  className={`flex-1 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${isFirebaseLogin ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-slate-400 hover:text-white"}`}
                >
                  التحقق السحابي (Firebase)
                </button>
              </div>

              <div className="space-y-3 font-sans">
                {!isFirebaseLogin ? (
                  <>
                    {passcodeTarget !== 'admin-legacy' && (
                      <p className="text-[11px] text-slate-400">يرجى إدخال كلمة مرور التخويل للتحقق من هوية منسق الكوكبة:</p>
                    )}
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handlePasscodeSubmit();
                      }}
                      autoFocus
                      className="w-full bg-[#02040c] border border-cyan-950 p-2.5 text-xs rounded text-center text-cyan-300 font-mono tracking-widest focus:outline-none focus:border-[#00f0ff]"
                      placeholder="••••••••"
                    />
                  </>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); handleFirebaseLogin(); }} className="space-y-3 text-right">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-400 font-bold block">البريد الإلكتروني للمسؤول:</label>
                      <input
                        type="email"
                        dir="ltr"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-cyan-300 focus:outline-none focus:border-[#00f0ff] text-left font-mono"
                        placeholder="admin@tfq.qa"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-400 font-bold block">كلمة المرور الأمنية:</label>
                      <input
                        type="password"
                        dir="ltr"
                        value={adminPasswordInput}
                        onChange={(e) => setAdminPasswordInput(e.target.value)}
                        className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-cyan-300 focus:outline-none focus:border-[#00f0ff] text-left font-mono"
                        placeholder="••••••••"
                      />
                    </div>
                  </form>
                )}
                
                {passcodeError && (
                  <p className="text-[10px] text-red-500 font-bold">{passcodeError}</p>
                )}

                <button
                  onClick={() => {
                    if (isFirebaseLogin) {
                      handleFirebaseLogin();
                    } else {
                      handlePasscodeSubmit();
                    }
                  }}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 font-extrabold text-[#ffffff] rounded-lg text-xs hover:from-cyan-500 hover:to-indigo-500 tracking-wider transition-all cursor-pointer"
                >
                  {isFirebaseLogin ? "سحب والتحقق • Auth" : (passcodeTarget === 'admin-legacy' ? 'دخول • Login' : 'تأصيل التخويل')}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Story Details Modal according to Task #3 */}
      <AnimatePresence>
        {selectedExperienceDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedExperienceDetails(null)}
            className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md text-right font-sans"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: -20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#030612]/95 border border-[#00f0ff]/30 p-6 md:p-8 rounded-2xl w-full max-w-2xl shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex justify-between items-center border-b border-cyan-950/60 pb-3 mb-5 flex-row-reverse">
                <button
                  type="button"
                  onClick={() => setSelectedExperienceDetails(null)}
                  className="text-slate-400 hover:text-[#00f0ff] p-1 text-xs bg-[#00f0ff]/5 hover:bg-[#00f0ff]/10 rounded border border-cyan-950/30 px-2.5 py-1 transition-all cursor-pointer font-sans"
                >
                  ✕ إغلاق التفاصيل
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-cyan-950/80 border border-cyan-500/35 px-2 py-0.5 rounded text-cyan-400 font-extrabold uppercase">
                    أثرنا • تفاصيل التجربة والسيناريو
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                {/* Media Showcase */}
                {selectedExperienceDetails.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-cyan-950/40 bg-slate-950 relative h-64 md:h-80 shadow-inner">
                    <img
                      src={selectedExperienceDetails.imageUrl}
                      alt={selectedExperienceDetails.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute top-3 right-3 bg-slate-950/90 border border-cyan-500/20 px-3 py-1 rounded text-xs font-bold text-cyan-400 z-10 shadow-lg">
                      {selectedExperienceDetails.cohort}
                    </div>
                  </div>
                )}

                {/* Title and Author Metadata */}
                <div className="border-r-4 border-amber-500 pr-3.5 space-y-1 text-right">
                  <h4 className="text-lg md:text-xl font-black text-slate-100 leading-snug">
                    {selectedExperienceDetails.title}
                  </h4>
                  <div className="flex items-center gap-2 justify-end text-xs text-slate-400 font-semibold text-right">
                    <span className="text-slate-500 font-mono text-[10px]">{selectedExperienceDetails.role || "منتسب"}</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-[#00f0ff] font-sans font-bold">{selectedExperienceDetails.author}</span>
                    <span className="text-slate-600">|</span>
                    <span>بصمة أثر المعلم:</span>
                  </div>
                </div>

                {/* Body details strictly according to Task #3 */}
                <div className="space-y-4 pt-1 text-right leading-relaxed font-sans mt-2" dir="rtl">
                  {/* الموقف كامل */}
                  <div className="space-y-1 bg-[#010309]/80 border border-slate-950/30 p-4 rounded-xl text-right">
                    <span className="text-xs font-bold text-cyan-400 block border-b border-cyan-950/40 pb-1.5 mb-2" dir="rtl">
                      ⊞ الموقف والمسار القيادي الميداني كاملاً:
                    </span>
                    <p className="text-xs md:text-sm text-slate-350 font-semibold leading-relaxed whitespace-pre-line text-right" dir="rtl">
                      {selectedExperienceDetails.description}
                    </p>
                  </div>

                  {/* الأثر كامل */}
                  {selectedExperienceDetails.impact && (
                    <div className="space-y-1 bg-[#10b981]/5 border border-[#10b981]/15 p-4 rounded-xl text-right">
                      <span className="text-xs font-bold text-emerald-400 block border-b border-emerald-950/40 pb-1.5 mb-2" dir="rtl">
                        ⊞ الأثر التربوي المتحقق بالفصول والطلاب كاملاً:
                      </span>
                      <p className="text-xs md:text-sm text-slate-350 font-semibold leading-relaxed whitespace-pre-line text-right" dir="rtl">
                        {selectedExperienceDetails.impact}
                      </p>
                    </div>
                  )}

                  {/* التعاون كامل */}
                  {selectedExperienceDetails.collaboration && (
                    <div className="space-y-1 bg-[#6366f1]/5 border border-[#6366f1]/15 p-4 rounded-xl text-right">
                      <span className="text-xs font-bold text-indigo-400 block border-b border-indigo-950/40 pb-1.5 mb-2" dir="rtl">
                        ⊞ كيف تم تطبيق التعاون بالكامل؟
                      </span>
                      <p className="text-xs md:text-sm text-slate-350 font-semibold leading-relaxed whitespace-pre-line text-right" dir="rtl">
                        {selectedExperienceDetails.collaboration}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Import Confirmation & Record Preview Modal */}
      <AnimatePresence>
        {showImportConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md text-right font-sans"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: -15 }}
              className="bg-[#030611] border border-cyan-500/40 p-6 md:p-8 rounded-2xl w-full max-w-md shadow-[0_0_50px_rgba(6,182,212,0.2)] flex flex-col max-h-[85vh]"
            >
              <div className="flex justify-between items-center border-b border-cyan-950 pb-3.5 mb-4 flex-row-reverse">
                <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <span>تم استخراج السجلات بنجاح</span>
                  <Layers size={16} className="text-cyan-400" />
                </h3>
                <button
                  type="button"
                  onClick={() => setShowImportConfirmation(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto pr-1 text-right">
                <div className="bg-cyan-950/20 border border-cyan-500/20 p-4 rounded-xl space-y-1.5 font-sans">
                  <span className="text-xs text-cyan-400 font-bold block uppercase">تحليل محتويات ملف الأثر:</span>
                  <p className="text-sm font-bold text-slate-100">
                    تم استخراج عدد <span className="text-cyan-400 font-black font-mono text-base">{extractedRecords.length}</span> سجلات من تفاصيل أثر المنتسبين.
                  </p>
                </div>

                <div className="space-y-2 font-sans">
                  <span className="text-xs text-slate-400 font-bold block">عناوين بطاقات الأثر التي تم استخراجها:</span>
                  <div className="max-h-48 overflow-y-auto border border-slate-900 bg-slate-950/60 p-3 rounded-lg space-y-2">
                    {extractedRecords.map((rec, i) => (
                      <div key={i} className="text-xs text-slate-300 font-bold flex items-center justify-end gap-2 pr-1 border-r border-cyan-500/20">
                        <span>{rec.title}</span>
                        <span className="text-slate-600 font-mono">[{i + 1}]</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-cyan-950/40 mt-4">
                <button
                  onClick={() => {
                    setCustomScenarios(extractedRecords);
                    setImportReport({
                      count: extractedRecords.length,
                      names: extractedRecords.map(r => r.title),
                      source: "ملف محلي تم تحميله بصيغة JSON"
                    });
                    setShowImportConfirmation(false);
                    showDebugMessage(
                      `تم تحميل واستيراد ${extractedRecords.length} بطاقات أثر بنجاح!`,
                      "Successfully imported affiliate impact stories!",
                      "success"
                    );
                    if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
                  }}
                  className="flex-1 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer text-center"
                >
                  استبدال البطاقات بالكامل وعرضها الآن
                </button>
                <button
                  onClick={() => setShowImportConfirmation(false)}
                  className="px-4 py-2.5 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
                >
                  إلغاء الاستيراد
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Experience Editor Admin Modal */}
      <AnimatePresence>
        {showAdminModal && editingExperience && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md text-right font-sans"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: -20 }}
              className="bg-[#040815] border border-cyan-500/40 p-6 md:p-8 rounded-2xl w-full max-w-lg shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center border-b border-cyan-950 pb-3 mb-4">
                <button
                  onClick={() => {
                    setShowAdminModal(false);
                    setEditingExperience(null);
                  }}
                  className="text-slate-400 hover:text-white p-1"
                >
                  ✕
                </button>
                <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <span>تعديل المبادرة والموقف التربوي</span>
                  <Edit3 size={16} className="text-[#00f0ff]" />
                </h3>
              </div>

              <form 
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const isNew = editingExperience.id === 0;
                    const endpoint = isNew ? '/api/experiences/add' : '/api/experiences/update';
                    const payload = {
                      id: editingExperience.id,
                      title: editExpTitle,
                      author: editExpAuthor,
                      role: editExpRole,
                      description: editExpDesc,
                      cohort: editExpCohort,
                      impact: editExpImpact,
                      collaboration: editExpCollaboration,
                      imageUrl: editExpImageUrl,
                      videoUrl: editExpVideoUrl,
                      docUrl: editExpDocUrl
                    };
                    const res = await fetch(endpoint, {
                      method: 'POST',
                      headers: {'Content-Type': 'application/json'},
                      body: JSON.stringify(payload)
                    });
                    if (res.ok) {
                      setShowAdminModal(false);
                      setEditingExperience(null);
                      if (isSoundEnabled) audioSynth.playNeuralNetworkPulse();
                      fetchState();
                      triggerSaveConfirmation();
                    } else {
                      const errData = await res.json().catch(() => ({}));
                      const errMsg = errData.error || 'Unknown server error';
                      console.error("Experience modal save failed response:", errData);
                      showDebugMessage(`فشل في حفظ التعديلات: ${errMsg}`, `Failed to save changes: ${errMsg}`, 'error');
                    }
                  } catch (err: any) {
                    console.error("Experience modal save client error:", err);
                    showDebugMessage(`فشل في حفظ التعديلات: ${err.message || err}`, `Failed to save changes: ${err.message || err}`, 'error');
                  }
                }} 
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">عنوان المبادرة:</label>
                    <input
                      type="text"
                      required
                      value={editExpTitle}
                      onChange={(e) => setEditExpTitle(e.target.value)}
                      className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">اسم صاحب الأثر (المعلم):</label>
                    <input
                      type="text"
                      required
                      value={editExpAuthor}
                      onChange={(e) => setEditExpAuthor(e.target.value)}
                      className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">الصفة والصف الدراسي والمادة:</label>
                    <input
                      type="text"
                      required
                      value={editExpRole}
                      onChange={(e) => setEditExpRole(e.target.value)}
                      className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                      placeholder="مثال: معلم لغة عربية - الصف الثامن"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">المنتسبين الدفعة (Cohort):</label>
                    <select
                      value={editExpCohort}
                      onChange={(e) => setEditExpCohort(e.target.value)}
                      className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                    >
                      {isAdmin && <option value="دفعة 25">دفعة 25</option>}
                      <option value="دفعة 26">دفعة 26 (القادمة)</option>
                      <option value="دفعة 27">دفعة 27</option>
                      <option value="دفعة 28">دفعة 28</option>
                      <option value="خريجي دفعة 24">دفعة ٢٤ (خريج)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold">الموقف الميداني الحقيقي:</label>
                  <textarea
                    rows={3}
                    required
                    value={editExpDesc}
                    onChange={(e) => setEditExpDesc(e.target.value)}
                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold">الأثر المتحقق بالفصول والطلاب:</label>
                  <textarea
                    rows={2}
                    value={editExpImpact}
                    onChange={(e) => setEditExpImpact(e.target.value)}
                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold">كيف تم تطبيق التعاون؟</label>
                  <textarea
                    rows={2}
                    value={editExpCollaboration}
                    onChange={(e) => setEditExpCollaboration(e.target.value)}
                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-220 focus:outline-none focus:border-cyan-500 text-right font-sans"
                  />
                </div>

                <div className="space-y-1 font-sans">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-bold">رابط مقطع الفيديو:</span>
                    <label className="text-[9px] bg-cyan-950/40 hover:bg-cyan-950 border border-cyan-500/30 px-1.5 py-0.5 rounded text-cyan-400 cursor-pointer flex items-center gap-1">
                      <Upload size={8} />
                      <span>{activeUploadField === 'edit-vid' ? `جاري الرفع ${fieldUploadProgress}%` : 'رفع فيديو'}</span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFieldUploadReal('edit-vid', file);
                        }}
                        disabled={activeUploadField !== null}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editExpVideoUrl}
                    onChange={(e) => setEditExpVideoUrl(e.target.value)}
                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-none focus:border-cyan-500 text-right font-sans"
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-1 font-sans">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-bold">روابط الوثائق والملفات المرفقة (Documents):</span>
                    <label className="text-[9px] bg-cyan-950/40 hover:bg-cyan-950 border border-cyan-500/30 px-1.5 py-0.5 rounded text-cyan-400 cursor-pointer flex items-center gap-1">
                      <Upload size={8} />
                      <span>{activeUploadField === 'edit-doc' ? `جاري الرفع ${fieldUploadProgress}%` : 'رفع وثيقة'}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFieldUploadReal('edit-doc', file);
                        }}
                        disabled={activeUploadField !== null}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editExpDocUrl}
                    onChange={(e) => setEditExpDocUrl(e.target.value)}
                    className="w-full bg-[#02040c] border border-cyan-950 p-2 text-xs rounded text-slate-200 focus:outline-none focus:border-cyan-500 text-right font-sans"
                    placeholder="https://..."
                  />
                </div>

                <div className="flex gap-2 pt-4 border-t border-cyan-950">
                  <button
                    type="submit"
                    disabled={activeUploadField !== null}
                    className={`flex-1 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all shadow-lg ${activeUploadField !== null ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {activeUploadField !== null ? 'جاري رفع الملفات...' : 'تثبيت التحديثات'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminModal(false);
                      setEditingExperience(null);
                    }}
                    className="flex-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold text-xs py-2.5 rounded-xl transition-all"
                  >
                    إلغاء التعديل
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic Final Reveal Holographic Glass Panel Overlay */}
      <AnimatePresence>
        {showFinalHologramReveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010206]/92 backdrop-blur-md select-none text-right font-sans"
          >
            {/* Direct style injection for custom animations */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes pulseHoloRing {
                0% { transform: scale(0.4); opacity: 0.05; }
                50% { opacity: 0.45; }
                100% { transform: scale(1.6); opacity: 0; }
              }
              @keyframes scanlineAnim {
                0% { top: -10%; }
                100% { top: 110%; }
              }
            ` }} />

            {/* Glowing Backdrop Concentric Rings (Synchronization Pulse) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
              <div className="w-[120vw] h-[120vw] max-w-[900px] max-h-[900px] rounded-full border border-cyan-500/35 absolute animate-[pulseHoloRing_4s_linear_infinite]" style={{ animationDelay: '0s' }} />
              <div className="w-[120vw] h-[120vw] max-w-[900px] max-h-[900px] rounded-full border border-indigo-505/20 absolute animate-[pulseHoloRing_4s_linear_infinite]" style={{ animationDelay: '1.3s' }} />
              <div className="w-[120vw] h-[120vw] max-w-[900px] max-h-[900px] rounded-full border border-violet-505/20 absolute animate-[pulseHoloRing_4s_linear_infinite]" style={{ animationDelay: '2.6s' }} />
              
              {/* Extra gold pulse on final message alignment */}
              {isFinalRevealPulseActive && (
                <>
                  <div className="w-[120vw] h-[120vw] max-w-[920px] max-h-[920px] rounded-full border-2 border-yellow-500/40 absolute animate-[pulseHoloRing_2.5s_linear_infinite]" style={{ animationDelay: '0.4s' }} />
                  <div className="w-[120vw] h-[120vw] max-w-[920px] max-h-[920px] rounded-full border-2 border-amber-500/35 absolute animate-[pulseHoloRing_2.5s_linear_infinite]" style={{ animationDelay: '1.6s' }} />
                </>
              )}
            </div>

            {/* Float Particles Overlay (Particle Effect) */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-80">
              {Array.from({ length: 18 }).map((_, i) => {
                const sizeVal = 6 + (i % 3) * 5;
                const durationVal = 8 + (i % 4) * 4;
                const leftPos = `${5 + (i * 5.3) % 90}%`;
                return (
                  <motion.div
                    key={i}
                    className="absolute rounded-full bg-cyan-400/20"
                    style={{
                      left: leftPos,
                      bottom: '-5%',
                      width: `${sizeVal}px`,
                      height: `${sizeVal}px`,
                      filter: 'blur(1px)'
                    }}
                    animate={{
                      y: ['-5vh', '-110vh'],
                      x: [0, (i % 2 === 0 ? 30 : -30), 0],
                      opacity: [0, 0.6, 0]
                    }}
                    transition={{
                      duration: durationVal,
                      delay: -(i * 0.7),
                      repeat: Infinity,
                      ease: 'easeInOut'
                    }}
                  />
                );
              })}
            </div>

            {/* Large Futuristic Holographic Glass Panel with Neon Cyan and Gold brackets/border */}
            <motion.div
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: -20 }}
              transition={{ type: 'spring', stiffness: 90, damping: 22 }}
              className="relative max-w-5xl w-full p-10 md:p-16 md:py-20 bg-[#02050f]/95 border-2 border-cyan-500/30 rounded-3xl shadow-[0_0_60px_rgba(0,240,255,0.18),0_0_30px_rgba(234,179,8,0.12)] backdrop-blur-3xl flex flex-col justify-center items-center overflow-hidden z-20"
            >
              {/* Futuristic scanning laser (Scanline) */}
              <div className="absolute left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-cyan-450 to-transparent opacity-40 shadow-[0_0_15px_#00f0ff] top-0 pointer-events-none animate-[scanlineAnim_5s_linear_infinite]" />

              {/* Cyan & Gold Neon Corner Brackets (High Contrast, Projector Friendly) */}
              <div className="absolute top-0 right-0 w-14 h-14 border-t-4 border-r-4 border-yellow-500 opacity-95 rounded-tr-3xl shadow-[0_0_20px_rgba(234,179,8,0.6)]" />
              <div className="absolute top-0 left-0 w-14 h-14 border-t-4 border-l-4 border-cyan-400 opacity-95 rounded-tl-3xl shadow-[0_0_20px_rgba(6,182,212,0.6)]" />
              <div className="absolute bottom-0 right-0 w-14 h-14 border-b-4 border-r-4 border-cyan-400 opacity-95 rounded-br-3xl shadow-[0_0_20px_rgba(6,182,212,0.6)]" />
              <div className="absolute bottom-0 left-0 w-14 h-14 border-b-4 border-l-4 border-yellow-500 opacity-95 rounded-bl-3xl shadow-[0_0_20px_rgba(234,179,8,0.6)]" />

              {/* Telemetry markers / System Headers */}
              <div className="absolute top-5 text-center w-full flex justify-center items-center gap-2 px-6 pointer-events-none select-none">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-[12px] font-mono tracking-[0.3em] font-black text-cyan-400/90 [text-shadow:0_0_8px_rgba(6,182,212,0.6)]">
                  [ COHORT 25 CLIMAX ALIGNMENT ENGINE ]
                </span>
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
              </div>

              {/* Exact Arabic Text Lines Animating One-by-One with Massive Typography */}
              <div className="w-full min-h-[180px] md:min-h-[240px] flex items-center justify-center my-6 py-4 px-2">
                <AnimatePresence mode="wait">
                  {(() => {
                    const revealTextsList = [
                      "تم تحليل جميع الاستجابات...",
                      "تم اكتشاف الرابط المشترك...",
                      "رغم اختلاف المواقف...",
                      "ورغم اختلاف التحديات...",
                      "توصلت جميع المجموعات إلى النتيجة نفسها.",
                      "لكن الحقيقة لا تكمن في النتيجة...",
                      "بل في الرحلة التي قادت إليها.",
                      "والآن...",
                      "لنعد إلى البداية...",
                      "ولنكشف القصص التي أوصلتنا إلى هذه النتيجة."
                    ];
                    
                    const text = revealTextsList[activeRevealLineIndex] || '';
                    const isHighlight = text.includes("الحقيقة لا تكمن") || text.includes("بل في الرحلة") || text.includes("النتيجة نفسها");
                    
                    if (activeRevealLineIndex >= 0 && activeRevealLineIndex < revealTextsList.length) {
                      return (
                        <motion.p
                          key={activeRevealLineIndex}
                          initial={{ opacity: 0, y: 15, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -15, scale: 0.96 }}
                          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                          className={`font-black font-sans text-center px-4 leading-relaxed tracking-wide select-none ${
                            isHighlight
                              ? 'text-yellow-400 text-3xl sm:text-4xl md:text-5xl lg:text-6xl'
                              : 'text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl'
                          }`}
                          style={{
                            textShadow: isHighlight 
                              ? '0 0 25px rgba(234, 179, 8, 0.7), 0 0 50px rgba(234, 179, 8, 0.4)' 
                              : '0 0 20px rgba(255, 255, 255, 0.5), 0 0 40px rgba(255, 255, 255, 0.2)'
                          }}
                          dir="rtl"
                        >
                          {text}
                        </motion.p>
                      );
                    }
                    return null;
                  })()}
                </AnimatePresence>
              </div>

              {/* Exit Controls - Fades in dynamically after the final sentence is fully achieved */}
              {activeRevealLineIndex === 9 && (
                <motion.button
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.5, duration: 1 }}
                  type="button"
                  onClick={() => {
                    setShowFinalHologramReveal(false);
                    if (isSoundEnabled) {
                      audioSynth.playDigitalUnlock();
                    }
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-950/90 to-indigo-950/90 hover:from-cyan-900 hover:to-indigo-900 border border-cyan-500/50 text-cyan-300 hover:text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.15)] flex items-center gap-2 tracking-widest"
                >
                  <span>العودة إلى غرفة التحكم • DISMISS INFOPANEL</span>
                </motion.button>
              )}

              {/* Closing footer design */}
              <div className="absolute bottom-5 text-center w-full select-none pointer-events-none opacity-50 z-10">
                <span className="text-[10px] font-mono tracking-[0.25em] text-cyan-400/85 font-bold">
                  TEACH FOR QATAR • TRANSMISSION COMPLETE • SECURED HOLOGRAM ACTIVE
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Success Confirmation Banner */}
      <AnimatePresence>
        {adminSaveSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -30 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center justify-center p-6 bg-[#030a1c] border border-emerald-500/40 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.3)] text-center font-sans max-w-sm pointer-events-auto"
          >
            <div className="w-12 h-12 rounded-full border border-emerald-500/30 flex items-center justify-center bg-emerald-950/20 text-emerald-400 mb-3 animate-pulse">
              <span className="text-xl">✓</span>
            </div>
            <h4 className="text-base font-black text-slate-100 mb-1 font-sans">تم حفظ التعديلات بنجاح</h4>
            <p className="text-xs text-emerald-300 font-mono tracking-wide">Changes Saved Successfully</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Upload/Save Debug Notification Banner */}
      <AnimatePresence>
        {imageDebugMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -30 }}
            className={`fixed top-24 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center justify-center p-6 bg-[#030a1c] border rounded-2xl shadow-2xl text-center font-sans max-w-sm pointer-events-auto ${
              imageDebugMsg.type === 'success' ? 'border-emerald-500/40 shadow-[0_0_50px_rgba(16,185,129,0.3)]' :
              imageDebugMsg.type === 'error' ? 'border-rose-500/40 shadow-[0_0_50px_rgba(244,63,94,0.3)]' :
              'border-[#00f0ff]/40 shadow-[0_0_50px_rgba(0,240,255,0.25)]'
            }`}
          >
            <div className={`w-12 h-12 rounded-full border flex items-center justify-center mb-3 ${
              imageDebugMsg.type === 'success' ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400' :
              imageDebugMsg.type === 'error' ? 'border-rose-500/30 bg-rose-950/20 text-rose-400' :
              'border-[#00f0ff]/30 bg-cyan-950/20 text-[#00f0ff]'
            }`}>
              <span className="text-xl">
                {imageDebugMsg.type === 'success' ? '✓' : imageDebugMsg.type === 'error' ? '✕' : 'ℹ'}
              </span>
            </div>
            <h4 className="text-base font-black text-slate-100 mb-1 font-sans">{imageDebugMsg.textAr}</h4>
            <p className="text-xs text-slate-400 font-mono tracking-wide">{imageDebugMsg.textEn}</p>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
