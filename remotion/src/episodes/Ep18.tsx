import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, F, W, grad} from '../kit/theme';
import {pop, clamp01, sec} from '../kit/anim';
import {Backdrop, SceneIn, SeriesPill, Title, Caption, CodeCard, Glass, Phone, Widgy, Ending, Cover, Tok} from '../kit/components';
import tokens from './ep18.tokens.json';

/** tokyo-night comments (#51597D) are too dim on a phone; lift them */
const T = Object.fromEntries(Object.entries(tokens as unknown as Record<string, Tok[][]>).map(([k, block]) =>
  [k, block.map((line) => line.map((t) => (t.k === '#51597D' ? {...t, k: '#A9B1D6'} : t)))])) as Record<string, Tok[][]>;
const NUM = 18;

const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* same numbers as the on-screen code */
const MIN = 0.1;
const tOf = (e: number) => clamp01((e - MIN) / (1 - MIN));

/** sheet extent: rests at MIN, drags up to 1 between `up0..up1`, back down between `dn0..dn1` */
const extent = (t: number, up0: number, up1: number, dn0: number, dn1: number) =>
  MIN + (1 - MIN) * (smooth(seg(t, up0, up1)) - smooth(seg(t, dn0, dn1)));

/** invented album art: abstract gradient + shapes (no real artwork) */
const Art: React.FC<{s: number; r: number}> = ({s, r}) => (
  <div style={{width: s, height: s, borderRadius: r, overflow: 'hidden', position: 'relative',
    background: 'linear-gradient(145deg,#FF7A59,#FF4D8D 45%,#7C5CFF)', boxShadow: `0 ${s * 0.06}px ${s * 0.16}px rgba(0,0,0,0.45)`}}>
    <div style={{position: 'absolute', left: s * 0.18, top: s * 0.16, width: s * 0.5, height: s * 0.5, borderRadius: '50%', background: '#FFC857', opacity: 0.9}} />
    <div style={{position: 'absolute', left: -s * 0.1, top: s * 0.6, width: s * 1.2, height: s * 0.6, borderRadius: '50%', background: '#2B1F7A', opacity: 0.85}} />
  </div>
);

const PlayIcon: React.FC<{s: number; col?: string}> = ({s, col = 'white'}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M 30 18 L 84 50 L 30 82 Z" fill={col} /></svg>
);
const SkipIcon: React.FC<{s: number; flip?: boolean}> = ({s, flip}) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{transform: flip ? 'scaleX(-1)' : 'none'}}>
    <path d="M 18 20 L 62 50 L 18 80 Z" fill="white" /><rect x="66" y="20" width="12" height="60" rx="4" fill="white" />
  </svg>
);

/** library list behind the sheet */
const LIB = ['#4FD1C5', '#FFB36B', '#9F8CFF', '#7CE38B', '#FF8FB1', '#6FB7FF', '#FFC857', '#4FD1C5'];
const Library: React.FC<{w: number; u: number; top: number}> = ({w, u, top}) => (
  <div style={{position: 'absolute', left: 0, top, width: w}}>
    {LIB.map((c, i) => (
      <div key={i} style={{height: 112 * u, display: 'flex', alignItems: 'center', gap: 22 * u, padding: `0 ${28 * u}px`}}>
        <div style={{width: 80 * u, height: 80 * u, borderRadius: 12 * u, flex: 'none', background: `linear-gradient(135deg, ${c}, #1B1840)`}} />
        <div style={{flex: 1}}>
          <div style={{width: `${50 + ((i * 17) % 30)}%`, height: 16 * u, borderRadius: 8 * u, background: 'rgba(255,255,255,0.72)'}} />
          <div style={{width: `${34 + ((i * 23) % 26)}%`, height: 13 * u, borderRadius: 7 * u, marginTop: 14 * u, background: 'rgba(255,255,255,0.26)'}} />
        </div>
      </div>
    ))}
  </div>
);

/** music screen with a draggable player sheet at extent `e`. jump = swap layouts at 50% instead of lerping */
const PlayerScreen: React.FC<{w: number; h: number; e: number; time: number; jump?: boolean; header?: boolean}> = ({w, h, e, time, jump, header = true}) => {
  const u = w / 568;
  const tSheet = tOf(e);
  const t = jump ? (tSheet >= 0.5 ? 1 : 0) : tSheet;
  const top = h * (1 - e);
  const art = lerp(76 * u, 400 * u, t);
  const ax = lerp(20 * u, (w - 400 * u) / 2, t);
  const ay = lerp(((h * MIN) - 76 * u) / 2, 120 * u, t);
  const miniO = clamp01(1 - t * 3);
  const fullO = clamp01((t - 0.55) / 0.45);
  const fy = 120 * u + 400 * u + 50 * u;
  const prog = (time * 0.07) % 1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', background: '#0E0D1C', fontFamily: F.ui, color: C.text}}>
      {header && <div style={{position: 'absolute', left: 32 * u, top: 96 * u, fontFamily: F.display, fontWeight: 700, fontSize: 40 * u}}>Library</div>}
      <Library w={w} u={u} top={(header ? 170 : 30) * u} />
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * tSheet}} />
      <div style={{position: 'absolute', left: 0, top, width: w, height: h, borderRadius: `${lerp(22, 44, tSheet) * u}px ${lerp(22, 44, tSheet) * u}px 0 0`,
        background: 'linear-gradient(180deg,#2A1F5E,#141130 60%)', boxShadow: '0 -10px 40px rgba(0,0,0,0.5)', borderTop: '2px solid rgba(255,255,255,0.12)'}}>
        <div style={{position: 'absolute', left: w / 2 - 30 * u, top: 10 * u, width: 60 * u, height: 7 * u, borderRadius: 4 * u, background: 'rgba(255,255,255,0.35)', opacity: tSheet}} />
        <div style={{position: 'absolute', left: ax, top: ay}}><Art s={art} r={lerp(10, 28, t) * u} /></div>
        <div style={{position: 'absolute', left: 116 * u, top: (h * MIN) / 2 - 22 * u, opacity: miniO}}>
          <div style={{fontWeight: 700, fontSize: 26 * u}}>Night Drive</div>
          <div style={{fontSize: 21 * u, color: C.dim, marginTop: 2 * u}}>Neon Avenue</div>
        </div>
        <div style={{position: 'absolute', right: 30 * u, top: (h * MIN) / 2 - 24 * u, opacity: miniO}}><PlayIcon s={48 * u} /></div>
        <div style={{position: 'absolute', left: 60 * u, right: 60 * u, top: fy, opacity: fullO}}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 40 * u}}>Night Drive</div>
          <div style={{fontSize: 26 * u, color: C.dim, marginTop: 4 * u}}>Neon Avenue</div>
          <div style={{marginTop: 34 * u, height: 8 * u, borderRadius: 4 * u, background: 'rgba(255,255,255,0.2)'}}>
            <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 4 * u, background: grad}} />
          </div>
          <div style={{marginTop: 40 * u, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60 * u}}>
            <SkipIcon s={56 * u} flip />
            <div style={{width: 110 * u, height: 110 * u, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <PlayIcon s={56 * u} col="#141130" />
            </div>
            <SkipIcon s={56 * u} />
          </div>
        </div>
      </div>
    </div>
  );
};

/** touch point */
const Finger: React.FC<{x: number; y: number; o: number; d?: number}> = ({x, y, o, d = 72}) => (
  <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, opacity: o,
    background: 'rgba(255,255,255,0.35)', border: '4px solid rgba(255,255,255,0.85)', boxShadow: '0 0 30px rgba(255,255,255,0.4)'}} />
);
const fingerO = (t: number, a: number, b: number) => clamp01((t - a + 0.15) / 0.15) * (1 - seg(t, b, b + 0.15));

const Readout: React.FC<{label: string; value: string; col?: string; size?: number}> = ({label, value, col = C.text, size = 36}) => (
  <div style={{marginBottom: 14}}>
    <div style={{fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>
    <div style={{fontFamily: F.mono, fontSize: size, color: col, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);

/** small framed screen used inside the Glass demos */
const MiniScreen: React.FC<{x: number; y: number; w: number; h: number; e: number; time: number; jump?: boolean; label?: string}> = ({x, y, w, h, e, time, jump, label}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.12)'}}>
    <PlayerScreen w={w} h={label ? h - 50 : h} e={e} time={time} jump={jump} header={false} />
    {label && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, lineHeight: '50px', textAlign: 'center', background: 'rgba(14,13,28,0.95)',
      fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>}
  </div>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const p = pop(f, 2, 15);
  const e = extent(t, 0.8, 2.0, 3.2, 4.2);
  const SH = 1148;
  const fy = SH * (1 - e) + (SH * MIN) / 2;
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.pink, C.cyan]} />
      <SeriesPill num={NUM} />
      <Title text="Mini player" accent="player" y={225} size={100} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 300}px) scale(0.76)`, transformOrigin: '50% 400px', opacity: p}}>
        <Phone x={W / 2 - 300} y={400} screen="#0E0D1C">
          <PlayerScreen w={568} h={SH} e={e} time={t} />
          <Finger x={330} y={fy} o={fingerO(t, 0.8, 2.0)} />
          <Finger x={330} y={Math.min(fy, SH * (1 - e) + 40)} o={fingerO(t, 3.2, 4.2)} />
        </Phone>
      </div>
      <Caption words={['Drag', 'it', 'open.', 'Smoothly.']} hi={[3]} start={14} y={1450} />
      <Widgy x={920} y={1330} size={160} look={-1} rot={-0.08} />
    </SceneIn>
  );
};

const Code1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const q = pop(f, sec(2.4));
  const e = extent(t, 2.8, 3.6, 4.6, 5.4);
  const snapTo = e > 0.55 ? '1.0' : '0.1';
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <Title text="1. A sheet that drags" accent="drags" y={150} size={80} />
      <CodeCard tokens={T.code1} y={260} hl={[4, 7, 10]} file="player.dart" fs={30} step={2} />
      <Glass x={70} y={1120} w={940} h={300} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <MiniScreen x={30} y={20} w={200} h={260} e={e} time={t} />
        <div style={{position: 'absolute', left: 290, top: 40}}>
          <Readout label="sheet.size" value={e.toFixed(2)} col={C.amber} size={44} />
          <Readout label="min" value="0.10" col={C.dim} />
        </div>
        <div style={{position: 'absolute', left: 600, top: 40}}>
          <Readout label="snap: true" value={`-> ${snapTo}`} col={C.green} size={44} />
          <Readout label="scroll" value="attached" col={C.cyan} />
        </div>
      </Glass>
      <Caption words={['Pass', 'its', 'scroll', 'controller.']} hi={[3]} start={sec(3.0)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

const Trap: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const a = pop(f, sec(0.8));
  const e = MIN + (1 - MIN) * (0.5 - 0.5 * Math.cos(Math.max(0, t - 1.1) * 2.2));
  const badge = pop(f, sec(2.6), 10);
  return (
    <SceneIn>
      <Backdrop tint={[C.pink, C.violet, C.red]} />
      <Title text="The trap" accent="trap" y={150} size={96} />
      <CodeCard tokens={T.trap} y={290} hl={[2]} file="player.dart" start={4} step={4} fs={33} />
      <Glass x={70} y={660} w={940} h={560} style={{opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <MiniScreen x={70} y={40} w={360} h={480} e={e} time={t} jump label="swap: jumps" />
        <MiniScreen x={510} y={40} w={360} h={480} e={e} time={t} label="lerp: smooth" />
      </Glass>
      <div style={{position: 'absolute', top: 1270, width: W, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${badge}) rotate(-3deg)`, padding: '18px 40px', borderRadius: 999, background: C.red, fontFamily: F.display, fontWeight: 700, fontSize: 50, color: 'white', boxShadow: `0 16px 50px ${C.red}88`}}>
          THE ARTWORK TELEPORTS
        </div>
      </div>
      <Caption words={['Two', 'layouts,', 'no', 'in-between.']} hi={[3]} start={sec(3.0)} y={1440} />
      <Widgy x={150} y={1760} size={140} mood="o" look={1} rot={0.1} />
    </SceneIn>
  );
};

const Code2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const q = pop(f, sec(2.4));
  const e = extent(t, 2.7, 3.9, 4.6, 5.7);
  const k = tOf(e);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.pink, C.green]} />
      <Title text="2. Lerp with the size" accent="size" y={150} size={80} />
      <CodeCard tokens={T.code2} y={260} hl={[3, 4, 6]} file="player.dart" fs={30} step={2} />
      <Glass x={70} y={1100} w={940} h={320} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <MiniScreen x={30} y={20} w={210} h={280} e={e} time={t} />
        <div style={{position: 'absolute', left: 300, top: 40}}>
          <Readout label="sheet.size" value={e.toFixed(2)} col={C.amber} />
          <Readout label="t" value={k.toFixed(2)} col={C.cyan} />
        </div>
        <div style={{position: 'absolute', left: 580, top: 40}}>
          <Readout label="side" value={`${Math.round(lerp(56, 300, k))} px`} col={C.green} size={48} />
          <div style={{width: 300, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.15)', marginTop: 20}}>
            <div style={{width: 300 * k, height: '100%', borderRadius: 5, background: grad}} />
          </div>
        </div>
      </Glass>
      <Caption words={['Every', 'pixel', 'in', 'between.']} hi={[3]} start={sec(2.8)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

export const EP18_SCENES: [React.FC, number][] = [[Hook, 4.4], [Code1, 6.0], [Trap, 4.6], [Code2, 6.0], [() => <Ending num={NUM} />, 3.4]];

export const Ep18: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {EP18_SCENES.map(([S, dur], i) => {
        const el = <Sequence key={i} from={from} durationInFrames={sec(dur)}><S /></Sequence>;
        from += sec(dur);
        return el;
      })}
    </AbsoluteFill>
  );
};
export const EP18_FRAMES = EP18_SCENES.reduce((a, [, dur]) => a + sec(dur), 0);

/** Instagram cover (1080x1920, key content inside the 3:4 grid crop) */
export const Cover18: React.FC = () => (
  <Cover num={NUM} line1="Mini" accent="player" badge="Drag to expand">
    <div style={{position: 'absolute', top: 690, left: W / 2 - 230, width: 460, height: 700, borderRadius: 48, overflow: 'hidden',
      border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}}>
      <PlayerScreen w={460} h={700} e={0.62} time={3} header={false} />
    </div>
  </Cover>
);
