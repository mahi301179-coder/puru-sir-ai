import { Link } from "react-router-dom";
import { BookOpen, MessageCircle, Award, Clock, TrendingUp, Target, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { mockStudent } from "@/lib/data";

const s = mockStudent;
const trialDaysLeft = Math.max(0, Math.ceil((s.trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

const stats = [
  { label: "Chapters Completed", value: `${s.chaptersCompleted}/${s.totalChapters}`, progress: (s.chaptersCompleted / s.totalChapters) * 100, icon: BookOpen, color: "text-primary" },
  { label: "Questions Attempted", value: s.questionsAttempted, icon: Target, color: "text-secondary" },
  { label: "Accuracy", value: `${s.accuracy}%`, progress: s.accuracy, icon: TrendingUp, color: "text-accent" },
  { label: "Study Time", value: `${s.studyHours} hrs`, icon: Clock, color: "text-primary" },
];

const recentActivity = [
  { type: "chapter", text: "Completed: Quadratic Equations", time: "2 hours ago" },
  { type: "question", text: "Asked: What is photosynthesis?", time: "3 hours ago" },
  { type: "quiz", text: "Quiz: Triangles — Score 8/10", time: "Yesterday" },
  { type: "chapter", text: "Started: Chemical Reactions", time: "Yesterday" },
  { type: "question", text: "Asked: Newton's Laws of Motion", time: "2 days ago" },
];

const weeklyData = [30, 45, 60, 35, 50, 70, 40];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Dashboard() {
  const trialBanner = () => {
    if (s.subscriptionStatus === "active") return <div className="rounded-xl bg-primary/10 p-4 text-center text-sm font-bold text-primary">🌟 Premium Member — Thank you for subscribing!</div>;
    if (trialDaysLeft <= 0) return <div className="rounded-xl bg-destructive/10 p-4 text-center text-sm font-bold text-destructive">⏰ Your free trial has ended. <Link to="/subscribe" className="underline">Subscribe to regain access!</Link></div>;
    if (trialDaysLeft <= 1) return <div className="rounded-xl bg-accent/10 p-4 text-center text-sm font-bold text-accent">⚠️ Your free trial ends TOMORROW! <Link to="/subscribe" className="underline">Subscribe to keep learning</Link></div>;
    return <div className="rounded-xl bg-accent/10 p-4 text-center text-sm font-bold text-accent">🎁 Your 2-day free trial ends on {s.trialEnd.toLocaleDateString()}. <Link to="/subscribe" className="underline">Subscribe now!</Link></div>;
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        {/* Welcome */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Welcome back, {s.name}! 👋</h1>
            <p className="text-sm text-muted-foreground">Class {s.class} {s.stream ? `• ${s.stream === "science" ? "Science" : "Arts"}` : ""} • <Flame className="inline h-4 w-4 text-accent" /> {s.streak} day streak</p>
          </div>
        </div>

        {trialBanner()}

        {/* Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((st, i) => (
            <div key={i} className="rounded-2xl bg-card p-5 shadow-card">
              <div className="mb-2 flex items-center gap-2">
                <st.icon className={`h-5 w-5 ${st.color}`} />
                <span className="text-xs font-semibold text-muted-foreground">{st.label}</span>
              </div>
              <p className="font-display text-2xl font-bold text-foreground">{st.value}</p>
              {st.progress !== undefined && <Progress value={st.progress} className="mt-2 h-2" />}
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Weekly Chart */}
          <div className="rounded-2xl bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">Weekly Study Time (min)</h3>
            <div className="flex items-end gap-2" style={{ height: 120 }}>
              {weeklyData.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-lg gradient-primary transition-all" style={{ height: `${(v / 70) * 100}%` }} />
                  <span className="text-xs text-muted-foreground">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">Recent Activity</h3>
            <div className="space-y-3">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-2.5 text-sm">
                  <span>{a.type === "chapter" ? "📖" : a.type === "question" ? "💬" : "📝"}</span>
                  <span className="flex-1 text-foreground">{a.text}</span>
                  <span className="text-xs text-muted-foreground">{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/subjects"><Button size="lg" className="gradient-primary border-0 text-primary-foreground"><BookOpen className="mr-2 h-4 w-4" />Continue Learning</Button></Link>
          <Link to="/ask-puru"><Button size="lg" variant="outline"><MessageCircle className="mr-2 h-4 w-4" />Ask Puru Sir</Button></Link>
          <Link to="/progress"><Button size="lg" variant="outline"><Award className="mr-2 h-4 w-4" />View Progress</Button></Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
