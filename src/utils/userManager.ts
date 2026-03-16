import { toast } from "sonner";

/**
 * User Manager
 * Handles the "User Database" simulation using localStorage
 * Structured according to the requested schema.
 */

export interface User {
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  password_hash: string;
  class_selected: string;
  signup_date: string;
  trial_start_date: string;
  trial_end_date: string;
  subscription_status: 'trial' | 'active' | 'expired' | 'none';
  subscription_plan: string;
  subscription_type?: 'monthly' | 'yearly';
  subscription_start_date: string;
  subscription_end_date: string;
  device_id: string;
  is_email_verified: boolean;
  trial_status?: boolean;
  payment_reference_id?: string;
  parent_email?: string;
  parent_name?: string;
  parent_phone?: string;
  city?: string;
  state?: string;
  country?: string;
  role: 'student' | 'parent' | 'teacher' | 'admin';
  linked_student_id?: string;
}

const STORAGE_KEY = "puru_users";
const CURRENT_USER_ID = "puru_current_user_id";

// Get all users
export function getUsers(): User[] {
  const users = localStorage.getItem(STORAGE_KEY);
  return users ? JSON.parse(users) : [];
}

// Save all users
export function saveUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// Get current logged in user
export function getCurrentUser(): User | null {
  const userId = localStorage.getItem(CURRENT_USER_ID);
  if (!userId) return null;
  const users = getUsers();
  return users.find(u => u.user_id === userId) || null;
}

// Login
export function loginUser(email: string, password: string): User | null {
  const users = getUsers();
  // Simplified matching for simulation
  const user = users.find(u => u.email === email && u.password_hash === password);
  if (user) {
    localStorage.setItem(CURRENT_USER_ID, user.user_id);
    // Update trial status if expired during login
    validateUserStatus(user);
    return user;
  }
  return null;
}

// Logout
export function logoutUser() {
  localStorage.removeItem(CURRENT_USER_ID);
}

// Sign up with Role & Trial Protection
export function signupUser(
    name: string, 
    email: string, 
    mobile: string, 
    password: string, 
    classNum: string, 
    parentEmail?: string, 
    role: 'student' | 'parent' | 'teacher' = 'student', 
    linkedStudentEmail?: string,
    additional?: { parent_name?: string, parent_phone?: string, city?: string, state?: string, country?: string },
    options?: { skipTrial?: boolean }
): User {
  const users = getUsers();
  const normalizedEmail = email.toLowerCase(); // Rule: Lowercase email
  
  // SECTION 4: Trial Abuse Protection
  const existingEmail = users.find(u => u.email === normalizedEmail);
  if (existingEmail) {
      throw new Error("Email already registered. Please login.");
  }

  const deviceId = localStorage.getItem("puru_device_id") || Math.random().toString(36).substr(2, 12);
  localStorage.setItem("puru_device_id", deviceId);

  const deviceMatch = users.find(u => u.device_id === deviceId && u.subscription_status === 'expired');
  
  const now = new Date();
  const trialEnd = new Date(now);
  trialEnd.setDate(now.getDate() + 3);

  let linkedId = undefined;
  if (role !== 'student' && linkedStudentEmail) {
      const student = users.find(u => u.email === linkedStudentEmail.toLowerCase() && u.role === 'student');
      if (student) linkedId = student.user_id;
  }

  const newUser: User = {
    user_id: `REG-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    role,
    name,
    email: normalizedEmail,
    mobile,
    password_hash: password, 
    class_selected: classNum || "6",
    signup_date: now.toISOString(),
    trial_start_date: now.toISOString(),
    trial_end_date: trialEnd.toISOString(),
    subscription_status: (role === 'student') ? (options?.skipTrial ? 'none' : (deviceMatch ? 'expired' : 'trial')) : 'active',
    subscription_plan: (role === 'student') ? (options?.skipTrial ? 'None' : (deviceMatch ? 'None' : 'Basic Trial')) : 'Professional',
    trial_status: (role === 'student') ? !Boolean(options?.skipTrial) : false,
    subscription_start_date: (role !== 'student') ? now.toISOString() : '',
    subscription_end_date: (role !== 'student') ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString() : '',
    device_id: deviceId,
    is_email_verified: false,
    parent_email: parentEmail ? parentEmail.toLowerCase() : undefined,
    parent_name: additional?.parent_name,
    parent_phone: additional?.parent_phone,
    city: additional?.city,
    state: additional?.state,
    country: additional?.country,
    linked_student_id: linkedId
  };

  users.push(newUser);
  saveUsers(users);

  // SECTION 5: Write to Google Sheet (Async Forwarding)
  // We keep it non-blocking to ensure fast Signup experience, but handle errors silently
  const syncPayload = { type: 'register', payload: newUser };
  fetch('/api/google-sheets/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(syncPayload)
  }).then(res => res.json())
    .then(data => {
        if (process.env.NODE_ENV !== 'production') {
            // console.log("Internal Sync Logic:", data.message);
        }
    })
    .catch(() => {});

  // NEW: Automated Welcome & Verification Email
  fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
          to: newUser.email, 
          subject: "Welcome to Puru Sir AI! 🚀 Please Verify Your Email",
          type: 'welcome_verification',
          studentName: newUser.name
      })
  }).catch(() => {});

  localStorage.setItem(CURRENT_USER_ID, newUser.user_id);
  
  if (role === 'student' && deviceMatch) {
      toast.error("A free trial has already been used on this device.");
  }

  return newUser;
}

// Update user status based on dates
export function validateUserStatus(user: User): User {
  const now = new Date();
  const trialEnd = new Date(user.trial_end_date);
  const subEnd = user.subscription_end_date ? new Date(user.subscription_end_date) : null;

  let changed = false;

  if (user.subscription_status === 'trial' && now > trialEnd) {
    user.subscription_status = 'expired';
    changed = true;
  }

  if (user.subscription_status === 'active' && subEnd && now > subEnd) {
    user.subscription_status = 'expired';
    changed = true;
  }

  if (changed) {
    const users = getUsers();
    const idx = users.findIndex(u => u.user_id === user.user_id);
    if (idx !== -1) {
      users[idx] = user;
      saveUsers(users);
    }
  }

  return user;
}

// Activate subscription
export function activateSubscription(userId: string, planName: string, paymentRef?: string) {
  const users = getUsers();
  const idx = users.findIndex(u => u.user_id === userId);
  if (idx === -1) return;

  const now = new Date();
  const subEnd = new Date(now);
  subEnd.setDate(now.getDate() + 30);

  users[idx].subscription_status = 'active';
  users[idx].subscription_plan = planName;
  users[idx].subscription_type = 'monthly';
  users[idx].subscription_start_date = now.toISOString();
  users[idx].subscription_end_date = subEnd.toISOString();
  if (paymentRef) users[idx].payment_reference_id = paymentRef;

  saveUsers(users);

  const updatedUser = users[idx];

  // Automated Payment Confirmation Email
  fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
          to: updatedUser.email, 
          subject: `Payment Confirmed! 🎫 Access Locked for Class ${updatedUser.class_selected}`,
          type: 'payment_confirmation',
          studentName: updatedUser.name,
          paymentId: paymentRef
      })
  }).catch(e => console.error("Email Sync Failed", e));

  // Saturday Parent Digest Automation
  const today = new Date();
  if (today.getDay() === 6 && updatedUser.parent_email) { // 6 = Saturday
      fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
              to: updatedUser.parent_email, 
              subject: `Weekly Learning Digest for ${updatedUser.name} 📊`,
              type: 'parent_report',
              studentName: updatedUser.name,
              stats: { chaptersCompleted: 4, studyHours: 12, accuracy: 88 } // Simulated stats
          })
      }).catch(e => console.error("Saturday Email Failed", e));
  }

  // SECTION 6: Update Subscription Status in Google Sheet
  fetch('/api/google-sheets/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
          type: 'subscribe', 
          payload: {
              user_id: userId,
              subscription_start_date: now.toISOString(),
              subscription_end_date: subEnd.toISOString(),
              payment_reference_id: paymentRef
          } 
      })
  }).catch(e => console.error("Sheet Sync Failed", e));
}

// Payments Log
interface PaymentRecord {
  studentId: string;
  paymentId: string;
  amount: number;
  date: string;
  status: 'success' | 'failed';
}

const PAYMENTS_KEY = "puru_payments";

export function recordPayment(rec: PaymentRecord) {
  const prev = localStorage.getItem(PAYMENTS_KEY);
  const arr = prev ? JSON.parse(prev) as PaymentRecord[] : [];
  arr.push(rec);
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(arr));
}

export function getPayments(): PaymentRecord[] {
  const prev = localStorage.getItem(PAYMENTS_KEY);
  return prev ? JSON.parse(prev) : [];
}
