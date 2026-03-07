import { Link } from "react-router-dom";
import { BookOpen, Target, TrendingUp, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { mockStudent, getSubjects } from "@/lib/data";

const s = mockStudent;
const subjects = getSubjects(s.class, s.stream);

const subjectProgress = subjects.map(sub => ({
  name: sub.name,
  icon: sub.icon,
  progress: Math.floor(Math.random() * 80) + 10,
}));

const weakAreas = ["Trigonometry", "Chemical Bonding", "Coordinate Geometry"];

export default function ProgressPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <div className="mb-6 flex items-center gap-4">
          <PuruAvatar size="sm" state="idle" />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Progress Report</h1>
            <p className="text-sm text-muted-foreground">{s.name} • Class {s.class}</p>
          </div>
        </div>

        {/* Overview */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Clock, label: "Total Study Time", value: `${s.studyHours} hrs` },
            { icon: BookOpen, label: "Chapters Completed", value: `${s.chaptersCompleted}` },
            { icon: Target, label: "Questions Answered", value: `${s.questionsAttempted}` },
            { icon: TrendingUp, label: "Overall Accuracy", value: `${s.accuracy}%` },
          ].map((item, i) => (
            <div key={i} className="rounded-2xl bg-card p-5 shadow-card">
              <item.icon className="mb-2 h-5 w-5 text-primary" />
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="font-display text-2xl font-bold text-foreground">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Subject Progress */}
        <div className="mb-8 rounded-2xl bg-card p-6 shadow-card">
          <h3 className="mb-4 font-display text-lg font-bold text-foreground">Subject-wise Progress</h3>
          <div className="space-y-4">
            {subjectProgress.map((sp, i) => (
              <div key={i}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{sp.icon} {sp.name}</span>
                  <span className="text-muted-foreground">{sp.progress}%</span>
                </div>
                <Progress value={sp.progress} className="h-2" />
              </div>
            ))}
          </div>
        </div>

        {/* Weak Areas */}
        <div className="rounded-2xl bg-card p-6 shadow-card">
          <h3 className="mb-4 font-display text-lg font-bold text-foreground">Areas to Improve</h3>
          <div className="flex flex-wrap gap-2">
            {weakAreas.map((area, i) => (
              <Link key={i} to="/ask-puru" className="rounded-full bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground">{area}</Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
