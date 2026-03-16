import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  Users, Target, BookOpen, Clock, Heart, 
  MessageCircle, Star, Calendar, ArrowRight,
  TrendingUp, Award, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import PuruAvatar from "@/components/PuruAvatar";
import { getCurrentUser } from "@/utils/userManager";
import { getSubjects } from "@/lib/data";

export default function ParentDashboard() {
  const user = getCurrentUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => setLoading(false), 800);
  }, []);

  if (!user) return null;

  const subjects = getSubjects(Number(user.class_selected));
  const subjectProgress = subjects.map(sub => ({
    name: sub.name,
    icon: sub.icon,
    progress: Math.floor(Math.random() * 80) + 15,
    color: sub.color
  }));

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <PuruAvatar size="md" state="thinking" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] animate-pulse">Loading Child's Progress...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <Navbar />
      
      {/* Premium Header for Parents */}
      <div className="bg-white border-b border-slate-100 py-16">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-8">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
                <div className="w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center text-4xl border-4 border-white shadow-2xl relative z-10">
                    👨‍👩‍👧
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-montserrat font-black mb-2 tracking-tight text-slate-900">Parent Command Center</h1>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                    Monitoring: <span className="text-primary">{user.name}</span> • <span className="text-slate-500">Class {user.class_selected}</span>
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col items-center text-center px-8">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Study Streak</p>
                    <p className="text-2xl font-black text-orange-600 flex items-center gap-2">
                        <Star size={20} className="fill-current" /> 5 Days
                    </p>
                </div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col items-center text-center px-8">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Effort Level</p>
                    <p className="text-2xl font-black text-emerald-600 flex items-center gap-2">
                        <Heart size={20} className="fill-current" /> High
                    </p>
                </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container py-12 pb-24">
        {/* Child's Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-indigo-600 text-white p-10 rounded-[3rem] shadow-2xl shadow-indigo-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
            <div className="flex items-center gap-3 mb-8">
               <div className="p-3 bg-white/20 rounded-2xl">
                 <Target className="h-6 w-6" />
               </div>
               <h3 className="font-montserrat font-black text-xs uppercase tracking-widest">Target Achievement</h3>
            </div>
            <p className="text-5xl font-black mb-2">78%</p>
            <p className="text-indigo-100 text-sm font-medium">Child is performing better than <span className="font-black">82%</span> of their classmates.</p>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
               <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                 <CheckCircle2 className="h-6 w-6" />
               </div>
               <h3 className="font-montserrat font-black text-[10px] uppercase tracking-widest text-slate-400">Concepts Mastered</h3>
            </div>
            <p className="text-5xl font-black mb-2 text-slate-800">42</p>
            <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
               <TrendingUp size={14} /> +12 since last week
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
               <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                 <Clock className="h-6 w-6" />
               </div>
               <h3 className="font-montserrat font-black text-[10px] uppercase tracking-widest text-slate-400">Syllabus Progress</h3>
            </div>
            <div className="flex items-end gap-2 mb-4">
                <p className="text-5xl font-black text-slate-800">12</p>
                <p className="text-slate-400 font-bold mb-1">/ 45 Ch.</p>
            </div>
            <Progress value={26} className="h-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Subject Breakdown */}
            <section>
                <h2 className="text-2xl font-montserrat font-black mb-8 flex items-center gap-3 text-slate-800">
                    <BookOpen className="text-primary" /> Learning Momentum
                </h2>
                <div className="space-y-6">
                    {subjectProgress.map((sp, i) => (
                        <div key={i} className="bg-white p-6 rounded-[2rem] shadow-lg shadow-slate-200/20 border border-slate-100 flex items-center gap-6">
                            <div className="text-3xl bg-slate-50 w-16 h-16 flex items-center justify-center rounded-2xl shrink-0">
                                {sp.icon}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-bold text-slate-800">{sp.name}</h4>
                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{sp.progress}% Complete</span>
                                </div>
                                <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width: `${sp.progress}%`, backgroundColor: sp.color }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* AI Insights for Parents */}
            <section>
                <h2 className="text-2xl font-montserrat font-black mb-8 flex items-center gap-3 text-slate-800">
                    <MessageCircle className="text-indigo-600" /> Puru Sir's Insight
                </h2>
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-48 h-48 bg-primary/20 rounded-full -mb-24 -mr-24 blur-3xl" />
                    <div className="flex items-start gap-4 mb-8">
                        <PuruAvatar size="sm" state="speaking" />
                        <div className="bg-white/10 p-6 rounded-3xl border border-white/10 backdrop-blur-sm">
                            <p className="text-sm font-medium leading-relaxed italic">
                                "{user.name} is showing exceptional curiosity in Science! However, I noticed they are spending less time on Mathematics examples. Encouraging them to solve just 2 extra problems a day will make a huge difference."
                            </p>
                        </div>
                    </div>
                    
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Next Learning Goals</h4>
                        <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 group cursor-pointer hover:bg-white/10 transition-colors">
                            <Calendar className="text-primary" />
                            <div className="flex-1">
                                <p className="text-sm font-bold">Complete Algebra Quiz</p>
                                <p className="text-xs text-slate-500">Scheduled for Tomorrow</p>
                            </div>
                            <ArrowRight size={16} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                        </div>
                        <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 group cursor-pointer hover:bg-white/10 transition-colors">
                            <Award className="text-amber-500" />
                            <div className="flex-1">
                                <p className="text-sm font-bold">Unlock Science Expert Badge</p>
                                <p className="text-xs text-slate-500">Only 2 lessons away</p>
                            </div>
                            <ArrowRight size={16} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </div>

                    <Button className="w-full mt-10 bg-white text-slate-900 hover:bg-slate-100 rounded-full h-14 font-black uppercase tracking-widest text-xs border-0">
                        Chat with Puru Sir about {user.name}
                    </Button>
                </div>
            </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
