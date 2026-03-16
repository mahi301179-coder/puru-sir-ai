import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Target, TrendingUp, Clock, Share2, Mail, Award, CheckCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { getSubjects } from "@/lib/data";
import { getCurrentUser } from "@/utils/userManager";
import { toast } from "sonner";

export default function ProgressPage() {
  const user = getCurrentUser();
  const [sending, setSending] = useState(false);

  if (!user) return null;

  const subjects = getSubjects(Number(user.class_selected));
  const subjectProgress = subjects.map(sub => ({
    name: sub.name,
    icon: sub.icon,
    progress: Math.floor(Math.random() * 80) + 10,
    color: sub.color
  }));

  const weakAreas = ["Trigonometry", "Chemical Bonding", "Coordinate Geometry"];

  const sendReportToParent = async () => {
    if (!user.parent_email) {
        toast.error("No parent email found. Please update your profile.");
        return;
    }
    
    setSending(true);
    try {
        const response = await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                to: user.parent_email,
                subject: `Progress Report: ${user.name} - Puru Sir AI`,
                type: 'parent_report',
                studentName: user.name,
                stats: {
                    accuracy: 78,
                    studyHours: 12.5,
                    chaptersCompleted: 12
                }
            })
        });

        if (response.ok) {
            toast.success(`Progress report successfully sent to ${user.parent_email}!`);
        }
    } catch (e) {
        toast.error("Failed to send report. Please try again later.");
    } finally {
        setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <Navbar />
      
      <div className="bg-slate-900 text-white py-16">
          <div className="container">
              <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="flex items-center gap-6">
                      <PuruAvatar size="md" state="speaking" />
                      <div>
                          <h1 className="text-4xl font-montserrat font-black mb-2 tracking-tight">Your Learning Journey</h1>
                          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Student: {user.name} • Class {user.class_selected}</p>
                      </div>
                  </div>
                  <div className="flex gap-4">
                      <Button onClick={sendReportToParent} disabled={sending} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-8 h-14 font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-900/40 border-0">
                          {sending ? "Sending..." : <><Mail className="mr-2 h-4 w-4" /> Send Report to Parent</>}
                      </Button>
                      <Button variant="outline" className="rounded-full border-white/20 text-white bg-white/5 hover:bg-white/10 h-14 w-14 p-0">
                          <Share2 size={20} />
                      </Button>
                  </div>
              </div>
          </div>
      </div>

      <div className="container -mt-10 pb-20">
        {/* Key Metrics Dashboard */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-12">
          {[
            { icon: Clock, label: "Total Study Time", value: "12.5 hrs", color: "text-blue-600", bg: "bg-blue-50" },
            { icon: BookOpen, label: "Chapters Mastered", value: "12", color: "text-emerald-600", bg: "bg-emerald-50" },
            { icon: Target, label: "Total Quizzes", value: "234", color: "text-amber-600", bg: "bg-amber-50" },
            { icon: TrendingUp, label: "Average Accuracy", value: "78%", color: "text-rose-600", bg: "bg-rose-50" },
          ].map((item, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 100}ms` }}>
              <div className={`p-4 rounded-2xl ${item.bg} ${item.color} w-fit mb-6`}>
                 <item.icon className="h-6 w-6" />
              </div>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">{item.label}</p>
              <p className="font-montserrat font-black text-3xl text-slate-800 tracking-tight">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Subject Mastery List */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100">
                    <h3 className="text-2xl font-montserrat font-black mb-8 flex items-center gap-3">
                        <Award className="text-amber-500" /> Subject Mastery Breakdown
                    </h3>
                    <div className="space-y-8">
                        {subjectProgress.map((sp, i) => (
                            <div key={i} className="group">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 flex items-center justify-center bg-slate-50 rounded-xl text-2xl group-hover:scale-110 transition-transform">
                                            {sp.icon}
                                        </div>
                                        <span className="font-bold text-slate-800 text-lg">{sp.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">{sp.progress}% Mastered</span>
                                        {sp.progress > 70 && <CheckCircle className="h-4 w-4 text-emerald-500" />}
                                    </div>
                                </div>
                                <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                                    <div 
                                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                                        style={{ width: `${sp.progress}%`, backgroundColor: sp.color }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sidebar: Weak Areas & Parent Insights */}
            <div className="space-y-8">
                <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16" />
                    <h3 className="text-xl font-montserrat font-black mb-6 relative z-10">Study Focus Needed</h3>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">Puru Sir has identified these topics where you need a bit more practice:</p>
                    <div className="space-y-3">
                        {weakAreas.map((area, i) => (
                            <Link key={i} to="/ask-puru" className="flex items-center gap-3 p-4 bg-rose-50 text-rose-700 rounded-2xl font-bold text-sm border border-rose-100 hover:bg-rose-100 transition-colors">
                                <span className="h-2 w-2 rounded-full bg-rose-500" />
                                {area}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="bg-indigo-900 text-white p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-900/20 border-t border-white/10">
                    <h3 className="text-xl font-montserrat font-black mb-4">Parent Portal</h3>
                    <p className="text-indigo-200 text-sm mb-6 leading-relaxed">Keep your parents updated on your academic growth. We can send them a weekly detailed report automatically.</p>
                    <div className="p-5 bg-white/10 rounded-2xl border border-white/10 mb-6">
                        <p className="text-[10px] uppercase font-black tracking-widest text-indigo-300 mb-1">Registered Parent Email</p>
                        <p className="font-bold truncate">{user.parent_email || "Not provided"}</p>
                    </div>
                    <Button variant="outline" className="w-full rounded-xl border-white/20 text-white bg-white/5 hover:bg-white/10 h-12 font-bold uppercase tracking-widest text-xs">Update Preferences</Button>
                </div>
            </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
