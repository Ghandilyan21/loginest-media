import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, F, W} from '../kit/theme';
import {pop, ease, clamp01, sec} from '../kit/anim';
import {Backdrop, SceneIn, SeriesPill, Title, Caption, CodeCard, Glass, Phone, Widgy, Ending, Cover, Tok} from '../kit/components';
import tokens from './ep17.tokens.json';

/** tokyo-night comments (#51597D) are too dim on a phone; lift them */
const T = Object.fromEntries(Object.entries(tokens as unknown as Record<string, Tok[][]>).map(([k, block]) =>
  [k, block.map((line) => line.map((t) => (t.k === '#51597D' ? {...t, k: '#A9B1D6'} : t)))])) as Record<string, Tok[][]>;
const NUM = 17;

const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);

/* Flutter defaults of CupertinoSliverRefreshControl */
const TRIGGER = 100;
const EXTENT = 60;

type Mode = 'inactive' | 'drag' | 'armed' | 'refresh' | 'done';
/** one pull-to-refresh cycle starting at second `s0` (values in logical px) */
const cycle = (t: number, s0: number, max = 160): {pulled: number; mode: Mode; s: number} => {
  const s = t - s0;
  if (s < 0) return {pulled: 0, mode: 'inactive', s};
  if (s < 1.0) {
    const pulled = max * smooth(s / 1.0);
    return {pulled, mode: pulled < TRIGGER ? 'drag' : 'armed', s};
  }
  if (s < 1.3) return {pulled: max + (EXTENT - max) * smooth(seg(s, 1.0, 1.3)), mode: 'refresh', s};
  if (s < 2.6) return {pulled: EXTENT, mode: 'refresh', s};
  if (s < 3.0) return {pulled: EXTENT * (1 - smooth(seg(s, 2.6, 3.0))), mode: 'done', s};
  return {pulled: 0, mode: 'inactive', s};
};

/** CircularProgressIndicator look: value 0..1, or null = spinning */
const Arc: React.FC<{d: number; v: number | null; t: number; col?: string; sw?: number; bg?: boolean}> = ({d, v, t, col = C.violet, sw = 6, bg = true}) => {
  const r = 50 - sw;
  const len = 2 * Math.PI * r;
  const frac = v === null ? 0.28 + 0.18 * Math.sin(t * 5) : v;
  const rot = v === null ? t * 400 : 0;
  return (
    <div style={{width: d, height: d, borderRadius: '50%', background: bg ? 'rgba(255,255,255,0.95)' : 'transparent',
      boxShadow: bg ? '0 6px 18px rgba(0,0,0,0.35)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={d * 0.72} height={d * 0.72} viewBox="0 0 100 100" style={{transform: `rotate(${rot - 90}deg)`}}>
        <circle cx="50" cy="50" r={r} fill="none" stroke={col} strokeWidth={sw * 1.6} strokeLinecap="round"
          strokeDasharray={`${len * frac} ${len}`} />
      </svg>
    </div>
  );
};

/** generic feed row */
const AV = ['#4FD1C5', '#FFB36B', '#9F8CFF', '#7CE38B', '#FF8FB1', '#6FB7FF'];
const Row: React.FC<{i: number; w: number; fresh?: boolean}> = ({i, w, fresh}) => (
  <div style={{position: 'relative', height: 104, width: w, display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', boxSizing: 'border-box',
    background: fresh ? 'rgba(124,92,255,0.22)' : 'transparent', borderBottom: '1.5px solid rgba(255,255,255,0.08)'}}>
    <div style={{width: 62, height: 62, borderRadius: 31, flex: 'none', background: `radial-gradient(circle at 30% 25%, ${AV[i % AV.length]}, #1B1840)`}} />
    <div style={{flex: 1}}>
      <div style={{width: `${48 + ((i * 17) % 30)}%`, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.75)'}} />
      <div style={{width: `${62 + ((i * 23) % 30)}%`, height: 13, borderRadius: 7, marginTop: 14, background: 'rgba(255,255,255,0.28)'}} />
    </div>
  </div>
);

/** touch point */
const Finger: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <div style={{position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: 36, opacity: o,
    background: 'rgba(255,255,255,0.35)', border: '4px solid rgba(255,255,255,0.85)', boxShadow: '0 0 30px rgba(255,255,255,0.4)'}} />
);

/** pullable list: indicator + rows moved down by `pulled` (scale = screen px per logical px) */
const PullList: React.FC<{w: number; h: number; t: number; pulled: number; mode: Mode; scale?: number; rows?: number; fresh?: number; arcD?: number}> = ({
  w, h, t, pulled, mode, scale = 1.4, rows = 9, fresh = 0, arcD = 70,
}) => {
  const off = pulled * scale;
  const v = mode === 'refresh' ? null : Math.min(pulled / TRIGGER, 1);
  const arcO = mode === 'done' ? clamp01(pulled / EXTENT) : clamp01(pulled / 25);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: w / 2 - arcD / 2, top: off / 2 - arcD / 2, opacity: arcO, transform: `scale(${0.6 + 0.4 * arcO})`}}>
        <Arc d={arcD} v={v} t={t} />
      </div>
      <div style={{position: 'absolute', left: 0, top: off, width: w}}>
        {fresh > 0 && (
          <div style={{height: 104 * fresh, overflow: 'hidden', opacity: fresh}}><Row i={5} w={w} fresh /></div>
        )}
        {Array.from({length: rows}, (_, i) => <Row key={i} i={i} w={w} />)}
      </div>
    </div>
  );
};

/* ---------- generic feed app screen (568 x 1148) ---------- */
const FeedScreen: React.FC<{t: number}> = ({t}) => {
  const {pulled, mode, s} = cycle(t, 0.6);
  const fresh = ease(t * 30, (0.6 + 2.65) * 30, 12);
  const fo = s > 0 && s < 1.15 ? clamp01(s / 0.15) * (1 - seg(s, 1.0, 1.15)) : 0;
  return (
    <AbsoluteFill style={{background: '#0E0D1C', fontFamily: F.ui, color: C.text}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#14122A', zIndex: 2}}>
        <div style={{position: 'absolute', left: 32, top: 92, fontFamily: F.display, fontWeight: 700, fontSize: 40}}>Feed</div>
        <div style={{position: 'absolute', right: 34, top: 96, width: 36, height: 36, borderRadius: 18, border: '4px solid white'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 170, width: 568, height: 978}}>
        <PullList w={568} h={978} t={t} pulled={pulled} mode={mode} fresh={fresh} arcD={74} />
        <Finger x={284} y={120 + pulled * 1.4} o={fo} />
      </div>
    </AbsoluteFill>
  );
};

const Readout: React.FC<{label: string; value: string; col?: string; size?: number}> = ({label, value, col = C.text, size = 36}) => (
  <div style={{marginBottom: 12}}>
    <div style={{fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>
    <div style={{fontFamily: F.mono, fontSize: size, color: col, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);

/** small framed list used inside the Glass demos */
const MiniList: React.FC<{x: number; y: number; w: number; h: number; t: number; pulled: number; mode: Mode; label?: string; stretch?: number}> = ({
  x, y, w, h, t, pulled, mode, label, stretch = 0,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, overflow: 'hidden', background: '#0E0D1C', border: '2px solid rgba(255,255,255,0.12)'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scaleY(${1 + stretch})`, transformOrigin: '50% 0'}}>
      <PullList w={w} h={h} t={t} pulled={pulled} mode={mode} scale={1} rows={8} arcD={56} />
    </div>
    {label && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 0', textAlign: 'center', background: 'rgba(14,13,28,0.92)',
      fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>}
  </div>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const p = pop(f, 2, 15);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <SeriesPill num={NUM} />
      <Title text="Pull to refresh" accent="refresh" y={225} size={100} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 300}px) scale(${0.74 + 0.03 * ease(f, 0, 130)})`, transformOrigin: '50% 400px', opacity: p}}>
        <Phone x={W / 2 - 300} y={400} screen="#0E0D1C">
          <FeedScreen t={f / 30} />
        </Phone>
      </div>
      <Caption words={['Your', 'own', 'pull', 'arc.']} hi={[3]} start={14} y={1450} />
      <Widgy x={920} y={1330} size={160} look={-1} rot={-0.08} />
    </SceneIn>
  );
};

const Code1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const q = pop(f, sec(2.4));
  /* slow drag 0 -> 130 -> 0 so the arc follows the finger */
  const k = seg(t, 2.7, 5.6);
  const pulled = 130 * Math.sin(Math.PI * smooth(k));
  const v = Math.min(pulled / TRIGGER, 1);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <Title text="1. Draw the arc" accent="arc" y={150} size={82} />
      <CodeCard tokens={T.code1} y={270} hl={[4, 9]} file="pull_arc.dart" fs={30} step={2} />
      <Glass x={70} y={1170} w={940} h={250} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <div style={{position: 'absolute', left: 50, top: 35}}><Arc d={180} v={v} t={t} sw={7} /></div>
        <div style={{position: 'absolute', left: 290, top: 30}}>
          <Readout label="pulled" value={`${Math.round(pulled)} px`} />
          <Readout label="trigger" value={`${TRIGGER} px`} col={C.dim} />
        </div>
        <div style={{position: 'absolute', left: 620, top: 30}}>
          <Readout label="t" value={v.toFixed(2)} col={C.amber} />
          <Readout label="mode" value={pulled >= TRIGGER ? 'armed' : pulled > 0.5 ? 'drag' : 'inactive'} col={pulled >= TRIGGER ? C.green : C.cyan} />
        </div>
      </Glass>
      <Caption words={['The', 'arc', 'follows', 'your', 'finger.']} hi={[2]} start={sec(3.0)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

const Trap: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const a = pop(f, sec(0.8));
  const ios = cycle(t, 1.1, 150);
  const fs = t - 1.1;
  const drag = fs > 0 && fs < 1.0 ? smooth(fs / 1.0) : fs >= 1.0 && fs < 1.3 ? 1 - seg(fs, 1.0, 1.3) : 0;
  const fo = fs > 0 && fs < 1.15 ? clamp01(fs / 0.15) * (1 - seg(fs, 1.0, 1.15)) : 0;
  const badge = pop(f, sec(2.6), 10);
  const LH = 430;
  return (
    <SceneIn>
      <Backdrop tint={[C.pink, C.violet, C.red]} />
      <Title text="The trap" accent="trap" y={150} size={96} />
      <CodeCard tokens={T.trap} y={290} hl={[1]} file="feed.dart" start={4} step={4} fs={33} />
      <Glass x={70} y={700} w={940} h={520} style={{opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <MiniList x={40} y={40} w={420} h={LH} t={t} pulled={ios.pulled} mode={ios.mode} label="iOS: bounces" />
        <Finger x={40 + 210} y={40 + 90 + ios.pulled} o={fo} />
        <MiniList x={480} y={40} w={420} h={LH} t={t} pulled={0} mode="inactive" label="Android: pulled 0 px" stretch={0.06 * drag} />
        <Finger x={480 + 210} y={40 + 90 + 150 * drag} o={fo} />
      </Glass>
      <div style={{position: 'absolute', top: 1270, width: W, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${badge}) rotate(-3deg)`, padding: '18px 40px', borderRadius: 999, background: C.red, fontFamily: F.display, fontWeight: 700, fontSize: 50, color: 'white', boxShadow: `0 16px 50px ${C.red}88`}}>
          ANDROID NEVER REFRESHES
        </div>
      </div>
      <Caption words={['Clamping', 'never', 'overscrolls.']} hi={[0]} start={sec(3.0)} y={1440} />
      <Widgy x={150} y={1760} size={140} mood="o" look={1} rot={0.1} />
    </SceneIn>
  );
};

const Code2: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const q = pop(f, sec(2.4));
  const c = cycle(t, 2.6, 150);
  const fo = c.s > 0 && c.s < 1.15 ? clamp01(c.s / 0.15) * (1 - seg(c.s, 1.0, 1.15)) : 0;
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.pink, C.green]} />
      <Title text="2. Let it bounce" accent="bounce" y={150} size={82} />
      <CodeCard tokens={T.code2} y={260} hl={[2, 3, 4]} file="feed.dart" fs={30} step={2} />
      <Glass x={70} y={1120} w={940} h={300} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <MiniList x={30} y={25} w={400} h={250} t={t} pulled={c.pulled} mode={c.mode} />
        <Finger x={30 + 200} y={25 + 60 + c.pulled} o={fo} />
        <div style={{position: 'absolute', left: 480, top: 40}}>
          <Readout label="Android, pulled" value={`${Math.round(c.pulled)} px`} />
          <Readout label="mode" value={c.mode} col={c.mode === 'armed' || c.mode === 'refresh' ? C.green : C.cyan} size={40} />
        </div>
      </Glass>
      <Caption words={['Now', 'it', 'pulls', 'everywhere.']} hi={[3]} start={sec(2.8)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

export const EP17_SCENES: [React.FC, number][] = [[Hook, 4.4], [Code1, 6.0], [Trap, 4.6], [Code2, 6.0], [() => <Ending num={NUM} />, 3.4]];

export const Ep17: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {EP17_SCENES.map(([S, dur], i) => {
        const el = <Sequence key={i} from={from} durationInFrames={sec(dur)}><S /></Sequence>;
        from += sec(dur);
        return el;
      })}
    </AbsoluteFill>
  );
};
export const EP17_FRAMES = EP17_SCENES.reduce((a, [, dur]) => a + sec(dur), 0);

/** Instagram cover (1080x1920, key content inside the 3:4 grid crop) */
export const Cover17: React.FC = () => (
  <Cover num={NUM} line1="Pull to" accent="refresh" badge="Custom pull arc">
    <div style={{position: 'absolute', top: 700, left: W / 2 - 330, width: 660, height: 540, borderRadius: 48, overflow: 'hidden',
      background: '#0E0D1C', border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: 330 - 150, top: 70, width: 300, height: 300, borderRadius: '50%', background: C.violet, filter: 'blur(70px)', opacity: 0.45}} />
      <PullList w={660} h={540} t={0} pulled={82} mode="drag" scale={4.4} rows={6} arcD={190} />
    </div>
  </Cover>
);
