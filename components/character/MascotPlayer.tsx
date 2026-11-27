"use client";

import React from "react";

export type MascotState =
  | "idle"
  | "welcome"
  | "thinking"
  | "happy"
  | "encourage"
  | "celebrate"
  | "sleepy";

interface MascotPlayerProps {
  state?: MascotState;
  character?: "galuh" | "tuntung";
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function MascotPlayer({
  state = "idle",
  character = "tuntung",
  className = "",
  size = "md",
}: MascotPlayerProps) {
  const sizeClasses = {
    sm: "w-24 h-24",
    md: "w-40 h-40",
    lg: "w-56 h-56",
  };

  // State-specific rendering variables (e.g. eyes, mouth, hand rotation, accessories)
  const isHappy = state === "happy" || state === "celebrate";
  const isThinking = state === "thinking";
  const isEncourage = state === "encourage";
  const isWelcome = state === "welcome";
  const isSleepy = state === "sleepy";

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeClasses[size]} ${className}`}
      aria-label={`Maskot ${character} dalam keadaan ${state}`}
    >
      {/* Decorative background glow that changes color depending on state */}
      <div
        className={`absolute inset-2 rounded-full blur-xl opacity-20 dark:opacity-30 transition-all duration-700 ${
          isHappy
            ? "bg-sasirangan-green"
            : isThinking
              ? "bg-sasirangan-blue"
              : isEncourage
                ? "bg-sasirangan-purple"
                : "bg-sasirangan-yellow"
        }`}
      />

      {/* Main Mascot SVG Container */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full drop-shadow-lg z-10 motion-safe:animate-[mascot-breath_4s_ease-in-out_infinite] [transform-origin:bottom_center]"
      >
        <defs>
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a3e635" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="shellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e5a39" />
            <stop offset="100%" stopColor="#113822" />
          </linearGradient>
          <linearGradient id="shellTextureGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#16a34a" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="laungGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#e5a93b" />
            <stop offset="100%" stopColor="#b87e1a" />
          </linearGradient>
          <linearGradient id="laungFoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b87e1a" />
            <stop offset="100%" stopColor="#8a6542" />
          </linearGradient>
          <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
          </radialGradient>
        </defs>

        <style>{`
          @keyframes mascot-breath {
            0%, 100% { transform: scale(1) translateY(0); }
            50% { transform: scale(1.02) translateY(-2px); }
          }
          @keyframes left-arm-wave {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(15deg); }
          }
          @keyframes right-arm-cheer {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-4px) rotate(-8deg); }
          }
          @keyframes think-bubble {
            0%, 100% { opacity: 0.3; transform: scale(0.9) translateY(0); }
            50% { opacity: 1; transform: scale(1.1) translateY(-3px); }
          }
          .wave-arm {
            transform-origin: 50px 110px;
            animation: left-arm-wave 2s ease-in-out infinite;
          }
          .cheer-arm {
            transform-origin: 150px 110px;
            animation: right-arm-cheer 1.5s ease-in-out infinite;
          }
          .bubble-dot {
            animation: think-bubble 2s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .wave-arm, .cheer-arm, .bubble-dot, svg {
              animation: none !important;
            }
          }
        `}</style>

        {/* ──────── TUNTUNG (River Turtle with Banjar Laung headwear) ──────── */}
        {character === "tuntung" && (
          <g>
            {/* Shell Background */}
            <path
              d="M48,110 C48,58 152,58 152,110 C152,142 48,142 48,110 Z"
              fill="url(#shellGrad)"
              stroke="#0f3e24"
              strokeWidth="3.5"
            />
            {/* Shell Texture (Sasirangan Bayam Raja-inspired hexagonal lines) */}
            <path
              d="M75,90 L100,75 L125,90 M100,75 L100,105 M75,90 L60,110 M125,90 L140,110 M100,105 L75,120 M100,105 L125,120"
              stroke="url(#shellTextureGrad)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Flippers (Back) */}
            <path d="M40,130 C30,140 40,165 55,155 Z" fill="url(#skinGrad)" opacity="0.9" />
            <path d="M160,130 C170,140 160,165 145,155 Z" fill="url(#skinGrad)" opacity="0.9" />

            {/* Tail */}
            <path d="M95,145 L100,158 L105,145 Z" fill="url(#skinGrad)" />

            {/* Left Arm / Flipper */}
            <path
              d="M45,115 C25,110 20,85 35,90 C45,95 55,110 45,115 Z"
              fill="url(#skinGrad)"
              className={isWelcome || isEncourage ? "wave-arm" : ""}
            />

            {/* Right Arm / Flipper */}
            <path
              d="M155,115 C175,110 180,85 165,90 C155,95 145,110 155,115 Z"
              fill="url(#skinGrad)"
              className={isHappy || isWelcome ? "cheer-arm" : ""}
            />

            {/* Head & Neck */}
            <path
              d="M75,98 C75,52 125,52 125,98 Z"
              fill="url(#skinGrad)"
              stroke="#1e5a39"
              strokeWidth="2.5"
            />

            {/* Banjar Traditional Headwear (Laung Sasirangan - Gold & Red accent) */}
            <g transform="translate(0, -8)">
              {/* Main band wrapper */}
              <path
                d="M70,62 C78,48 100,45 100,45 C100,45 122,48 130,62 C112,59 88,59 70,62 Z"
                fill="url(#laungGrad)"
                stroke="#b87e1a"
                strokeWidth="2"
              />
              {/* Traditional upward fold/knot representing Laung style */}
              <path
                d="M94,45 C96,28 114,30 110,47 Z"
                fill="url(#laungFoldGrad)"
                stroke="#78350f"
                strokeWidth="1.5"
              />
              {/* Red Sasirangan Trim Band */}
              <path
                d="M74,58 C85,52 100,50 100,50 C100,50 115,52 126,58 C115,56 85,56 74,58 Z"
                fill="#ef4444"
                opacity="0.85"
              />
              {/* Sasirangan Motif dots on Laung */}
              <circle cx="85" cy="54" r="1.5" fill="#ffffff" />
              <circle cx="100" cy="52" r="1.5" fill="#ffffff" />
              <circle cx="115" cy="54" r="1.5" fill="#ffffff" />
            </g>

            {/* Eyes */}
            {isHappy ? (
              // Joyful closed curved eyes
              <g stroke="#1e293b" strokeWidth="5" fill="none" strokeLinecap="round">
                <path d="M78,75 Q85,65 92,75" />
                <path d="M108,75 Q115,65 122,75" />
              </g>
            ) : isSleepy ? (
              // Closed lines for sleeping/tired state
              <g stroke="#1e293b" strokeWidth="5" fill="none" strokeLinecap="round">
                <path d="M78,74 L92,74" />
                <path d="M108,74 L122,74" />
              </g>
            ) : isThinking ? (
              // Curious unequal looking shiny eyes
              <g fill="#1e293b">
                {/* Left Eye */}
                <ellipse cx="85" cy="74" rx="9" ry="11" />
                {/* Right Eye */}
                <ellipse cx="115" cy="72" rx="7.5" ry="9.5" />
                {/* Highlights (Left) */}
                <circle cx="82.5" cy="71" r="3.5" fill="#fff" />
                <circle cx="87.5" cy="77" r="1.5" fill="#fff" />
                {/* Highlights (Right) */}
                <circle cx="113.5" cy="69.5" r="2.5" fill="#fff" />
              </g>
            ) : (
              // Standard wide friendly shiny eyes
              <g fill="#1e293b">
                {/* Left Eye */}
                <ellipse cx="85" cy="74" rx="9" ry="11" />
                {/* Right Eye */}
                <ellipse cx="115" cy="74" rx="9" ry="11" />
                {/* Highlights (Left) */}
                <circle cx="82.5" cy="71" r="3.5" fill="#fff" />
                <circle cx="87.5" cy="77" r="1.5" fill="#fff" />
                {/* Highlights (Right) */}
                <circle cx="112.5" cy="71" r="3.5" fill="#fff" />
                <circle cx="117.5" cy="77" r="1.5" fill="#fff" />
              </g>
            )}

            {/* Cheeks (Blushing) */}
            {(isHappy || isWelcome || isEncourage) && (
              <g>
                <circle cx="76" cy="82" r="6" fill="url(#blushGrad)" />
                <circle cx="124" cy="82" r="6" fill="url(#blushGrad)" />
              </g>
            )}

            {/* Mouth */}
            {isHappy || isWelcome || isEncourage ? (
              // Big open happy mouth
              <path
                d="M89,84 Q100,98 111,84 Z"
                fill="#a01818"
                stroke="#1e293b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ) : isThinking ? (
              // Small curious wavy/straight mouth
              <path
                d="M93,84 Q100,81 107,83"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ) : isSleepy ? (
              // Small 'o' mouth
              <circle cx="100" cy="84" r="4.5" fill="none" stroke="#1e293b" strokeWidth="3" />
            ) : (
              // Simple friendly curve
              <path
                d="M92,84 Q100,90 108,84"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {/* ──────── GALUH (Banjar Girl Mascot - Backup / Alternative) ──────── */}
        {character === "galuh" && (
          <g>
            {/* Body / Sasirangan Dress */}
            <path
              d="M60,130 C60,110 80,105 100,105 C120,105 140,110 140,130 C140,160 60,160 60,130 Z"
              fill="#704899"
              stroke="#4d2f6b"
              strokeWidth="3.5"
            />
            {/* Sasirangan Bayam Raja Diamond Border */}
            <path
              d="M75,120 L100,110 L125,120 M100,125 L100,145"
              stroke="#e6def2"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />

            {/* Left Arm */}
            <path
              d="M50,115 C35,115 30,95 45,95 C55,95 62,110 50,115 Z"
              fill="#eeded1"
              className={isWelcome || isEncourage ? "wave-arm" : ""}
            />

            {/* Right Arm */}
            <path
              d="M150,115 C165,115 170,95 155,95 C145,95 138,110 150,115 Z"
              fill="#eeded1"
              className={isHappy || isWelcome ? "cheer-arm" : ""}
            />

            {/* Head & Neck */}
            <path d="M80,100 Q80,95 82,90 L118,90 Q120,95 120,100 Z" fill="#eeded1" />
            <circle cx="100" cy="72" r="30" fill="#eeded1" stroke="#8a6542" strokeWidth="3" />

            {/* Hair with traditional Banjar Kembang Melati / Frangipani decorative flower */}
            <path d="M70,68 C70,40 130,40 130,68 C130,55 70,55 70,68 Z" fill="#423023" />
            {/* Flowers */}
            <circle cx="120" cy="50" r="8" fill="#e5a93b" />
            <circle cx="120" cy="50" r="3" fill="#fff" />

            {/* Eyes */}
            {isHappy ? (
              <g stroke="#3a2512" strokeWidth="4" fill="none" strokeLinecap="round">
                <path d="M84,72 Q91,65 95,72" />
                <path d="M105,72 Q109,65 116,72" />
              </g>
            ) : isSleepy ? (
              <g stroke="#3a2512" strokeWidth="4.5" fill="none" strokeLinecap="round">
                <path d="M82,72 L96,72" />
                <path d="M104,72 L118,72" />
              </g>
            ) : (
              <g fill="#3a2512">
                <circle cx="88" cy="71" r="5.5" />
                <circle cx="112" cy="71" r="5.5" />
                <circle cx="90" cy="69" r="2" fill="#fff" />
                <circle cx="114" cy="69" r="2" fill="#fff" />
              </g>
            )}

            {/* Blush */}
            {(isHappy || isWelcome || isEncourage) && (
              <g fill="#ea2b2b" opacity="0.3">
                <circle cx="81" cy="78" r="4.5" />
                <circle cx="119" cy="78" r="4.5" />
              </g>
            )}

            {/* Mouth */}
            {isHappy || isWelcome || isEncourage ? (
              <path
                d="M92,80 Q100,92 108,80 Z"
                fill="#a01818"
                stroke="#3a2512"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M94,80 Q100,85 106,80"
                fill="none"
                stroke="#3a2512"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )}
      </svg>

      {/* Floating Thinking Bubble dots if thinking state is active */}
      {isThinking && (
        <div className="absolute top-0 right-4 flex flex-col gap-1 items-center pointer-events-none">
          <svg width="24" height="24" viewBox="0 0 24 24" className="fill-sasirangan-blue/80">
            <circle cx="4" cy="20" r="2" className="bubble-dot" style={{ animationDelay: "0s" }} />
            <circle
              cx="10"
              cy="14"
              r="3.5"
              className="bubble-dot"
              style={{ animationDelay: "0.3s" }}
            />
            <circle
              cx="18"
              cy="6"
              r="5.5"
              className="bubble-dot"
              style={{ animationDelay: "0.6s" }}
            />
          </svg>
        </div>
      )}
    </div>
  );
}
