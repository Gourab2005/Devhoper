import React from 'react';

interface EngineerAvatarProps {
  isTalking: boolean;
  emotion?: 'neutral' | 'curious' | 'explaining';
}

const EngineerAvatar: React.FC<EngineerAvatarProps> = ({ isTalking, emotion = 'neutral' }) => {
  return (
    <div className="w-48 h-48 drop-shadow-2xl transition-transform duration-300 hover:scale-105">
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <style>
          {`
            @keyframes subtleBlink {
              0%, 90%, 100% { transform: scaleY(1); }
              95% { transform: scaleY(0.1); }
            }
            @keyframes mouthFlap {
              0%, 100% { d: path("M90,135 Q100,138 110,135"); }
              50% { d: path("M85,140 Q100,155 115,140"); }
            }
            .blink-layer { 
              animation: subtleBlink 5s infinite; 
              transform-origin: center 105px;
            }
          `}
        </style>
        {/* Neck */}
        <rect x="90" y="145" width="20" height="20" fill="#e0ac69" />
        
        {/* Stylish Hair (Back Layer) */}
        <path d="M65,75 Q50,60 70,40 Q100,20 135,45 Q155,60 140,85" fill="#2d1b0d" />

        {/* Face */}
        <path d="M70,80 Q70,150 100,155 Q130,150 130,80 Z" fill="#ffdbac" />

        {/* Stylish Hair (Front Fringe/Quiff) */}
        <path d="M65,75 Q60,30 100,25 Q145,20 145,60 Q145,80 120,70 Q100,65 70,80" fill="#3d2b1f" />
        
        {/* Ears */}
        <circle cx="68" cy="110" r="8" fill="#ffdbac" />
        <circle cx="132" cy="110" r="8" fill="#ffdbac" />

        {/* Focused Eyes */}
        <g className="blink-layer">
          <ellipse cx="85" cy="105" rx="8" ry="5" fill="white" />
          <ellipse cx="115" cy="105" rx="8" ry="5" fill="white" />
          <circle cx="85" cy="105" r="4" fill="#4b2c20" />
          <circle cx="115" cy="105" r="4" fill="#4b2c20" />
        </g>

        {/* Eyebrows */}
        <path d="M75,95 Q85,92 95,95" fill="none" stroke="#3d2b1f" strokeWidth="2" strokeLinecap="round"/>
        <path d="M105,95 Q115,92 125,95" fill="none" stroke="#3d2b1f" strokeWidth="2" strokeLinecap="round"/>

        {/* Nose */}
        <path d="M97,115 Q100,122 103,115" fill="none" stroke="#d4a373" strokeWidth="1.5" />

        {/* Upper Lip */}
        <path 
          d="M93,134 Q100,135 107,134"
          fill="none" 
          stroke="#8d5524" 
          strokeWidth="1.5" 
          strokeLinecap="round"
          className="opacity-60"
        />

        {/* Mouth (Word-Sync Flapping) */}
        <path 
          d={isTalking ? "M91,137 Q100,142 109,137" : "M93,135 Q100,137 107,135"}
          fill="none" 
          stroke="#8d5524" 
          strokeWidth="2.5" 
          strokeLinecap="round"
          className="transition-all duration-150"
        />

        {/* Engineer Outfit */}
        <path d="M50,165 Q100,155 150,165 L165,200 L35,200 Z" fill="#1e40af" />
        <path d="M85,160 L100,175 L115,160" fill="none" stroke="#60a5fa" strokeWidth="4" />
        <rect x="92" y="175" width="16" height="20" rx="2" fill="#e2e8f0" />
      </svg>
    </div>
  );
};

export default EngineerAvatar;
