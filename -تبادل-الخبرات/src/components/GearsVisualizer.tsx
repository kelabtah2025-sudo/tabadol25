import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Group } from '../types';

interface GearsVisualizerProps {
  groups: { [key: number]: Group };
  isMerged: boolean;
  currentStepIndex: number;
  activeScenarios?: { [key: number]: boolean };
  exchanges?: { fromId: number; toId: number }[];
  stopMovement?: boolean;
  increasedGlow?: boolean;
}

// English and Arabic mapping for Group Values
export const groupValuesMap: { [key: number]: { ar: string, en: string } } = {
  1: { ar: "Group 01", en: "Group 01" },
  2: { ar: "Group 02", en: "Group 02" },
  3: { ar: "Group 03", en: "Group 03" },
  4: { ar: "Group 04", en: "Group 04" },
  5: { ar: "Group 05", en: "Group 05" },
  6: { ar: "Group 06", en: "Group 06" }
};

export default function GearsVisualizer({ 
  groups, 
  isMerged, 
  currentStepIndex, 
  activeScenarios, 
  exchanges,
  stopMovement = false,
  increasedGlow = false
}: GearsVisualizerProps) {
  const [activeGears, setActiveGears] = useState<{ [key: number]: boolean }>({
    1: false, 2: false, 3: false, 4: false, 5: false, 6: false
  });

  const [shakeTrigger, setShakeTrigger] = useState<{ [key: number]: boolean }>({
    1: false, 2: false, 3: false, 4: false, 5: false, 6: false
  });

  const [halfRotation, setHalfRotation] = useState<{ [key: number]: number }>({
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0
  });

  // Handle group unlock animations when states change
  useEffect(() => {
    [1, 2, 3, 4, 5, 6].forEach((id) => {
      const isSubmittedNow = groups[id]?.isSubmitted || false;
      const isAlreadyActive = activeGears[id];

      if (isSubmittedNow && !isAlreadyActive) {
        // Trigger high speed physical shake
        setShakeTrigger(prev => ({ ...prev, [id]: true }));
        setTimeout(() => {
          setShakeTrigger(prev => ({ ...prev, [id]: false }));
        }, 800);

        // Turn exactly 180 degrees (half-turn) inside state
        setHalfRotation(prev => ({ ...prev, [id]: prev[id] + 180 }));

        // Enable glowing & spinning
        setActiveGears(prev => ({ ...prev, [id]: true }));
      } else if (!isSubmittedNow && isAlreadyActive) {
        // Reset when central console reboots
        setActiveGears(prev => ({ ...prev, [id]: false }));
        setHalfRotation(prev => ({ ...prev, [id]: 0 }));
      }
    });
  }, [groups]);

  // Stagger lighting up of gears on final grand merge bypass
  useEffect(() => {
    if (isMerged) {
      const timeouts = [1, 2, 3, 4, 5, 6].map((id) => {
        return setTimeout(() => {
          setShakeTrigger(prev => ({ ...prev, [id]: true }));
          setTimeout(() => setShakeTrigger(prev => ({ ...prev, [id]: false })), 400);
          setHalfRotation(prev => ({ ...prev, [id]: prev[id] + 180 }));
          setActiveGears(prev => ({ ...prev, [id]: true }));
        }, id * 300);
      });

      return () => timeouts.forEach(t => clearTimeout(t));
    }
  }, [isMerged]);

  // Geometric coordinates for 6 satellites around core (360 / 6 = 60 degrees gap)
  const getGearCoordinates = (id: number) => {
    // Offset by -90 to start Group 1 perfectly at the top center
    const angle = ((id - 1) * 60 - 90) * (Math.PI / 180);
    const radius = 175; // Balanced spacious diameter
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return { x, y };
  };

  // SVG Gear element with luxurious 3D teeth, glowing indicators, and neon energy halos
  const SvgGear = ({ 
    size = 85, 
    color = "#3b82f6", 
    isSpinning = false, 
    speed = 12, 
    teeth = 14, 
    glowing = false,
    customRotateDeg = 0,
    isCenterGear = false
  }) => {
    const ringRadius = size * 0.32;
    const innerRadius = size * 0.18;
    const centerPoint = size / 2;

    const teethPaths = [];
    for (let i = 0; i < teeth; i++) {
      const angle = (i * 360 / teeth) * (Math.PI / 180);
      const toothWidth = 0.12; 
      const angle1 = angle - toothWidth;
      const angle2 = angle + toothWidth;
      
      const r1 = size * 0.3;
      const r2 = size * 0.48; 

      const x1 = centerPoint + Math.cos(angle1) * r1;
      const y1 = centerPoint + Math.sin(angle1) * r1;
      const x2 = centerPoint + Math.cos(angle1) * r2;
      const y2 = centerPoint + Math.sin(angle1) * r2;
      const x3 = centerPoint + Math.cos(angle2) * r2;
      const y3 = centerPoint + Math.sin(angle2) * r2;
      const x4 = centerPoint + Math.cos(angle2) * r1;
      const y4 = centerPoint + Math.sin(angle2) * r1;

      teethPaths.push(
        `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} L ${x4} ${y4} Z`
      );
    }

    const uniqueId = color.replace('#', '');

    return (
      <motion.svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        style={{ originX: 0.5, originY: 0.5 }}
        animate={isSpinning ? { rotate: 360 } : { rotate: customRotateDeg }}
        transition={isSpinning ? {
          repeat: Infinity,
          duration: speed,
          ease: "linear"
        } : { duration: 0.6, ease: "easeOut" }}
      >
        <defs>
          <radialGradient id={`glow-${uniqueId}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity={0.7} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`grad-3d-${uniqueId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.85} />
            <stop offset="30%" stopColor={color} stopOpacity={1} />
            <stop offset="75%" stopColor={color} stopOpacity={0.7} />
            <stop offset="100%" stopColor="#000000" stopOpacity={0.8} />
          </linearGradient>
        </defs>

        {/* Outer ambient aura */}
        {glowing && (
          <circle 
            cx={centerPoint} 
            cy={centerPoint} 
            r={size * (isCenterGear && increasedGlow ? 1.4 : 0.9)} 
            fill={`url(#glow-${uniqueId})`} 
            className={`transition-all duration-1000 ${isCenterGear && increasedGlow ? 'animate-pulse' : ''}`}
          />
        )}

        {/* Concentric helper tracking lines */}
        <circle 
          cx={centerPoint} 
          cy={centerPoint} 
          r={size * 0.44} 
          fill="none" 
          stroke={color} 
          strokeWidth="1" 
          strokeDasharray="2 3"
          opacity={glowing ? 0.8 : 0.2} 
        />

        {/* Outer Gear Teeth Outline */}
        <path 
          d={teethPaths.join(' ')} 
          fill={glowing ? `url(#grad-3d-${uniqueId})` : "#1b253b"} 
          stroke={color}
          strokeWidth={glowing ? "1" : "0.5"}
          opacity={glowing ? 1.0 : 0.4} 
          style={{ 
            filter: glowing 
              ? (isCenterGear && increasedGlow 
                ? `drop-shadow(0 0 25px ${color}) drop-shadow(0 0 45px ${color}) drop-shadow(0 0 65px ${color})` 
                : `drop-shadow(0 0 10px ${color})`) 
              : 'none' 
          }}
          className="transition-all duration-500" 
        />

        {/* Gear Ridge Rim */}
        <circle 
          cx={centerPoint} 
          cy={centerPoint} 
          r={ringRadius} 
          fill="none" 
          stroke={glowing ? `url(#grad-3d-${uniqueId})` : color} 
          strokeWidth={glowing ? "4" : "1.5"} 
          opacity={glowing ? 1.0 : 0.3}
          style={{ filter: glowing ? `drop-shadow(0 0 125_rgba(255,255,255,1.0))` : 'none' }}
        />

        {/* Inside Axle Hub Ring */}
        <circle 
          cx={centerPoint} 
          cy={centerPoint} 
          r={innerRadius} 
          fill="none" 
          stroke={color} 
          strokeWidth="1.5"
          opacity={glowing ? 0.95 : 0.25} 
        />

        {/* Crosshair telemetry lines */}
        <line x1={centerPoint} y1={centerPoint - innerRadius} x2={centerPoint} y2={centerPoint + innerRadius} stroke={color} strokeWidth="1.2" opacity={glowing ? 0.8 : 0.2} />
        <line x1={centerPoint - innerRadius} y1={centerPoint} x2={centerPoint + innerRadius} y2={centerPoint} stroke={color} strokeWidth="1.2" opacity={glowing ? 0.8 : 0.2} />

        {/* Core axle center pin */}
        <circle 
          cx={centerPoint} 
          cy={centerPoint} 
          r="5" 
          fill={color} 
          opacity={glowing ? 1.0 : 0.4} 
        />
      </motion.svg>
    );
  };

  const activeCount = Object.values(groups).filter(g => g.isSubmitted).length;
  const isCinemaActive = isMerged;

  return (
    <div className="relative w-full aspect-square max-w-[480px] mx-auto flex items-center justify-center p-6 bg-radial from-cyan-950/20 to-transparent rounded-full border border-cyan-950/20 select-none overflow-visible">
      
      {/* HUD Compass Elements & Circular Channels */}
      <div className="absolute inset-1 rounded-full border border-dashed border-sky-500/10 pointer-events-none opacity-45" />
      <div className="absolute inset-16 rounded-full border border-indigo-500/10 pointer-events-none" />
      <div className="absolute inset-28 rounded-full border border-dashed border-cyan-500/10 pointer-events-none" />
      
      {/* 30-degree ticking compass lines */}
      <div className="absolute inset-0 pointer-events-none opacity-10 flex items-center justify-center">
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <div 
            key={deg} 
            className="absolute w-full h-[1px] bg-cyan-400" 
            style={{ transform: `rotate(${deg}deg)` }} 
          />
        ))}
      </div>

      {/* Interactive Laser Tracks & Particle streams to central grid */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0">
        <circle 
          cx="50%" 
          cy="50%" 
          r="175" 
          fill="none" 
          stroke="#00ffff" 
          strokeWidth="1" 
          strokeDasharray="4 8" 
          className="opacity-15" 
        />
        
        {Object.keys(groups).map((key) => {
          const id = parseInt(key, 10);
          const coords = getGearCoordinates(id);
          const isGlowing = activeGears[id];
          const group = groups[id];
          
          if (!group) return null;
          if (activeScenarios && !activeScenarios[id]) return null;

          return (
            <g key={`wire-laser-${id}`}>
              {/* Outer faint connection path */}
              <line
                x1="50%"
                y1="50%"
                x2={`calc(50% + ${coords.x}px)`}
                y2={`calc(50% + ${coords.y}px)`}
                stroke={group.color}
                strokeWidth={isGlowing ? "3.5" : "0.75"}
                className="transition-all duration-700"
                opacity={isGlowing ? "0.75" : "0.15"}
              />

              {/* Dynamic glowing pulsed energy particles flying to core center */}
              {isGlowing && (
                <line
                  x1={`calc(50% + ${coords.x}px)`}
                  y1={`calc(50% + ${coords.y}px)`}
                  x2="50%"
                  y2="50%"
                  stroke={group.color}
                  strokeWidth="5"
                  strokeDasharray="25 150"
                  opacity="1.0"
                  className="animate-[pulseBeam_1.1s_linear_infinite]"
                />
              )}
            </g>
          );
        })}

        {/* Animated energy lines connecting satellite gears to each other in a circle ring */}
        {isMerged && (() => {
          const activeIds = [1, 2, 3, 4, 5, 6].filter(id => !activeScenarios || activeScenarios[id]);
          return activeIds.map((id, index) => {
            const nextId = activeIds[(index + 1) % activeIds.length];
            const coords1 = getGearCoordinates(id);
            const coords2 = getGearCoordinates(nextId);
            return (
              <g key={`ring-connect-${id}`}>
                <line
                  x1={`calc(50% + ${coords1.x}px)`}
                  y1={`calc(50% + ${coords1.y}px)`}
                  x2={`calc(50% + ${coords2.x}px)`}
                  y2={`calc(50% + ${coords2.y}px)`}
                  stroke="#00f0ff"
                  strokeWidth="2.5"
                  strokeDasharray="12 30"
                  opacity="0.85"
                  className="animate-[pulseRing_1.8s_linear_infinite]"
                />
              </g>
            );
          });
        })()}

        {/* Animated inter-group communication paths during discussion phase */}
        {!isMerged && (() => {
          const submittedIds = [1, 2, 3, 4, 5, 6].filter(id => groups[id]?.isSubmitted && (!activeScenarios || activeScenarios[id]));
          if (submittedIds.length < 2) return null;
          return submittedIds.map((id, index) => {
            const nextId = submittedIds[(index + 1) % submittedIds.length];
            const coords1 = getGearCoordinates(id);
            const coords2 = getGearCoordinates(nextId);
            const color1 = groups[id]?.color || '#00f0ff';
            const color2 = groups[nextId]?.color || '#00f0ff';
            return (
              <g key={`discuss-connect-${id}`}>
                {/* Base connection neon trace */}
                <line
                  x1={`calc(50% + ${coords1.x}px)`}
                  y1={`calc(50% + ${coords1.y}px)`}
                  x2={`calc(50% + ${coords2.x}px)`}
                  y2={`calc(50% + ${coords2.y}px)`}
                  stroke={color1}
                  strokeWidth="1.5"
                  opacity="0.35"
                />
                {/* Flowing energy pulse line */}
                <line
                  x1={`calc(50% + ${coords1.x}px)`}
                  y1={`calc(50% + ${coords1.y}px)`}
                  x2={`calc(50% + ${coords2.x}px)`}
                  y2={`calc(50% + ${coords2.y}px)`}
                  stroke={color2}
                  strokeWidth="2.5"
                  strokeDasharray="20 100"
                  opacity="0.85"
                  className="animate-[pulseRing_2.2s_linear_infinite]"
                  style={{ filter: `drop-shadow(0 0 6px ${color1})` }}
                />
              </g>
            );
          });
        })()}

        {/* Real-time individual active knowledge bridges */}
        {!isMerged && exchanges && exchanges.map((ex, i) => {
          const { fromId, toId } = ex;
          const coords1 = getGearCoordinates(fromId);
          const coords2 = getGearCoordinates(toId);
          const color1 = groups[fromId]?.color || '#00e0ff';
          const color2 = groups[toId]?.color || '#ff00ee';
          return (
            <g key={`bridge-direct-${fromId}-${toId}-${i}`}>
              <line
                x1={`calc(50% + ${coords1.x}px)`}
                y1={`calc(50% + ${coords1.y}px)`}
                x2={`calc(50% + ${coords2.x}px)`}
                y2={`calc(50% + ${coords2.y}px)`}
                stroke={color1}
                strokeWidth="3.5"
                opacity="0.9"
                style={{ filter: `drop-shadow(0 0 8px ${color1})` }}
              />
              <line
                x1={`calc(50% + ${coords1.x}px)`}
                y1={`calc(50% + ${coords1.y}px)`}
                x2={`calc(50% + ${coords2.x}px)`}
                y2={`calc(50% + ${coords2.y}px)`}
                stroke="#ffffff"
                strokeWidth="1.2"
                opacity="1.0"
              />
              <line
                x1={`calc(50% + ${coords1.x}px)`}
                y1={`calc(50% + ${coords1.y}px)`}
                x2={`calc(50% + ${coords2.x}px)`}
                y2={`calc(50% + ${coords2.y}px)`}
                stroke={color2}
                strokeWidth="4"
                strokeDasharray="30 140"
                className="animate-[pulseRing_1.2s_linear_infinite]"
                style={{ filter: `drop-shadow(0 0 5px ${color2})` }}
              />
            </g>
          );
        })}
      </svg>

      {/* Keyframe animation styling embedded directly */}
      <style>{`
        @keyframes pulseBeam {
          to { stroke-dashoffset: -175; }
        }
        @keyframes pulseRing {
          to { stroke-dashoffset: -42; }
        }
        @keyframes cyberGearShake {
          0%, 100% { transform: translate(0, 0) rotate(0); }
          15% { transform: translate(-4px, 3px) rotate(-1.5deg); }
          30% { transform: translate(4px, -3px) rotate(2deg); }
          45% { transform: translate(-3px, -3px) rotate(-2.5deg); }
          60% { transform: translate(3px, 3px) rotate(1.5deg); }
          75% { transform: translate(-1px, 2px) rotate(-1deg); }
          90% { transform: translate(1px, -1px) rotate(0.5deg); }
        }
        @keyframes energyRipple {
          0% {
            transform: scale(0.6);
            opacity: 0.95;
            box-shadow: 0 0 15px rgba(0, 240, 255, 0.4), inset 0 0 10px rgba(0, 240, 255, 0.2);
            border-color: rgba(6, 182, 212, 0.65);
          }
          50% {
            opacity: 0.6;
            border-color: rgba(168, 85, 247, 0.45);
          }
          100% {
            transform: scale(3.5);
            opacity: 0;
            box-shadow: 0 0 45px rgba(168, 85, 247, 0), inset 0 0 40px rgba(168, 85, 247, 0);
            border-color: rgba(244, 146, 114, 0);
          }
        }
        @keyframes haloPulse {
          0%, 100% {
            transform: scale(0.95);
            opacity: 0.3;
          }
          50% {
            transform: scale(1.06);
            opacity: 0.85;
          }
        }
        @keyframes glowPulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.97);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.04);
          }
        }
      `}</style>

      {/* Synchronized concentric energy waves propagating from center core */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible">
        <div 
          className="absolute rounded-full border border-cyan-400 border-opacity-30 animate-[energyRipple_4s_linear_infinite]" 
          style={{ width: 155, height: 155 }}
        />
        <div 
          className="absolute rounded-full border border-purple-500 border-opacity-20 animate-[energyRipple_4s_linear_infinite_1.3s]" 
          style={{ width: 155, height: 155 }}
        />
        <div 
          className="absolute rounded-full border border-orange-500 border-opacity-15 animate-[energyRipple_4s_linear_infinite_2.6s]" 
          style={{ width: 155, height: 155 }}
        />
      </div>

      {/* ====================================================
          CORE CENTRAL HUBS - GIANT 3D CENTRAL MOTOR
          ==================================================== */}
      <div className="absolute z-10 flex flex-col items-center justify-center text-center">
        <div className="relative flex items-center justify-center">
          
          <div className="animate-[glowPulse_3.5s_ease-in-out_infinite] flex items-center justify-center">
            <SvgGear 
              size={155} 
              color={isMerged ? "#ffaa00" : "#223555"} 
              isSpinning={isMerged && !stopMovement} 
              speed={isMerged ? 1.5 : 5.0} 
              teeth={18} 
              glowing={isMerged || increasedGlow} 
              isCenterGear={true}
            />
          </div>
          
          {/* Intense fusion fields around the central engine */}
          {isMerged ? (
            <>
              <div className="absolute inset-[-6px] rounded-full border-2 border-yellow-500/80 opacity-70 animate-[ping_1.8s_ease-out_infinite]" />
              <div className="absolute inset-[-18px] rounded-full border border-cyan-400/50 opacity-40 animate-[spin_5s_linear_infinite]" />
              <div className="absolute inset-[-30px] rounded-full border border-dashed border-purple-500/30 opacity-35 animate-[spin_8s_reverse_infinite]" />
            </>
          ) : (
            /* Professional cybernetic breathing reactor glow */
            <div 
              className="absolute -inset-6 rounded-full border border-cyan-500/10 pointer-events-none animate-[haloPulse_4s_ease-in-out_infinite]"
              style={{
                boxShadow: '0 0 30px rgba(6, 182, 212, 0.15), inset 0 0 20px rgba(6, 182, 212, 0.08)'
              }}
            />
          )}

          {/* Central status indicators - absolutely NO values (الأثر / التعاون) revealed here! */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-3">
            <AnimatePresence mode="wait">
              {isMerged ? (
                <motion.div
                  key={`step-${currentStepIndex}`}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.82 }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-col items-center justify-center text-center w-[125px]"
                >
                  <p className="text-[10px] font-mono tracking-widest text-cyan-400 font-extrabold uppercase mb-1 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
                    ALIGNMENT
                  </p>
                  
                  <h4 className="text-[11px] font-black leading-tight text-yellow-300 drop-shadow-[0_0_12px_rgba(234,179,8,0.9)] max-w-full font-sans break-words uppercase">
                    {currentStepIndex === 1 && "SYSTEM ANALYSIS COMPLETE"}
                    {currentStepIndex === 2 && "PATTERN IDENTIFIED"}
                    {currentStepIndex >= 3 && "READY FOR REVEAL"}
                  </h4>
                </motion.div>
              ) : (
                <motion.div 
                  key="idle-system"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center text-center"
                >
                  <span className="text-[8px] font-mono tracking-[0.16em] text-cyan-500/80 font-black uppercase">
                    CORE SYNC
                  </span>
                  <span className="text-sm text-slate-200 font-extrabold mt-1 tracking-wide font-mono">
                    {activeCount} / {activeScenarios ? Object.values(activeScenarios).filter(Boolean).length : 6}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* ====================================================
          SATELLITE GEARS ARRAY (6 PERIPHERAL ENGINES)
          ==================================================== */}
      {Object.keys(groups).map((key) => {
        const id = parseInt(key, 10);
        const group = groups[id];
        if (!group) return null;
        if (activeScenarios && !activeScenarios[id]) return null;

        const coords = getGearCoordinates(id);
        const isGearGlowing = activeGears[id];
        const isShaking = shakeTrigger[id];
        const customRot = halfRotation[id];

        // Format leading group digit representation (e.g., 01, 02)
        const paddedGroupId = String(id).padStart(2, '0');

        return (
          <div
            key={`radial-gear-node-${id}`}
            className="absolute z-20 flex flex-col items-center justify-center animate-fade-in"
            style={{
              transform: `translate(${coords.x}px, ${coords.y}px)`,
              animation: isShaking ? "cyberGearShake 0.6s ease-in-out" : "none"
            }}
          >
            <div className="relative flex items-center justify-center">
              {/* Dynamic breathing glowing feedback halo */}
              {isGearGlowing && (
                <div 
                  className="absolute -inset-4 rounded-full border border-white/5 pointer-events-none animate-[haloPulse_3s_ease-in-out_infinite]"
                  style={{ 
                    boxShadow: `0 0 25px ${group.color}33, inset 0 0 15px ${group.color}18`,
                    borderColor: `${group.color}20`
                  }}
                />
              )}

              {/* Rotating glowing energy ring */}
              {isGearGlowing && (
                <motion.div 
                  className="absolute -inset-2 rounded-full border border-dashed pointer-events-none opacity-60"
                  style={{ borderColor: group.color, boxShadow: `0 0 12px ${group.color}44` }}
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: "linear" }}
                />
              )}

              <SvgGear
                size={82} // Set to 82px size for large presence
                color={group.color}
                isSpinning={!stopMovement && (isCinemaActive || (isGearGlowing && !isMerged))}
                speed={isCinemaActive ? 2.0 : 7.0}
                teeth={14}
                glowing={isGearGlowing || increasedGlow}
                customRotateDeg={customRot}
              />
              
              {/* Submission ping node */}
              {group.isSubmitted && !isMerged && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-65" style={{ backgroundColor: group.color }} />
                  <span className="relative inline-flex rounded-full h-4.5 w-4.5 border border-white/20" style={{ backgroundColor: group.color }} />
                </span>
              )}
            </div>

            {/* Display groups as numbers only inside the gear or right on it */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none z-30 pointer-events-none flex items-center justify-center">
              <span 
                className="text-base font-mono font-black tracking-widest transition-all duration-300"
                style={{ 
                  color: '#ffffff',
                  textShadow: isGearGlowing ? `0 0 10px ${group.color}, 0 0 16px ${group.color}` : '0 2px 4px rgba(0,0,0,0.85)'
                }}
              >
                {paddedGroupId}
              </span>
            </div>

            {/* Activated Engine Badge indicator */}
            {group.isSubmitted && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="absolute top-[86px] whitespace-nowrap bg-emerald-950/95 border border-emerald-500/40 px-2.5 py-0.5 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)] pointer-events-none z-40"
                style={{ direction: 'rtl' }}
              >
                <span className="text-[7.5px] font-bold text-emerald-300 animate-pulse tracking-tight flex items-center gap-1 font-sans">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-[ping_1.5s_infinite]" />
                  هذه المجموعة أنهت المهمة
                </span>
              </motion.div>
            )}
          </div>
        );
      })}
      
    </div>
  );
}
