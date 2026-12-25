// 原創向量文物插圖（SVG）。這些是遊戲化的修復示意圖，
// 並非文物照片或考古復原圖；完整聲明已放於文物圖鑑及使用條款。

import { getEra } from "./content.js";

const ZONE_LABELS = {
  qin: { shoulder: "肩甲", chest: "胸甲", belt: "腰帶", band: "髮帶" },
  tang: { mane: "鬃毛", saddle: "鞍墊", tail: "尾巴", collar: "胸飾" },
};
const ZONE_TITLES = { qin: "兵馬俑", tang: "唐三彩馬" };

function resolve(slots = {}, parts = []) {
  return (zone) => {
    const partId = slots[zone];
    if (!partId) return null;
    return parts.find((p) => p.id === partId) || null;
  };
}

function zoneProps(era, zone, slots, parts, interactive) {
  const part = resolve(slots, parts)(zone);
  const target = parts.find((p) => p.target === zone) || null;
  const cls = `paint-zone${part ? " is-placed" : ""}`;
  if (interactive) {
    const label = part
      ? "已修復"
      : target
        ? `色痕示意為${target.label}，尚未填色`
        : "尚未填色";
    // 未填色時以 --trace 顯示淡色痕，避免把「任意上色」當成修復。
    const style = part ? `fill:${part.color};stroke:none` : `--trace:${target?.color || "#ffffff"}`;
    return `class="${cls}" data-dropzone="${zone}" role="button" tabindex="0" aria-label="${ZONE_LABELS[era][zone]}，${label}" style="${style}"`;
  }
  return `class="${cls}" aria-hidden="true"${part ? ` style="fill:${part.color};stroke:none"` : ""}`;
}

function warrior(era, slots, parts, interactive) {
  const zone = (z) => zoneProps("qin", z, slots, parts, interactive);
  const isFilled = (z) => Boolean(slots[z]);
  // 依秦代武士俑的頭髻、方臉、交領與札甲形制重繪；色塊仍是教學示意。
  const chest = "M119 217 Q150 228 181 217 L207 239 L204 297 Q150 319 96 297 L93 239 Z";
  const shoulder = "M117 201 C94 201 73 211 62 232 L69 260 C82 255 95 250 109 244 L117 216 Z M183 201 C206 201 227 211 238 232 L231 260 C218 255 205 250 191 244 L183 216 Z";
  const belt = "M67 298 Q150 321 233 298 L238 321 Q150 346 62 321 Z";
  const band = "M92 86 Q150 102 208 86 L204 99 Q150 116 96 99 Z";
  return `<svg class="artifact-svg artifact-qin${interactive ? " is-interactive" : ""}" viewBox="0 0 300 360" xmlns="http://www.w3.org/2000/svg" ${interactive ? 'role="group" aria-label="兵馬俑，按色痕示意配對彩繪"' : 'aria-hidden="true" focusable="false"'}>
    <defs>
      <linearGradient id="qinClay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9cebb"/><stop offset=".46" stop-color="#b8ad99"/><stop offset="1" stop-color="#837868"/></linearGradient>
      <radialGradient id="qinFace" cx="48%" cy="34%" r="78%"><stop offset="0" stop-color="#e8dfcc"/><stop offset=".6" stop-color="#c5b9a1"/><stop offset="1" stop-color="#9a8f7b"/></radialGradient>
      <linearGradient id="qinHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#756f62"/><stop offset="1" stop-color="#48443c"/></linearGradient>
      <pattern id="qinLames" width="16" height="13" patternUnits="userSpaceOnUse" patternTransform="translate(2 5)">
        <rect x="1" y="1" width="13.5" height="10.5" rx="2.2" fill="none" stroke="#342c22" stroke-width="1" opacity=".62"/>
        <circle cx="4" cy="4" r=".9" fill="#342c22" opacity=".6"/>
      </pattern>
    </defs>
    <!-- 髮髻 -->
    <path d="M131 57 C125 35 136 17 152 12 C171 8 184 23 180 47 L174 63 Z" fill="url(#qinHair)"/>
    <path d="M139 34 Q151 22 166 27" stroke="#26231f" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M131 57 Q151 67 174 57" stroke="#3e372d" stroke-width="2.4" fill="none" opacity=".8"/>
    <!-- 耳朵、頭與頸 -->
    <ellipse cx="96" cy="122" rx="11" ry="18" fill="#a69c88"/>
    <ellipse cx="204" cy="122" rx="11" ry="18" fill="#a69c88"/>
    <path d="M92 121 Q89 122 93 131 M208 121 Q211 122 207 131" stroke="#786d5c" stroke-width="1.8" fill="none" opacity=".7"/>
    <path d="M100 98 C101 78 121 66 150 65 C179 65 200 78 202 99 L199 134 C195 157 176 176 150 181 C124 176 105 158 101 135 Z" fill="url(#qinFace)"/>
    <path d="M123 152 Q133 165 146 170" stroke="#8d806d" stroke-width="1.4" fill="none" opacity=".35"/>
    <path d="M126 163 L174 163 L184 198 L116 199 Z" fill="url(#qinClay)"/>
    <!-- 髮線與鬢角 -->
    <path d="M93 103 C86 81 110 53 149 48 C189 44 216 69 211 102 C202 86 181 80 150 80 C119 80 100 86 93 103 Z" fill="url(#qinHair)"/>
    <path d="M110 77 Q130 65 150 67 Q172 66 198 82" stroke="#383229" stroke-width="1.8" fill="none" opacity=".55"/>
    <path d="M102 95 Q106 113 101 132 M198 95 Q194 113 199 132" stroke="#4e483d" stroke-width="2.2" fill="none" opacity=".45"/>
    <!-- 衣領與軀幹 -->
    <path d="M116 188 Q150 207 185 188 L192 205 Q150 226 108 205 Z" fill="#a29884"/>
    <path d="M120 195 Q150 214 181 195" stroke="#665c4b" stroke-width="2.2" fill="none" opacity=".6"/>
    <path d="M108 189 C83 193 63 206 55 231 L43 348 Q150 362 257 348 L245 231 C237 206 218 193 192 189 L184 198 L116 198 Z" fill="url(#qinClay)"/>
    <!-- 彩繪區域：按出土顏料痕跡設計的教學示意 -->
    <path ${zone("chest")} d="${chest}"/>
    <path ${zone("shoulder")} d="${shoulder}"/>
    <path ${zone("belt")} d="${belt}"/>
    <path ${zone("band")} d="${band}"/>
    <!-- 細節、甲片與裂紋（不攔截指標） -->
    <g pointer-events="none" aria-hidden="true">
      <path d="${chest}" fill="url(#qinLames)" opacity="${isFilled("chest") ? ".52" : ".28"}"/>
      <path d="${shoulder}" fill="url(#qinLames)" opacity="${isFilled("shoulder") ? ".5" : ".25"}"/>
      ${isFilled("chest") ? `<path d="${chest}" fill="none" stroke="#372e22" stroke-width="2" opacity=".4"/>` : ""}
      ${isFilled("shoulder") ? `<path d="${shoulder}" fill="none" stroke="#372e22" stroke-width="2" opacity=".4"/>` : ""}
      ${isFilled("belt") ? `<path d="M145 307 L155 307 L155 327 L145 327 Z" fill="none" stroke="#e6c17a" stroke-width="2.6" rx="2" opacity=".8"/>` : ""}
      <path d="M61 229 C57 261 52 302 49 344 M239 229 C243 261 248 302 251 344" stroke="#7e7361" stroke-width="2" fill="none" opacity=".55"/>
      <path d="M77 266 Q72 303 70 345 M223 266 Q228 303 230 345" stroke="#e3d8c4" stroke-width="1.5" fill="none" opacity=".35"/>
      <path d="M151 180 L151 198 M110 190 Q129 201 150 206 Q171 201 190 190" stroke="#716756" stroke-width="1.8" fill="none" opacity=".55"/>
      <!-- 顏面 -->
      <path d="M119 107 Q132 101 145 107 M155 107 Q168 101 181 107" stroke="#443d33" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      <path d="M124 119 Q134 113 143 118 Q134 123 126 121 Z M157 118 Q167 113 178 119 Q168 123 159 121 Z" fill="#302a23"/>
      <circle cx="135" cy="118" r="1.7" fill="#191512"/><circle cx="167" cy="118" r="1.7" fill="#191512"/>
      <path d="M149 111 Q147 126 145 136 Q150 141 156 136" stroke="#7e7261" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M136 146 Q143 143 149 147 M151 147 Q157 143 165 146" stroke="#655a4a" stroke-width="2.3" fill="none" stroke-linecap="round"/>
      <path d="M139 155 Q150 161 162 155" stroke="#685d4d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M139 162 Q150 166 161 162" stroke="#8d806d" stroke-width="1.4" fill="none" opacity=".65"/>
      <path d="M117 129 Q118 149 131 165 M182 129 Q181 149 168 165" stroke="#746958" stroke-width="1.7" fill="none" opacity=".35"/>
      <!-- 顏料剝落的細微痕跡 -->
      <path d="M92 233 L108 224 L120 225 M202 233 L190 224 L183 226 M101 286 L112 290 L125 286 M189 286 L201 289 L211 285" stroke="#f2e3c4" stroke-width="1.4" fill="none" opacity=".27"/>
      <path d="M126 147 L119 155 L123 175 L119 191 L138 203 L125 220 L143 244 L126 264 L126 287 L151 302 L166 329" stroke="#F4D695" stroke-width="1.8" stroke-linejoin="round" fill="none" opacity=".7"/>
      <path d="M143 244 L166 232 M126 264 L100 276 M151 302 L176 319" stroke="#F4D695" stroke-width="1.3" fill="none" opacity=".5"/>
      <path d="M123 106 L126 101 M179 106 L175 101" stroke="#f7ead0" stroke-width="1.2" opacity=".35" fill="none"/>
    </g>
  </svg>`;
}

function horse(era, slots, parts, interactive) {
  const zone = (z) => zoneProps("tang", z, slots, parts, interactive);
  const isFilled = (z) => Boolean(slots[z]);
  // 依唐三彩馬實物的比例重繪：弓頸、豐臀、長腿與披氈；完成後以暖琥珀釉色呈現。
  const bodyFill = interactive ? "url(#tangClay)" : "url(#tangGlaze)";
  const neckFill = interactive ? "url(#tangClayLight)" : "url(#tangGlazeLight)";
  const legFill = interactive ? "url(#tangClayDark)" : "url(#tangGlazeDark)";
  const flatLegFill = interactive ? "#b29c7c" : "#8b5e2e";
  const rosette = (cx, cy, radius = 4.2) => {
    const petals = Array.from({ length: 6 }, (_, index) => {
      const angle = ((index * 60 - 90) * Math.PI) / 180;
      return `<circle cx="${(cx + Math.cos(angle) * radius * 0.95).toFixed(1)}" cy="${(cy + Math.sin(angle) * radius * 0.95).toFixed(1)}" r="${(radius * 0.52).toFixed(1)}" fill="#ead39f" opacity=".88"/>`;
    }).join("");
    return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${(radius * 0.48).toFixed(1)}" fill="#b77c33"/></g>`;
  };
  const mane = "M77 27 C96 26 117 36 139 51 C158 64 180 81 200 91 L195 104 C171 96 149 82 130 65 C111 48 94 38 75 36 Z";
  const saddle = "M171 102 C188 86 219 82 246 91 C254 94 258 100 263 107 L260 152 C232 168 201 167 176 157 L162 142 Z";
  const tail = "M315 127 C334 116 353 119 367 131 C378 140 386 141 392 134 C390 149 380 156 366 152 C352 148 339 149 328 158 C322 145 317 135 310 132 Z";
  const collar = "M105 113 C116 137 135 154 158 164 L152 186 C126 179 103 164 89 141 L89 126 Z";
  return `<svg class="artifact-svg artifact-tang${interactive ? " is-interactive" : ""}" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" ${interactive ? 'role="group" aria-label="唐三彩馬，按色痕示意配對釉色"' : 'aria-hidden="true" focusable="false"'}>
    <defs>
      <linearGradient id="tangClay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#daceb0"/><stop offset=".55" stop-color="#c5b18d"/><stop offset="1" stop-color="#a68e6b"/></linearGradient>
      <linearGradient id="tangClayLight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3d8bd"/><stop offset="1" stop-color="#bca783"/></linearGradient>
      <linearGradient id="tangClayDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b29d7e"/><stop offset="1" stop-color="#917c61"/></linearGradient>
      <linearGradient id="tangGlaze" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfa949"/><stop offset=".5" stop-color="#c38d3b"/><stop offset="1" stop-color="#96632d"/></linearGradient>
      <linearGradient id="tangGlazeLight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8b85b"/><stop offset=".55" stop-color="#c9933f"/><stop offset="1" stop-color="#a06c31"/></linearGradient>
      <linearGradient id="tangGlazeDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c6b32"/><stop offset="1" stop-color="#704a27"/></linearGradient>
    </defs>
    <ellipse cx="205" cy="285" rx="150" ry="9" fill="#000" opacity=".25"/>
    <!-- 後腿（較暗） -->
    <path d="M143 160 C150 188 152 218 151 243 C149 257 149 270 150 279 L165 279 C165 261 165 245 164 231 C164 206 164 183 161 162 Z" fill="${flatLegFill}" opacity=".75"/>
    <path d="M149 275 Q157 272 166 276 L167 286 Q157 291 148 286 Z" fill="#402e22"/>
    <path d="M265 160 C271 181 277 203 280 225 C280 246 270 260 271 279 L288 279 C291 262 297 252 298 240 C300 218 296 191 286 165 Z" fill="${flatLegFill}" opacity=".75"/>
    <path d="M269 275 Q279 271 289 275 L290 286 Q279 291 268 286 Z" fill="#402e22"/>
    <!-- 尾巴（釉色區） -->
    <path ${zone("tail")} d="${tail}"/>
    <!-- 前後近腿 -->
    <path d="M289 151 C306 159 313 181 306 202 C301 218 287 236 276 250 C269 261 266 272 266 279 L245 279 C243 262 249 250 256 238 C263 225 267 211 266 196 C264 179 257 163 250 151 Z" fill="${legFill}"/>
    <path d="M245 275 Q257 271 267 276 L268 287 Q255 292 244 287 Z" fill="#3f2d20"/>
    <path d="M110 154 C107 179 110 203 116 220 C120 236 120 254 118 275 L116 285 L143 285 L141 275 C140 256 143 238 145 221 C150 196 155 176 155 157 Z" fill="${legFill}"/>
    <path d="M116 279 Q129 274 142 279 L145 290 Q129 295 114 290 Z" fill="#3f2d20"/>
    <!-- 身軀、頸與頭 -->
    <path d="M116 134 C142 106 190 92 242 91 C281 91 316 101 332 126 C343 150 332 177 311 192 C287 207 245 210 206 205 C173 201 141 186 122 166 C112 156 109 145 116 134 Z" fill="${bodyFill}"/>
    <path d="M97 31 C119 37 144 55 168 76 C178 85 190 95 198 101 L134 147 C121 136 108 115 103 96 C99 80 95 55 92 42 Z" fill="${neckFill}"/>
    <path d="M66 33 C61 21 64 11 68 8 C75 15 79 24 77 34 Z M79 31 C80 20 86 12 91 9 C94 19 93 29 89 37 Z" fill="${neckFill}"/>
    <path d="M84 24 C70 19 58 27 50 40 C45 49 43 60 41 73 C38 86 40 97 49 103 C58 110 72 109 83 102 C91 96 95 88 97 76 C101 63 98 48 92 36 C90 30 87 26 84 24 Z" fill="${neckFill}"/>
    <!-- 釉色區 -->
    <path ${zone("mane")} d="${mane}"/>
    <path ${zone("saddle")} d="${saddle}"/>
    <path ${zone("collar")} d="${collar}"/>
    <!-- 細部：釉面光影、披氈、馬具、五官（不攔截指標） -->
    <g pointer-events="none" aria-hidden="true">
      ${!interactive ? `<path d="M125 130 C153 108 195 100 244 100 C277 100 307 108 328 125" stroke="#f8df9f" stroke-width="6" stroke-linecap="round" fill="none" opacity=".23"/><path d="M129 169 C163 190 224 198 284 183" stroke="#4a2c18" stroke-width="7" stroke-linecap="round" fill="none" opacity=".24"/>` : ""}
      <path d="M123 164 C149 123 181 91 205 93 C246 97 302 103 327 130" stroke="#f8edd0" stroke-width="2.2" fill="none" opacity=".35"/>
      <path d="M117 89 C112 110 112 129 119 145 M127 111 C132 128 140 142 152 151" stroke="#7e633b" stroke-width="1.6" fill="none" opacity=".45"/>
      <path d="${saddle}" fill="none" stroke="#f5e3b1" stroke-width="2.4" opacity=".45"/>
      <path d="M177 112 C199 98 228 96 250 104 L261 113 L258 149 C235 161 203 160 180 150 L170 137 Z" fill="none" stroke="#f6e3b4" stroke-width="1.4" opacity=".35"/>
      <path d="M205 103 L199 155 M230 100 L234 157" stroke="#f7e4b5" stroke-width="1.2" opacity=".25" fill="none"/>
      <path d="M77 27 C96 26 117 36 139 51 C158 64 180 81 200 91" stroke="#7b5428" stroke-width="2.2" fill="none" opacity=".55"/>
      <path d="M85 27 C105 34 127 48 146 67 C161 82 179 92 193 97 M97 34 C108 40 118 48 130 60" stroke="#f0d08b" stroke-width="1.4" fill="none" opacity=".46"/>
      <path d="M316 130 C336 125 352 128 367 137 M326 143 C342 139 356 139 368 145" stroke="#7f5a32" stroke-width="1.5" fill="none" opacity=".3"/>
      <path d="M49 44 C64 35 82 34 96 42 M46 66 C60 66 76 63 92 55 M52 93 C63 86 76 86 89 92" stroke="#6a4a2d" stroke-width="2.2" fill="none" opacity=".66"/>
      <path d="M52 93 L48 102 M89 92 L92 81" stroke="#7a542d" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
      <path d="M55 58 Q60 55 65 58" stroke="#4d3422" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="65" rx="3.1" ry="4" fill="#2f241c"/><circle cx="59.2" cy="63.8" r="1" fill="#f5e4b7" opacity=".8"/>
      <path d="M43 85 Q46 89 50 88 M48 97 Q57 99 65 96" stroke="#5d3d26" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M117 62 Q126 61 132 67 M118 80 Q130 75 140 79" stroke="#8b6a3f" stroke-width="1.4" fill="none" opacity=".35"/>
      ${rosette(116, 125, 4.4)}${rosette(132, 112, 3.8)}${rosette(295, 123, 4.2)}${rosette(276, 117, 3.7)}
      <path d="M242 215 Q256 212 263 229 M277 207 Q288 205 297 220" stroke="#f5e0a6" stroke-width="1.6" fill="none" opacity=".3"/>
      ${isFilled("saddle") ? `<path d="M185 106 C211 92 239 91 262 99" stroke="#faf2d9" stroke-width="1.4" fill="none" opacity=".35"/>` : ""}
    </g>
  </svg>`;
}

const HAN_ART = `
  <circle cx="120" cy="120" r="94" fill="#8a9b8b" stroke="#c9ad68" stroke-width="4"/>
  <circle cx="120" cy="120" r="84" fill="none" stroke="#e4c984" stroke-width="1.8" opacity=".7"/>
  <circle cx="120" cy="120" r="90" fill="none" stroke="#5f766a" stroke-width="1.2" opacity=".8"/>
  <rect x="93" y="93" width="54" height="54" rx="3" fill="#102732" stroke="#d5b46f" stroke-width="2.5"/>
  <text x="168" y="126" text-anchor="middle" font-size="34" font-weight="700" font-family="'Microsoft JhengHei','Noto Sans TC',sans-serif" fill="#edcf8a">五</text>
  <text x="72" y="126" text-anchor="middle" font-size="34" font-weight="700" font-family="'Microsoft JhengHei','Noto Sans TC',sans-serif" fill="#edcf8a">銖</text>
  <path d="M62 72 Q78 54 102 48 M158 194 Q180 186 190 166" stroke="#c8b47b" stroke-width="1.4" fill="none" opacity=".55"/>
  <circle cx="67" cy="159" r="3" fill="#6e8777" opacity=".65"/>
  <circle cx="171" cy="61" r="2" fill="#d5b46f" opacity=".7"/>
`;

const SONG_ART = `
  <rect x="6" y="6" width="228" height="228" rx="14" fill="#d8b27d" stroke="#8e5d32" stroke-width="4"/>
  <rect x="16" y="16" width="98" height="98" rx="7" fill="#edcd9a" stroke="#a5723d" stroke-width="2"/>
  <rect x="126" y="16" width="98" height="98" rx="7" fill="#edcd9a" stroke="#a5723d" stroke-width="2"/>
  <rect x="16" y="126" width="98" height="98" rx="7" fill="#edcd9a" stroke="#a5723d" stroke-width="2"/>
  <rect x="126" y="126" width="98" height="98" rx="7" fill="#edcd9a" stroke="#a5723d" stroke-width="2"/>
  <g font-family="'Microsoft JhengHei','Noto Sans TC',sans-serif" font-weight="700" font-size="64" text-anchor="middle" fill="#2d2016">
    <text x="65" y="86">活</text><text x="175" y="86">字</text><text x="65" y="196">印</text><text x="175" y="196">刷</text>
  </g>
  <path d="M11 52 H17 M11 68 H17 M11 84 H17 M283 0" stroke="#8e5d32" stroke-width="0" fill="none"/>
  <circle cx="115" cy="115" r="3" fill="#8e5d32" opacity=".75"/>
  <circle cx="125" cy="115" r="3" fill="#8e5d32" opacity=".75"/>
  <circle cx="115" cy="125" r="3" fill="#8e5d32" opacity=".75"/>
  <circle cx="125" cy="125" r="3" fill="#8e5d32" opacity=".75"/>
`;

function petals() {
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    const angle = i * 45;
    out += `<ellipse cx="0" cy="-15" rx="7.2" ry="16" fill="#2f6e9f" opacity=".9" transform="rotate(${angle})"/>`;
  }
  return `<g transform="translate(120 153)">${out}<circle cx="0" cy="0" r="8.5" fill="#f7faf0" stroke="#2f6e9f" stroke-width="2"/></g>`;
}

const MING_ART = `
  <rect x="94" y="220" width="52" height="14" rx="5" fill="#e2ebe2" stroke="#2f6a99" stroke-width="2"/>
  <path d="M93 34 C94 52 97 66 99 79 C70 93 48 116 45 147 C42 185 71 214 96 227 L144 227 C169 214 198 185 195 147 C192 116 170 93 141 79 C143 66 146 52 147 34 Z" fill="#f6f9f0" stroke="#2f6a99" stroke-width="3"/>
  <ellipse cx="120" cy="32" rx="40" ry="10" fill="#f6f9f0" stroke="#2f6a99" stroke-width="3"/>
  <path d="M92 44 Q120 53 148 44" stroke="#2f6a99" stroke-width="2.4" fill="none"/>
  <path d="M91 86 Q120 99 149 86" stroke="#2f6a99" stroke-width="4" fill="none"/>
  <path d="M88 98 Q120 111 152 98" stroke="#6399c2" stroke-width="2" fill="none"/>
  <path d="M53 127 Q64 116 76 127 T100 127 T124 127 T148 127 T172 127 T188 127" stroke="#3f7ba8" stroke-width="2.6" fill="none" opacity=".9"/>
  <path d="M56 189 Q120 201 184 189" stroke="#2f6a99" stroke-width="3" fill="none"/>
  <path d="M66 204 Q120 218 174 204" stroke="#6399c2" stroke-width="2" fill="none"/>
  ${petals()}
  <path d="M92 134 C80 142 77 155 83 166 M148 136 C160 143 164 155 157 168" stroke="#2f6e9f" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M84 181 C74 176 67 177 62 184 M156 183 C166 178 175 178 181 185" stroke="#4d88b3" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M100 113 C108 118 112 123 112 130 M140 113 C132 118 128 123 128 130" stroke="#4d88b3" stroke-width="2" fill="none" opacity=".8"/>
`;

function wrapArt(inner, viewBox = "0 0 240 240", extraClass = "", hidden = true) {
  return `<svg class="artifact-svg ${extraClass}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" ${hidden ? 'aria-hidden="true" focusable="false"' : 'role="img"'}>${inner}</svg>`;
}

export function paintArtifact(era, slots = {}, parts = [], interactive = false) {
  if (era.id === "qin") return warrior(era, slots, parts, interactive);
  if (era.id === "tang") return horse(era, slots, parts, interactive);
  return "";
}

export function fullArtifact(eraOrId) {
  const era = typeof eraOrId === "string" ? getEra(eraOrId) : eraOrId;
  if (!era) return "";
  if (era.id === "qin" || era.id === "tang") {
    const parts = era.repair.parts;
    const slots = Object.fromEntries(parts.map((part) => [part.target, part.id]));
    return paintArtifact(era, slots, parts, false);
  }
  if (era.id === "han") return wrapArt(HAN_ART, "0 0 240 240", "artifact-han");
  if (era.id === "song") return wrapArt(SONG_ART, "0 0 240 240", "artifact-song");
  if (era.id === "ming") return wrapArt(MING_ART, "0 0 240 240", "artifact-ming");
  return "";
}

export function pieceArtifact(era, partId) {
  const part = era?.repair?.parts?.find((p) => p.id === partId);
  const puzzle = era?.repair?.puzzle;
  if (!part?.points || !puzzle?.image) return "";
  const box = puzzleBounds(part.points);
  const pad = Math.max(8, Math.min(box.width, box.height) * 0.06);
  const d = polygonPath(part.points);
  const clipId = `clip-tray-${era.id}-${partId}`;
  return `<svg class="artifact-svg puzzle-piece" viewBox="${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse"><path d="${d}"/></clipPath></defs>
    <image href="${puzzle.image}" x="0" y="0" width="${puzzle.width}" height="${puzzle.height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>
    <path class="puzzle-piece-edge" d="${d}" fill="none"/>
  </svg>`;
}

function polygonPath(points) {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ") + " Z";
}

function puzzleBounds(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const right = Math.max(...xs);
  const bottom = Math.max(...ys);
  return { x, y, width: right - x, height: bottom - y };
}

/** 六塊不規則碎片拼圖；每一塊用同一張真實照片經 clipPath 抽出來。 */
export function puzzleBoard(era, slots = {}) {
  const puzzle = era.repair.puzzle;
  if (!puzzle) return "";
  const parts = era.repair.zones
    .map((id) => era.repair.parts.find((part) => part.id === id))
    .filter(Boolean);
  if (parts.every((part) => Boolean(slots[part.id]))) {
    // 完成後用單一整張照片，避免各碎片的抗鋸齒邊緣形成拼縫。
    return `<svg class="artifact-svg puzzle-board is-complete" viewBox="0 0 ${puzzle.width} ${puzzle.height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${era.codex.title}已拼回原貌">
      <image class="puzzle-complete-image" href="${puzzle.image}" x="0" y="0" width="${puzzle.width}" height="${puzzle.height}" preserveAspectRatio="xMidYMid slice"/>
    </svg>`;
  }
  const defs = parts
    .map(
      (part) =>
        `<clipPath id="clip-board-${era.id}-${part.id}" clipPathUnits="userSpaceOnUse"><path d="${polygonPath(part.points)}"/></clipPath>`,
    )
    .join("");
  const shapes = parts
    .map((part, index) => {
      const filled = Boolean(slots[part.id]);
      const d = polygonPath(part.points);
      const clip = `clip-board-${era.id}-${part.id}`;
      return `<g class="place-slot${filled ? " is-filled" : ""}" data-dropzone="${part.id}" role="button" tabindex="0" aria-label="拼圖空缺 ${index + 1}，${filled ? "已填上" : "空白"}">
        <path class="puzzle-shape" d="${d}"/>
        ${filled ? `<image class="puzzle-fill" href="${puzzle.image}" x="0" y="0" width="${puzzle.width}" height="${puzzle.height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>` : ""}
        <path class="puzzle-outline" d="${d}"/>
      </g>`;
    })
    .join("");
  return `<svg class="artifact-svg puzzle-board" viewBox="0 0 ${puzzle.width} ${puzzle.height}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${era.codex.title}六塊不規則碎片拼圖">
    <defs>${defs}</defs>
    ${shapes}
  </svg>`;
}

/** 用於文物卡小圖：全件文物以較小尺寸顯示。 */
export function artifactThumb(eraId) {
  return fullArtifact(eraId);
}
