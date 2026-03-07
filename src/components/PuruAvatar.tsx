import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import avatarImg from "@/assets/puru-sir-avatar.png";

type AvatarState = "idle" | "speaking" | "thinking" | "waving";

interface PuruAvatarProps {
  size?: "sm" | "md" | "lg";
  state?: AvatarState;
  message?: string;
  showBubble?: boolean;
  className?: string;
}

const greetings = [
  "Welcome to your learning journey! 📚",
  "Great question! Let me explain... 🤔",
  "Keep up the good work! 🌟",
  "Let's learn something new today! 💡",
  "You're doing amazing! 🎉",
];

const sizeMap = { sm: "w-16 h-16", md: "w-40 h-40", lg: "w-64 h-64" };

export default function PuruAvatar({ size = "md", state = "idle", message, showBubble = false, className = "" }: PuruAvatarProps) {
  const [bubbleText, setBubbleText] = useState(message || "");
  const [showMsg, setShowMsg] = useState(showBubble);

  useEffect(() => {
    if (message) {
      setBubbleText(message);
      setShowMsg(true);
    }
  }, [message]);

  const handleClick = () => {
    const randomMsg = greetings[Math.floor(Math.random() * greetings.length)];
    setBubbleText(randomMsg);
    setShowMsg(true);
    setTimeout(() => setShowMsg(false), 3000);
  };

  const animationClass = {
    idle: "animate-float",
    speaking: "animate-speak",
    thinking: "animate-think",
    waving: "animate-wave",
  }[state];

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <AnimatePresence>
        {showMsg && bubbleText && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.9 }}
            className="absolute -top-16 z-10 max-w-[200px] rounded-2xl bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-elevated"
          >
            {bubbleText}
            <div className="absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-card" />
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={handleClick} className="focus:outline-none" aria-label="Talk to Puru Sir">
        <div className={`${sizeMap[size]} ${animationClass} cursor-pointer transition-transform hover:scale-105`}>
          <img src={avatarImg} alt="Puru Sir - AI Teacher" className="h-full w-full rounded-full object-cover" />
        </div>
      </button>
    </div>
  );
}
