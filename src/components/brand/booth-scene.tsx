import Image from "next/image";
import { LogoGroup, LOGO_VIEWBOX } from "./logo";
import s from "./booth-scene.module.css";

/**
 * Hero stage: a cobalt-blue booth where a cheerful operator waves, snaps a
 * clapperboard and the content printer spits out fresh reels on a loop.
 * Placeholder for the final 3D/Seedance film — pass `videoSrc` to swap.
 */

const SKIN = "url(#bs-skin)";

const confetti = [
  { x: 140, c: "#E7FF07", d: 11, delay: -2, w: 10, h: 18 },
  { x: 260, c: "#F30C6A", d: 13, delay: -7, w: 8, h: 14 },
  { x: 380, c: "#FFFFFF", d: 10, delay: -4, w: 9, h: 9 },
  { x: 470, c: "#7ED9A0", d: 12, delay: -9, w: 8, h: 16 },
  { x: 540, c: "#E7FF07", d: 14, delay: -1, w: 7, h: 12 },
  { x: 690, c: "#FF8A7A", d: 11, delay: -6, w: 10, h: 10 },
  { x: 770, c: "#DDE3FF", d: 13, delay: -3, w: 8, h: 18 },
  { x: 860, c: "#F30C6A", d: 10, delay: -8, w: 9, h: 12 },
  { x: 960, c: "#E7FF07", d: 12, delay: -5, w: 8, h: 14 },
  { x: 1060, c: "#FFFFFF", d: 14, delay: -10, w: 10, h: 10 },
  { x: 610, c: "#7ED9A0", d: 15, delay: -12, w: 7, h: 12 },
  { x: 320, c: "#FF8A7A", d: 12, delay: -11, w: 8, h: 8 },
];

const sparkles = [
  { x: 330, y: 220, k: 1.2, delay: 0 },
  { x: 880, y: 230, k: 0.9, delay: -0.9 },
  { x: 1090, y: 150, k: 0.7, delay: -1.6 },
  { x: 250, y: 380, k: 0.6, delay: -2.1 },
  { x: 800, y: 160, k: 0.55, delay: -0.4 },
];

const STAR =
  "M0 -22 C2.5 -5 5 -2.5 22 0 C5 2.5 2.5 5 0 22 C-2.5 5 -5 2.5 -22 0 C-5 -2.5 -2.5 -5 0 -22 Z";

export function BoothScene({
  videoSrc,
  posterSrc,
}: {
  videoSrc?: string | null;
  posterSrc?: string | null;
}) {
  if (videoSrc) {
    return (
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={videoSrc}
        poster={posterSrc ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
    );
  }
  if (posterSrc) {
    return (
      <Image
        src={posterSrc}
        alt="A cheerful character in a blue Content Factory booth waves while a printer prints a fresh video"
        fill
        priority
        sizes="(min-width: 1152px) 1152px, 100vw"
        className="object-cover"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      role="img"
      aria-label="A cheerful character in a blue booth waves while a content printer prints fresh video cards"
    >
      <defs>
        <linearGradient id="bs-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4252FF" />
          <stop offset="1" stopColor="#3343F0" />
        </linearGradient>
        <linearGradient id="bs-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1F2DBE" />
          <stop offset="1" stopColor="#2C3CE4" />
        </linearGradient>
        <linearGradient id="bs-right" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#1F2DBE" />
          <stop offset="1" stopColor="#2C3CE4" />
        </linearGradient>
        <linearGradient id="bs-ceil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E6BFF" />
          <stop offset="1" stopColor="#4A59FF" />
        </linearGradient>
        <linearGradient id="bs-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E3E8FF" />
        </linearGradient>
        <linearGradient id="bs-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EEF1FF" />
          <stop offset="1" stopColor="#C4CDFF" />
        </linearGradient>
        <linearGradient id="bs-machine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6573FF" />
          <stop offset="1" stopColor="#2A39E0" />
        </linearGradient>
        <linearGradient id="bs-sweater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF8574" />
          <stop offset="1" stopColor="#E5484D" />
        </linearGradient>
        <radialGradient id="bs-skin" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#FFE6D3" />
          <stop offset="0.6" stopColor="#FBC6A4" />
          <stop offset="1" stopColor="#E9A27F" />
        </radialGradient>
        <linearGradient id="bs-visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262C66" />
          <stop offset="1" stopColor="#0B0E2A" />
        </linearGradient>
        <pattern id="bs-tiles" width="54" height="54" patternUnits="userSpaceOnUse">
          <rect width="54" height="54" fill="none" stroke="#FFFFFF" strokeOpacity="0.13" strokeWidth="2" />
        </pattern>
        <pattern id="bs-pixels" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="none" stroke="#071022" strokeWidth="1.4" />
        </pattern>
        <filter id="bs-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="bs-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="bs-led" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="bs-slot">
          <rect x="440" y="600" width="320" height="160" />
        </clipPath>
      </defs>

      {/* Room */}
      <rect width="1200" height="760" fill="#2A3AE0" />
      <rect x="170" y="70" width="860" height="460" fill="url(#bs-back)" />
      <rect x="170" y="70" width="860" height="460" fill="url(#bs-tiles)" />
      <polygon points="0,0 1200,0 1030,70 170,70" fill="url(#bs-ceil)" />
      <polygon points="0,0 170,70 170,530 0,650" fill="url(#bs-left)" />
      <polygon points="1200,0 1030,70 1030,530 1200,650" fill="url(#bs-right)" />

      {/* Glowing ring */}
      <g className={`${s.anim} ${s.ring}`} style={{ transformOrigin: "600px 290px" }}>
        <circle cx="600" cy="290" r="205" fill="#FFFFFF" fillOpacity="0.07" />
        <circle cx="600" cy="290" r="205" fill="none" stroke="#C9D2FF" strokeWidth="26" opacity="0.55" filter="url(#bs-glow)" />
        <circle cx="600" cy="290" r="205" fill="none" stroke="#F3F5FF" strokeWidth="9" />
      </g>

      {/* Sparkles */}
      {sparkles.map((sp, i) => (
        <g key={i} transform={`translate(${sp.x} ${sp.y}) scale(${sp.k})`}>
          <path
            d={STAR}
            fill="#FFFFFF"
            className={`${s.anim} ${s.twinkle}`}
            style={{ transformOrigin: "center", animationDelay: `${sp.delay}s`, transformBox: "fill-box" }}
          />
        </g>
      ))}

      {/* Hanging sign with the wordmark */}
      <g className={`${s.anim} ${s.swing}`} style={{ transformOrigin: "120px 150px" }}>
        <rect x="18" y="138" width="200" height="12" rx="6" fill="#000AA8" />
        <rect x="58" y="146" width="8" height="26" fill="#000AA8" />
        <rect x="174" y="146" width="8" height="26" fill="#000AA8" />
        <rect x="24" y="168" width="196" height="150" rx="30" fill="#FFFFFF" />
        <rect x="24" y="168" width="196" height="150" rx="30" fill="none" stroke="#DDE3FF" strokeWidth="6" />
        <svg x="44" y="184" width="156" height="118" viewBox={LOGO_VIEWBOX} color="#0213FF">
          <LogoGroup />
        </svg>
      </g>

      {/* Character */}
      <g>
        {/* Torso */}
        <path d="M392 640 C392 505 452 446 600 446 C748 446 808 505 808 640 Z" fill="url(#bs-sweater)" />
        <path d="M540 452 Q600 482 660 452" fill="none" stroke="#C93A40" strokeWidth="14" strokeLinecap="round" />

        {/* Head */}
        <g className={`${s.anim} ${s.bob}`} style={{ transformOrigin: "600px 440px" }}>
          <rect x="570" y="400" width="60" height="56" rx="20" fill="#E9A27F" />
          <circle cx="494" cy="330" r="22" fill="#F2B08F" />
          <circle cx="706" cy="330" r="22" fill="#F2B08F" />
          <circle cx="600" cy="318" r="108" fill={SKIN} />
          {/* Hair tuft */}
          <circle cx="556" cy="222" r="30" fill="#FFB020" />
          <circle cx="602" cy="208" r="36" fill="#E7FF07" />
          <circle cx="646" cy="222" r="28" fill="#FFB020" />
          <circle cx="590" cy="200" r="16" fill="#FFE08A" />
          {/* Visor */}
          <path d="M494 312 H706" stroke="#0B0E2A" strokeWidth="10" />
          <rect x="502" y="282" width="196" height="64" rx="32" fill="url(#bs-visor)" />
          <rect x="522" y="292" width="110" height="10" rx="5" fill="#FFFFFF" opacity="0.35" />
          {/* Cheeks + smile */}
          <ellipse cx="532" cy="378" rx="18" ry="11" fill="#FF7A8A" opacity="0.45" />
          <ellipse cx="668" cy="378" rx="18" ry="11" fill="#FF7A8A" opacity="0.45" />
          <path d="M556 366 Q600 424 644 366 Z" fill="#7A2430" />
          <path d="M578 396 Q600 412 622 396 Q600 386 578 396 Z" fill="#FF6F7F" />
        </g>

        {/* Waving arm (viewer's left) */}
        <g className={`${s.anim} ${s.wave}`} style={{ transformOrigin: "462px 600px" }}>
          <path d="M462 610 L372 470" stroke="url(#bs-sweater)" strokeWidth="66" strokeLinecap="round" />
          <g transform="rotate(-14 362 420)">
            <rect x="322" y="400" width="84" height="88" rx="34" fill={SKIN} />
            <rect x="326" y="344" width="20" height="74" rx="10" fill={SKIN} />
            <rect x="348" y="332" width="20" height="82" rx="10" fill={SKIN} />
            <rect x="370" y="336" width="20" height="78" rx="10" fill={SKIN} />
            <rect x="392" y="352" width="18" height="64" rx="9" fill={SKIN} />
            <ellipse cx="312" cy="452" rx="16" ry="30" transform="rotate(-30 312 452)" fill={SKIN} />
          </g>
        </g>

        {/* Clapperboard arm (viewer's right) */}
        <path d="M742 612 L842 486" stroke="url(#bs-sweater)" strokeWidth="66" strokeLinecap="round" />
        <g transform="rotate(8 870 420)">
          <rect x="806" y="380" width="140" height="92" rx="10" fill="#14183F" />
          <rect x="822" y="400" width="108" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
          <rect x="822" y="418" width="70" height="8" rx="4" fill="#FFFFFF" opacity="0.35" />
          <rect x="822" y="436" width="90" height="8" rx="4" fill="#FFFFFF" opacity="0.35" />
          <g className={`${s.anim} ${s.clap}`} style={{ transformOrigin: "806px 378px" }}>
            <rect x="806" y="352" width="140" height="26" rx="6" fill="#14183F" />
            {[0, 1, 2, 3].map((k) => (
              <polygon
                key={k}
                points={`${818 + k * 32},352 ${836 + k * 32},352 ${826 + k * 32},378 ${808 + k * 32},378`}
                fill="#FFFFFF"
              />
            ))}
          </g>
        </g>
        <circle cx="850" cy="478" r="40" fill={SKIN} />
        <rect x="826" y="452" width="56" height="20" rx="10" fill="#F6BC9C" />
      </g>

      {/* Back floor + counter */}
      <polygon points="40,560 1160,560 1200,612 0,612" fill="url(#bs-top)" />
      <rect x="0" y="612" width="1200" height="148" fill="url(#bs-front)" />
      <rect x="0" y="612" width="1200" height="6" fill="#FFFFFF" />

      {/* Soft contact shadows */}
      <ellipse cx="600" cy="600" rx="190" ry="12" fill="#000AA8" opacity="0.28" filter="url(#bs-soft)" />
      <ellipse cx="200" cy="582" rx="110" ry="9" fill="#000AA8" opacity="0.25" filter="url(#bs-soft)" />
      <ellipse cx="1000" cy="592" rx="50" ry="7" fill="#000AA8" opacity="0.25" filter="url(#bs-soft)" />

      {/* Gifts */}
      <g>
        <rect x="118" y="470" width="150" height="108" rx="10" fill="#4A5AFF" />
        <rect x="108" y="452" width="170" height="30" rx="8" fill="#6371FF" />
        <rect x="183" y="452" width="20" height="126" fill="#FFFFFF" />
        <ellipse cx="174" cy="446" rx="22" ry="12" transform="rotate(-20 174 446)" fill="none" stroke="#FFFFFF" strokeWidth="9" />
        <ellipse cx="212" cy="446" rx="22" ry="12" transform="rotate(20 212 446)" fill="none" stroke="#FFFFFF" strokeWidth="9" />
        <rect x="150" y="396" width="96" height="58" rx="8" fill="#7480FF" />
        <rect x="190" y="396" width="14" height="58" fill="#FFFFFF" />
        <g transform="rotate(-10 300 540)">
          <rect x="268" y="492" width="64" height="88" rx="8" fill="#F30C6A" />
          <circle cx="300" cy="526" r="13" fill="#E7FF07" />
        </g>
      </g>

      {/* Content printer */}
      <g>
        <rect x="440" y="468" width="320" height="134" rx="28" fill="url(#bs-machine)" />
        <rect x="452" y="474" width="296" height="16" rx="8" fill="#FFFFFF" opacity="0.22" />
        <rect x="464" y="496" width="206" height="68" rx="12" fill="#071022" />
        <g filter="url(#bs-led)" className="font-mono" fontWeight="800" fontSize="34" letterSpacing="2" textAnchor="middle" fill="#4DFF8F">
          <text x="567" y="543" className={s.led} style={{ animationDelay: "0s" }}>WELCOME</text>
          <text x="567" y="543" className={s.led} style={{ animationDelay: "2.4s" }}>NEW DROP</text>
          <text x="567" y="543" className={s.led} style={{ animationDelay: "4.8s" }}>POSTED ✓</text>
        </g>
        <rect x="464" y="496" width="206" height="68" rx="12" fill="url(#bs-pixels)" opacity="0.55" />
        <g className={`${s.anim} ${s.btn}`} style={{ transformOrigin: "714px 530px" }}>
          <circle cx="714" cy="530" r="28" fill="#FFFFFF" />
          <path d="M714 544 l-12 -11.5 a7 7 0 0 1 10 -10 l2 2 l2 -2 a7 7 0 0 1 10 10 z" fill="#F30C6A" />
        </g>
        <rect x="494" y="590" width="212" height="12" rx="6" fill="#16208F" />
      </g>

      {/* Printed reel card */}
      <g clipPath="url(#bs-slot)">
        <g className={`${s.anim} ${s.print}`}>
          <rect x="548" y="600" width="104" height="128" rx="10" fill="#FFFFFF" />
          <rect x="560" y="612" width="80" height="72" rx="6" fill="#DDE3FF" />
          <path d="M592 634 L616 648 L592 662 Z" fill="#0213FF" />
          <rect x="560" y="694" width="54" height="8" rx="4" fill="#0E1240" opacity="0.6" />
          <path d="M630 706 l-7 -6.7 a4 4 0 0 1 5.6 -5.6 l1.4 1.4 l1.4 -1.4 a4 4 0 0 1 5.6 5.6 z" fill="#F30C6A" />
        </g>
      </g>

      {/* NEW DROP poster */}
      <g transform="translate(14 0) rotate(7 1090 500)">
        <rect x="1012" y="388" width="170" height="212" rx="12" fill="#FFFFFF" />
        <text x="1030" y="436" fontSize="30" fontWeight="900" fill="#0E1240" letterSpacing="-0.5">NEW</text>
        <text x="1030" y="470" fontSize="30" fontWeight="900" fill="#0213FF" letterSpacing="-0.5">DROP</text>
        <rect x="1030" y="486" width="132" height="58" rx="8" fill="#DDE3FF" />
        <path d="M1088 502 L1108 515 L1088 528 Z" fill="#0213FF" />
        <rect x="1030" y="556" width="70" height="26" rx="13" fill="#F30C6A" />
        <text x="1065" y="574" fontSize="14" fontWeight="800" fill="#FFFFFF" textAnchor="middle">♥ 18K</text>
        <text x="1110" y="574" fontSize="14" fontWeight="700" fill="#0E1240">▶ 2.4M</text>
      </g>

      {/* Plant */}
      <g transform="translate(192 82) scale(0.85)">
        <polygon points="912,516 988,516 978,592 922,592" fill="#4A5AFF" />
        <rect x="904" y="506" width="92" height="20" rx="8" fill="#6371FF" />
        {[-55, -25, 5, 35, 62].map((a, k) => (
          <ellipse key={a} cx="950" cy="470" rx="13" ry="34" fill={k % 2 ? "#4FBF7F" : "#7ED9A0"} transform={`rotate(${a} 950 500)`} />
        ))}
        <ellipse cx="950" cy="478" rx="10" ry="22" fill="#A6EBC0" />
      </g>

      {/* Confetti */}
      {confetti.map((c, i) => (
        <rect
          key={i}
          x={c.x}
          y={0}
          width={c.w}
          height={c.h}
          rx="2"
          fill={c.c}
          className={`${s.anim} ${s.confetti}`}
          style={{
            animationDuration: `${c.d}s`,
            animationDelay: `${c.delay}s`,
            transformOrigin: "center",
            transformBox: "fill-box",
          }}
        />
      ))}
    </svg>
  );
}
