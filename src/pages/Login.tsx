import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PuruAvatar from "@/components/PuruAvatar";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Welcome back! 🎉");
    navigate("/dashboard");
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

        <div className="mx-auto w-full max-w-md rounded-2xl bg-card p-8 shadow-elevated">
          <h1 className="mb-6 text-center font-display text-2xl font-bold text-foreground">Login</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="Enter your email" required /></div>
            <div><Label htmlFor="password">Password</Label><Input id="password" type="password" placeholder="Enter your password" required /></div>
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" size="lg">Login</Button>
          </form>
          <div className="mt-4 flex justify-between text-sm">
            <a href="#" className="text-primary hover:underline">Forgot Password?</a>
            <Link to="/signup" className="font-bold text-primary hover:underline">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
