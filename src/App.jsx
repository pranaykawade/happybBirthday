import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const balloonData = [
  { id: 1, color: "bg-cyan-400/95", shadow: "shadow-cyan-400/40" },
  { id: 2, color: "bg-violet-400/95", shadow: "shadow-violet-400/40" },
  { id: 3, color: "bg-fuchsia-400/95", shadow: "shadow-fuchsia-400/40" },
  { id: 4, color: "bg-lime-300/95", shadow: "shadow-lime-300/40" },
];

const balloonLabels = {
  1: "you",
  2: "are",
  3: "a",
  4: "cutiee",
};

const screenVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

function App() {
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(3);
  const [popped, setPopped] = useState([]);
  const [poppingId, setPoppingId] = useState(null);
  const [cardOpened, setCardOpened] = useState(false);
  const [buttonParticle, setButtonParticle] = useState("");
  const [buttonParticleColor, setButtonParticleColor] =
    useState("bg-fuchsia-300/95");
  const [candleBlown, setCandleBlown] = useState(false);
  const buttonParticleTimeout = useRef(null);

  const PopParticles = ({ color }) => {
    const shards = useMemo(
      () =>
        Array.from({ length: 50 }, (_, index) => {
          const angle = (Math.PI * 2 * index) / 50;
          return {
            angle,
            distance: 80 + Math.random() * 70,
            delay: Math.random() * 0.1,
            size: 5 + Math.random() * 7,
          };
        }),
      [],
    );

    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {shards.map((shard, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${color}`}
            style={{ width: shard.size, height: shard.size }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(shard.angle) * shard.distance,
              y: Math.sin(shard.angle) * shard.distance,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.55, delay: shard.delay, ease: "easeOut" }}
          />
        ))}
      </div>
    );
  };

  useEffect(() => {
    return () => {
      if (buttonParticleTimeout.current) {
        window.clearTimeout(buttonParticleTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    if (step !== 0) return;
    if (count <= 0) {
      setStep(1);
      return;
    }

    const timer = window.setTimeout(() => {
      setCount((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [count, step]);

  const allPopped = popped.length === balloonData.length;

  const triggerButtonParticle = (type, color, callback) => {
    setButtonParticle(type);
    setButtonParticleColor(color);
    if (buttonParticleTimeout.current) {
      window.clearTimeout(buttonParticleTimeout.current);
    }
    buttonParticleTimeout.current = window.setTimeout(() => {
      setButtonParticle("");
      setButtonParticleColor("bg-fuchsia-300/95");
      callback?.();
    }, 260);
  };

  const balloonButtons = useMemo(
    () =>
      balloonData.map((balloon) => {
        const isPopped = popped.includes(balloon.id);

        return (
          <div
            key={balloon.id}
            className="relative h-24 w-20 flex items-center justify-center"
          >
            <AnimatePresence mode="wait">
              {!isPopped ? (
                <motion.button
                  type="button"
                  onClick={() =>
                    setPopped((current) => [
                      ...new Set([...current, balloon.id]),
                    ])
                  }
                  className={`relative h-full w-full rounded-full ${balloon.color} ${balloon.shadow} shadow-xl transition focus:outline-none hover:-translate-y-1`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{
                    scale: 1.5,
                    opacity: 0,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <span className="absolute -bottom-5 left-1/2 h-16 w-0.5 -translate-x-1/2 rounded-full bg-slate-200/80" />
                  <span className="absolute top-5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-white/80 opacity-70" />
                </motion.button>
              ) : (
                <motion.div
                  key={`label-${balloon.id}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex h-full w-full items-center justify-center rounded-full bg-white/10 text-center text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-100 shadow-inner ring-1 ring-white/10"
                >
                  {balloonLabels[balloon.id]}
                </motion.div>
              )}
            </AnimatePresence>

            {isPopped && (
              <PopParticles
                color={balloon.color}
                key={`particles-${balloon.id}`}
              />
            )}
          </div>
        );
      }),
    [popped],
  );

  return (
    <main
      style={{
        background:
          "radial-gradient(circle at top, rgba(168,85,247,0.18), transparent 30%), radial-gradient(circle at right, rgba(59,130,246,0.14), transparent 28%), #09050f",
      }}
      className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-3xl flex-col justify-center gap-8">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.section
              key="countdown"
              variants={screenVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center justify-center gap-8 rounded-4xl border border-white/10 bg-white/5 p-6 shadow-[0_30px_80px_rgba(168,85,247,0.18)] backdrop-blur-xl"
            >
              <motion.div
                animate={{ rotate: 0 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="relative flex h-56 w-56 items-center justify-center rounded-full border border-fuchsia-400/30 bg-white/5 p-4 shadow-[0_0_120px_rgba(168,85,247,0.2)]"
              >
                <div className="absolute inset-4 rounded-full bg-linear-to-br from-fuchsia-500/10 via-violet-500/5 to-cyan-500/10" />
                <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/10 bg-slate-950/90">
                  <span className="text-[6rem] font-black tracking-tight text-fuchsia-300 sm:text-[7rem]">
                    {count}
                  </span>
                </div>
              </motion.div>

              <div className="space-y-3 text-center">
                <p className="text-lg font-semibold text-fuchsia-300">
                  Crafting your special moment...
                </p>
              </div>
            </motion.section>
          )}

          {step === 1 && (
            <motion.section
              key="intro"
              variants={screenVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center justify-center gap-8 rounded-4xl border border-white/10 bg-slate-950/80 p-6 shadow-[0_20px_80px_rgba(59,130,246,0.2)]"
            >
              <div className="flex h-36 w-36 items-center justify-center rounded-full bg-white/10 shadow-lg ring-1 ring-white/10">
                <span className="text-6xl">🐼</span>
              </div>
              <div className="space-y-4 text-center">
                <p className="text-xl font-semibold text-fuchsia-300">
                  A Cutiepie was born today, 21 years ago!
                </p>
                <p className="text-sm leading-6 text-slate-300">
                  Yes, it’s YOU! A little surprise awaits — tap the button below
                  to begin.
                </p>
              </div>
              <div className="relative inline-flex">
                {buttonParticle === "start" && (
                  <PopParticles color={buttonParticleColor} />
                )}
                <motion.button
                  type="button"
                  onClick={() =>
                    triggerButtonParticle("start", "bg-fuchsia-300/90", () =>
                      setStep(2),
                    )
                  }
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-fuchsia-500 to-violet-500 px-8 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(168,85,247,0.28)]"
                >
                  🎁 Start the surprise
                </motion.button>
              </div>
            </motion.section>
          )}

         {step === 2 && (
  <motion.section
    key="balloons"
    variants={screenVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    transition={{ duration: 0.35 }}
    className="rounded-4xl border border-white/10 bg-slate-950/80 pb-6"
  >
    <div className="text-center pt-6 px-6">
      <p className="text-sm uppercase tracking-[0.4em] text-pink-300/80">
        Pop all 4 balloons
      </p>
    </div>

    {/* Single SVG — everything in one coordinate space */}
    <svg
      viewBox="0 0 400 520"
      width="100%"
      style={{ display: "block" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ── STRINGS — from knot (cx, knotY) to anchor (200, 510) ── */}
      {/* Balloon 1: cx=60,  knotY=148 */}
      {!popped.includes(1) && <path d="M 60 148 Q 90 360 200 510" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>}
      {/* Balloon 2: cx=150, knotY=118 */}
      {!popped.includes(2) && <path d="M 150 118 Q 165 360 200 510" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>}
      {/* Balloon 3: cx=250, knotY=123 */}
      {!popped.includes(3) && <path d="M 250 123 Q 238 360 200 510" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>}
      {/* Balloon 4: cx=340, knotY=145 */}
      {!popped.includes(4) && <path d="M 340 145 Q 305 360 200 510" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>}

      {/* ── BALLOON 1 — cyan — cx=60, top=30, knotY=148 ── */}
      {!popped.includes(1) ? (
        <g onClick={() => { setPoppingId(1); setTimeout(() => setPoppingId(null), 650); setPopped(c => [...new Set([...c, 1])]); }} style={{ cursor: "pointer" }}>
          <ellipse cx="60" cy="88" rx="38" ry="46" fill="#22d3ee" opacity="0.95" filter="url(#glow-cyan)"/>
          <ellipse cx="47" cy="68" rx="10" ry="10" fill="white" opacity="0.55"/>
          <circle cx="60" cy="138" r="5" fill="#67e8f9" opacity="0.7"/>
          <line x1="60" y1="143" x2="60" y2="148" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
        </g>
      ) : (
        <text x="60" y="95" textAnchor="middle" fill="#f0abfc" fontSize="11" fontWeight="700" letterSpacing="3" style={{ textShadow: "0 0 12px rgba(240,100,255,0.8)" }}>YOU</text>
      )}
      {poppingId === 1 && <circle cx="60" cy="88" r="60" fill="#22d3ee" opacity="0.3"><animate attributeName="r" from="30" to="80" dur="0.5s" fill="freeze"/><animate attributeName="opacity" from="0.4" to="0" dur="0.5s" fill="freeze"/></circle>}

      {/* ── BALLOON 2 — violet — cx=150, top=20 ── */}
      {!popped.includes(2) ? (
        <g onClick={() => { setPoppingId(2); setTimeout(() => setPoppingId(null), 650); setPopped(c => [...new Set([...c, 2])]); }} style={{ cursor: "pointer" }}>
          <ellipse cx="150" cy="73" rx="38" ry="46" fill="#a78bfa" opacity="0.95" filter="url(#glow-violet)"/>
          <ellipse cx="137" cy="53" rx="10" ry="10" fill="white" opacity="0.55"/>
          <circle cx="150" cy="123" r="5" fill="#c4b5fd" opacity="0.7"/>
          <line x1="150" y1="128" x2="150" y2="118" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
        </g>
      ) : (
        <text x="150" y="80" textAnchor="middle" fill="#f0abfc" fontSize="11" fontWeight="700" letterSpacing="3">ARE</text>
      )}
      {poppingId === 2 && <circle cx="150" cy="73" r="60" fill="#a78bfa" opacity="0.3"><animate attributeName="r" from="30" to="80" dur="0.5s" fill="freeze"/><animate attributeName="opacity" from="0.4" to="0" dur="0.5s" fill="freeze"/></circle>}

      {/* ── BALLOON 3 — fuchsia — cx=250, top=22 ── */}
      {!popped.includes(3) ? (
        <g onClick={() => { setPoppingId(3); setTimeout(() => setPoppingId(null), 650); setPopped(c => [...new Set([...c, 3])]); }} style={{ cursor: "pointer" }}>
          <ellipse cx="250" cy="76" rx="38" ry="46" fill="#e879f9" opacity="0.95" filter="url(#glow-fuchsia)"/>
          <ellipse cx="237" cy="56" rx="10" ry="10" fill="white" opacity="0.55"/>
          <circle cx="250" cy="126" r="5" fill="#f0abfc" opacity="0.7"/>
          <line x1="250" y1="131" x2="250" y2="123" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
        </g>
      ) : (
        <text x="250" y="83" textAnchor="middle" fill="#f0abfc" fontSize="11" fontWeight="700" letterSpacing="3">A</text>
      )}
      {poppingId === 3 && <circle cx="250" cy="76" r="60" fill="#e879f9" opacity="0.3"><animate attributeName="r" from="30" to="80" dur="0.5s" fill="freeze"/><animate attributeName="opacity" from="0.4" to="0" dur="0.5s" fill="freeze"/></circle>}

      {/* ── BALLOON 4 — lime — cx=340, top=30 ── */}
      {!popped.includes(4) ? (
        <g onClick={() => { setPoppingId(4); setTimeout(() => setPoppingId(null), 650); setPopped(c => [...new Set([...c, 4])]); }} style={{ cursor: "pointer" }}>
          <ellipse cx="340" cy="88" rx="38" ry="46" fill="#a3e635" opacity="0.95" filter="url(#glow-lime)"/>
          <ellipse cx="327" cy="68" rx="10" ry="10" fill="white" opacity="0.55"/>
          <circle cx="340" cy="138" r="5" fill="#d9f99d" opacity="0.7"/>
          <line x1="340" y1="143" x2="340" y2="145" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
        </g>
      ) : (
        <text x="340" y="95" textAnchor="middle" fill="#f0abfc" fontSize="9" fontWeight="700" letterSpacing="2">CUTIEE</text>
      )}
      {poppingId === 4 && <circle cx="340" cy="88" r="60" fill="#a3e635" opacity="0.3"><animate attributeName="r" from="30" to="80" dur="0.5s" fill="freeze"/><animate attributeName="opacity" from="0.4" to="0" dur="0.5s" fill="freeze"/></circle>}

      {/* Glow filters */}
      <defs>
        <filter id="glow-cyan"    x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-violet"  x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-fuchsia" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-lime"    x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
    </svg>

    <div className="flex justify-center mt-2">
      <button
        type="button"
        disabled={!allPopped}
        onClick={() => setStep(3)}
        className={`rounded-full px-8 py-3 text-sm font-semibold transition ${
          allPopped
            ? "bg-fuchsia-500 text-white shadow-[0_20px_60px_rgba(168,85,247,0.3)] hover:scale-[1.02]"
            : "cursor-not-allowed bg-white/10 text-slate-500"
        }`}
      >
        Next
      </button>
    </div>
  </motion.section>
)}

          {step === 3 && (
            <motion.section
              key="card"
              variants={screenVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="rounded-4xl border border-white/10 bg-slate-950/80 p-6 shadow-[0_24px_80px_rgba(59,130,246,0.18)]"
            >
              <div className="text-center">
                <p className="text-lg font-semibold text-fuchsia-300">
                  A Special Message
                </p>
              </div>

              <motion.div
                layout
                className="mt-6 overflow-hidden rounded-[1.75rem] border border-pink-500/20 bg-white/10 p-5"
              >
                {!cardOpened ? (
                  <div className="space-y-6 text-center">
                    <div className="mx-auto h-40 w-40 rounded-3xl bg-linear-to-br from-violet-500 to-fuchsia-500" />
                    <div className="relative inline-flex">
                      {buttonParticle === "open" && (
                        <PopParticles color="bg-violet-300/90" />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          triggerButtonParticle(
                            "open",
                            "bg-violet-300/90",
                            () => setCardOpened(true),
                          )
                        }
                        className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-fuchsia-500 to-violet-500 px-7 py-3 text-sm font-semibold text-white shadow-lg"
                      >
                        Tap to Open
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-center text-sm leading-7 text-slate-100">
                    <p>Happy Birthday, Cutiepie!</p>
                    <p>
                      You deserve all the happiness, love, and smiles in the
                      world today and always.
                    </p>
                    <p>
                      Your kindness makes everything around you brighter. I hope
                      your day is filled with laughter, surprises, and moments
                      that make your heart happy.
                    </p>
                  </div>
                )}
              </motion.div>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="rounded-full bg-linear-to-r from-fuchsia-500 to-violet-500 px-8 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(168,85,247,0.28)]"
                >
                  Next
                </button>
              </div>
            </motion.section>
          )}

          {step === 4 && (
            <motion.section
              key="gift"
              variants={screenVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="rounded-4xl border border-white/10 bg-slate-950/80 p-6 shadow-[0_24px_80px_rgba(168,85,247,0.2)]"
            >
              <div className="text-center space-y-6">
                <p className="text-xl font-semibold text-fuchsia-300">
                  One Last Thing...
                </p>
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: [1, 1.05, 1], opacity: 1 }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                  className="mx-auto flex h-44 w-44 items-center justify-center rounded-4xl bg-linear-to-br from-violet-500 to-fuchsia-500 shadow-[0_30px_80px_rgba(240,146,255,0.28)]"
                >
                  <span className="text-6xl">🎁</span>
                </motion.div>
                <p className="text-sm leading-6 text-slate-300">
                  Tap the gift to reveal your birthday surprise.
                </p>
                <div className="relative inline-flex">
                  {buttonParticle === "gift" && (
                    <PopParticles color="bg-cyan-300/90" />
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      triggerButtonParticle("gift", "bg-cyan-300/90", () =>
                        setStep(5),
                      )
                    }
                    className="rounded-full bg-linear-to-r from-fuchsia-500 to-violet-500 px-10 py-3 text-sm font-semibold text-white shadow-lg"
                  >
                    Tap the gift
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {step === 5 && (
  <motion.section
    key="cake"
    variants={screenVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    transition={{ duration: 0.35 }}
    className="rounded-4xl border border-white/10 bg-slate-950/80 p-6"
  >
    <div className="text-center space-y-6">
      <p className="text-xl font-semibold text-fuchsia-300">
        Make a wish & blow out the candle
      </p>

      {/* SVG Cake — self-contained, no CSS layout issues */}
      <div className="flex justify-center">
        <svg width="220" height="240" viewBox="0 0 220 240" fill="none" xmlns="http://www.w3.org/2000/svg">

          {/* === CANDLE === */}
          {/* Wick */}
          <line x1="110" y1="28" x2="110" y2="38" stroke="#374151" strokeWidth="2" strokeLinecap="round"/>

          {/* Flame — animated via CSS */}
          {!candleBlown && (
            <g>
              <ellipse cx="110" cy="22" rx="6" ry="9" fill="#FCD34D" opacity="0.5"/>
              <ellipse cx="110" cy="23" rx="4" ry="7" fill="#F97316"/>
              <ellipse cx="110" cy="25" rx="2.5" ry="4" fill="#FEF08A"/>
              <style>{`
                @keyframes flicker {
                  0%,100% { transform: scaleX(1) scaleY(1); }
                  25% { transform: scaleX(1.15) scaleY(0.92); }
                  50% { transform: scaleX(0.88) scaleY(1.08); }
                  75% { transform: scaleX(1.1) scaleY(0.95); }
                }
                .flame { transform-origin: 110px 24px; animation: flicker 0.7s ease-in-out infinite; }
              `}</style>
              <g className="flame">
                <ellipse cx="110" cy="22" rx="6" ry="9" fill="#FCD34D" opacity="0.4"/>
                <ellipse cx="110" cy="23" rx="4" ry="7" fill="#F97316"/>
                <ellipse cx="110" cy="25" rx="2.5" ry="4" fill="#FEF9C3"/>
              </g>
            </g>
          )}

          {/* Candle body */}
          <rect x="106" y="38" width="8" height="28" rx="2" fill="#F0ABFC"/>
          {/* Wax drip */}
          <ellipse cx="108" cy="42" rx="3" ry="5" fill="#E879F9" opacity="0.6"/>

          {/* === TOP TIER === */}
          {/* Frosting top */}
          <path d="M 70 85 Q 80 74 90 85 Q 100 74 110 85 Q 120 74 130 85 Q 140 74 150 85 L 150 92 L 70 92 Z" fill="white" opacity="0.95"/>
          {/* Top tier body */}
          <rect x="68" y="90" width="84" height="44" rx="8" fill="#E879F9"/>
          {/* Sprinkles on top tier */}
          <rect x="84" y="101" width="10" height="3" rx="1.5" fill="#67E8F9" transform="rotate(-15 84 101)"/>
          <rect x="105" y="108" width="10" height="3" rx="1.5" fill="#FCD34D" transform="rotate(10 105 108)"/>
          <rect x="122" y="99" width="10" height="3" rx="1.5" fill="#67E8F9" transform="rotate(-20 122 99)"/>
          <rect x="96" y="118" width="10" height="3" rx="1.5" fill="#FCD34D" transform="rotate(12 96 118)"/>

          {/* === BOTTOM TIER === */}
          {/* Frosting top of bottom tier */}
          <path d="M 44 140 Q 56 128 68 140 Q 80 128 92 140 Q 104 128 116 140 Q 128 128 140 140 Q 152 128 164 140 Q 176 128 178 140 L 178 148 L 44 148 Z" fill="white" opacity="0.95"/>
          {/* Bottom tier body */}
          <rect x="42" y="146" width="136" height="58" rx="10" fill="#C026D3"/>
          {/* Dots decoration */}
          <circle cx="68" cy="168" r="4" fill="white" opacity="0.4"/>
          <circle cx="90" cy="178" r="4" fill="white" opacity="0.4"/>
          <circle cx="112" cy="165" r="4" fill="white" opacity="0.4"/>
          <circle cx="134" cy="177" r="4" fill="white" opacity="0.4"/>
          <circle cx="156" cy="166" r="4" fill="white" opacity="0.4"/>
          {/* Bottom highlight strip */}
          <rect x="42" y="190" width="136" height="14" rx="0" fill="white" opacity="0.08"/>

          {/* === PLATE === */}
          <ellipse cx="110" cy="207" rx="74" ry="7" fill="white" opacity="0.15"/>
        </svg>
      </div>

      <AnimatePresence>
        {candleBlown && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-slate-400"
          >
            Your wish has been sent ✨
          </motion.p>
        )}
      </AnimatePresence>

      <div className="relative inline-flex">
        {buttonParticle === "cake" && (
          <PopParticles color="bg-orange-300/90" />
        )}
        <motion.button
          type="button"
          disabled={candleBlown}
          whileTap={!candleBlown ? { scale: 0.95 } : {}}
          onClick={() => {
            if (candleBlown) return;
            setCandleBlown(true);
            triggerButtonParticle("cake", "bg-orange-300/90", () => setStep(6));
          }}
          className={`rounded-full px-10 py-3 text-sm font-semibold text-white shadow-lg transition-all ${
            candleBlown
              ? "bg-white/10 text-slate-500 cursor-not-allowed"
              : "bg-linear-to-r from-fuchsia-500 to-violet-500"
          }`}
        >
          {candleBlown ? "Wish made..." : "Blow out the candle"}
        </motion.button>
      </div>
    </div>
  </motion.section>
)}

          {step === 6 && (
            <motion.section
              key="final"
              variants={screenVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="rounded-4xl border border-white/10 bg-linear-to-b from-slate-950/90 to-violet-950/80 p-6 shadow-[0_24px_80px_rgba(168,85,247,0.22)]"
            >
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-white/10 shadow-xl ring-1 ring-white/10">
                  <span className="text-5xl">🎂</span>
                </div>
                <div>
                  <h2 className="text-3xl font-semibold text-white">
                    Happy Birthday, Cutiepie!
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    Lots of love for you ❤️ Once again, Happy Birthday! Hope you
                    loved your surprise.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCount(3);
                    setStep(0);
                    setPopped([]);
                    setCardOpened(false);
                    setCandleBlown(false);
                  }}
                  className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-fuchsia-500 to-violet-500 px-8 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(168,85,247,0.3)]"
                >
                  ↻ Replay
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default App;
