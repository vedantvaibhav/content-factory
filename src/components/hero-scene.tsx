import s from "./hero-scene.module.css";

type Props = {
  videoSrc?: string | null;
  posterSrc?: string | null;
};

/**
 * Hero visual. Shows the final hero film when `videoSrc` is set; until then,
 * a code-drawn scene: a creator still editing content at 2:47am.
 */
export function HeroScene({ videoSrc, posterSrc }: Props) {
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

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full select-none`}
      role="img"
      aria-label="A tired creator at a desk at 2:47am, still editing a video, rain on the window"
    >
      <defs>
        <linearGradient id="hs-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060818" />
          <stop offset="1" stopColor="#10173f" />
        </linearGradient>
        <linearGradient id="hs-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a3bd0" />
          <stop offset="1" stopColor="#4a22b8" />
        </linearGradient>
        <pattern id="hs-blinds" width="10" height="15" patternUnits="userSpaceOnUse">
          <rect width="10" height="9" fill="#5b86ff" opacity="0.55" />
        </pattern>
        <linearGradient id="hs-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hs-desk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1c1410" />
          <stop offset="0.55" stopColor="#4a3022" />
          <stop offset="0.75" stopColor="#3a271c" />
          <stop offset="1" stopColor="#1c1410" />
        </linearGradient>
        <radialGradient id="hs-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.8" />
        </radialGradient>
        <filter id="hs-blur-lg" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <filter id="hs-blur-sm" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id="hs-window">
          <rect x="1060" y="120" width="360" height="380" />
        </clipPath>
      </defs>

      {/* Wall */}
      <rect width="1600" height="900" fill="url(#hs-wall)" />

      {/* Window spill light */}
      <ellipse cx="1240" cy="330" rx="330" ry="260" fill="#2f4dff" opacity="0.28" filter="url(#hs-blur-lg)" />

      {/* Window */}
      <rect x="1048" y="108" width="384" height="404" rx="6" fill="#0a0e2a" />
      <g clipPath="url(#hs-window)">
        <rect x="1060" y="120" width="360" height="380" fill="url(#hs-glass)" />
        <circle cx="1120" cy="430" r="26" fill="#ff3d9a" opacity="0.8" filter="url(#hs-blur-sm)" />
        <circle cx="1220" cy="460" r="18" fill="#3df2ff" opacity="0.7" filter="url(#hs-blur-sm)" />
        <circle cx="1330" cy="420" r="30" fill="#ffb13d" opacity="0.55" filter="url(#hs-blur-sm)" />
        <circle cx="1390" cy="470" r="14" fill="#ff3d9a" opacity="0.7" filter="url(#hs-blur-sm)" />
        <g className={s.rain} stroke="#b9ccff" strokeWidth="1.5" opacity="0.45">
            <line x1="1062" y1="20" x2="1059" y2="42" />
            <line x1="1062" y1="120" x2="1059" y2="142" />
            <line x1="1062" y1="220" x2="1059" y2="242" />
            <line x1="1062" y1="320" x2="1059" y2="342" />
            <line x1="1062" y1="420" x2="1059" y2="442" />
            <line x1="1062" y1="520" x2="1059" y2="542" />
            <line x1="1109" y1="73" x2="1106" y2="95" />
            <line x1="1109" y1="173" x2="1106" y2="195" />
            <line x1="1109" y1="273" x2="1106" y2="295" />
            <line x1="1109" y1="373" x2="1106" y2="395" />
            <line x1="1109" y1="473" x2="1106" y2="495" />
            <line x1="1109" y1="573" x2="1106" y2="595" />
            <line x1="1156" y1="26" x2="1153" y2="48" />
            <line x1="1156" y1="126" x2="1153" y2="148" />
            <line x1="1156" y1="226" x2="1153" y2="248" />
            <line x1="1156" y1="326" x2="1153" y2="348" />
            <line x1="1156" y1="426" x2="1153" y2="448" />
            <line x1="1156" y1="526" x2="1153" y2="548" />
            <line x1="1203" y1="79" x2="1200" y2="101" />
            <line x1="1203" y1="179" x2="1200" y2="201" />
            <line x1="1203" y1="279" x2="1200" y2="301" />
            <line x1="1203" y1="379" x2="1200" y2="401" />
            <line x1="1203" y1="479" x2="1200" y2="501" />
            <line x1="1203" y1="579" x2="1200" y2="601" />
            <line x1="1250" y1="32" x2="1247" y2="54" />
            <line x1="1250" y1="132" x2="1247" y2="154" />
            <line x1="1250" y1="232" x2="1247" y2="254" />
            <line x1="1250" y1="332" x2="1247" y2="354" />
            <line x1="1250" y1="432" x2="1247" y2="454" />
            <line x1="1250" y1="532" x2="1247" y2="554" />
            <line x1="1297" y1="85" x2="1294" y2="107" />
            <line x1="1297" y1="185" x2="1294" y2="207" />
            <line x1="1297" y1="285" x2="1294" y2="307" />
            <line x1="1297" y1="385" x2="1294" y2="407" />
            <line x1="1297" y1="485" x2="1294" y2="507" />
            <line x1="1297" y1="585" x2="1294" y2="607" />
            <line x1="1344" y1="38" x2="1341" y2="60" />
            <line x1="1344" y1="138" x2="1341" y2="160" />
            <line x1="1344" y1="238" x2="1341" y2="260" />
            <line x1="1344" y1="338" x2="1341" y2="360" />
            <line x1="1344" y1="438" x2="1341" y2="460" />
            <line x1="1344" y1="538" x2="1341" y2="560" />
            <line x1="1391" y1="91" x2="1388" y2="113" />
            <line x1="1391" y1="191" x2="1388" y2="213" />
            <line x1="1391" y1="291" x2="1388" y2="313" />
            <line x1="1391" y1="391" x2="1388" y2="413" />
            <line x1="1391" y1="491" x2="1388" y2="513" />
            <line x1="1391" y1="591" x2="1388" y2="613" />
            <line x1="1086" y1="44" x2="1083" y2="66" />
            <line x1="1086" y1="144" x2="1083" y2="166" />
            <line x1="1086" y1="244" x2="1083" y2="266" />
            <line x1="1086" y1="344" x2="1083" y2="366" />
            <line x1="1086" y1="444" x2="1083" y2="466" />
            <line x1="1086" y1="544" x2="1083" y2="566" />
            <line x1="1133" y1="97" x2="1130" y2="119" />
            <line x1="1133" y1="197" x2="1130" y2="219" />
            <line x1="1133" y1="297" x2="1130" y2="319" />
            <line x1="1133" y1="397" x2="1130" y2="419" />
            <line x1="1133" y1="497" x2="1130" y2="519" />
            <line x1="1133" y1="597" x2="1130" y2="619" />
            <line x1="1180" y1="50" x2="1177" y2="72" />
            <line x1="1180" y1="150" x2="1177" y2="172" />
            <line x1="1180" y1="250" x2="1177" y2="272" />
            <line x1="1180" y1="350" x2="1177" y2="372" />
            <line x1="1180" y1="450" x2="1177" y2="472" />
            <line x1="1180" y1="550" x2="1177" y2="572" />
            <line x1="1227" y1="103" x2="1224" y2="125" />
            <line x1="1227" y1="203" x2="1224" y2="225" />
            <line x1="1227" y1="303" x2="1224" y2="325" />
            <line x1="1227" y1="403" x2="1224" y2="425" />
            <line x1="1227" y1="503" x2="1224" y2="525" />
            <line x1="1227" y1="603" x2="1224" y2="625" />
            <line x1="1274" y1="56" x2="1271" y2="78" />
            <line x1="1274" y1="156" x2="1271" y2="178" />
            <line x1="1274" y1="256" x2="1271" y2="278" />
            <line x1="1274" y1="356" x2="1271" y2="378" />
            <line x1="1274" y1="456" x2="1271" y2="478" />
            <line x1="1274" y1="556" x2="1271" y2="578" />
            <line x1="1321" y1="109" x2="1318" y2="131" />
            <line x1="1321" y1="209" x2="1318" y2="231" />
            <line x1="1321" y1="309" x2="1318" y2="331" />
            <line x1="1321" y1="409" x2="1318" y2="431" />
            <line x1="1321" y1="509" x2="1318" y2="531" />
            <line x1="1321" y1="609" x2="1318" y2="631" />
            <line x1="1368" y1="62" x2="1365" y2="84" />
            <line x1="1368" y1="162" x2="1365" y2="184" />
            <line x1="1368" y1="262" x2="1365" y2="284" />
            <line x1="1368" y1="362" x2="1365" y2="384" />
            <line x1="1368" y1="462" x2="1365" y2="484" />
            <line x1="1368" y1="562" x2="1365" y2="584" />
            <line x1="1063" y1="115" x2="1060" y2="137" />
            <line x1="1063" y1="215" x2="1060" y2="237" />
            <line x1="1063" y1="315" x2="1060" y2="337" />
            <line x1="1063" y1="415" x2="1060" y2="437" />
            <line x1="1063" y1="515" x2="1060" y2="537" />
            <line x1="1063" y1="615" x2="1060" y2="637" />
            <line x1="1110" y1="68" x2="1107" y2="90" />
            <line x1="1110" y1="168" x2="1107" y2="190" />
            <line x1="1110" y1="268" x2="1107" y2="290" />
            <line x1="1110" y1="368" x2="1107" y2="390" />
            <line x1="1110" y1="468" x2="1107" y2="490" />
            <line x1="1110" y1="568" x2="1107" y2="590" />
            <line x1="1157" y1="21" x2="1154" y2="43" />
            <line x1="1157" y1="121" x2="1154" y2="143" />
            <line x1="1157" y1="221" x2="1154" y2="243" />
            <line x1="1157" y1="321" x2="1154" y2="343" />
            <line x1="1157" y1="421" x2="1154" y2="443" />
            <line x1="1157" y1="521" x2="1154" y2="543" />
            <line x1="1204" y1="74" x2="1201" y2="96" />
            <line x1="1204" y1="174" x2="1201" y2="196" />
            <line x1="1204" y1="274" x2="1201" y2="296" />
            <line x1="1204" y1="374" x2="1201" y2="396" />
            <line x1="1204" y1="474" x2="1201" y2="496" />
            <line x1="1204" y1="574" x2="1201" y2="596" />
            <line x1="1251" y1="27" x2="1248" y2="49" />
            <line x1="1251" y1="127" x2="1248" y2="149" />
            <line x1="1251" y1="227" x2="1248" y2="249" />
            <line x1="1251" y1="327" x2="1248" y2="349" />
            <line x1="1251" y1="427" x2="1248" y2="449" />
            <line x1="1251" y1="527" x2="1248" y2="549" />
            <line x1="1298" y1="80" x2="1295" y2="102" />
            <line x1="1298" y1="180" x2="1295" y2="202" />
            <line x1="1298" y1="280" x2="1295" y2="302" />
            <line x1="1298" y1="380" x2="1295" y2="402" />
            <line x1="1298" y1="480" x2="1295" y2="502" />
            <line x1="1298" y1="580" x2="1295" y2="602" />
            <line x1="1345" y1="33" x2="1342" y2="55" />
            <line x1="1345" y1="133" x2="1342" y2="155" />
            <line x1="1345" y1="233" x2="1342" y2="255" />
            <line x1="1345" y1="333" x2="1342" y2="355" />
            <line x1="1345" y1="433" x2="1342" y2="455" />
            <line x1="1345" y1="533" x2="1342" y2="555" />
            <line x1="1392" y1="86" x2="1389" y2="108" />
            <line x1="1392" y1="186" x2="1389" y2="208" />
            <line x1="1392" y1="286" x2="1389" y2="308" />
            <line x1="1392" y1="386" x2="1389" y2="408" />
            <line x1="1392" y1="486" x2="1389" y2="508" />
            <line x1="1392" y1="586" x2="1389" y2="608" />
            <line x1="1087" y1="39" x2="1084" y2="61" />
            <line x1="1087" y1="139" x2="1084" y2="161" />
            <line x1="1087" y1="239" x2="1084" y2="261" />
            <line x1="1087" y1="339" x2="1084" y2="361" />
            <line x1="1087" y1="439" x2="1084" y2="461" />
            <line x1="1087" y1="539" x2="1084" y2="561" />
            <line x1="1134" y1="92" x2="1131" y2="114" />
            <line x1="1134" y1="192" x2="1131" y2="214" />
            <line x1="1134" y1="292" x2="1131" y2="314" />
            <line x1="1134" y1="392" x2="1131" y2="414" />
            <line x1="1134" y1="492" x2="1131" y2="514" />
            <line x1="1134" y1="592" x2="1131" y2="614" />
            <line x1="1181" y1="45" x2="1178" y2="67" />
            <line x1="1181" y1="145" x2="1178" y2="167" />
            <line x1="1181" y1="245" x2="1178" y2="267" />
            <line x1="1181" y1="345" x2="1178" y2="367" />
            <line x1="1181" y1="445" x2="1178" y2="467" />
            <line x1="1181" y1="545" x2="1178" y2="567" />
        </g>
        <rect x="1060" y="120" width="360" height="170" fill="url(#hs-blinds)" />
      </g>
      <rect x="1236" y="120" width="8" height="380" fill="#0a0e2a" />
      <rect x="1060" y="296" width="360" height="8" fill="#0a0e2a" />
      <rect x="1040" y="506" width="400" height="14" rx="3" fill="#161c4a" />

      {/* Shelves */}
      <rect x="110" y="300" width="290" height="10" fill="#18205a" />
      <rect x="140" y="236" width="22" height="64" fill="#2a3474" />
      <rect x="166" y="248" width="18" height="52" fill="#3b2a6e" />
      <rect x="188" y="230" width="26" height="70" fill="#22306a" />
      <rect x="250" y="262" width="60" height="38" rx="6" fill="#1f2a66" />
      <rect x="110" y="460" width="290" height="10" fill="#18205a" />
      <circle cx="170" cy="438" r="22" fill="#20296a" />
      <rect x="290" y="420" width="40" height="40" rx="4" fill="#2a2266" />

      {/* Sticky notes */}
      <g className="font-mono" fontWeight="700" fontSize="15" fill="#2a1d00">
        <g transform="rotate(-6 500 190)">
          <rect x="440" y="140" width="120" height="104" fill="#ffd23f" />
          <text x="452" y="178">POST</text>
          <text x="452" y="200">DAILY!!</text>
        </g>
        <g transform="rotate(5 640 200)">
          <rect x="584" y="150" width="122" height="104" fill="#ff9ec4" />
          <text x="596" y="188">is this</text>
          <text x="596" y="210">trending?</text>
        </g>
        <g transform="rotate(-3 520 330)">
          <rect x="460" y="282" width="120" height="104" fill="#9dffcf" />
          <text x="472" y="320">reply to</text>
          <text x="472" y="342">400 DMs</text>
        </g>
        <g transform="rotate(7 760 300)">
          <rect x="716" y="262" width="100" height="90" fill="#ffd23f" />
          <text x="728" y="298">SLEEP</text>
          <line x1="724" y1="293" x2="790" y2="293" stroke="#e4282b" strokeWidth="3" />
          <text x="728" y="322">later</text>
        </g>
      </g>

      {/* Clock */}
      <rect x="880" y="160" width="150" height="62" rx="10" fill="#07081a" stroke="#1d2350" strokeWidth="2" />
      <text x="896" y="206" fill="#ff3b3b" fontSize="40" className="font-display" letterSpacing="2">
        02<tspan className={s.blink}>:</tspan>47
      </text>
      <text x="1000" y="206" fill="#ff3b3b" fontSize="12" className="font-mono" opacity="0.8">
        AM
      </text>

      {/* Monitor glow */}
      <ellipse cx="610" cy="520" rx="240" ry="190" fill="#6fffb0" opacity="0.14" filter="url(#hs-blur-lg)" />

      {/* Desk */}
      <rect x="0" y="640" width="1600" height="26" fill="url(#hs-desk)" />
      <rect x="0" y="666" width="1600" height="234" fill="#0d0907" />

      {/* CRT monitor */}
      <rect x="480" y="410" width="260" height="230" rx="16" fill="#cbbf9f" />
      <rect x="480" y="410" width="260" height="230" rx="16" fill="#000" opacity="0.25" />
      <rect x="504" y="430" width="212" height="158" rx="12" fill="#06140d" />
      <g className="font-mono" fontSize="12" fill="#8dffbf">
        <text x="518" y="458">&gt; export hook_v14_</text>
        <text x="518" y="476">&#160;&#160;FINAL_final2.mp4</text>
        <text x="518" y="500">&gt; rendering...</text>
        <text x="518" y="548">&gt; 3 more due today</text>
        <rect x="518" y="558" width="8" height="14" className={s.blink} />
      </g>
      <rect x="518" y="508" width="184" height="10" rx="2" fill="#0f3a24" />
      <rect x="518" y="508" width="184" height="10" rx="2" fill="#39ff8c" className={s.progress} />
      <rect x="610" y="600" width="70" height="8" rx="2" fill="#5b5444" opacity="0.6" />
      <circle cx="702" cy="612" r="5" fill="#ff5a1f" />

      {/* Lamp light */}
      <g className={s.cone}>
        <polygon points="1000,440 1030,440 1130,642 870,642" fill="url(#hs-cone)" />
        <ellipse cx="1000" cy="646" rx="160" ry="16" fill="#ffd98a" opacity="0.4" filter="url(#hs-blur-sm)" />
      </g>
      {/* Lamp */}
      <ellipse cx="1050" cy="640" rx="44" ry="8" fill="#22305c" />
      <polyline points="1050,636 1080,520 1020,430" fill="none" stroke="#2a3a6a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M985 450 L1040 410 L1062 440 L1030 470 Z" fill="#2f6bff" />
      <circle cx="1016" cy="456" r="9" fill="#fff4cf" />

      {/* Mug and phone */}
      <rect x="1120" y="596" width="44" height="46" rx="6" fill="#e8e1d4" />
      <path d="M1164 606 q22 4 0 26" fill="none" stroke="#e8e1d4" strokeWidth="7" />
      <g transform="rotate(-12 1250 632)">
        <rect x="1210" y="622" width="80" height="20" rx="5" fill="#111" />
        <rect x="1214" y="625" width="72" height="14" rx="3" fill="#7fb2ff" className={s.phone} />
      </g>
      <g className={s.phone}>
        <circle cx="1292" cy="606" r="15" fill="#ff3b3b" />
        <text x="1292" y="611" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">99+</text>
      </g>

      {/* Chair + character (back view) */}
      <ellipse cx="800" cy="650" rx="128" ry="72" fill="#e9e2d6" />
      <ellipse cx="800" cy="660" rx="128" ry="62" fill="#000" opacity="0.18" />
      <ellipse cx="700" cy="640" rx="64" ry="22" transform="rotate(-14 700 640)" fill="#ddd5c7" />
      <rect x="782" y="560" width="36" height="40" rx="8" fill="#e59a74" />
      <g className={s.head}>
        <circle cx="800" cy="500" r="78" fill="#5b3ee6" />
        <circle cx="752" cy="452" r="34" fill="#7b5cff" />
        <circle cx="800" cy="432" r="36" fill="#6d4cff" />
        <circle cx="850" cy="452" r="32" fill="#7b5cff" />
        <circle cx="866" cy="500" r="26" fill="#6d4cff" />
        <circle cx="734" cy="500" r="26" fill="#6d4cff" />
        <path d="M724 500 Q800 380 876 500" fill="none" stroke="#ff4d4d" strokeWidth="16" strokeLinecap="round" />
        <ellipse cx="722" cy="512" rx="20" ry="32" fill="#ff4d4d" />
        <ellipse cx="878" cy="512" rx="20" ry="32" fill="#ff4d4d" />
        <ellipse cx="878" cy="512" rx="8" ry="16" fill="#c22d2d" />
      </g>
      <rect x="700" y="610" width="200" height="190" rx="44" fill="#1a2140" />
      <rect x="700" y="610" width="200" height="190" rx="44" fill="#3d5cff" opacity="0.08" />
      <rect x="788" y="800" width="24" height="100" fill="#11152b" />

      {/* Vignette */}
      <rect width="1600" height="900" fill="url(#hs-vignette)" />
    </svg>
  );
}
