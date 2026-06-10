import { motion } from 'motion/react';
import { playHintSound } from '../utils/audio';

interface MascotVoiceProps {
  expression: 'happy' | 'thinking' | 'correct' | 'incorrect' | 'sleeping';
  message: string;
  onClickAvatar?: () => void;
}

export default function MascotVoice({ expression, message, onClickAvatar }: MascotVoiceProps) {
  // Little audio easter egg on click
  const handleMascotClick = () => {
    playHintSound();
    if (onClickAvatar) {
      onClickAvatar();
    }
  };

  // Eyes based on expression definition
  const renderEyes = () => {
    switch (expression) {
      case 'correct':
        return (
          <>
            {/* Happy laughing eyes ^ ^ */}
            <path d="M 28,38 Q 35,30 42,38" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
            <path d="M 58,38 Q 65,30 72,38" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'incorrect':
        return (
          <>
            {/* Confused/dizzy eyes X X */}
            <path d="M 30,32 L 40,42 M 40,32 L 30,42" fill="none" stroke="#4b5563" strokeWidth="4" strokeLinecap="round" />
            <path d="M 60,32 L 70,42 M 70,32 L 60,42" fill="none" stroke="#4b5563" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'thinking':
        return (
          <>
            {/* Left wide eye, right squinted eye */}
            <circle cx="35" cy="37" r="6" fill="#1f2937" />
            <path d="M 58,40 Q 65,35 72,40" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
            {/* Cute raised eyebrow */}
            <path d="M 28,26 Q 35,20 42,24" fill="none" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'sleeping':
        return (
          <>
            {/* Closed sleeping eyes - - */}
            <line x1="28" y1="38" x2="42" y2="38" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
            <line x1="58" y1="38" x2="72" y2="38" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'happy':
      default:
        return (
          <>
            {/* Big sparkly curious eyes */}
            <circle cx="35" cy="37" r="7" fill="#1f2937" />
            <circle cx="33" cy="34" r="2.5" fill="#ffffff" /> {/* sparkle */}
            <circle cx="65" cy="37" r="7" fill="#1f2937" />
            <circle cx="63" cy="34" r="2.5" fill="#ffffff" /> {/* sparkle */}
          </>
        );
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 bg-white p-5 rounded-2xl border-4 border-[#1A1A1A] shadow-[8px_8px_0px_0px_#1A1A1A] max-w-xl mx-auto w-full">
      {/* Interactive Mascot Asset */}
      <motion.div
        className="relative cursor-pointer shrink-0"
        id="mascot-owl-container"
        whileHover={{ scale: 1.08, rotate: [0, -3, 3, 0] }}
        onClick={handleMascotClick}
      >
        {/* Glow behind mascot */}
        <div className="absolute -inset-1 bg-amber-400/20 rounded-full blur-md animate-pulse"></div>

        {/* Pip The Owl Vector */}
        <svg
          width="100"
          height="100"
          viewBox="0 0 100 100"
          className="relative z-10 animate-mascot-bounce select-none"
        >
          {/* Owl Ears / Tufts */}
          <path d="M 15,35 L 30,12 L 40,25 Z" fill="#b45309" stroke="#1A1A1A" strokeWidth="2" /> {/* Left ear (Brown) */}
          <path d="M 85,35 L 70,12 L 60,25 Z" fill="#b45309" stroke="#1A1A1A" strokeWidth="2" /> {/* Right ear (Brown) */}
          <path d="M 20,32 L 32,18 L 38,28 Z" fill="#d97706" /> {/* Inner left ear */}
          <path d="M 80,32 L 68,18 L 62,28 Z" fill="#d97706" /> {/* Inner right ear */}

          {/* Owl Body */}
          <rect x="20" y="25" width="60" height="65" rx="30" ry="25" fill="#f59e0b" stroke="#1A1A1A" strokeWidth="4" /> {/* Amber gold Body */}
          
          {/* Belly Spec / White feathery chest */}
          <ellipse cx="50" cy="65" rx="22" ry="18" fill="#fffbeb" stroke="#1A1A1A" strokeWidth="2" />
          {/* Cute feather ticks */}
          <path d="M 42,58 Q 45,61 48,58" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 52,58 Q 55,61 58,58" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 47,66 Q 50,69 53,66" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />

          {/* Big Owl Eyepatch surrounds */}
          <circle cx="35" cy="37" r="16" fill="#fef3c7" stroke="#1A1A1A" strokeWidth="3" />
          <circle cx="65" cy="37" r="16" fill="#fef3c7" stroke="#1A1A1A" strokeWidth="3" />

          {/* Render eyes dynamically */}
          {renderEyes()}

          {/* Cute Orange Beak */}
          <path d="M 46,46 L 54,46 L 50,56 Z" fill="#ea580c" stroke="#1A1A1A" strokeWidth="2" />

          {/* Cheeks blush */}
          <circle cx="23" cy="46" r="4" fill="#fb7185" opacity="0.6" />
          <circle cx="77" cy="46" r="4" fill="#fb7185" opacity="0.6" />

          {/* Wings (wagging on motion) */}
          <motion.path
            d="M 20,45 Q 5,50 15,65 Q 22,60 20,45"
            fill="#d97706"
            stroke="#1A1A1A" strokeWidth="2.5"
            animate={
              expression === 'correct'
                ? { rotate: [0, -25, 10, -25, 0], y: [0, -5, 0] }
                : { rotate: [0, -3, 3, 0] }
            }
            transition={{ repeat: Infinity, duration: expression === 'correct' ? 1 : 4 }}
          />
          <motion.path
            d="M 80,45 Q 95,50 85,65 Q 78,60 80,45"
            fill="#d97706"
            stroke="#1A1A1A" strokeWidth="2.5"
            animate={
              expression === 'correct'
                ? { rotate: [0, 25, -10, 25, 0], y: [0, -5, 0] }
                : { rotate: [0, 3, -3, 0] }
            }
            transition={{ repeat: Infinity, duration: expression === 'correct' ? 1 : 4 }}
          />

          {/* Cute little orange feet */}
          <path d="M 33,88 Q 33,96 38,94" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          <path d="M 40,88 Q 40,96 45,94" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          <path d="M 60,88 Q 60,96 55,94" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          <path d="M 67,88 Q 67,96 62,94" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
        </svg>

        {/* Small "Tap Me" Badge */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-500 hover:bg-amber-600 font-display text-[9px] text-white px-2 py-0.5 rounded-full uppercase tracking-wider font-bold shadow-sm whitespace-nowrap border-2 border-[#1A1A1A]">
          Tap Pip
        </div>
      </motion.div>

      {/* Speech bubble dialogue */}
      <div className="relative bg-white border-4 border-[#1A1A1A] rounded-2xl p-4 text-[#1A1A1A] shadow-[6px_6px_0px_0px_#1A1A1A] grow">
        {/* Triangle arrow tailored for speaker bubble layout */}
        <div className="absolute top-1/2 -translate-y-1/2 -left-[14px] border-[8px] border-transparent border-r-white z-20 hidden md:block"></div>
        <div className="absolute top-1/2 -translate-y-1/2 -left-[20px] border-[10px] border-transparent border-r-[#1A1A1A] z-10 hidden md:block"></div>
        
        {/* Mobile top bubble arrow */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-[14px] border-[8px] border-transparent border-b-white z-20 md:hidden animate-bounce"></div>
        <div className="absolute left-1/2 -translate-x-1/2 -top-[20px] border-[10px] border-transparent border-b-[#1A1A1A] z-10 md:hidden"></div>

        <p className="font-display text-sm md:text-base leading-relaxed font-black text-[#1A1A1A]">
          {message}
        </p>
      </div>
    </div>
  );
}
