import type { CityId } from '../data/types';

/** Flat, poster-style city scenes. All drawn for this site. */
export const palette: Record<CityId | 'air', { main: string; sky: string; soft: string }> = {
  sevilla: { main: '#1a3f9c', sky: '#ffce3a', soft: '#e6eefb' },
  madrid: { main: '#a3134f', sky: '#ffb9cb', soft: '#fdeaf1' },
  barcelona: { main: '#00757c', sky: '#9fe3dc', soft: '#e2f5f3' },
  air: { main: '#10224a', sky: '#8fb8f2', soft: '#e8eef8' },
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 0h6v34h-6z" fill="#5b3a1e" /><circle cy="-12" r="24" fill="#1f7a4d" /><circle cx="-9" cy="-19" r="12" fill="#2c9460" />{[[-11, -4], [5, -20], [12, -5], [-2, -13], [-15, -16], [4, 2]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="3.6" fill="#ff9d1c" />)}</g>;
}
function Sevilla() {
  return <><rect width="240" height="320" fill="#ffce3a" /><circle cx="176" cy="82" r="34" fill="#fff4cf" />
    <path d="M0 262q60-26 120-10t120-12v80H0z" fill="#1a3f9c" />
    <g><path d="M78 122h64v160H78z" fill="#fffaf0" /><path d="M142 122h-14v160h14z" fill="#e8dcc2" />
      {[136, 176, 216].map(y => <g key={y}><path d={`M88 ${y + 28}v-14a7 7 0 0114 0v14z`} fill="#1a3f9c" /><path d={`M112 ${y + 28}v-14a7 7 0 0114 0v14z`} fill="#1a3f9c" /><path d={`M104 ${y - 2}l3 6-3 6-3-6zM118 ${y - 2}l3 6-3 6-3-6zM90 ${y - 2}l3 6-3 6-3-6z`} fill="#ffb000" /></g>)}
      <path d="M72 114h76v10H72z" fill="#1a3f9c" /><path d="M82 84h56v30H82z" fill="#fffaf0" />{[88, 101, 114, 127].map(x => <path key={x} d={`M${x} 114V98a4 4 0 018 0v16z`} fill="#1a3f9c" />)}
      <path d="M90 62h40v22H90z" fill="#fffaf0" /><path d="M98 84V72a5 5 0 0110 0v12zM112 84V72a5 5 0 0110 0v12z" fill="#1a3f9c" /><path d="M88 58h44v5H88z" fill="#1a3f9c" />
      <path d="M99 58a11 13 0 0122 0z" fill="#ffb000" /><path d="M109 28h2v18h-2z" fill="#1a3f9c" /><path d="M111 28l10 5-10 5z" fill="#d8264f" /></g>
    <Tree x={34} y={262} /><Tree x={202} y={256} s={1.12} /><Tree x={166} y={282} s={.72} /></>;
}
function Madrid() {
  return <><rect width="240" height="320" fill="#ffb9cb" /><circle cx="58" cy="76" r="30" fill="#ffe9c9" />
    <path d="M150 66h52a13 13 0 000-26 20 20 0 00-37-5 16 16 0 00-15 31z" fill="#fff" opacity=".85" />
    <path d="M0 214q50-34 104-14t136-20v140H0z" fill="#2c8a5c" />
    <g><path d="M22 176h196v86H22z" fill="#fffaf5" /><path d="M16 168h208v9H16z" fill="#a3134f" /><path d="M78 134h84v34H78z" fill="#fffaf5" /><path d="M72 134l48-25 48 25z" fill="#a3134f" /><path d="M92 143h56v15H92z" fill="#ffb9cb" />
      {[86, 120, 154].map(x => <path key={x} d={`M${x - 12} 262v-48a12 12 0 0124 0v48z`} fill="#a3134f" />)}
      <path d="M32 214h24v48H32zM184 214h24v48h-24z" fill="#a3134f" />{[28, 60, 103, 137, 172, 211].map(x => <path key={x} d={`M${x - 2} 184h4v78h-4z`} fill="#e9d3d9" />)}
      {[32, 52, 188, 208].map(x => <g key={x}><path d={`M${x - 4} 168v-9h8v9z`} fill="#fffaf5" /><circle cx={x} cy="154" r="6" fill="#ffb000" /></g>)}</g>
    <path d="M0 262h240v58H0z" fill="#1c6fae" />{[274, 290, 306].map((y, i) => <path key={y} d={`M${i % 2 ? 20 : -10} ${y}q15-7 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0`} fill="none" stroke="#8fd0f0" strokeWidth="3" />)}
    <path d="M88 284h64l-11 16h-42z" fill="#fff" /><path d="M96 289h48" stroke="#a3134f" strokeWidth="3" /><circle cx="112" cy="275" r="7" fill="#ffb000" /><circle cx="130" cy="277" r="6" fill="#a3134f" /></>;
}
function Spire({ x, top, base, w, tip }: { x: number; top: number; base: number; w: number; tip: string }) {
  const h = base - top;
  return <g><path d={`M${x - w} ${base}C${x - w} ${base - h * .5} ${x - w * .45} ${top + h * .12} ${x} ${top}C${x + w * .45} ${top + h * .12} ${x + w} ${base - h * .5} ${x + w} ${base}z`} fill="#fff6e4" /><path d={`M${x} ${top}C${x + w * .45} ${top + h * .12} ${x + w} ${base - h * .5} ${x + w} ${base}h${-w * .55}C${x + w * .45} ${base - h * .5} ${x + w * .2} ${top + h * .2} ${x} ${top}z`} fill="#e5d3b1" />
    {range(Math.floor(h / 19) - 2).map(i => { const y = top + 38 + i * 19; const half = Math.min(w * .5, 2 + i * 1.3); return <g key={i}><rect x={x - half - 1.8} y={y} width="3.6" height="10" rx="1.8" fill="#00757c" /><rect x={x + half - 1.8} y={y} width="3.6" height="10" rx="1.8" fill="#00757c" /></g>; })}
    <circle cx={x} cy={top} r="5.5" fill={tip} /><path d={`M${x} ${top - 15}v10M${x - 4} ${top - 11}h8`} stroke={tip} strokeWidth="2.6" /></g>;
}
function Barcelona() {
  const bits = ['#ffb000', '#d8264f', '#1a3f9c', '#fff', '#2c9460', '#ff7a3d'];
  return <><rect width="240" height="320" fill="#9fe3dc" /><circle cx="198" cy="66" r="24" fill="#fff4cf" />
    <Spire x={120} top={42} base={252} w={27} tip="#ffb000" /><Spire x={66} top={98} base={252} w={18} tip="#d8264f" /><Spire x={174} top={98} base={252} w={18} tip="#d8264f" /><Spire x={93} top={76} base={252} w={17} tip="#1a3f9c" /><Spire x={147} top={76} base={252} w={17} tip="#1a3f9c" />
    <path d="M44 208l76-34 76 34v50H44z" fill="#fff6e4" />{[74, 120, 166].map(x => <path key={x} d={`M${x - 13} 258v-26q13-30 26 0v26z`} fill="#00757c" />)}
    <path d="M0 252h240v68H0z" fill="#00757c" /><path d="M0 256q20-14 40 0t40 0 40 0 40 0 40 0 40 0v18H0z" fill="#fff6e4" />
    {range(44).map(i => <rect key={i} x={(i % 22) * 11 + (i > 21 ? 4 : 0)} y={i > 21 ? 289 : 277} width="8.5" height="9" rx="2" transform={`rotate(${(i * 37) % 24 - 12} ${(i % 22) * 11 + 4} ${i > 21 ? 293 : 281})`} fill={bits[(i * 5 + (i > 21 ? 2 : 0)) % 6]} />)}</>;
}
function Air() {
  return <><rect width="240" height="320" fill="#8fb8f2" /><circle cx="70" cy="90" r="32" fill="#ffce3a" /><path d="M20 250h90a18 18 0 000-36 28 28 0 00-52-8 24 24 0 00-38 44zM140 170h66a14 14 0 000-28 22 22 0 00-41-6 18 18 0 00-25 34z" fill="#fff" /><path d="M96 214l98-74q14-9 18-2t-7 16l-32 26 10 62-11 8-24-49-26 20 1 21-7 5-9-20-20-6 6-7z" fill="#10224a" /></>;
}
const scenes = { sevilla: Sevilla, madrid: Madrid, barcelona: Barcelona, air: Air };
export const sceneNames = { sevilla: '塞维利亚：吉拉尔达钟楼和橘子树', madrid: '马德里：阿尔卡拉门和划船', barcelona: '巴塞罗那：圣家堂和马赛克', air: '飞机和云' };

export function Scene({ city, className }: { city: CityId | 'air'; className?: string }) {
  const Inner = scenes[city];
  return <svg className={className} viewBox="0 0 240 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label={sceneNames[city]} xmlns="http://www.w3.org/2000/svg"><Inner /></svg>;
}
/** Horseshoe-topped arcade used on the cover card and icon. */
export function Arcade({ width = 900, height = 360 }: { width?: number; height?: number }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 360" width={width} height={height}><rect width="900" height="360" fill="#1a3f9c" />{(['sevilla', 'madrid', 'barcelona'] as const).map((c, i) => { const Inner = scenes[c]; const x = 60 + i * 275; return <g key={c}><clipPath id={`arch-${c}`}><path d={`M${x} 360V150a115 115 0 01230 0v210z`} /></clipPath><g clipPath={`url(#arch-${c})`}><g transform={`translate(${x - 5} 40)`}><Inner /></g></g><path d={`M${x} 360V150a115 115 0 01230 0v210`} fill="none" stroke="#fff" strokeWidth="9" /></g>; })}</svg>;
}
export function Icon() {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1a3f9c" /><clipPath id="i"><path d="M126 440V218a130 130 0 01260 0v222z" /></clipPath><g clipPath="url(#i)"><g transform="translate(106 56) scale(1.25)"><Sevilla /></g></g><path d="M126 440V218a130 130 0 01260 0v222z" fill="none" stroke="#fff" strokeWidth="16" /></svg>;
}
