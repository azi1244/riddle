import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  ArrowRight, 
  Smile
} from 'lucide-react';

import { Riddle, UserProgress } from './types';
import { defaultRiddles } from './data/riddles';
import { 
  playClickSound, 
  playCorrectSound, 
  playIncorrectSound, 
  playHintSound, 
  playVictorySound, 
  setSoundEnabled 
} from './utils/audio';

import MascotVoice from './components/MascotVoice';
import Confetti from './components/Confetti';

export default function App() {
  // --- STATE ---
  const [currentRiddleIndex, setCurrentRiddleIndex] = useState<number>(0);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [lastAnswerWasCorrect, setLastAnswerWasCorrect] = useState<boolean>(true);
  const [wrongAnswerTrigger, setWrongAnswerTrigger] = useState<boolean>(false);
  
  // Mascot talking expression and dialogue
  const [mascotExpression, setMascotExpression] = useState<'happy' | 'thinking' | 'correct' | 'incorrect' | 'sleeping'>('happy');
  const [mascotMessage, setMascotMessage] = useState<string>('Hoot! Can you solve this puzzle? Let\'s go!');
  
  // Hint reveal level (0 = none, 1 = first hint, 2 = second hint, 3 = answer reveal!)
  const [hintLevel, setHintLevel] = useState<number>(0);

  // User persistent progress
  const [progress, setProgress] = useState<UserProgress>({
    solvedIds: [],
    starsCount: 0,
    unlockedCategories: [],
    streak: 1,
    lastPlayedDate: null
  });

  const currentRiddle = defaultRiddles[currentRiddleIndex];

  // --- PERSISTENCE LOADER ---
  useEffect(() => {
    const savedProgress = localStorage.getItem('kids_multichoice_progress_v2');
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        if (parsed && Array.isArray(parsed.solvedIds)) {
          parsed.solvedIds = parsed.solvedIds.filter((id: string) => 
            defaultRiddles.some(r => r.id === id)
          );
        }
        setProgress(parsed);
      } catch (err) {
        console.error('Error loading saved progress', err);
      }
    }
  }, []);

  const saveProgress = (updated: UserProgress) => {
    setProgress(updated);
    localStorage.setItem('kids_multichoice_progress_v2', JSON.stringify(updated));
  };

  // --- INITIALIZE THE RIDDLE STATE ---
  useEffect(() => {
    if (!currentRiddle) return;

    setIsSolved(false);
    setLastAnswerWasCorrect(true);
    setHintLevel(0);
    setWrongAnswerTrigger(false);
    setShowConfetti(false);

    // Dynamic mascot welcome depending on whether they solved it or if it's fresh!
    if (progress.solvedIds.includes(currentRiddle.id)) {
      setMascotExpression('happy');
      setMascotMessage(`Hoot! You already solved this one before! Can you guess it again? 🌟`);
    } else {
      setMascotExpression('happy');
      setMascotMessage(getRandomGreeting());
    }
  }, [currentRiddleIndex]);

  // --- HELPER Mascot Greetings ---
  const getRandomGreeting = (): string => {
    const greetings = [
      `I spy a juicy letter puzzle! Do you know what the correct answer is? ⭐️`,
      `Put your super-thinking cap on! Choose the perfect letter below! 🎓`,
      `Hmm, what could this be? Read the words aloud with your parents! 🌟`,
      `Let's make our smart brains even stronger! Can you crack this riddle? 🦅`
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  };

  const handleSoundToggle = () => {
    const newState = !soundOn;
    setSoundOn(newState);
    setSoundEnabled(newState);
    playClickSound();
  };

  // --- MULTIPLE CHOICE WORKFLOW ---
  const handleSelectOption = (selectedOption: string) => {
    if (isSolved) return;

    if (selectedOption.toLowerCase() === currentRiddle.answer.toLowerCase()) {
      setLastAnswerWasCorrect(true);
      handleSuccessSolved();
    } else {
      playIncorrectSound();
      setWrongAnswerTrigger(true);
      setLastAnswerWasCorrect(false);
      setIsSolved(true);
      setMascotExpression('incorrect');
      setMascotMessage(`Oops! You guessed "${selectedOption.toLowerCase()}", but the correct letter is "${currentRiddle.answer.toLowerCase()}"! It is okay, you can learn and try the next riddle! 🦉💖`);
      setTimeout(() => setWrongAnswerTrigger(false), 800);
    }
  };

  // --- SOLVED REWARD SYSTEM ---
  const handleSuccessSolved = () => {
    if (isSolved) return;

    setIsSolved(true);
    setShowConfetti(true);
    playVictorySound();
    setMascotExpression('correct');

    const encouragement = [
      `HOORAY! You got it! The correct answer is "${currentRiddle.answer.toLowerCase()}"! You are a superstar! ⭐ 🎉`,
      `Incredible brainpower! It is indeed a "${currentRiddle.answer.toLowerCase()}"! Ready for the next one? 🥳`,
      `Gold star of the day! 🌟 "${currentRiddle.answer.toLowerCase()}" is 100% correct!`
    ];
    setMascotMessage(encouragement[Math.floor(Math.random() * encouragement.length)]);

    // Update Progress
    if (!progress.solvedIds.includes(currentRiddle.id)) {
      const newSolved = [...progress.solvedIds, currentRiddle.id];
      
      // Calculate Streaks
      let newStreak = progress.streak;
      const todayString = new Date().toDateString();
      if (progress.lastPlayedDate !== todayString) {
        newStreak = progress.lastPlayedDate === new Date(Date.now() - 86400000).toDateString() 
          ? progress.streak + 1 
          : 1;
      }

      const updatedPrg: UserProgress = {
        ...progress,
        solvedIds: newSolved,
        starsCount: progress.starsCount + 3, // Each correct riddle gives 3 stars!
        streak: newStreak,
        lastPlayedDate: todayString
      };
      saveProgress(updatedPrg);
    }
  };

  // --- NAVIGATION CONTROLS ---
  const handleNextRiddle = () => {
    playClickSound();
    
    // Smooth reset and increment index
    const nextIndex = (currentRiddleIndex + 1) % defaultRiddles.length;
    setCurrentRiddleIndex(nextIndex);
    
    // Clear out screen flags
    setIsSolved(false);
    setHintLevel(0);
    setWrongAnswerTrigger(false);
    setShowConfetti(false);
  };

  const handlePrevRiddle = () => {
    playClickSound();
    
    // Smooth decrement
    const prevIndex = currentRiddleIndex > 0 ? currentRiddleIndex - 1 : defaultRiddles.length - 1;
    setCurrentRiddleIndex(prevIndex);
    
    // Clear out screen flags
    setIsSolved(false);
    setHintLevel(0);
    setWrongAnswerTrigger(false);
    setShowConfetti(false);
  };

  // --- HINT ENGINE ---
  const handleRequestHint = () => {
    if (isSolved) return;
    playHintSound();

    const nextLevel = Math.min(hintLevel + 1, 3);
    setHintLevel(nextLevel);
    setMascotExpression('thinking');

    if (nextLevel === 1) {
      setMascotMessage(`💡 Hint #1: "${currentRiddle.hints[0]}"`);
    } else if (nextLevel === 2) {
      setMascotMessage(`💡 Hint #2: "${currentRiddle.hints[1]}"`);
    } else if (nextLevel === 3) {
      setMascotMessage(`✨ Ultra Secret Hint: The answer is "${currentRiddle.answer}"! Tap it for your gold stars! 🌟`);
    }
  };

  // --- RESET ALL STATS ---
  const handleResetProgress = () => {
    playClickSound();
    const cleared = {
      solvedIds: [],
      starsCount: 0,
      unlockedCategories: [],
      streak: 1,
      lastPlayedDate: null
    };
    saveProgress(cleared);
    setCurrentRiddleIndex(0);
    setIsSolved(false);
    setHintLevel(0);
    setMascotExpression('happy');
    setMascotMessage("Your lesson progress has been reset! Let's start over from Riddle 1! You can do it! 🦉✨");
  };

  const totalRiddlesCount = defaultRiddles.length;
  const activeSolvedIds = progress.solvedIds.filter(id => defaultRiddles.some(r => r.id === id));
  const totalSolvedCount = activeSolvedIds.length;
  const progressPercent = totalRiddlesCount > 0 ? (totalSolvedCount / totalRiddlesCount) * 100 : 0;

  return (
    <div id="kids_riddles_quest_app" className="min-h-screen bg-[#FFDE59] text-[#1A1A1A] flex flex-col font-sans pb-16 relative overflow-x-hidden antialiased selection:bg-[#5CE1E6] selection:text-[#1A1A1A] border-4 md:border-[12px] border-[#1A1A1A] box-border">
      
      {/* Background cute decorative circles */}
      <div className="absolute top-10 left-5 w-24 h-12 bg-white/40 rounded-full blur-xs pointer-events-none opacity-40 animate-float-slow"></div>
      <div className="absolute top-40 right-10 w-32 h-16 bg-white/40 rounded-full blur-xs pointer-events-none opacity-40 animate-float-slow" style={{ animationDelay: '1.5s' }}></div>
      <div className="absolute bottom-20 left-12 w-28 h-12 bg-white/40 rounded-full blur-xs pointer-events-none opacity-40 animate-float-slow" style={{ animationDelay: '3s' }}></div>

      {/* Top Header Bar */}
      <header className="w-full max-w-3xl mx-auto px-4 pt-6 pb-2 flex flex-col md:flex-row md:items-center md:justify-between gap-4 z-20">
        {/* Title branding */}
        <div className="flex items-center gap-3">
          <div className="bg-[#FF5757] text-white p-3 rounded-xl border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] rotate-[-2deg] flex items-center justify-center animate-float-slow">
            <Sparkles className="w-6 h-6 stroke-[#1A1A1A] stroke-[2.5px]" />
          </div>
          <div>
            <h1 className="font-display font-black text-3xl md:text-4xl tracking-tighter uppercase text-[#1A1A1A] leading-none">
              Kids Riddle Quest
            </h1>
            <p className="text-xs font-mono font-black text-[#1A1A1A] bg-[#5CE1E6] border-2 border-[#1A1A1A] px-2.5 py-0.5 rounded-lg rotate-[1.5deg] mt-1.5 inline-block shadow-[2px_2px_0px_0px_#1A1A1A]">
              Interactive Letter Puzzles! ⭐️ 🏫
            </p>
          </div>
        </div>

        {/* Global Score Tracker (No Streak) */}
        <div className="flex items-center self-end md:self-auto gap-3">
          {/* Star count */}
          <div className="bg-white border-3 border-[#1A1A1A] py-1.5 px-4 rounded-xl flex items-center gap-2 shadow-[4px_4px_0px_0px_#1A1A1A]">
            <span className="text-xl">⭐</span>
            <span className="font-display font-black text-[#1A1A1A] text-sm uppercase">
              {progress.starsCount} <span className="text-xs font-bold text-[#1A1A1A]/80">Stars</span>
            </span>
          </div>

          {/* Audio toggle button */}
          <button
            onClick={handleSoundToggle}
            id="sound-opt-toggle"
            title={soundOn ? 'Turn off sounds' : 'Turn on sounds'}
            className={`p-2.5 rounded-xl border-3 border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] transition-all bg-white cursor-pointer button-bouncy hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#1A1A1A] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none ${
              soundOn 
                ? 'bg-[#8C52FF] text-white' 
                : 'bg-white text-gray-400'
            }`}
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-3xl mx-auto px-4 mt-2 flex flex-col gap-6 z-20 grow">

        {/* Mascot companion Pip speech box */}
        <section id="mascot-section">
          <MascotVoice 
            expression={mascotExpression} 
            message={mascotMessage}
            onClickAvatar={() => {
              const pipQuotes = [
                "Hoot! Did you know a group of owls is called a 'Parliament'? We vote on the best riddles!",
                "Squeak! Apples keep our happy cheeks red and super healthy! 🍎",
                "Keep going! Solve all the beautiful word riddles! 🦉",
                "Stars, moons, and rainbows are wonderful things in the sky! 🌈",
              ];
              setMascotExpression('happy');
              setMascotMessage(pipQuotes[Math.floor(Math.random() * pipQuotes.length)]);
            }}
          />
        </section>

        {/* Play Adventure Area Container */}
        <section id="riddle-player-board" className="relative bg-white border-[6px] border-[#1A1A1A] rounded-3xl p-6 md:p-8 shadow-[10px_10px_0px_0px_#1A1A1A] flex flex-col gap-6 overflow-hidden">
          
          {/* Confetti celebration overlays inside the card boundary */}
          <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

          {/* Core Riddle Card Header */}
          <div className="flex items-center justify-between border-b-4 border-dashed border-[#1A1A1A] pb-4 flex-wrap gap-2 text-xs">
            <span className="bg-[#FFDE59] text-[#1A1A1A] border-2 border-[#1A1A1A] font-display font-black px-3.5 py-1.5 rounded-lg shadow-[2px_2px_0px_0px_#1A1A1A] uppercase tracking-wide">
              🧩 Riddle {currentRiddleIndex + 1} of {totalRiddlesCount}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!isSolved ? (
              <motion.div
                key={`playing-${currentRiddle.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className={`flex flex-col gap-6 ${wrongAnswerTrigger ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}
                style={wrongAnswerTrigger ? {
                  animation: 'shake 0.4s ease-in-out'
                } : undefined}
              >
                {/* Riddle question in stylized quotation box */}
                <div className="bg-[#FFDE59]/20 border-4 border-[#1A1A1A] rounded-2xl p-6 md:p-8 text-center shadow-[4px_4px_0px_0px_#1A1A1A] relative">
                  <div className="absolute -top-3.5 left-6 bg-[#FF5757] text-white border-2 border-[#1A1A1A] font-display text-[10px] font-black px-3 py-1 rounded-md uppercase tracking-wider shadow-[2px_2px_0px_0px_#1A1A1A]">
                    Read the Riddle:
                  </div>
                  <HelpCircle className="w-8 h-8 text-[#1A1A1A]/70 mx-auto mb-3" />
                  <p className="font-display font-black text-lg md:text-2xl leading-relaxed text-[#1A1A1A]">
                    {currentRiddle.question}
                  </p>
                </div>

                {/* DYNAMIC MULTIPLE CHOICE LETTERS */}
                <div className="bg-amber-50/35 border-4 border-dashed border-[#1A1A1A]/30 p-5 rounded-2xl">
                  <p className="text-center text-xs font-mono font-black text-gray-500 uppercase tracking-widest mb-4">
                    👇 CHOOSE THE CORRECT LETTER 👇
                  </p>
                  <div className="grid grid-cols-3 gap-4 w-full max-w-md mx-auto">
                    {currentRiddle.options.map((opt) => (
                      <motion.button
                        key={opt}
                        id={`opt-btn-${opt}`}
                        onClick={() => handleSelectOption(opt)}
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-5 rounded-2xl border-4 border-[#1A1A1A] bg-white hover:bg-[#5CE1E6] duration-150 text-center font-display font-black text-[#1A1A1A] flex flex-col items-center justify-center gap-1 shadow-[5px_5px_0px_0px_#1A1A1A] cursor-pointer"
                      >
                        <span className="text-[10px] font-mono text-gray-400 font-extrabold uppercase select-none">
                          LETTER
                        </span>
                        <span className="text-4xl md:text-5xl my-1">{opt.toLowerCase()}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

              </motion.div>
            ) : (
              // SOLVED POST-SOLVE STATE BUBBLE
              <motion.div
                key="solved-stage"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="bg-white border-4 md:border-[6px] border-[#1A1A1A] rounded-2xl p-6 md:p-8 text-center max-w-xl mx-auto w-full shadow-[8px_8px_0px_0px_#1A1A1A] select-none text-[#1A1A1A]"
              >
                {lastAnswerWasCorrect ? (
                  <>
                    {/* Golden Trophy Badge */}
                    <div className="relative w-20 h-20 bg-[#FFDE59] text-[#1A1A1A] rounded-full border-4 border-[#1A1A1A] flex items-center justify-center mx-auto text-4xl shadow-[4px_4px_0px_0px_#1A1A1A] rotate-[4deg] mb-4">
                      <div className="absolute inset-0 rounded-full border-4 border-dashed border-white opacity-40 animate-spin" style={{ animationDuration: '10s' }} />
                      🏆
                    </div>

                    <h3 className="font-display font-black text-2xl md:text-3xl text-[#1A1A1A] mb-1 leading-tight uppercase tracking-tight">
                      Super Solving, Kiddo!
                    </h3>
                    
                    <p className="text-xs font-mono font-black text-[#1A1A1A] bg-[#5CE1E6] border-2 border-[#1A1A1A] px-3.5 py-1 rounded-lg inline-block mb-5 shadow-[2px_2px_0px_0px_#1A1A1A] uppercase">
                      Earned +3 Gold Stars ⭐
                    </p>
                  </>
                ) : (
                  <>
                    {/* Red Marker Badge */}
                    <div className="relative w-20 h-20 bg-[#FF5757] text-white rounded-full border-4 border-[#1A1A1A] flex items-center justify-center mx-auto text-4xl shadow-[4px_4px_0px_0px_#1A1A1A] rotate-[-4deg] mb-4">
                      ❌
                    </div>

                    <h3 className="font-display font-black text-2xl md:text-3xl text-[#FF5757] mb-1 leading-tight uppercase tracking-tight">
                      Incorrect!
                    </h3>
                    
                    <p className="text-xs font-mono font-black text-[#1A1A1A] bg-[#FFDE59] border-2 border-[#1A1A1A] px-3.5 py-1 rounded-lg inline-block mb-5 shadow-[2px_2px_0px_0px_#1A1A1A] uppercase">
                      The correct answer is: <span className="bg-[#8C52FF] text-white px-2 py-0.5 rounded font-black text-sm">{currentRiddle.answer.toLowerCase()}</span>
                    </p>
                  </>
                )}

                {/* Educational fun fact brain spark */}
                <div className="bg-[#5CE1E6]/10 border-4 border-[#1A1A1A] rounded-2xl p-4 md:p-5 shadow-[4px_4px_0px_0px_#1A1A1A] text-left text-[#1A1A1A] text-sm leading-relaxed mb-6">
                  <div className="flex items-center gap-1.5 font-display font-black text-[#1A1A1A] uppercase tracking-wider mb-2 text-xs md:text-sm">
                    <Smile className="w-4 h-4 text-[#8C52FF]" />
                    <span>💡 Pip's Fun Fact Spark:</span>
                  </div>
                  <p className="text-xs md:text-sm text-gray-800 font-bold leading-relaxed">
                    {currentRiddle.funFact}
                  </p>
                </div>

                {/* Navigation Button */}
                <div className="flex items-center justify-center mt-2">
                  <button
                    onClick={handleNextRiddle}
                    id="next-riddle-btn"
                    className="bg-[#FFCE59] hover:bg-[#FFCE59]/95 text-[#1A1A1A] border-3 border-[#1A1A1A] font-display font-black text-base py-3 px-8 rounded-2xl shadow-[4px_4px_0px_0px_#1A1A1A] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all flex items-center gap-2 cursor-pointer z-10 uppercase tracking-tight"
                  >
                    <span>Next Riddle!</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

          {/* Simple Linear Navigation Buttons for Previous / Next (Available at bottom corners inside playing board) */}
          <div className="flex justify-between items-center pt-4 border-t-2 border-dashed border-gray-200 mt-2">
            <button
              onClick={handlePrevRiddle}
              id="prev-navigation-btn"
              className="bg-white hover:bg-gray-50 border-3 border-[#1A1A1A] text-[#1A1A1A] font-display font-black text-xs py-2 px-4 rounded-xl cursor-pointer shadow-[2px_2px_0px_0px_#1A1A1A] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-all flex items-center gap-1"
            >
              <span>◀ Back</span>
            </button>

            <span className="text-[11px] font-mono font-black text-gray-500 uppercase tracking-wide">
              Riddle {currentRiddleIndex + 1} of {totalRiddlesCount}
            </span>

            <button
              onClick={handleNextRiddle}
              id="next-navigation-btn"
              className="bg-white hover:bg-gray-50 border-3 border-[#1A1A1A] text-[#1A1A1A] font-display font-black text-xs py-2 px-4 rounded-xl cursor-pointer shadow-[2px_2px_0px_0px_#1A1A1A] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-all flex items-center gap-1"
            >
              <span>Next ▶</span>
            </button>
          </div>

        </section>

        {/* 🔄 STEP 3: RESTART SCHOOL ADVENTURE */}
        <section id="game-reset-section" className="flex flex-col gap-4 mt-2">
          <div className="bg-white text-[#1A1A1A] rounded-3xl p-6 border-4 border-[#1A1A1A] shadow-[8px_8px_0px_0px_#1A1A1A] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <h3 className="font-display font-black text-sm md:text-base uppercase tracking-tight text-[#1A1A1A] leading-none mb-1.5 flex items-center gap-2">
                🔄 Restart School Adventure
              </h3>
              <p className="text-[11px] text-gray-600 font-bold leading-normal">
                Reset student gold stars, accomplishments, and solved puzzle states to start the lesson over from scratch!
              </p>
            </div>
            
            <button
              onClick={handleResetProgress}
              id="reset-lesson-btn"
              className="bg-[#FF5757] hover:bg-[#FF5757]/90 text-white border-3 border-[#1A1A1A] font-display font-black text-xs py-3 px-5 rounded-xl cursor-pointer shadow-[3px_3px_0px_0px_#1A1A1A] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#1A1A1A] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all shrink-0 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Lesson Progress</span>
            </button>
          </div>
        </section>

        {/* Global Developer Reset Pedestal Footer (Cute, tidy) */}
        <footer className="text-center mt-4">
          <button
            onClick={handleResetProgress}
            id="reset-stats-btn"
            className="text-[10px] font-mono text-orange-850/65 tracking-wider uppercase hover:text-orange-950 p-2 select-none font-bold cursor-pointer"
          >
            🔄 Reset Game Progress & Solved Cards
          </button>
          
          <p className="text-[10px] text-gray-400 font-medium mt-1 select-none">
            Designed for Young Learners • Simple & Direct Multiple Choice Fun
          </p>
        </footer>

      </main>
    </div>
  );
}
