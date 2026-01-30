export function FloatingHearts() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="absolute top-10 left-[10%] w-8 h-8 text-warm-pink-300 opacity-40 animate-float" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
      <svg className="absolute top-32 right-[15%] w-6 h-6 text-warm-pink-400 opacity-30 animate-float-delayed" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
      <svg className="absolute bottom-20 left-[20%] w-7 h-7 text-warm-pink-200 opacity-50 animate-float" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
    </div>
  );
}

export function FloatingStars() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="absolute top-20 right-[20%] w-6 h-6 text-warm-orange-300 opacity-40 animate-twinkle" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      <svg className="absolute top-[60%] left-[8%] w-5 h-5 text-warm-orange-400 opacity-50 animate-twinkle-delayed" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      <svg className="absolute bottom-32 right-[12%] w-7 h-7 text-warm-orange-200 opacity-35 animate-twinkle" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    </div>
  );
}

export function FloatingIcons() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="absolute top-[25%] left-[5%] w-8 h-8 text-warm-blue-300 opacity-30 animate-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
      <svg className="absolute top-[70%] right-[8%] w-7 h-7 text-warm-blue-400 opacity-40 animate-float-delayed" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polygon points="10 8 16 12 10 16 10 8" />
      </svg>
      <svg className="absolute bottom-[15%] left-[15%] w-6 h-6 text-warm-blue-200 opacity-35 animate-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    </div>
  );
}

export function CloudShapes() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg className="absolute -top-10 -left-20 w-64 h-64 text-white opacity-30" viewBox="0 0 200 100">
        <ellipse cx="50" cy="50" rx="50" ry="30" fill="currentColor" />
        <ellipse cx="90" cy="45" rx="60" ry="35" fill="currentColor" />
        <ellipse cx="130" cy="50" rx="45" ry="28" fill="currentColor" />
      </svg>
      <svg className="absolute -bottom-16 -right-24 w-80 h-80 text-white opacity-25" viewBox="0 0 200 100">
        <ellipse cx="60" cy="55" rx="55" ry="32" fill="currentColor" />
        <ellipse cx="100" cy="48" rx="65" ry="38" fill="currentColor" />
        <ellipse cx="140" cy="55" rx="50" ry="30" fill="currentColor" />
      </svg>
      <svg className="absolute top-1/3 -right-16 w-48 h-48 text-warm-pink-50 opacity-40" viewBox="0 0 200 100">
        <ellipse cx="50" cy="50" rx="45" ry="28" fill="currentColor" />
        <ellipse cx="85" cy="48" rx="50" ry="30" fill="currentColor" />
        <ellipse cx="120" cy="52" rx="40" ry="25" fill="currentColor" />
      </svg>
    </div>
  );
}

export function FamilyIllustration() {
  return (
    <div className="relative">
      <svg viewBox="0 0 400 300" className="w-full h-auto max-w-md mx-auto">
        <ellipse cx="200" cy="270" rx="180" ry="20" fill="#fcd5e6" opacity="0.3" />

        <g id="grandma" transform="translate(50, 150)">
          <circle cx="30" cy="25" r="22" fill="#fab4d3" />
          <path d="M 10 50 Q 30 45 50 50 L 50 90 Q 30 95 10 90 Z" fill="#ff9654" />
          <circle cx="23" cy="22" r="3" fill="#333" />
          <circle cx="37" cy="22" r="3" fill="#333" />
          <path d="M 25 30 Q 30 33 35 30" stroke="#d63a6b" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        <g id="grandpa" transform="translate(320, 150)">
          <circle cx="30" cy="25" r="22" fill="#7dd3fc" />
          <path d="M 10 50 Q 30 45 50 50 L 50 90 Q 30 95 10 90 Z" fill="#0ea5e9" />
          <circle cx="23" cy="22" r="3" fill="#333" />
          <circle cx="37" cy="22" r="3" fill="#333" />
          <path d="M 25 30 Q 30 33 35 30" stroke="#0369a1" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        <g id="mom" transform="translate(120, 120)">
          <circle cx="35" cy="30" r="26" fill="#f78bb8" />
          <path d="M 10 60 Q 35 55 60 60 L 60 110 Q 35 115 10 110 Z" fill="#ff7b2e" />
          <circle cx="26" cy="27" r="3" fill="#333" />
          <circle cx="44" cy="27" r="3" fill="#333" />
          <path d="M 30 36 Q 35 39 40 36" stroke="#d63a6b" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        <g id="dad" transform="translate(230, 120)">
          <circle cx="35" cy="30" r="26" fill="#38bdf8" />
          <path d="M 10 60 Q 35 55 60 60 L 60 110 Q 35 115 10 110 Z" fill="#0284c7" />
          <circle cx="26" cy="27" r="3" fill="#333" />
          <circle cx="44" cy="27" r="3" fill="#333" />
          <path d="M 30 36 Q 35 39 40 36" stroke="#075985" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        <g id="kid1" transform="translate(155, 180)">
          <circle cx="25" cy="20" r="18" fill="#ffbb87" />
          <path d="M 10 40 Q 25 38 40 40 L 40 70 Q 25 73 10 70 Z" fill="#f06292" />
          <circle cx="20" cy="18" r="2.5" fill="#333" />
          <circle cx="30" cy="18" r="2.5" fill="#333" />
          <path d="M 22 25 Q 25 27 28 25" stroke="#b32d58" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>

        <g id="kid2" transform="translate(210, 180)">
          <circle cx="25" cy="20" r="18" fill="#b9e6fe" />
          <path d="M 10 40 Q 25 38 40 40 L 40 70 Q 25 73 10 70 Z" fill="#0ea5e9" />
          <circle cx="20" cy="18" r="2.5" fill="#333" />
          <circle cx="30" cy="18" r="2.5" fill="#333" />
          <path d="M 22 25 Q 25 27 28 25" stroke="#0369a1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>

        <g id="baby" transform="translate(180, 210)">
          <circle cx="20" cy="15" r="14" fill="#ffd9b8" />
          <ellipse cx="20" cy="30" rx="12" ry="15" fill="#fab4d3" />
          <circle cx="17" cy="14" r="2" fill="#333" />
          <circle cx="23" cy="14" r="2" fill="#333" />
          <ellipse cx="20" cy="19" rx="3" ry="2" fill="#d63a6b" />
        </g>

        <path d="M 80 180 Q 200 150 320 180" stroke="#f78bb8" strokeWidth="3" fill="none" strokeDasharray="5,5" opacity="0.4" />
      </svg>
    </div>
  );
}