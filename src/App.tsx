import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Play, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Skull, 
  Activity, 
  Sparkles, 
  ShieldAlert, 
  Gamepad2, 
  Award,
  Zap,
  Flame,
  ChevronRight,
  Info
} from 'lucide-react';
import { CHARACTERS } from './gameData';
import { CharacterId, JankenChoice, JankenResult, GameState, CharacterData, ScenarioBranch } from './types';

// Simple Web Audio API Retro synthesizer for 8-bit game sounds
const playRetroSound = (type: 'win' | 'lose' | 'draw' | 'click' | 'impact' | 'powerUp') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'win') {
      // Little triumphant major arpeggio
      osc.type = 'square';
      gain.gain.setValueAtTime(0.1, now);
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      gain.gain.setValueAtTime(0.1, now + 0.24);
      gain.gain.linearRampToValueAtTime(0, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'lose') {
      // Sad falling chord
      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.15, now);
      osc.frequency.setValueAtTime(293.66, now); // D4
      osc.frequency.exponentialRampToValueAtTime(146.83, now + 0.15); // D3
      osc.frequency.exponentialRampToValueAtTime(98.00, now + 0.35); // G2
      gain.gain.setValueAtTime(0.15, now + 0.15);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'draw') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.setValueAtTime(349, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'impact') {
      // Deep bass rumble explosion
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'powerUp') {
      // Retro ascending laser sweep
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (e) {
    console.warn("Web Audio block or context failure", e);
  }
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    currentView: 'title',
    activeCharacterId: null,
    currentPhase: 1,
    affection: 0,
    durability: 100,
    history: [],
    typingIndex: 0
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeStoryLineIndex, setActiveStoryLineIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [typedText, setTypedText] = useState('');
  
  // Janken states
  const [playerHand, setPlayerHand] = useState<JankenChoice | null>(null);
  const [fatherHand, setFatherHand] = useState<JankenChoice | null>(null);
  const [finalJankenResult, setFinalJankenResult] = useState<JankenResult | null>(null);
  const [activeBranch, setActiveBranch] = useState<ScenarioBranch | null>(null);
  const [isJankenDueling, setIsJankenDueling] = useState(false);
  const [showVSDadScreen, setShowVSDadScreen] = useState(false);

  // BGM Control
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio('/Funny-Bubbles-Happy-Classical-Music(chosic.com).mp3');
    audio.loop = true;
    audio.volume = 0.2; // 控えめで心地よい音量
    bgmRef.current = audio;

    if (soundEnabled) {
      audio.play().catch(err => {
        console.log("Autoplay blocked or waiting for user interaction:", err);
      });
    }

    return () => {
      audio.pause();
      bgmRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;

    if (soundEnabled) {
      audio.play().catch(err => {
        console.log("BGM play failed or waiting for gesture:", err);
      });
    } else {
      audio.pause();
    }
  }, [soundEnabled]);

  useEffect(() => {
    const handleGesture = () => {
      const audio = bgmRef.current;
      if (audio && soundEnabled && audio.paused) {
        audio.play().catch(() => {});
      }
    };

    window.addEventListener('click', handleGesture);
    window.addEventListener('touchstart', handleGesture);

    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
    };
  }, [soundEnabled]);

  // Sound play wrapper
  const triggerSound = (type: 'win' | 'lose' | 'draw' | 'click' | 'impact' | 'powerUp') => {
    if (soundEnabled) {
      playRetroSound(type);
    }
  };

  const activeCharData = CHARACTERS.find(c => c.id === gameState.activeCharacterId) || null;

  // Handle progressive text typing effect
  useEffect(() => {
    if (gameState.currentView === 'novel' && activeCharData) {
      const activePhase = activeCharData.phases[gameState.currentPhase];
      const currentLines = activePhase.introLines;
      
      if (activeStoryLineIndex < currentLines.length) {
        const fullText = currentLines[activeStoryLineIndex].text;
        setIsTyping(true);
        setTypedText('');
        let index = 0;
        
        const interval = setInterval(() => {
          setTypedText(prev => prev + fullText[index]);
          index++;
          if (index >= fullText.length) {
            clearInterval(interval);
            setIsTyping(false);
          }
        }, 15); // Fast typing speed

        return () => clearInterval(interval);
      }
    }
  }, [gameState.currentView, gameState.currentPhase, activeStoryLineIndex, gameState.activeCharacterId]);

  // Handle sub-dialogue typing for Janken outcome branches
  useEffect(() => {
    if (gameState.currentView === 'transition' && activeBranch) {
      const fullText = activeBranch.narrative;
      setIsTyping(true);
      setTypedText('');
      let index = 0;
      
      const interval = setInterval(() => {
        setTypedText(prev => prev + fullText[index]);
        index++;
        if (index >= fullText.length) {
          clearInterval(interval);
          setIsTyping(false);
        }
      }, 15);

      return () => clearInterval(interval);
    }
  }, [gameState.currentView, activeBranch]);

  // Start the game or change character
  const handleStartGame = () => {
    triggerSound('click');
    setGameState(prev => ({
      ...prev,
      currentView: 'select',
      activeCharacterId: null,
      currentPhase: 1,
      affection: 0,
      durability: 100,
      history: []
    }));
    setActiveStoryLineIndex(0);
    setPlayerHand(null);
    setFatherHand(null);
    setFinalJankenResult(null);
    setActiveBranch(null);
  };

  const handleSelectCharacter = (id: CharacterId) => {
    triggerSound('powerUp');
    setGameState(prev => ({
      ...prev,
      activeCharacterId: id,
      currentView: 'novel',
      currentPhase: 1,
      affection: 0,
      durability: 100,
      history: []
    }));
    setActiveStoryLineIndex(0);
    setPlayerHand(null);
    setFatherHand(null);
    setFinalJankenResult(null);
    setActiveBranch(null);
  };

  // Skip or proceed novel line
  const handleNextNovelLine = () => {
    if (!activeCharData) return;
    const activePhase = activeCharData.phases[gameState.currentPhase];
    
    if (isTyping) {
      // Instant finish typing
      const fullText = gameState.currentView === 'transition' && activeBranch 
        ? activeBranch.narrative 
        : activePhase.introLines[activeStoryLineIndex].text;
      setTypedText(fullText);
      setIsTyping(false);
      triggerSound('click');
      return;
    }

    triggerSound('click');

    if (gameState.currentView === 'transition') {
      // We finished seeing the result of the duel, now transition to the next Phase or Ending
      if (gameState.durability <= 0) {
        // Dead!
        setGameState(prev => ({ ...prev, currentView: 'ending' }));
        triggerSound('lose');
      } else if (gameState.currentPhase === 3) {
        // Complete current target endings
        setGameState(prev => ({ ...prev, currentView: 'ending' }));
        // Play final outcome sound
        const finalWins = gameState.history.filter(h => h === 'win').length;
        if (finalWins >= 2) {
          triggerSound('win');
        } else if (gameState.history.filter(h => h === 'lose').length >= 2) {
          triggerSound('lose');
        } else {
          triggerSound('draw');
        }
      } else {
        // Proceed to next phase
        setGameState(prev => ({
          ...prev,
          currentPhase: (prev.currentPhase + 1) as 1 | 2 | 3,
          currentView: 'novel'
        }));
        setActiveStoryLineIndex(0);
        setPlayerHand(null);
        setFatherHand(null);
        setFinalJankenResult(null);
        setActiveBranch(null);
      }
      return;
    }

    // Normal novel progression
    if (activeStoryLineIndex + 1 < activePhase.introLines.length) {
      setActiveStoryLineIndex(prev => prev + 1);
    } else {
      // Transition to Janken cutscreen triggers
      setShowVSDadScreen(true);
      triggerSound('impact');
      setTimeout(() => {
        setShowVSDadScreen(false);
        setGameState(prev => ({
          ...prev,
          currentView: 'janken'
        }));
      }, 2500);
    }
  };

  // Perform Janken calculation
  const executeJanken = (pHand: JankenChoice) => {
    if (isJankenDueling) return;
    setIsJankenDueling(true);
    setPlayerHand(pHand);
    triggerSound('click');

    // Simple suspense rolling effect
    let count = 0;
    const choices: JankenChoice[] = ['rock', 'scissors', 'paper'];
    
    const interval = setInterval(() => {
      setFatherHand(choices[count % 3]);
      count++;
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      
      // Random generation for father's hand
      const fHand = choices[Math.floor(Math.random() * 3)];
      setFatherHand(fHand);
      
      // Calculate winner
      // rock beats scissors (win), scissors beats paper (win), paper beats rock (win)
      let outcome: JankenResult = 'draw';
      if (pHand === fHand) {
        outcome = 'draw';
      } else if (
        (pHand === 'rock' && fHand === 'scissors') ||
        (pHand === 'scissors' && fHand === 'paper') ||
        (pHand === 'paper' && fHand === 'rock')
      ) {
        outcome = 'win';
      } else {
        outcome = 'lose';
      }

      setFinalJankenResult(outcome);
      
      // sound feedback
      if (outcome === 'win') triggerSound('win');
      if (outcome === 'lose') triggerSound('lose');
      if (outcome === 'draw') triggerSound('draw');

      // Set the outcome scenario branch
      if (activeCharData) {
        const activePhase = activeCharData.phases[gameState.currentPhase];
        const branch = activePhase.branches[outcome];
        setActiveBranch(branch);
      }

      setTimeout(() => {
        setIsJankenDueling(false);
      }, 500);

    }, 1500);
  };

  // Confirm Janken result and transition to text narrative reaction
  const handleAcceptJankenResult = () => {
    if (!activeBranch) return;
    triggerSound('powerUp');

    setGameState(prev => {
      const nextAffection = prev.affection + activeBranch.affectionDelta;
      const nextDurability = Math.max(0, Math.min(100, prev.durability + activeBranch.durabilityDelta));
      const nextHistory = [...prev.history, finalJankenResult as JankenResult];
      
      return {
        ...prev,
        currentView: 'transition',
        affection: nextAffection,
        durability: nextDurability,
        history: nextHistory
      };
    });
  };

  // Determine actual achieved ending
  const getEndingType = (): 'happy' | 'dead' | 'normal' => {
    if (gameState.durability <= 0) return 'dead';
    
    const wins = gameState.history.filter(h => h === 'win').length;
    const loses = gameState.history.filter(h => h === 'lose').length;
    
    if (wins >= 2 && loses === 0) return 'happy';
    if (wins >= 2 && gameState.durability > 30) return 'happy';
    if (loses >= 2) return 'dead';
    
    return 'normal';
  };

  const getHandEmoji = (hand: JankenChoice | null) => {
    switch (hand) {
      case 'rock': return '✊';
      case 'scissors': return '✌️';
      case 'paper': return '✋';
      default: return '❓';
    };
  };

  const getHandNameJa = (hand: JankenChoice | null) => {
    switch (hand) {
      case 'rock': return 'グー';
      case 'scissors': return 'チョキ';
      case 'paper': return 'パー';
      default: return '未選択';
    };
  };

  return (
    <div id="retro-game-body" className="min-h-screen bg-neutral-950 font-sans text-neutral-200 selection:bg-red-600 selection:text-white relative overflow-hidden flex flex-col justify-between">
      
      {/* Absolute Ambient Grid / Cyber particles Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#121212_1px,transparent_1px),linear-gradient(to_bottom,#121212_1px,transparent_1px)] bg-[size:24px_24px] opacity-35 pointer-events-none" />
      
      {/* Floating Red Ember particles */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/5 w-1 h-1 bg-red-600 rounded-full animate-ping opacity-60 duration-1000" />
        <div className="absolute top-3/4 left-2/3 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse opacity-40 duration-700" />
        <div className="absolute top-2/3 left-1/12 w-1 h-1 bg-red-400 rounded-full animate-pulse opacity-50 duration-500" />
        <div className="absolute top-1/10 left-4/5 w-2 h-2 bg-red-700 rounded-full animate-ping opacity-30 duration-1200" />
      </div>

      {/* HEADER CONTROL BAR */}
      <header className="z-10 w-full shrink-0 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2" id="nav-brand">
          <Gamepad2 className="w-5 h-5 text-red-500 animate-bounce" />
          <span className="font-mono text-xs tracking-widest text-neutral-400">PROJECT: DOKIDOKI</span>
          <span className="text-red-500 font-black text-sm tracking-wide bg-red-950/40 px-2 py-0.5 border border-red-900/30 rounded">ユウジ・ロウ</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Info Badge */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-neutral-400 bg-neutral-950 px-2 py-1 rounded border border-neutral-800">
            <Info className="w-3.5 h-3.5 text-amber-500" />
            <span>対戦相手: 内なる父 ユウイチ・ロウ</span>
          </div>

          <button 
            id="btn-sound-toggle"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1 px-2.5 rounded border border-neutral-800 hover:border-neutral-600 bg-neutral-950 hover:bg-neutral-900 transition-colors text-xs flex items-center gap-1"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-green-400" />
                <span className="text-neutral-300">音: オン</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-neutral-500" />
                <span className="text-neutral-500">音: オフ</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* RUMBLE & INTENSITY FLASHER OVERLAYS */}
      <AnimatePresence>
        {showVSDadScreen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-red-950/95 flex flex-col items-center justify-center text-center p-6 border-4 border-red-600 m-3 rounded-lg"
          >
            {/* Horizontal scan line */}
            <div className="absolute inset-x-0 h-1 bg-red-500 top-1/2 shadow-[0_0_15px_#ff0000] animate-bounce pointer-events-none" />
            
            <motion.div
              animate={{ scale: [1, 1.15, 1], rotate: [-2, 2, -2, 0] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="text-red-500 font-black text-6xl md:text-8xl tracking-tighter drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]"
            >
              VS DAD
            </motion.div>
            
            <div className="mt-8 relative w-48 h-48 rounded-full border-4 border-dashed border-red-500 bg-red-900/30 flex items-center justify-center p-1">
              <span className="text-8xl select-none">🧔</span>
              <div className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-35" />
            </div>

            <h2 className="mt-6 text-2xl md:text-3xl text-neutral-100 font-extrabold tracking-widest drop-shadow">
              精神世界：親父との宿命対決
            </h2>
            <p className="mt-2 max-w-md text-sm text-red-300 leading-relaxed">
              内なるユウイチ・ロウが究極の二者択一を迫る！<br />じゃんけんに勝利し、宿命をねじ伏せろ！
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE VIEWPORT */}
      <main className="grow w-full max-w-4xl mx-auto px-4 py-6 flex flex-col justify-center items-center select-none">
        
        {/* =============== VIEW 1: TITLE SCREEN =============== */}
        {gameState.currentView === 'title' && (
          <motion.div 
            id="view-title"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex flex-col items-center justify-center py-6 text-center"
          >
            {/* Gorgeous pixel title badge */}
            <div className="mb-4 inline-flex items-center gap-1.5 bg-red-950/80 border border-red-800 text-red-400 px-3 py-1 rounded-full text-xs font-semibold tracking-widest animate-pulse">
              <Flame className="w-3.5 h-3.5 text-red-500 fill-current" />
              <span>運命介入型 恋愛ビジュアルノベル</span>
            </div>

            {/* Title text */}
            <div className="relative mt-2">
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-red-600 drop-shadow-[0_5px_10px_rgba(0,0,0,1)] uppercase">
                ドキドキ
                <span className="block text-white mt-1 filter drop-shadow-[0_2px_15px_rgba(239,68,68,0.8)]">ユウジ・ロウ</span>
              </h1>
              
              {/* Spiky pixel-art elements */}
              <div className="absolute -top-6 -right-6 text-4xl transform rotate-12 scale-x-[-1] animate-bounce">⚡</div>
              <div className="absolute -bottom-4 -left-6 text-4xl animate-pulse">🔥</div>
            </div>

            {/* Simple pixelated subtitle */}
            <p className="mt-8 text-neutral-400 text-sm max-w-lg leading-relaxed bg-neutral-900/60 p-3 rounded border border-neutral-800">
              「俺に惚れるか、俺が惚れさせるか――宿命を決めるのは、実父とのじゃんけんだッ！」<br/>
              最強の男が挑む、極限のシュール恋愛バトル。
            </p>

            {/* Action buttons */}
            <div className="mt-10 flex flex-col gap-3 w-full max-w-xs">
              <button 
                id="btn-start"
                onClick={handleStartGame}
                className="group relative bg-red-700 hover:bg-red-600 text-neutral-100 font-extrabold text-lg py-4 px-6 rounded-lg transition-all border-b-4 border-red-950 hover:border-red-900 hover:translate-y-[-2px] active:translate-y-[2px] shadow-[0_5px_15px_rgba(220,38,38,0.4)] flex items-center justify-center gap-2 active:border-b-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current text-white group-hover:scale-110 transition-transform" />
                <span>勝負を開始する（本気）</span>
              </button>
              
              {/* Dev spec disclaimer */}
              <div className="text-[10px] text-neutral-500 font-mono mt-4">
                仕様書：v1.2 準拠 / 2Dピクセル仕様 / WebAudio-8bit-Engine搭載
              </div>
            </div>
          </motion.div>
        )}

        {/* =============== VIEW 2: CHARACTER SELECT SCREEN =============== */}
        {gameState.currentView === 'select' && (
          <motion.div 
            id="view-select"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-100 tracking-tight">攻略対象選択</h2>
              <p className="text-xs text-neutral-400 mt-1">
                己の筋肉と運命が惹きつけられるパートナーを選択せよ。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xl:gap-6 mt-2">
              {CHARACTERS.map((char) => {
                const isSelected = gameState.activeCharacterId === char.id;
                return (
                  <div 
                    key={char.id}
                    id={`char-card-${char.id}`}
                    onClick={() => handleSelectCharacter(char.id)}
                    className={`cursor-pointer rounded-xl border-2 transition-all p-4 flex flex-col justify-between hover:translate-y-[-4px] bg-gradient-to-b ${char.avatarStyle} ${
                      isSelected ? 'border-red-500 scale-[1.02] ring-2 ring-red-600/50' : 'border-neutral-800/80 hover:border-neutral-600 hover:bg-neutral-900/60'
                    }`}
                  >
                    <div>
                      {/* Character Avatar placeholder drawn beautifully in CSS */}
                      <div className="w-full h-36 bg-neutral-950/80 rounded-lg relative flex items-center justify-center border border-neutral-800 overflow-hidden mb-4">
                        
                        {/* 1. ROBBOT */}
                        {char.id === 'robot' && (
                          <div className="flex flex-col items-center">
                            <div className="w-16 h-12 bg-neutral-800 rounded-md border-2 border-neutral-600 p-1 flex items-center justify-center shadow-inner relative">
                              <div className="absolute -top-3 w-0.5 h-3 bg-neutral-500" />
                              <div className="absolute -top-4 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                              {/* CRT Screen */}
                              <div className="w-full h-full bg-slate-900 rounded border border-neutral-700 flex items-center justify-center">
                                <span className="text-green-500 font-mono text-lg animate-ping">⚡</span>
                              </div>
                            </div>
                            <div className="w-12 h-10 bg-neutral-800 border-x-2 border-slate-700 mt-1" />
                            <div className="w-20 h-2 bg-slate-700 rounded-full mt-0.5" />
                          </div>
                        )}

                        {/* 2. WOMAN */}
                        {char.id === 'woman' && (
                          <div className="flex flex-col items-center relative w-full h-full justify-center">
                            {/* Gym shadow backdrop */}
                            <div className="w-16 h-16 rounded-full bg-purple-950/60 border border-purple-800/50 flex items-center justify-center">
                              {/* Sleepy face emoji styling */}
                              <span className="text-4xl filter saturate-75">👩‍⚕️</span>
                            </div>
                            <div className="absolute bottom-1 right-2 bg-purple-950/90 text-[10px] text-purple-400 border border-purple-800 px-1 rounded">
                              COACH
                            </div>
                          </div>
                        )}

                        {/* 3. ZEUS */}
                        {char.id === 'zeus' && (
                          <div className="flex flex-col items-center relative w-full h-full justify-center">
                            {/* Cardboard box shape */}
                            <div className="absolute bottom-1 bg-amber-950/40 text-[9px] text-amber-500 font-mono border border-amber-800/60 px-1.5 py-0.5 rounded">
                              段ボール【王座】
                            </div>
                            <div className="w-16 h-16 rounded-full bg-amber-950 border border-amber-800 flex items-center justify-center">
                              <span className="text-4xl select-none">🧙‍♂️</span>
                            </div>
                            {/* Sparks */}
                            <div className="absolute top-2 left-4 text-amber-500 text-xs animate-bounce">⚡</div>
                          </div>
                        )}
                        
                      </div>

                      <div className="inline-block bg-neutral-900/90 text-[10px] font-mono tracking-widest text-[#f59e0b] px-2 py-0.5 rounded border border-amber-500/20 mb-2">
                        {char.title}
                      </div>
                      
                      <h3 className="text-lg font-bold text-neutral-100 flex items-center gap-1.5">
                        {char.name}
                        {char.id === 'robot' && <span className="text-xs bg-slate-800 px-1.5 py-0.2 text-slate-400 rounded">無性別</span>}
                        {char.id === 'woman' && <span className="text-xs bg-purple-900 px-1.5 py-0.2 text-purple-200 rounded">女性</span>}
                        {char.id === 'zeus' && <span className="text-xs bg-amber-900 px-1.5 py-0.2 text-amber-200 rounded">神</span>}
                      </h3>
                      
                      <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                        {char.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-800">
                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                        <span>耐久タイプ</span>
                        <span className="text-neutral-300">{char.batteryName}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <button 
                id="btn-back-to-title"
                onClick={() => {
                  triggerSound('click');
                  setGameState(prev => ({ ...prev, currentView: 'title' }));
                }}
                className="text-xs text-neutral-400 hover:text-neutral-200 underline decoration-dotted transition-colors"
              >
                タイトルへ戻る
              </button>
            </div>
          </motion.div>
        )}

        {/* =============== VIEW 3: NOVEL DIALOGUE PART =============== */}
        {gameState.currentView === 'novel' && activeCharData && (
          <motion.div 
            id="view-novel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col gap-4 relative"
          >
            {/* Status Panel Header */}
            <div className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 flex flex-wrap gap-4 items-center justify-between z-10 text-xs">
              <div className="flex items-center gap-2">
                <span className="bg-red-950 text-red-400 font-extrabold px-2.5 py-1 rounded border border-red-900 tracking-wide text-xs">
                  ユウジ・ロウ
                </span>
                <span className="text-neutral-400">➡️</span>
                <span className="bg-neutral-950 font-bold px-2 py-1 rounded border border-neutral-800">
                  {activeCharData.name}
                </span>
              </div>

              {/* Progress counter */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-neutral-400">フェーズ:</span>
                  <span className="text-amber-500 font-extrabold font-mono text-sm bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
                    {gameState.currentPhase} / 3
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <Heart className={`w-4 h-4 ${gameState.affection > 0 ? "text-red-500 fill-current animate-pulse" : "text-neutral-600"}`} />
                  <span className="font-mono font-bold text-red-500">
                    {gameState.affection}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 ml-2">
                  <span className="text-neutral-400 text-[10px] hidden sm:inline">{activeCharData.batteryName}:</span>
                  <div className="w-20 bg-neutral-950 h-2 rounded border border-neutral-800 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        gameState.durability > 50 ? 'bg-green-500' : gameState.durability > 25 ? 'bg-amber-500' : 'bg-red-600'
                      }`}
                      style={{ width: `${gameState.durability}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-neutral-400 font-bold">{gameState.durability}%</span>
                </div>
              </div>
            </div>

            {/* Stage Frame / Render 2D Pixel Character Sprite */}
            <div className="w-full bg-neutral-950 rounded-xl h-64 md:h-80 border-2 border-neutral-800 flex items-center justify-center relative overflow-hidden shadow-2xl">
              
              {/* Dynamic Retro Backdrop */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-neutral-900/60 border-t border-neutral-800/40 pointer-events-none" />
              
              {/* Render Yuji-ro Avatar on the LEFT side */}
              <div className="absolute left-6 bottom-0 w-32 md:w-40 z-10 hidden sm:flex flex-col items-center">
                <div className="text-[10px] bg-red-950/80 text-red-400 border border-red-900 px-1.5 rounded-full mb-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                  <span>最強漢</span>
                </div>
                {/* SVG Drawing of Yuji-ro */}
                <svg viewBox="0 0 100 120" className="w-24 h-28 drop-shadow-[0_4px_10px_rgba(239,68,68,0.4)]">
                  {/* Spiky Red Hair */}
                  <path d="M15,50 L25,10 L35,35 L50,5 L65,35 L75,10 L85,50" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
                  <path d="M25,45 L30,20 L40,40 L50,15 L60,40 L70,20 L75,45" fill="#ef4444" />
                  {/* Massive muscular neck */}
                  <rect x="40" y="70" width="20" height="20" fill="#eab308" stroke="#451a03" strokeWidth="2" />
                  {/* Strong shoulders */}
                  <path d="M5,95 L95,95 L80,120 L20,120 Z" fill="#b45309" stroke="#451a03" strokeWidth="2" />
                  <path d="M15,95 L85,95 L75,120 L25,120 Z" fill="#92400e" />
                  {/* Arm lines crossed */}
                  <rect x="25" y="100" width="50" height="12" fill="#78350f" rx="3" stroke="#451a03" strokeWidth="2" />
                  {/* Determined Face */}
                  <rect x="28" y="45" width="44" height="32" fill="#fef08a" rx="4" stroke="#451a03" strokeWidth="2" />
                  {/* Severe eyes */}
                  <path d="M34,58 L44,60 M66,58 L56,60" stroke="#000" strokeWidth="3" strokeLinecap="round" />
                  {/* Mouth grit */}
                  <line x1="42" y1="68" x2="58" y2="68" stroke="#000" strokeWidth="2" />
                  {/* Cheeks Blush (Conditional visually) */}
                  {gameState.affection > 0 && (
                    <>
                      <ellipse cx="36" cy="65" rx="4" ry="2" fill="#ef4444" opacity="0.6" />
                      <ellipse cx="64" cy="65" rx="4" ry="2" fill="#ef4444" opacity="0.6" />
                    </>
                  )}
                </svg>
                <div className="bg-neutral-900 border border-neutral-800 text-neutral-300 text-[10px] py-0.5 px-2 rounded-full font-mono mt-1">
                  ユウジ・ロウ
                </div>
              </div>

              {/* VS Sword indicator */}
              <div className="absolute top-1/2 left-2/5 -translate-y-1/2 text-2xl text-red-500 font-extrabold z-0 opacity-40 select-none hidden sm:block">
                ⚔️
              </div>

              {/* Render Target Sprite on the RIGHT side */}
              <div className="absolute right-6 sm:right-12 bottom-0 w-44 flex flex-col items-center">
                <div className="mb-1 text-center bg-neutral-900/90 text-[10px] border border-neutral-800 px-2 py-0.5 rounded text-neutral-300">
                  {activeCharData.id === 'robot' && "🔋 " + (gameState.durability > 50 ? '動作安定' : gameState.durability > 0 ? '警告・不具合' : '機能停止')}
                  {activeCharData.id === 'woman' && "📝 管理状況: " + (gameState.durability > 50 ? '優良' : gameState.durability > 0 ? '要チェック' : '破綻')}
                  {activeCharData.id === 'zeus' && "👑 信仰: " + (gameState.durability > 50 ? '温存' : gameState.durability > 0 ? '消えそう' : '完全消滅')}
                </div>
                
                {/* Visual rendering logic based on active companion */}
                {activeCharData.id === 'robot' && (
                  <svg viewBox="0 0 100 120" className="w-28 h-32 drop-shadow-[0_4px_10px_rgba(59,130,246,0.2)] animate-pulse">
                    {/* Metal body */}
                    <rect x="25" y="45" width="50" height="40" fill="#475569" rx="6" stroke="#334155" strokeWidth="2" />
                    {/* Monitor frame */}
                    <rect x="30" y="50" width="40" height="30" fill="#0f172a" rx="4" stroke="#64748b" strokeWidth="2" />
                    {/* Glowing face */}
                    <text x="50" y="70" textAnchor="middle" fill="#22c55e" fontSize="11" fontFamily="monospace" className="font-bold select-none">
                      {gameState.durability <= 0 ? 'x_x' : gameState.affection > 1 ? '^///^' : gameState.affection > 0 ? '^-^' : 'o_o'}
                    </text>
                    {/* Red battery flash pointer if low */}
                    {gameState.durability < 40 && (
                      <circle cx="64" cy="56" r="2.5" fill="#ef4444" className="animate-ping" />
                    )}
                    {/* Little Antenna */}
                    <line x1="50" y1="45" x2="50" y2="30" stroke="#64748b" strokeWidth="3" />
                    <circle cx="50" cy="27" r="4.5" fill="#3b82f6" />
                    {/* Structural platform neck and body bottom */}
                    <rect x="42" y="85" width="16" height="15" fill="#334155" stroke="#1e293b" />
                    <rect x="20" y="100" width="60" height="8" fill="#1e293b" rx="2" />
                  </svg>
                )}

                {activeCharData.id === 'woman' && (
                  <svg viewBox="0 0 100 120" className="w-28 h-32 drop-shadow-[0_4px_10px_rgba(168,85,247,0.2)]">
                    {/* Downer Style female avatar */}
                    {/* Sleepy hair back */}
                    <path d="M15,40 Q50,5 85,40 L80,105 L20,105 Z" fill="#4c1d95" />
                    <path d="M25,25 Q50,-5 75,25" fill="#311042" />
                    {/* Face */}
                    <rect x="30" y="38" width="40" height="34" fill="#ffedd5" rx="3" stroke="#2e1065" strokeWidth="2" />
                    {/* Half-lidded drop style sharp eyes */}
                    <path d="M34,50 Q41,53 45,50" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
                    <line x1="33" y1="47" x2="46" y2="48" stroke="#581c87" strokeWidth="2.5" />
                    <path d="M66,50 Q59,53 55,50" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
                    <line x1="67" y1="47" x2="54" y2="48" stroke="#581c87" strokeWidth="2.5" />
                    {/* Little blush lines if happy */}
                    {gameState.affection > 0 && (
                      <path d="M33,59 L38,59 M62,59 L67,59" stroke="#ef4444" strokeWidth="2" />
                    )}
                    {/* Cool mouth - fine thin line */}
                    <line x1="46" y1="62" x2="54" y2="62" stroke="#000" strokeWidth="2.5" />
                    {/* Gym High Collar Jacket */}
                    <path d="M20,100 L80,100 L75,120 L25,120 Z" fill="#6d28d9" stroke="#2e1065" strokeWidth="2" />
                    <rect x="42" y="72" width="16" height="28" fill="#1e1b4b" stroke="#2e1065" strokeWidth="2" />
                    {/* Zipper details */}
                    <line x1="50" y1="76" x2="50" y2="100" stroke="#fbbf24" strokeWidth="2" />
                  </svg>
                )}

                {activeCharData.id === 'zeus' && (
                  <svg viewBox="0 0 100 120" className="w-28 h-32 drop-shadow-[0_4px_10px_rgba(245,158,11,0.2)]">
                    {/* Homeless Zeus */}
                    {/* Grand White Hair Background */}
                    <circle cx="50" cy="50" r="32" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
                    <ellipse cx="25" cy="55" rx="14" ry="18" fill="#e2e8f0" />
                    <ellipse cx="75" cy="55" rx="14" ry="18" fill="#e2e8f0" />
                    {/* Weathered face */}
                    <rect x="32" y="44" width="36" height="30" fill="#fed7aa" rx="2" stroke="#475569" strokeWidth="1.5" />
                    {/* Shaggy long beard */}
                    <path d="M32,70 L50,110 L68,70 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
                    {/* Sad drooping eyes */}
                    <line x1="38" y1="54" x2="46" y2="58" stroke="#000" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="62" y1="54" x2="54" y2="58" stroke="#000" strokeWidth="2.5" strokeLinecap="round" />
                    {/* Worn Homeless Crown (Cracked ribbon style laurel) */}
                    <path d="M28,42 L50,32 L72,42" fill="none" stroke="#ca8a04" strokeWidth="3.5" strokeLinecap="round" />
                    <text x="50" y="32" fontSize="5" textAnchor="middle" fill="#ca8a04" className="font-mono">★</text>
                    {/* Tear if sad */}
                    {gameState.durability < 60 && (
                      <circle cx="40" cy="62" r="2" fill="#06b6d4" className="animate-pulse" />
                    )}
                    {/* Worn dark brown coat / cardboard look */}
                    <path d="M15,108 L85,108 L75,120 L25,120 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
                    <rect x="34" y="94" width="32" height="15" fill="#b45309" stroke="#451a03" />
                  </svg>
                )}

                <div className="bg-neutral-900 border border-neutral-800 text-neutral-300 text-[10px] py-0.5 px-3 rounded-full font-bold mt-1">
                  {activeCharData.name}
                </div>
              </div>

              {/* Float Effect: Red sparks showing state of novel */}
              <div className="absolute top-2 right-2 flex flex-col gap-1 text-[10px] text-neutral-500 font-mono items-end">
                <span>STAGE: PIXEL_PREVIEW</span>
                <span>SYSTEM: STABLE_OK</span>
              </div>
            </div>

            {/* MESSAGE INTERFACE BOX */}
            <div className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl p-4 md:p-5 flex flex-col justify-between min-h-[140px] relative shadow-lg">
              
              {/* Speaker Label */}
              <div className="absolute -top-3.5 left-5 bg-red-600 border border-red-950 text-neutral-50 text-[11px] font-black tracking-widest px-3 py-1 rounded shadow-md uppercase">
                {activeStoryLineIndex < activeCharData.phases[gameState.currentPhase].introLines.length ? (
                  activeCharData.phases[gameState.currentPhase].introLines[activeStoryLineIndex].text.includes('ロボット：') ||
                  activeCharData.phases[gameState.currentPhase].introLines[activeStoryLineIndex].text.includes('女：') ||
                  activeCharData.phases[gameState.currentPhase].introLines[activeStoryLineIndex].text.includes('ゼウス：')
                    ? activeCharData.name
                    : "ナレーション"
                ) : (
                  "ナレーション"
                )}
              </div>

              {/* Story text with line-typing effect */}
              <div 
                className="text-sm md:text-base leading-relaxed text-neutral-200 mt-2 min-h-[60px]"
                id="novel-text-area"
              >
                {typedText || '...'}
              </div>

              {/* Skip & Continue buttons */}
              <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-neutral-800/60 shrink-0">
                <button 
                  id="btn-dialogue-next"
                  onClick={handleNextNovelLine}
                  className="bg-neutral-800 hover:bg-neutral-700 hover:text-white border border-neutral-700 text-neutral-300 font-bold px-5 py-2 rounded text-xs select-none transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>{isTyping ? "スキップ" : "次へ読み進める"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* =============== VIEW 4: JANKEN FACE-OFF SCREEN =============== */}
        {gameState.currentView === 'janken' && activeCharData && (
          <motion.div 
            id="view-janken"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col gap-6"
          >
            {/* Visual Header */}
            <div className="bg-red-950/60 border-2 border-red-900 rounded-lg p-3 text-center text-xs relative">
              <span className="absolute -top-3 left-4 bg-red-800 text-neutral-100 text-[10px] px-2 py-0.5 rounded font-black tracking-wider shadow">
                FATHER'S THREAT
              </span>
              <p className="font-mono text-xs md:text-sm text-red-300 leading-relaxed italic pt-1 text-center">
                “{activeCharData.phases[gameState.currentPhase].jankenPrompt}”
              </p>
            </div>

            {/* Battle Matrix representation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Father (Opponent) Card */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col items-center justify-center relative min-h-[220px]">
                <div className="absolute top-2 left-2 text-[10px] text-neutral-500 font-mono uppercase">
                  対戦相手 (CPU)
                </div>
                
                <h3 className="font-extrabold text-red-500 text-base flex items-center gap-1">
                  🧔 ユウイチ・ロウ
                  <span className="text-[10px] bg-red-950 px-1.5 py-0.5 border border-red-900 text-red-400 rounded">
                    内なる実父
                  </span>
                </h3>

                <div className="mt-4 flex flex-col items-center">
                  <motion.div 
                    animate={isJankenDueling ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] } : {}}
                    transition={{ duration: 0.5, repeat: isJankenDueling ? Infinity : 0 }}
                    className="text-8xl w-24 h-24 flex items-center justify-center bg-neutral-950 rounded-full border-2 border-dashed border-red-900 shadow-inner select-none"
                    id="father-hand-display"
                  >
                    {isJankenDueling ? '✊' : getHandEmoji(fatherHand)}
                  </motion.div>
                  <p className="text-xs text-neutral-400 mt-3 font-mono">
                    {isJankenDueling ? 'シャッフル中...' : fatherHand ? `決定手：${getHandNameJa(fatherHand)}` : '構え：待機中'}
                  </p>
                </div>
              </div>

              {/* Player Card */}
              <div className="bg-neutral-950 border border-red-900/60 rounded-xl p-4 flex flex-col items-center justify-center relative min-h-[220px]">
                <div className="absolute top-2 left-2 text-[10px] text-neutral-500 font-mono uppercase">
                  プレイヤー（赤髪の覇王）
                </div>

                <h3 className="font-extrabold text-neutral-100 text-base flex items-center gap-1.5">
                  🔥 ユウジ・ロウ
                  <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded">
                    世界最強
                  </span>
                </h3>

                <div className="mt-4 flex flex-col items-center">
                  <div className="text-8xl w-24 h-24 flex items-center justify-center bg-neutral-900 rounded-full border-2 border-red-700 shadow select-none">
                    {playerHand ? getHandEmoji(playerHand) : '❓'}
                  </div>
                  <p className="text-xs text-neutral-400 mt-3 font-mono">
                    {playerHand ? `選択手：${getHandNameJa(playerHand)}` : '下のボタンから手を選べ！'}
                  </p>
                </div>
              </div>

            </div>

            {/* HAND CHOICE INPUT BUTTONS */}
            <div className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col items-center gap-3">
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                自身の拳肢（手）を選択せよ：
              </span>
              
              <div className="grid grid-cols-3 gap-3 w-full max-w-sm" id="janken-choices-container">
                <button 
                  id="btn-janken-rock"
                  disabled={isJankenDueling || playerHand !== null}
                  onClick={() => executeJanken('rock')}
                  className="bg-neutral-950/80 hover:bg-neutral-950 hover:border-red-500 border border-neutral-800 text-neutral-100 p-3 rounded-lg flex flex-col items-center gap-1.5 transition-all text-xs lg:text-sm font-bold active:bg-neutral-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-4xl filter saturate-100 select-none">✊</span>
                  <span>グー (Rock)</span>
                </button>

                <button 
                  id="btn-janken-scissors"
                  disabled={isJankenDueling || playerHand !== null}
                  onClick={() => executeJanken('scissors')}
                  className="bg-neutral-950/80 hover:bg-neutral-950 hover:border-red-500 border border-neutral-800 text-neutral-100 p-3 rounded-lg flex flex-col items-center gap-1.5 transition-all text-xs lg:text-sm font-bold active:bg-neutral-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-4xl filter saturate-100 select-none">✌️</span>
                  <span>チョキ (Scissors)</span>
                </button>

                <button 
                  id="btn-janken-paper"
                  disabled={isJankenDueling || playerHand !== null}
                  onClick={() => executeJanken('paper')}
                  className="bg-neutral-950/80 hover:bg-neutral-950 hover:border-red-500 border border-neutral-800 text-neutral-100 p-3 rounded-lg flex flex-col items-center gap-1.5 transition-all text-xs lg:text-sm font-bold active:bg-neutral-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-4xl filter saturate-100 select-none">✋</span>
                  <span>パー (Paper)</span>
                </button>
              </div>

              {/* POST GAME ACCEPT RESULT TRIGGERS */}
              <AnimatePresence>
                {finalJankenResult && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full text-center mt-3 pt-3 border-t border-neutral-800/80 flex flex-col items-center gap-2"
                  >
                    <div className="flex items-center gap-2 text-lg">
                      <span className="text-neutral-400">勝負結果:</span>
                      
                      {finalJankenResult === 'win' && (
                        <span className="bg-green-950 border border-green-800 text-green-400 font-extrabold px-3 py-0.5 rounded tracking-widest text-sm uppercase shadow-md animate-bounce">
                          🏆 WIN (大勝利)
                        </span>
                      )}
                      
                      {finalJankenResult === 'lose' && (
                        <span className="bg-red-950 border border-red-800 text-red-500 font-extrabold px-3 py-0.5 rounded tracking-widest text-sm uppercase shadow-md animate-shake">
                          💥 LOSE (敗北)
                        </span>
                      )}

                      {finalJankenResult === 'draw' && (
                        <span className="bg-neutral-850 border border-neutral-700 text-neutral-300 font-extrabold px-3 py-0.5 rounded tracking-widest text-sm uppercase shadow-md">
                          ⚖️ DRAW (引き分け)
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-neutral-400 max-w-sm">
                      {finalJankenResult === 'win' && "最強の運気が流入した！これで対象の心を激震させる！！"}
                      {finalJankenResult === 'lose' && "痛恨のミス！精神的屈服。あるいは怪力暴走の惨劇へ……！"}
                      {finalJankenResult === 'draw' && "膠着状態。無難な語り口で現状は維持された。"}
                    </p>

                    <button 
                      id="btn-confirm-janken"
                      onClick={handleAcceptJankenResult}
                      className="mt-2 bg-red-700 hover:bg-red-650 text-neutral-100 border border-red-950 font-extrabold px-6 py-2.5 rounded shadow-lg transition-all text-xs hover:scale-105 active:scale-95 cursor-pointer leading-tight"
                    >
                      運命への回答を確定する
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* =============== VIEW 5: TRANSITION / OUTCOME BRANCH NARRATIVE =============== */}
        {gameState.currentView === 'transition' && activeCharData && activeBranch && (
          <motion.div 
            id="view-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col gap-4 relative"
          >
            {/* Header notification */}
            <div className={`w-full p-2.5 rounded-lg border text-center text-xs text-white flex items-center justify-center gap-1.5 shadow ${
              finalJankenResult === 'win' ? 'bg-green-950/80 border-green-800' :
              finalJankenResult === 'lose' ? 'bg-red-950/80 border-red-905' : 'bg-neutral-900 border-neutral-800'
            }`}>
              {finalJankenResult === 'win' && (
                <>
                  <Sparkles className="w-4 h-4 text-green-400" />
                  <span>良き運命への移行：【好感度が急上昇】</span>
                </>
              )}
              {finalJankenResult === 'lose' && (
                <>
                  <ShieldAlert className="w-4 h-4 text-red-500 animate-ping" />
                  <span>狂おしき破滅の運命：【耐久値が大幅に減退】</span>
                </>
              )}
              {finalJankenResult === 'draw' && (
                <>
                  <Activity className="w-4 h-4 text-slate-400" />
                  <span>均衡の運命：【無難なる現状維持】</span>
                </>
              )}
            </div>

            {/* Stage character sprite showing reaction */}
            <div className="w-full bg-neutral-950 rounded-xl h-64 md:h-80 border border-neutral-900 flex items-center justify-center relative overflow-hidden shadow-inner">
              
              {/* Shake effect on Lose */}
              <AnimatePresence>
                {finalJankenResult === 'lose' && (
                  <motion.div 
                    initial={{ opacity: 0.1 }}
                    animate={{ opacity: [0.1, 0, 0.1] }}
                    transition={{ repeat: Infinity, duration: 0.15 }}
                    className="absolute inset-0 bg-red-600 pointer-events-none" 
                  />
                )}
              </AnimatePresence>

              {/* Character sprite visual */}
              <div className="flex flex-col items-center">
                {activeCharData.id === 'robot' && (
                  <svg viewBox="0 0 100 120" className={`w-32 h-36 ${finalJankenResult === 'lose' ? 'animate-bounce' : 'animate-pulse'}`}>
                    <rect x="25" y="45" width="50" height="40" fill={finalJankenResult === 'lose' ? '#ef4444' : '#475569'} rx="6" stroke="#334155" strokeWidth="2" />
                    <rect x="30" y="50" width="40" height="30" fill="#0f172a" rx="4" stroke="#64748b" strokeWidth="2" />
                    <text x="50" y="70" textAnchor="middle" fill={finalJankenResult === 'win' ? '#f43f5e' : finalJankenResult === 'lose' ? '#ef4444' : '#22c55e'} fontSize="10" fontFamily="monospace" className="font-bold">
                      {finalJankenResult === 'win' ? '💗バグ検知' : finalJankenResult === 'lose' ? '🔥過放電' : 'o_o'}
                    </text>
                    <line x1="50" y1="45" x2="50" y2="30" stroke="#64748b" strokeWidth="3" />
                  </svg>
                )}

                {activeCharData.id === 'woman' && (
                  <svg viewBox="0 0 100 120" className="w-32 h-36">
                    <path d="M15,40 Q50,5 85,40 L80,105 L20,105 Z" fill="#4c1d95" />
                    <rect x="30" y="38" width="40" height="34" fill={finalJankenResult === 'lose' ? '#fca5a5' : '#ffedd5'} rx="3" stroke="#2e1065" strokeWidth="2" />
                    <text x="50" y="60" textAnchor="middle" fill="#000" fontSize="8" className="font-bold">
                      {finalJankenResult === 'win' ? 'っ///' : finalJankenResult === 'lose' ? '💢最悪' : '...'}
                    </text>
                    <path d="M20,100 L80,100 L75,120 L25,120 Z" fill="#6d28d9" stroke="#2e1065" strokeWidth="2" />
                  </svg>
                )}

                {activeCharData.id === 'zeus' && (
                  <svg viewBox="0 0 100 120" className="w-32 h-36">
                    <circle cx="50" cy="50" r="32" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="32" y="44" width="36" height="30" fill={finalJankenResult === 'lose' ? '#f87171' : '#fed7aa'} rx="2" stroke="#475569" strokeWidth="1.5" />
                    <text x="50" y="62" textAnchor="middle" fill="#000" fontSize="8" className="font-bold">
                      {finalJankenResult === 'win' ? '😭神涙' : finalJankenResult === 'lose' ? '😱信仰0' : '...'}
                    </text>
                    <path d="M15,108 L85,108 L75,120 L25,120 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
                  </svg>
                )}

                <h4 className="mt-2 text-xs font-bold text-neutral-300">
                  {activeCharData.name}のリアクション
                </h4>
              </div>
            </div>

            {/* CHOICE OUTCOME TEXT AREA */}
            <div className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl p-5 flex flex-col justify-between relative min-h-[140px] shadow-lg">
              
              <div className="absolute -top-3.5 left-5 bg-black border border-neutral-800 text-[#22c55e] text-[10px] font-mono tracking-widest px-3 py-1 rounded shadow-md">
                選択肢：{activeBranch.choiceText}
              </div>

              <div className="text-sm md:text-base leading-relaxed text-neutral-200 mt-2 min-h-[60px]" id="outcome-text-area">
                {typedText || '...'}
              </div>

              {/* Proceed to Next Line/Phase */}
              <div className="flex justify-between items-center mt-4 pt-2 border-t border-neutral-800/60 font-mono text-xs text-neutral-400 gap-4">
                <div className="flex items-center gap-1.5">
                  <span>影響：</span>
                  {activeBranch.affectionDelta > 0 && (
                    <span className="text-pink-500 font-bold">絆＋{activeBranch.affectionDelta}</span>
                  )}
                  {activeBranch.durabilityDelta !== 0 ? (
                    <span className={activeBranch.durabilityDelta > 0 ? "text-green-400 font-bold" : "text-red-500 font-bold"}>
                      耐久{activeBranch.durabilityDelta > 0 ? `＋${activeBranch.durabilityDelta}` : activeBranch.durabilityDelta}%
                    </span>
                  ) : (
                    <span className="text-neutral-500">変動なし</span>
                  )}
                </div>

                <button 
                  id="btn-transition-advance"
                  onClick={handleNextNovelLine}
                  className="bg-red-800 hover:bg-red-700 text-neutral-100 font-bold px-6 py-2 rounded text-xs select-none transition-all flex items-center gap-1 cursor-pointer shadow border border-red-950"
                >
                  <span>{isTyping ? "スキップ" : "これを受け入れ、次に進む"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* =============== VIEW 6: ENDING SUMMARY SCREEN =============== */}
        {gameState.currentView === 'ending' && activeCharData && (
          <motion.div 
            id="view-ending"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full flex flex-col gap-6"
          >
            {/* Visual Header */}
            <div className="text-center">
              <span className="bg-red-950 border border-red-900 text-red-500 text-[10px] font-mono px-3 py-1 rounded-full uppercase tracking-widest font-bold">
                GAME CLEAR OR OVER DICTIONARY
              </span>
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-white mt-1">
                「ドキドキユウジ・ロウ」 終局
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                宿命のじゃんけんの結果、あなたの運命の鎖は最終章を契りました。
              </p>
            </div>

            {/* Ending details container */}
            {(() => {
              const fate = getEndingType();
              const endingContent = activeCharData.endings[fate];
              return (
                <div className={`w-full rounded-xl border-2 p-5 md:p-6 bg-gradient-to-b ${
                  fate === 'happy' ? 'from-green-950/40 to-neutral-900/90 border-green-700 shadow-[0_4px_30px_rgba(34,197,94,0.15)]' :
                  fate === 'dead' ? 'from-red-950/40 to-neutral-900/90 border-red-700 shadow-[0_4px_30px_rgba(239,68,68,0.15)] animate-ring' :
                  'from-slate-900 to-neutral-900/90 border-neutral-700'
                }`}>
                  <div className="flex flex-col items-center text-center">
                    
                    {/* Ending Symbol Avatar */}
                    <div className="w-20 h-20 bg-neutral-950 rounded-full border border-neutral-800 flex items-center justify-center mb-4">
                      {fate === 'happy' && <Award className="w-10 h-10 text-green-400 animate-pulse" />}
                      {fate === 'dead' && <Skull className="w-10 h-10 text-red-500" />}
                      {fate === 'normal' && <RefreshCw className="w-10 h-10 text-slate-400" />}
                    </div>

                    {/* Title */}
                    <h3 className="text-xl md:text-2xl font-black text-neutral-100 uppercase tracking-tight">
                      {endingContent.title}
                    </h3>

                    {/* Meta review stats */}
                    <div className="mt-4 flex gap-4 text-xs font-mono bg-neutral-950 px-4 py-2 border border-neutral-800 rounded-lg">
                      <div className="flex flex-col">
                        <span className="text-neutral-500 text-[10px]">攻略対象</span>
                        <span className="text-neutral-200 font-bold">{activeCharData.name}</span>
                      </div>
                      <div className="border-r border-neutral-800" />
                      <div className="flex flex-col">
                        <span className="text-neutral-500 text-[10px]">好感度（親愛）</span>
                        <span className="text-red-500 font-bold flex items-center gap-0.5 justify-center">
                          <Heart className="w-3 h-3 fill-current inline" />
                          {gameState.affection} / 3
                        </span>
                      </div>
                      <div className="border-r border-neutral-800" />
                      <div className="flex flex-col">
                        <span className="text-neutral-500 text-[10px]">最終耐久限界</span>
                        <span className="text-emerald-400 font-bold">{gameState.durability}%</span>
                      </div>
                    </div>

                    {/* Narrative Outcome */}
                    <div className="mt-6 text-sm md:text-base leading-relaxed text-neutral-300 text-left bg-neutral-950/80 p-4 rounded-lg border border-neutral-900" id="ending-summary-text">
                      {endingContent.text}
                    </div>

                    {/* Recap hands */}
                    <div className="mt-6 w-full text-left bg-neutral-950 p-3 rounded border border-neutral-900">
                      <h4 className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider mb-2">
                        親子精神対話 履歴：
                      </h4>
                      <div className="flex flex-col gap-1 text-xs font-mono">
                        {gameState.history.map((h, idx) => (
                          <div key={idx} className="flex justify-between border-b border-neutral-900 pb-1 last:border-b-0">
                            <span className="text-neutral-400">フェーズ {idx + 1} の運命闘争:</span>
                            <span className={h === 'win' ? 'text-green-400 font-bold' : h === 'lose' ? 'text-red-500 font-bold' : 'text-neutral-400'}>
                              {h === 'win' ? '勝利 (WIN)' : h === 'lose' ? '敗北 (LOSE)' : '引き分け (DRAW)'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })()}

            {/* Restart Actions */}
            <div className="mt-4 flex flex-col gap-3 justify-center items-center">
              <button 
                id="btn-restart-game"
                onClick={handleStartGame}
                className="bg-red-700 hover:bg-red-650 text-neutral-50 border border-red-950 font-extrabold text-base px-10 py-3.5 rounded-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
              >
                別世界（別ルート）でやり直す
              </button>

              <button 
                id="btn-return-title"
                onClick={() => {
                  triggerSound('click');
                  setGameState(prev => ({ ...prev, currentView: 'title' }));
                }}
                className="text-xs text-neutral-400 hover:text-neutral-200 underline decoration-dotted transition-colors"
              >
                タイトル画面のメインメニューに戻る
              </button>
            </div>
          </motion.div>
        )}
        
      </main>

      {/* FOOTER METADATA (Strict rule: No telemetry or system variables, keep clean and literal) */}
      <footer className="w-full shrink-0 border-t border-neutral-900 bg-neutral-950/90 text-center py-4 text-xs font-mono text-neutral-600 select-none z-10">
        <div>© 2026 ドキドキユウジ・ロウ 製作委員会</div>
        <div className="text-[10px] mt-1 text-neutral-700">プロの恋愛小説家による奇才シミュレーター</div>
      </footer>
      
    </div>
  );
}
