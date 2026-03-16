import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { Button } from "@/components/ui/button";
import { checkAccess } from "@/utils/accessControl";
import { teachChapter } from "@/services/aiTeachingEngine";
import DoubtBox from "@/components/DoubtBox";
import { 
  Loader2, ArrowLeft, BookOpen, Layers, Lightbulb, ListChecks, 
  HelpCircle, FileText, CheckCircle2, Star, Info, Play, 
  AlertCircle, Sparkles, BrainCircuit, Microscope, Globe
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getSelectedClass } from "@/utils/classSelection";
import { fetchPexelsImages, fetchWikimediaImages, fetchYouTubeVideos, fetchConceptImages } from "@/services/mediaSearch";
import { cleanText } from "@/services/textClean";
import { makeAsciiDiagram } from "@/services/visualFallback";

interface SubjectTheme {
  primary: string;
  bg: string;
  border: string;
  accent: string;
  icon: any;
}

const THEMES: Record<string, SubjectTheme> = {
  science: { primary: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", accent: "bg-emerald-600", icon: Microscope },
  mathematics: { primary: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200", accent: "bg-blue-600", icon: BrainCircuit },
  "social-science": { primary: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", accent: "bg-orange-600", icon: Globe },
  history: { primary: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", accent: "bg-amber-700", icon: BookOpen },
  geography: { primary: "text-cyan-700", bg: "bg-cyan-50", border: "border-cyan-200", accent: "bg-cyan-700", icon: Globe },
  default: { primary: "text-primary", bg: "bg-primary/5", border: "border-primary/20", accent: "bg-primary", icon: BookOpen }
};

export default function LessonPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState<any>(null);
  const [lang, setLang] = useState<string>(String(location.state?.language || "English"));

  useEffect(() => {
    if (!checkAccess()) return;

    if (!location.state || !location.state.chapter) {
      navigate("/dashboard");
      return;
    }

    const loadContent = async () => {
      setLoading(true);
      const { class: cls, subject, chapter } = location.state;
      const enforcedClass = String(getSelectedClass());
      if (String(cls) !== enforcedClass) {
        navigate("/dashboard");
        return;
      }

      try {
        const contentResp = await fetch(`/api/content/chapter?class=${cls}&subject=${subject}&chapter=${chapter}&lang=${encodeURIComponent(lang || "English")}`);
        if (contentResp.ok) {
          const data = await contentResp.json();
          const normalized = {
            chapter_title: data.chapter_title || String(chapter),
            chapter_hook: data.chapter_hook || "",
            chapter_intro: data.chapter_intro || "",
            sections: data.sections || [],
            study_tips: data.study_tips || [],
            explanations: data.explanations || []
          };
          try {
            const sectionImagesPromises = (normalized.sections || []).map((s: any) =>
              fetchPexelsImages(s.visual_search_query || `${subject} ${chapter} ${s.topic}`)
            );
            const [sectionImages, generalImages, wikiImages, videos] = await Promise.all([
              Promise.all(sectionImagesPromises),
              fetchPexelsImages(`${chapter} ${subject} educational study`),
              fetchWikimediaImages(`${subject} ${chapter} diagram`),
              fetchYouTubeVideos(`NCERT ${chapter} class ${cls} ${subject} explanation`)
            ]);
            const conceptImagesAll = await Promise.all((normalized.sections || []).map((s: any) =>
              fetchConceptImages(subject, chapter, s.topic || "")
            ));
            const sectionsEnriched = (normalized.sections || []).map((s: any, i: number) => {
              const image = (conceptImagesAll[i]?.[0]) || (sectionImages[i]?.[0]) || null;
              let content = cleanText(s.content || "");
              if (!image && (String(subject).toLowerCase().includes("science") || String(subject).toLowerCase().includes("geography"))) {
                const ascii = makeAsciiDiagram(subject, s.topic || "");
                if (ascii) {
                  content = `${content}\n\nDiagram:\n\`\`\`text\n${ascii}\n\`\`\``;
                }
              }
              return { ...s, content, image };
            });
            const enriched = {
              ...normalized,
              sections: sectionsEnriched,
              images: [...wikiImages, ...generalImages].slice(0, 6),
              videos: videos.slice(0, 3)
            };
            setLesson(enriched);
          } catch {
            setLesson(normalized);
          }
        } else {
          const result = await teachChapter(cls, subject, chapter, lang || "English");
          setLesson(result);
        }
      } catch (err) {
        console.error("Error loading AI lesson", err);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [location.state, lang, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col font-inter">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <PuruAvatar size="lg" state="thinking" message="STUDYING YOUR CHAPTER... 🧠" showBubble />
          <p className="mt-4 text-muted-foreground animate-pulse text-sm font-medium">I'm preparing a professional MasterClass for you. Just a few seconds...</p>
          <Loader2 className="h-8 w-8 animate-spin mt-6 text-primary" />
        </div>
      </div>
    );
  }

  if (!lesson || lesson.error) {
    return (
        <div className="min-h-screen bg-background flex flex-col font-inter">
            <Navbar />
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
                <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                <h2 className="text-2xl font-bold mb-4 font-montserrat">Oops! I couldn't load the lesson.</h2>
                <Button onClick={() => navigate("/dashboard")} className="rounded-full px-8">Go Back</Button>
            </div>
        </div>
    );
  }

  const { class: clsNum, subject: subId, chapter: chName } = location.state;
  const theme = THEMES[subId?.toLowerCase()] || THEMES.default;
  const ThemeIcon = theme.icon;

  const isDevanagari = ["Hindi", "Marathi", "Sanskrit"].includes(lang);

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 ${isDevanagari ? "font-devanagari" : "font-inter"}`}>
      <Navbar />
      
      {/* Subject Accent Bar */}
      <div className={`h-2 w-full ${theme.accent}`} />

      <div className="container py-8 max-w-5xl">
        <Button variant="ghost" className="mb-6 hover:bg-slate-200 transition-colors" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>

        {/* Header Section */}
        <div className={`mb-12 flex items-start gap-6 ${theme.bg} p-10 rounded-3xl border ${theme.border} shadow-sm relative overflow-hidden group`}>
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <ThemeIcon size={120} />
          </div>
          <PuruAvatar size="sm" state="speaking" />
          <div className="flex-1 relative z-10">
            <div className="flex items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${theme.accent} text-white`}>MasterClass</span>
                <span className="text-slate-400 text-xs font-bold">•</span>
                <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Interactive Video Learning</span>
                <span className="text-slate-400 text-xs font-bold">•</span>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="h-8 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Marathi</option>
                  <option>Urdu</option>
                  <option>Sanskrit</option>
                </select>
            </div>
            <h1 className="font-montserrat text-5xl font-black mt-1 leading-tight text-slate-900">{lesson.chapter_title || chName}</h1>
            <div className="flex items-center gap-4 mt-6">
                <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                    <ThemeIcon className={`h-4 w-4 ${theme.primary}`} />
                    <span className="text-sm font-bold capitalize">{subId}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full border border-slate-200 shadow-sm">
                    <Layers className="h-4 w-4 text-slate-500" />
                    <span className="text-sm font-bold">Class {clsNum}</span>
                </div>
            </div>
          </div>
        </div>

        {/* Story Hook Section */}
        {lesson.chapter_hook && (
            <section className="mb-16 relative">
                 <div className="absolute -left-4 top-10 bottom-10 w-2 bg-amber-400/30 rounded-full" />
                 <div className="bg-amber-50/50 p-12 rounded-[3.5rem] border border-amber-100 shadow-xl shadow-amber-50 relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 opacity-5 rotate-12">
                        <BookOpen size={200} />
                    </div>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 rounded-2xl bg-amber-400 text-white shadow-lg">
                            <Star className="h-6 w-6" />
                        </div>
                        <h2 className="text-2xl font-montserrat font-black text-amber-900 uppercase tracking-tight">Puru's Chapter Story</h2>
                    </div>
                    <div className="prose prose-amber max-w-none text-amber-950 font-medium text-xl leading-loose italic">
                        <ReactMarkdown>{lesson.chapter_hook}</ReactMarkdown>
                    </div>
                 </div>
            </section>
        )}

        {/* Introduction */}
        <section className="mb-16">
            <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 rounded-xl ${theme.bg} ${theme.primary}`}>
                    <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-4xl md:text-5xl font-montserrat font-black text-slate-800 tracking-tight text-gradient">Why this Chapter matters</h2>
            </div>
            <div className="prose prose-slate prose-lg md:prose-xl max-w-none bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 leading-relaxed font-open-sans">
                <ReactMarkdown>{lesson.chapter_intro}</ReactMarkdown>
            </div>
        </section>

        {/* Study Tips Box */}
        {lesson.study_tips && lesson.study_tips.length > 0 && (
            <section className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-6">
                {lesson.study_tips.map((tip: string, i: number) => (
                    <div key={i} className="bg-indigo-600 text-white p-8 rounded-[2.5rem] flex items-center gap-6 shadow-2xl shadow-indigo-200">
                        <div className="bg-white/20 p-4 rounded-2xl shrink-0">
                            <Lightbulb className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Study Tip #{i+1}</h4>
                            <p className="font-bold text-lg leading-snug">{tip}</p>
                        </div>
                    </div>
                ))}
            </section>
        )}

        {/* Topic-by-Topic Breakdown */}
        <section className="mb-20">
            <div className="flex items-center gap-3 mb-12">
                <div className={`p-2 rounded-xl ${theme.bg} ${theme.primary}`}>
                    <Layers className="h-8 w-8" />
                </div>
                <h2 className="text-4xl md:text-5xl font-montserrat font-black text-slate-800 tracking-tight">Step-by-Step Learning</h2>
            </div>
            <div className="space-y-16 md:space-y-24">
                {(lesson.sections || lesson.explanations)?.map((section: any, idx: number) => (
                    <div key={idx} className="relative group">
                        {/* Section Indicator */}
                        <div className="absolute -left-12 -top-6 text-8xl font-black text-slate-100 select-none group-hover:text-slate-200 transition-colors z-0">
                            0{idx + 1}
                        </div>
                        
                        <div className="relative z-10 bg-white p-12 rounded-[3rem] shadow-2xl shadow-slate-200/60 border border-slate-100">
                            <h3 className={`text-3xl font-montserrat font-black mb-8 ${theme.primary} flex items-center gap-4`}>
                                {section.topic || section.title}
                            </h3>
                            
                            <div className="prose prose-slate prose-lg md:prose-xl max-w-none mb-10 leading-loose text-slate-700 font-open-sans">
                                <ReactMarkdown>{section.content}</ReactMarkdown>
                            </div>

                            {/* Step by Step Process */}
                            {section.step_by_step && section.step_by_step.length > 0 && (
                                <div className="mb-10 space-y-4">
                                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <div className="h-1 w-8 bg-slate-200" /> The Step-by-Step Process
                                    </h4>
                                    {section.step_by_step.map((step: string, sidx: number) => (
                                        <div key={sidx} className="flex gap-6 items-start bg-slate-50 p-6 rounded-2xl border border-slate-100 hover:border-slate-300 transition-colors">
                                            <div className={`h-10 w-10 rounded-full ${theme.accent} text-white flex items-center justify-center font-black shrink-0 shadow-lg`}>
                                                {sidx + 1}
                                            </div>
                                            <p className="text-slate-700 font-bold text-lg mt-1">{step}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Section Image */}
                            {section.image && (
                                <div className="mb-10 rounded-[2.5rem] overflow-hidden border-[12px] border-slate-50 shadow-inner group">
                                    <img 
                                        src={section.image.url} 
                                        alt={section.image.alt || section.topic} 
                                        className="w-full h-auto max-h-[600px] object-cover hover:scale-105 transition-transform duration-1000" 
                                    />
                                    <div className="p-5 bg-slate-50 text-sm font-bold text-slate-500 flex items-center justify-center gap-2">
                                        <Info className="h-4 w-4" />
                                        <span>Interactive visual for {section.topic}</span>
                                    </div>
                                </div>
                            )}

                            {/* Micro Quiz */}
                            {section.micro_quiz && (
                                <div className="mb-10 bg-indigo-50 border-2 border-dashed border-indigo-200 p-8 rounded-[2.5rem] group/quiz transition-all hover:bg-indigo-100/50">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-indigo-600 text-white rounded-xl">
                                            <HelpCircle className="h-5 w-5" />
                                        </div>
                                        <h4 className="font-montserrat font-black text-indigo-900 uppercase tracking-widest text-xs">Puru Sir's Quick Check</h4>
                                    </div>
                                    <p className="text-xl font-bold text-slate-800 mb-6 leading-snug">
                                        "{section.micro_quiz.question}"
                                    </p>
                                    <Button variant="outline" className="rounded-full border-indigo-200 text-indigo-700 font-black hover:bg-indigo-600 hover:text-white transition-all group-hover/quiz:scale-105 shadow-sm" onClick={() => alert(`Correct Answer: ${section.micro_quiz.answer}`)}>
                                        Check Answer
                                    </Button>
                                </div>
                            )}

                            {/* Example */}
                            {section.example && (
                                <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 flex items-start gap-4 mb-8">
                                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                                        <Star className="h-5 w-5 fill-current" />
                                    </div>
                                    <div>
                                        <h4 className="font-montserrat font-black text-[10px] uppercase tracking-[0.2em] text-emerald-800 mb-2">Classroom Example</h4>
                                        <p className="text-emerald-950 italic font-bold text-lg md:text-xl leading-relaxed">"{section.example}"</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* Quick Recap */}
        {lesson.quick_recap && (
            <section className="mb-20 bg-slate-900 p-16 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
                <h2 className="text-4xl font-montserrat font-black mb-10 flex items-center gap-4">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" /> Quick Recap
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {lesson.quick_recap.map((point: string, i: number) => (
                        <div key={i} className="flex items-start gap-4 p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-colors">
                            <div className="h-8 w-8 rounded-2xl bg-emerald-400 text-slate-900 flex items-center justify-center font-black shrink-0">
                                {i + 1}
                            </div>
                            <span className="font-bold text-lg leading-snug">{point}</span>
                        </div>
                    ))}
                </div>
            </section>
        )}

        {/* Exam Preparation */}
        {lesson.exam_prep && lesson.exam_prep.length > 0 && (
            <section className="mb-20">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                        <FileText className="h-8 w-8" />
                    </div>
                    <h2 className="text-3xl font-montserrat font-black tracking-tight text-slate-800 uppercase">Exam Prep: Important Questions</h2>
                </div>
                <div className="space-y-4">
                    {lesson.exam_prep.map((q: string, i: number) => (
                        <div key={i} className="bg-white p-8 rounded-3xl border border-rose-100 shadow-xl shadow-rose-50 flex items-center gap-6 group hover:translate-x-2 transition-transform">
                            <div className="h-12 w-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-black shrink-0 shadow-lg">
                                Q
                            </div>
                            <p className="text-slate-800 font-bold text-xl">{q}</p>
                        </div>
                    ))}
                </div>
            </section>
        )}

        {/* Practice Questions */}
        {lesson.practice_questions && (
            <section className="mb-20">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                        <ListChecks className="h-8 w-8" />
                    </div>
                    <h2 className="text-3xl font-montserrat font-black tracking-tight text-slate-800 uppercase">Practice Questions</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Conceptual</p>
                        <p className="text-slate-800 font-bold text-lg leading-relaxed">{lesson.practice_questions.conceptual}</p>
                    </div>
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Application</p>
                        <p className="text-slate-800 font-bold text-lg leading-relaxed">{lesson.practice_questions.application}</p>
                    </div>
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Board Pattern</p>
                        <p className="text-slate-800 font-bold text-lg leading-relaxed">{lesson.practice_questions.board}</p>
                    </div>
                </div>
            </section>
        )}

        {/* Formulas / Special Information */}
        {lesson.formulas && lesson.formulas.length > 0 && (
            <section className="mb-20">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 rounded-xl bg-violet-100 text-violet-600">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2 className="text-3xl font-montserrat font-black tracking-tight text-slate-800 uppercase">Master Formula List</h2>
                </div>
                <div className="flex flex-wrap gap-6">
                    {lesson.formulas.map((f: string, i: number) => (
                        <div key={i} className="bg-white px-10 py-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-100 flex flex-col items-center justify-center min-w-[200px]">
                            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Formula {i+1}</span>
                            <div className="text-2xl font-black text-indigo-600 font-mono italic">
                                {f}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        )}

        {/* Media Gallery / Watch and Learn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 bg-slate-900 p-12 rounded-[3.5rem] text-white shadow-2xl">
            <section>
                <h3 className="text-3xl font-montserrat font-black mb-8 flex items-center gap-3 text-orange-400">
                    <Star className="h-8 w-8" /> Visual Library
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    {lesson.images?.map((img: any, idx: number) => (
                        <div key={idx} className="rounded-2xl overflow-hidden border border-white/10 group h-40 relative">
                            <img src={img.url} alt={img.alt} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-black/60 backdrop-blur-sm text-[10px] font-bold text-center line-clamp-1">{img.alt}</div>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <h3 className="text-3xl font-montserrat font-black mb-8 flex items-center gap-3 text-red-500">
                    <Play className="h-8 w-8" /> Watch & Learn
                </h3>
                <div className="space-y-4">
                    {lesson.videos?.map((vid: any, idx: number) => (
                        <div key={idx} className="aspect-video bg-indigo-950 rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 relative group">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${vid.id}`}
                                title={vid.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        </div>
                    ))}
                </div>
            </section>
        </div>

        {/* Summary Card */}
        <section className="mb-20 overflow-hidden rounded-[3rem] bg-white p-16 border border-slate-100 shadow-2xl relative">
            <div className={`absolute top-0 left-0 w-full h-4 ${theme.accent}`} />
            <h2 className="text-4xl font-montserrat font-black mb-8 text-slate-900 tracking-tight">Interactive Chapter Summary</h2>
            <div className="prose prose-slate max-w-none leading-loose text-slate-700 font-open-sans text-xl italic mb-12">
                <ReactMarkdown>{lesson.summary}</ReactMarkdown>
            </div>
            
            {/* Quick Recap Cards */}
            {lesson.quick_recap && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {lesson.quick_recap.map((point: string, i: number) => (
                        <div key={i} className="flex gap-4 items-center bg-slate-50 p-6 rounded-2xl border border-slate-100">
                            <div className={`h-6 w-6 rounded-full ${theme.accent} shrink-0`} />
                            <span className="font-bold text-slate-700">{point}</span>
                        </div>
                    ))}
                </div>
            )}
        </section>

        {/* Final Doubt Box */}
        <div className="mb-24">
            <h3 className="text-2xl font-montserrat font-black mb-6 text-center text-slate-400 tracking-widest uppercase">End of Lecture • Questions?</h3>
            <DoubtBox className={clsNum} subject={subId} chapter={chName} />
        </div>

      </div>
      <Footer />
    </div>
  );
}
