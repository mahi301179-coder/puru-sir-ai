import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, MessageCircle, Award, Clock, TrendingUp, Target, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { checkAccess } from "@/utils/accessControl";
import { getCurrentUser } from "@/utils/userManager";
import ChapterSelector from "@/components/ChapterSelector";

import { toast } from "sonner";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!checkAccess()) return;
    
    // Step 11: Automated Reminder
    if (user && user.subscription_status === "active" && user.subscription_end_date) {
      const subEnd = new Date(user.subscription_end_date);
      const now = new Date();
      const diffMs = subEnd.getTime() - now.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      
      if (diffDays > 0 && diffDays <= 2) {
        toast.info("Your puru-sir.ai subscription will expire soon. Renew to continue learning.", {
          duration: 10000,
          position: "top-center"
        });
      }
    }
  }, [user]);

  if (!user) return null;

  const trialEnd = new Date(user.trial_end_date);
  const subEnd = user.subscription_end_date ? new Date(user.subscription_end_date) : null;
  const trialDaysLeft = Math.max(0, Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  const stats = [
    { label: "Chapters Completed", value: `0/12`, progress: 0, icon: BookOpen, color: "text-primary" },
    { label: "Questions Attempted", value: 0, icon: Target, color: "text-secondary" },
    { label: "Accuracy", value: `0%`, progress: 0, icon: TrendingUp, color: "text-accent" },
    { label: "Study Time", value: `0 hrs`, icon: Clock, color: "text-primary" },
  ];

  const recentActivity: any[] = [];

  const weeklyData = [0, 0, 0, 0, 0, 0, 0];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const trialBanner = () => {
    if (user.subscription_status === "active" && subEnd) {
      return (
        <div className="rounded-xl bg-primary/10 p-4 text-center text-sm font-bold text-primary">
          🌟 Your subscription is valid until {subEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.
        </div>
      );
    }
    
    if (trialDaysLeft <= 0 || user.subscription_status === "expired") {
      return (
        <div className="rounded-xl bg-destructive/10 p-5 text-center shadow-lg shadow-destructive/5 animate-in fade-in slide-in-from-top-4">
          <p className="text-destructive font-black text-lg mb-2">Trial Expired — Subscribe to continue learning.</p>
          <p className="text-destructive/80 text-sm mb-4">Your 3-day free trial has ended. Please purchase a plan to unlock all chapters.</p>
          <Link to="/payment">
            <Button className="gradient-primary border-0 text-white rounded-full px-8 py-6 font-black uppercase tracking-widest shadow-xl shadow-indigo-200 hover:scale-105 transition-all">Subscribe Now</Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="rounded-xl bg-indigo-600 p-6 text-center text-white shadow-2xl shadow-indigo-200 animate-in fade-in zoom-in-95">
        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-3 rounded-2xl">
                    <Clock className="h-6 w-6" />
                </div>
                <div>
                   <p className="text-[10px] uppercase font-black tracking-[0.2em] opacity-80 mb-1 leading-none">Subscription Status</p>
                   <p className="font-montserrat font-black text-xl tracking-tight">Free Trial Active — {trialDaysLeft} days remaining</p>
                </div>
            </div>
            <div className="h-10 w-px bg-white/20 hidden md:block" />
            <Link to="/payment">
                <Button className="bg-white text-indigo-600 hover:bg-slate-100 rounded-full px-8 font-black uppercase tracking-widest text-xs h-12 shadow-lg shadow-black/10 transition-all active:scale-95">Upgrade to Premium</Button>
            </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        {/* Welcome */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Welcome back, {user.name}! 👋</h1>
            <p className="text-sm text-muted-foreground">Class {user.class_selected} • <Flame className="inline h-4 w-4 text-accent" /> 0 day streak</p>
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
                  <div className="w-full rounded-t-lg bg-muted transition-all" style={{ height: `10%` }} />
                  <span className="text-xs text-muted-foreground">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">Recent Activity</h3>
            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((a, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-2.5 text-sm">
                    <span>{a.type === "chapter" ? "📖" : a.type === "question" ? "💬" : "📝"}</span>
                    <span className="flex-1 text-foreground">{a.text}</span>
                    <span className="text-xs text-muted-foreground">{a.time}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic">No recent activity yet. Start learning!</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <ChapterSelector />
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
