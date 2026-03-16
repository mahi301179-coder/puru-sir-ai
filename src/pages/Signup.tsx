import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PuruAvatar from "@/components/PuruAvatar";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { signupUser } from "@/utils/userManager";

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const [classNum, setClassNum] = useState("");
  const [stream, setStream] = useState("");
  const [language, setLanguage] = useState("english");
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<'student' | 'parent' | 'teacher'>('student');
  const formRef = useRef<HTMLFormElement>(null);
  (window as any).React.useEffect(() => {
    const preselect = (location.state as any)?.classPreselect as string | undefined;
    if (preselect) {
      setClassNum(preselect);
      return;
    }
    const localSel = (window as any).localStorage.getItem("purusir_selected_class_for_payment");
    if (localSel) setClassNum(localSel);
  }, [location.state]);

  const buildFormData = (form: HTMLFormElement) => {
    const formData = new FormData(form);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const mobile = formData.get("mobile") as string;
    const password = formData.get("password") as string;
    const parentEmail = formData.get("parentEmail") as string;
    const linkedEmail = formData.get("linkedEmail") as string;
    const parentName = formData.get("parentName") as string;
    const parentPhone = formData.get("parentPhone") as string;
    const city = formData.get("city") as string;
    const state = formData.get("state") as string;
    const country = formData.get("country") as string;
    return {
      name, email, mobile, password, parentEmail, linkedEmail,
      parentName, parentPhone, city, state, country
    };
  };

  const handleTrialSignup = async () => {
    setIsLoading(true);
    const form = formRef.current;
    if (!form) { setIsLoading(false); return; }
    const { name, email, mobile, password, parentEmail, linkedEmail, parentName, parentPhone, city, state, country } = buildFormData(form);

    try {
      const user = signupUser(name, email, mobile, password, classNum, parentEmail, role, linkedEmail, {
          parent_name: parentName,
          parent_phone: parentPhone,
          city,
          state,
          country
      }, { skipTrial: false });

      toast.info(`Verification link sent to ${email}.`);
      
      const roleMsgs = {
          student: "Welcome! Your 3-day trial is ready. 🎉",
          parent: "Welcome to the Parent Portal! 👨‍👩‍👧",
          teacher: "Teacher account created. Welcome to the Classroom Hub! 🏫"
      };

      toast.success(roleMsgs[role]);
      
      const targets = {
          student: "/dashboard",
          parent: "/parent-dashboard",
          teacher: "/teacher-dashboard"
      };
      
      navigate(targets[role]);
    } catch (error: any) {
      toast.error(error.message || "Failed to create account.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaidSignup = async () => {
    setIsLoading(true);
    const form = formRef.current;
    if (!form) { setIsLoading(false); return; }
    const { name, email, mobile, password, parentEmail, linkedEmail, parentName, parentPhone, city, state, country } = buildFormData(form);

    try {
      signupUser(name, email, mobile, password, classNum, parentEmail, role, linkedEmail, {
        parent_name: parentName,
        parent_phone: parentPhone,
        city,
        state,
        country
      }, { skipTrial: true });

      toast.success("Account created. Complete payment to activate subscription.");
      navigate("/payment", { state: { classOverride: classNum } });
    } catch (error: any) {
      toast.error(error.message || "Failed to create account.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />
      <div className="container grid items-center gap-12 py-12 md:grid-cols-2">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <PuruAvatar size="lg" state="waving" message="Join now and get 3 days free! 🎁" showBubble />
          <h2 className="mt-6 font-display text-2xl font-bold text-foreground">Start your learning journey today!</h2>
          <p className="mt-2 text-muted-foreground">Join thousands of students already learning with Puru Sir</p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-[2.5rem] bg-white p-10 shadow-elevated border border-slate-100">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            {(['student', 'parent', 'teacher'] as const).map(r => (
              <button 
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${role === r ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {r}
              </button>
            ))}
          </div>

          <h1 className="mb-6 text-2xl font-montserrat font-black text-slate-800 tracking-tight">
            {role === 'student' ? 'Create Account' : role === 'parent' ? 'Parent Registration' : 'Teacher Hub Join'}
          </h1>

          <form ref={formRef} className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div><Label htmlFor="name">Full Name</Label><Input id="name" name="name" placeholder={`Enter ${role}'s name`} required /></div>
            <div><Label htmlFor="email">{role.charAt(0).toUpperCase() + role.slice(1)} Email</Label><Input id="email" name="email" type="email" placeholder="Enter email" required /></div>
            <div><Label htmlFor="mobile">Mobile Number</Label><Input id="mobile" name="mobile" type="tel" placeholder="Enter mobile number" required pattern="[0-9]{10}" /></div>
            <div><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" placeholder="Min 8 characters" minLength={8} required /></div>
            
            <div className="grid grid-cols-2 gap-4 pt-2">
                <div><Label htmlFor="city">City</Label><Input id="city" name="city" placeholder="e.g. Mumbai" required /></div>
                <div><Label htmlFor="state">State</Label><Input id="state" name="state" placeholder="e.g. Maharashtra" required /></div>
            </div>
            <div><Label htmlFor="country">Country</Label><Input id="country" name="country" placeholder="e.g. India" defaultValue="India" required /></div>

            {role === 'student' && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Parent / Guardian Information</p>
                <div><Label htmlFor="parentName">Parent's Full Name</Label><Input id="parentName" name="parentName" placeholder="Enter parent's name" required /></div>
                <div><Label htmlFor="parentEmail">Parent's Email</Label><Input id="parentEmail" name="parentEmail" type="email" placeholder="Enter parent's email" required /></div>
                <div><Label htmlFor="parentPhone">Parent's Mobile</Label><Input id="parentPhone" name="parentPhone" type="tel" placeholder="Enter parent's mobile" required pattern="[0-9]{10}" /></div>
              </div>
            )}

            {role === 'parent' && (
              <div><Label htmlFor="linkedEmail">Child's Registered Email</Label><Input id="linkedEmail" name="linkedEmail" type="email" placeholder="Enter your child's email" required /></div>
            )}

            {role === 'teacher' && (
              <div><Label htmlFor="linkedEmail">Class Group Code / Student Email</Label><Input id="linkedEmail" name="linkedEmail" type="text" placeholder="Enter code or student email" required /></div>
            )}

            {role === 'student' && (
              <div>
                <Label>Class Selection</Label>
                <Select value={classNum} onValueChange={setClassNum} required>
                    <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                    <SelectContent>{[6, 7, 8, 9, 10, 11, 12].map(c => <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <Button 
                type="button" 
                onClick={handleTrialSignup}
                className="w-full gradient-primary border-0 text-primary-foreground h-14 rounded-2xl font-black uppercase tracking-widest text-xs" 
                size="lg" 
                disabled={isLoading || (role === 'student' && !classNum)}
              >
                {isLoading ? "Processing..." : "Start Free Trial"}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={handlePaidSignup}
                className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs" 
                size="lg" 
                disabled={isLoading || (role === 'student' && !classNum)}
              >
                Pay & Activate Subscription
              </Button>
            </div>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400 font-medium">Already have an account? <Link to="/login" className="font-black text-primary hover:underline">Login</Link></p>
        </div>
      </div>
    </div>
  );
}
