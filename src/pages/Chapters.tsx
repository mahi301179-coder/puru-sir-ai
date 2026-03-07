import { useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { getChapters, getSubjects, type Stream } from "@/lib/data";

export default function Chapters() {
  const [params] = useSearchParams();
  const subjectId = params.get("subject") || "math";
  const classNum = Number(params.get("class") || 10);
  const stream = (params.get("stream") || "science") as Stream;
  const isTrialExpired = false;

  const subjects = getSubjects(classNum, stream);
  const subject = subjects.find(s => s.id === subjectId);
  const chapters = getChapters(subjectId);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <Link to="/subjects" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Back to Subjects</Link>

        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" message={`Let's master ${subject?.name || "this subject"}! 💪`} showBubble />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">{subject?.icon} {subject?.name || "Subject"}</h1>
            <p className="text-sm text-muted-foreground">Class {classNum}{classNum >= 11 ? ` • ${stream === "arts" ? "Arts" : "Science"}` : ""} • {chapters.length} Chapters</p>
          </div>
        </div>

        {isTrialExpired && <div className="mb-6 rounded-xl bg-destructive/10 p-4 text-center text-sm font-bold text-destructive">⏰ Your free trial has ended. <Link to="/subscribe" className="underline">Subscribe to access all chapters!</Link></div>}

        <div className="space-y-3">
          {chapters.map((ch, i) => (
            <div key={ch.id} className="group relative flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card transition-all hover:shadow-elevated">
              {isTrialExpired && <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-card/60 backdrop-blur-sm"><Lock className="h-6 w-6 text-muted-foreground" /></div>}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-primary text-sm font-bold text-primary-foreground">{i + 1}</div>
              <div className="flex-1">
                <h3 className="font-display text-sm font-bold text-foreground">{ch.name}</h3>
                <p className="text-xs text-muted-foreground">{ch.topicCount} topics</p>
                {ch.progress > 0 && <Progress value={ch.progress} className="mt-1 h-1.5" />}
              </div>
              <Link to={`/ask-puru?subject=${subjectId}&chapter=${ch.id}`}><Button size="sm" variant="outline"><BookOpen className="mr-1 h-3 w-3" />Study</Button></Link>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
