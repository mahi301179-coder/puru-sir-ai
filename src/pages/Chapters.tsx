import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { type Stream } from "@/lib/data";
import { getCurrentUser, validateUserStatus } from "@/utils/userManager";
import { getSelectedClass, setSelectedClass } from "@/utils/classSelection";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Languages } from "lucide-react";

export default function Chapters() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const subjectId = params.get("subject") || "math";
  const classParam = Number(params.get("class") || 10);
  const stream = (params.get("stream") || "science") as Stream;
  const defaultLang = params.get("lang") || "English";
  
  const [isTrialExpired, setIsTrialExpired] = useState(false);
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      const validated = validateUserStatus(user);
      setIsTrialExpired(validated.subscription_status === 'expired');
      const enforced = Number(user.class_selected);
      setSelectedClass(enforced);
      if (classParam !== enforced) {
        const usp = new URLSearchParams(params);
        usp.set("class", String(enforced));
        navigate(`/chapters?${usp.toString()}`, { replace: true });
      }
    }
  }, [user, classParam, navigate]);

  const classNum = getSelectedClass();
  const [chaptersApi, setChaptersApi] = useState<string[]>([]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const resp = await fetch(`/api/content/chapters?class=${classNum}&subject=${subjectId}&lang=${encodeURIComponent(defaultLang)}`);
        const data = await resp.json();
        if (!ignore) setChaptersApi(data.chapters || []);
      } catch {
        setChaptersApi([]);
      }
    })();
    return () => { ignore = true; };
  }, [classNum, subjectId]);

  const [selectedLanguages, setSelectedLanguages] = useState<Record<string, string>>({});
  useEffect(() => {
    // Initialize chosen language for all chapters if provided
    setSelectedLanguages({});
  }, [defaultLang]);

  const languages = [
    { label: "English", value: "English" },
    { label: "Hindi (हिंदी)", value: "Hindi" },
    { label: "Marathi (मराठी)", value: "Marathi" },
    { label: "Urdu (اردو)", value: "Urdu" },
    { label: "Sanskrit (संस्कृतम्)", value: "Sanskrit" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <Link to="/subjects" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Back to Subjects</Link>

        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" message={`Let's master ${subjectId}!`} showBubble />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground capitalize">{subjectId.replace(/-/g, " ")}</h1>
            <p className="text-sm text-muted-foreground">Class {classNum} • {chaptersApi.length} Chapters</p>
          </div>
        </div>

        {isTrialExpired && <div className="mb-6 rounded-xl bg-destructive/10 p-4 text-center text-sm font-bold text-destructive">⏰ Your free trial has ended. <Link to="/subscribe" className="underline">Subscribe to access all chapters!</Link></div>}

        <div className="space-y-3">
          {chaptersApi.map((chName, i) => (
            <div key={chName} className="group relative flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card transition-all hover:shadow-elevated">
              {isTrialExpired && <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-card/60 backdrop-blur-sm"><Lock className="h-6 w-6 text-muted-foreground" /></div>}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-primary text-sm font-bold text-primary-foreground">{i + 1}</div>
              <div className="flex-1">
                <h3 className="font-display text-sm font-bold text-foreground">{chName.replace(/_/g, " ")}</h3>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center gap-2 pr-2 border-r border-border/50">
                   <Languages className="h-4 w-4 text-muted-foreground" />
                   <Select 
                      value={selectedLanguages[chName] || defaultLang} 
                      onValueChange={(val) => setSelectedLanguages(prev => ({ ...prev, [chName]: val }))}
                   >
                     <SelectTrigger className="w-[120px] h-8 text-[11px] font-bold border-none bg-muted/30 focus:ring-1">
                       <SelectValue placeholder="Language" />
                     </SelectTrigger>
                     <SelectContent>
                       {languages.map((l) => (
                         <SelectItem key={l.value} value={l.value} className="text-xs">
                           {l.label}
                         </SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                </div>

                <Link 
                  to="/lesson" 
                  state={{ 
                    class: classNum, 
                    subject: subjectId, 
                    chapter: chName, 
                    language: selectedLanguages[chName] || "English" 
                  }}
                >
                  <Button size="sm" variant="outline" className="rounded-full px-5 h-9 font-bold bg-white hover:bg-slate-100 transition-colors">
                    <BookOpen className="mr-2 h-4 w-4" />Study
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
