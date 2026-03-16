import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PuruAvatar from "@/components/PuruAvatar";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { loginUser } from "@/utils/userManager";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'parent' | 'teacher'>('student');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const user = loginUser(email, password);

    if (user) {
      toast.success(`Welcome back, ${user.name}! 🎉`);
      
      // Smart Redirection based on Role
      const targets = {
          student: "/dashboard",
          parent: "/parent-dashboard",
          teacher: "/teacher-dashboard",
          admin: "/admin"
      };
      
      navigate(targets[user.role] || "/dashboard");
    } else {
      toast.error("Invalid credentials. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />
      <div className="container grid items-center gap-12 py-16 md:grid-cols-2">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <PuruAvatar size="lg" state="idle" message="Welcome back! 📚" showBubble />
          <h2 className="mt-6 font-display text-2xl font-bold text-foreground">Continue your learning journey</h2>
          <p className="mt-2 text-muted-foreground">Pick up right where you left off</p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-10 shadow-elevated border border-slate-100">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            {(['student', 'parent', 'teacher'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <h1 className="mb-6 text-2xl font-montserrat font-black text-slate-800 tracking-tight">
            {activeTab === 'student' ? 'Login' : activeTab === 'parent' ? 'Parent Portal' : 'Teacher Hub'}
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            </div>
            
            <Button type="submit" disabled={loading} className="w-full gradient-primary border-0 text-primary-foreground" size="lg">
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
          <div className="mt-4 flex justify-between text-sm">
            <Link to="/signup" className="text-primary hover:underline">Forgot Password?</Link>
            <Link to="/signup" className="font-bold text-primary hover:underline">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
