import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PuruAvatar from "@/components/PuruAvatar";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

export default function Signup() {
  const navigate = useNavigate();
  const [classNum, setClassNum] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Account created! Welcome to your 2-day free trial 🎉");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />
      <div className="container grid items-center gap-12 py-12 md:grid-cols-2">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <PuruAvatar size="lg" state="waving" message="Join now and get 2 days free! 🎁" showBubble />
          <h2 className="mt-6 font-display text-2xl font-bold text-foreground">Start your learning journey today!</h2>
          <p className="mt-2 text-muted-foreground">Join thousands of students already learning with Puru Sir</p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-2xl bg-card p-8 shadow-elevated">
          <div className="mb-2 rounded-xl bg-accent/10 p-3 text-center text-sm font-bold text-accent">🎁 Get 2 days free trial instantly!</div>
          <h1 className="mb-6 text-center font-display text-2xl font-bold text-foreground">Create Account</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label htmlFor="name">Full Name</Label><Input id="name" placeholder="Enter your name" required /></div>
            <div><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="Enter your email" required /></div>
            <div><Label htmlFor="password">Password</Label><Input id="password" type="password" placeholder="Min 8 characters" minLength={8} required /></div>
            <div>
              <Label>Class</Label>
              <Select value={classNum} onValueChange={setClassNum}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>{Array.from({ length: 7 }, (_, i) => i + 6).map(c => <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {(classNum === "11" || classNum === "12") && (
              <div>
                <Label>Stream</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select stream" /></SelectTrigger>
                  <SelectContent><SelectItem value="science">Science</SelectItem><SelectItem value="arts">Arts / Humanities</SelectItem></SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>Language</Label>
              <Select defaultValue="english"><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="english">English</SelectItem><SelectItem value="hindi">Hindi</SelectItem></SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" size="lg">Sign Up & Start Free Trial</Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-bold text-primary hover:underline">Login</Link></p>
        </div>
      </div>
    </div>
  );
}
