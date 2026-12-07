/**
 * Rosto ilustrado (traço editorial) para o provador demonstrativo.
 * Olhos em y = 162 (40,5% da altura) e distância entre eles de 80 unidades:
 * referências usadas para posicionar a armação.
 */
export function FaceIllustration({ className = "", tone = "areia" }: { className?: string; tone?: "areia" | "noite" }) {
  const bg = tone === "noite" ? ["#1d3c78", "#0e1b35"] : ["#fbf6ee", "#e7ddcf"];
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Ilustração de um rosto, usada como referência para posicionar a armação">
      <defs>
        <radialGradient id="face-bg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={bg[0]} />
          <stop offset="100%" stopColor={bg[1]} />
        </radialGradient>
        <linearGradient id="face-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3e5d3" />
          <stop offset="100%" stopColor="#e6cfb4" />
        </linearGradient>
        <clipPath id="face-frame">
          <circle cx="200" cy="200" r="200" />
        </clipPath>
      </defs>
      <g clipPath="url(#face-frame)">
        <rect width="400" height="400" fill="url(#face-bg)" />
        {/* ombros e pescoço */}
        <path d="M40 420 C60 350 130 335 168 322 L168 290 L232 290 L232 322 C270 335 340 350 360 420 Z" fill="#d9c0a3" />
        <path d="M40 420 C60 352 128 338 164 326 C185 352 215 352 236 326 C272 338 340 352 360 420 Z" fill="#1d3c78" />
        {/* cabelo atrás */}
        <path d="M100 190 C92 110 140 62 200 62 C262 62 310 106 302 196 C298 250 300 290 316 318 C280 330 250 300 246 270 L154 270 C150 300 120 330 84 318 C100 286 104 250 100 190 Z" fill="#0e1b35" />
        {/* orelhas */}
        <path d="M110 168 C96 166 94 200 104 214 C108 220 114 220 116 214" fill="url(#face-skin)" stroke="#a58463" strokeWidth="1.5" />
        <path d="M290 168 C304 166 306 200 296 214 C292 220 286 220 284 214" fill="url(#face-skin)" stroke="#a58463" strokeWidth="1.5" />
        {/* rosto */}
        <path d="M200 76 C258 76 292 118 292 178 C292 242 254 300 200 300 C146 300 108 242 108 178 C108 118 142 76 200 76 Z" fill="url(#face-skin)" />
        {/* franja */}
        <path d="M112 150 C118 96 160 70 210 72 C252 74 284 98 292 140 C262 112 226 104 192 110 C160 116 132 130 112 150 Z" fill="#0e1b35" />
        {/* sobrancelhas */}
        <path d="M140 138 C152 130 172 130 184 136" stroke="#3a2a1d" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M216 136 C228 130 248 130 260 138" stroke="#3a2a1d" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* olhos */}
        <path d="M145 163 C152 155 168 155 175 163 C168 168 152 168 145 163 Z" fill="#fffdf9" stroke="#3a2a1d" strokeWidth="1.6" />
        <circle cx="160" cy="162" r="4.6" fill="#3a2a1d" />
        <path d="M225 163 C232 155 248 155 255 163 C248 168 232 168 225 163 Z" fill="#fffdf9" stroke="#3a2a1d" strokeWidth="1.6" />
        <circle cx="240" cy="162" r="4.6" fill="#3a2a1d" />
        {/* nariz */}
        <path d="M201 172 C199 190 194 204 192 214 C198 219 206 219 211 215" stroke="#a58463" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* boca */}
        <path d="M178 246 C190 240 196 242 200 244 C204 242 210 240 222 246 C212 256 188 256 178 246 Z" fill="#b5615a" />
        <path d="M178 246 C190 248 210 248 222 246" stroke="#8e4741" strokeWidth="1.2" fill="none" />
      </g>
    </svg>
  );
}
