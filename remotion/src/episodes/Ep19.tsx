import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, F, W} from '../kit/theme';
import {pop, clamp01, sec} from '../kit/anim';
import {Backdrop, SceneIn, SeriesPill, Title, Caption, CodeCard, Glass, Phone, Widgy, Ending, Cover, Tok} from '../kit/components';
import tokens from './ep19.tokens.json';

/** tokyo-night comments (#51597D) are too dim on a phone; lift them */
const T = Object.fromEntries(Object.entries(tokens as unknown as Record<string, Tok[][]>).map(([k, block]) =>
  [k, block.map((line) => line.map((t) => (t.k === '#51597D' ? {...t, k: '#A9B1D6'} : t)))])) as Record<string, Tok[][]>;
const NUM = 19;

const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** deterministic random in [0,1) (same role as Random(7) in the code) */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const OUT = C.violet; // outgoing bubble colour (kFill in the code)

type Mode = 'uniform' | 'sweep' | 'jitter';

/**
 * A chat bubble that turns into dust. Same math as the on-screen code, scaled from a 280-px-wide bubble:
 *   vel = (r * 80 - 40, -r * 160);  uniform: k = t;  sweep: delay = x / w * 0.5, k = clamp((t - delay) * 2)
 *   pos = origin + vel * k;  opacity = 1 - k
 */
const DustBubble: React.FC<{x: number; y: number; w: number; h: number; t: number; text: string; mode: Mode; step?: number; fs?: number}> = ({
  x, y, w, h, t, text, mode, step = 8, fs = 30,
}) => {
  const f = useCurrentFrame();
  const s = w / 280;
  const cols = Math.ceil(w / step);
  const rows = Math.ceil(h / step);
  const rects: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const n = i * 997 + j * 31 + 1;
      const px = i * step;
      const delay = (px / w) * 0.5;
      const k = mode === 'sweep' ? clamp01((t - delay) * 2) : t;
      if (k <= 0 || k >= 1) continue;
      const seed = mode === 'jitter' ? n + f * 7919 : n;
      const vx = (rand(seed) * 80 - 40) * s;
      const vy = -rand(seed + 0.5) * 160 * s;
      rects.push(<rect key={n} x={px + vx * k} y={j * step + vy * k} width={step * 0.92} height={step * 0.92} rx={1} fill={OUT} opacity={1 - k} />);
    }
  }
  // the part of the bubble whose particles have not left yet
  const kept = mode === 'sweep' ? 1 - clamp01(t * 2) : t > 0 ? 0 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: h * 0.32, borderBottomRightRadius: h * 0.1, background: OUT,
        clipPath: `inset(0 0 0 ${(1 - kept) * 100}%)`, display: 'flex', alignItems: 'center', padding: `0 ${h * 0.3}px`,
        fontFamily: F.ui, fontWeight: 500, fontSize: fs, color: 'white', whiteSpace: 'nowrap'}}>
        {text}
      </div>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{rects}</svg>
    </div>
  );
};

/** plain chat bubble */
const Bubble: React.FC<{x: number; y: number; text: string; out?: boolean; fs?: number; u?: number}> = ({x, y, text, out, fs = 30, u = 1}) => (
  <div style={{position: 'absolute', top: y, ...(out ? {right: x} : {left: x}), padding: `${20 * u}px ${28 * u}px`, borderRadius: 30 * u,
    ...(out ? {borderBottomRightRadius: 9 * u} : {borderBottomLeftRadius: 9 * u}),
    background: out ? OUT : '#25233D', fontFamily: F.ui, fontWeight: 500, fontSize: fs, color: 'white', whiteSpace: 'nowrap'}}>
    {text}
  </div>
);

/** touch point */
const Finger: React.FC<{x: number; y: number; o: number; d?: number}> = ({x, y, o, d = 72}) => (
  <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, opacity: o,
    background: 'rgba(255,255,255,0.35)', border: '4px solid rgba(255,255,255,0.85)', boxShadow: '0 0 30px rgba(255,255,255,0.4)'}} />
);

const Readout: React.FC<{label: string; value: string; col?: string; size?: number}> = ({label, value, col = C.text, size = 40}) => (
  <div style={{marginBottom: 14}}>
    <div style={{fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>
    <div style={{fontFamily: F.mono, fontSize: size, color: col, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);

/** invented chat screen (568 x 1148) */
const ChatScreen: React.FC<{time: number}> = ({time}) => {
  const press = seg(time, 0.7, 0.95) * (1 - seg(time, 1.35, 1.5));
  const menu = seg(time, 0.9, 1.1) * (1 - seg(time, 1.3, 1.45));
  const t = seg(time, 1.4, 3.3);
  const close = smooth(seg(time, 3.1, 3.7));
  const DY = 640; // deleted bubble top
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0E0D1C', fontFamily: F.ui, color: C.text}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#15142A', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
        <div style={{position: 'absolute', left: 36, top: 86, width: 62, height: 62, borderRadius: 31, background: 'linear-gradient(135deg,#2FD3F0,#3D5BFF)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 30}}>M</div>
        <div style={{position: 'absolute', left: 118, top: 88, fontWeight: 600, fontSize: 30}}>Mira</div>
        <div style={{position: 'absolute', left: 118, top: 126, fontSize: 22, color: C.green}}>online</div>
      </div>
      <Bubble x={28} y={250} text="Did you push the fix?" />
      <Bubble x={28} y={360} text="Yes, five minutes ago" out />
      <Bubble x={28} y={470} text="Tests are green" out />
      <DustBubble x={568 - 28 - 400} y={DY} w={400} h={84} t={t} text="Ugh, wrong chat, sorry" mode="sweep" fs={28} />
      <div style={{position: 'absolute', left: 0, right: 0, top: -110 * close}}>
        <Bubble x={28} y={790} text="Ship it!" />
        <Bubble x={28} y={900} text="On it" out />
      </div>
      {menu > 0 && (
        <div style={{position: 'absolute', right: 40, top: DY - 96, transform: `scale(${0.7 + 0.3 * menu})`, opacity: menu, transformOrigin: 'right bottom',
          padding: '16px 34px', borderRadius: 22, background: '#2C2A48', boxShadow: '0 16px 40px rgba(0,0,0,0.5)', fontWeight: 600, fontSize: 28, color: C.red}}>
          Delete
        </div>
      )}
      <Finger x={360} y={DY + 42} o={press} />
    </div>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const p = pop(f, 2, 15);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.pink, C.cyan]} />
      <SeriesPill num={NUM} />
      <Title text="Dust delete" accent="Dust" y={225} size={100} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 300}px) scale(0.76)`, transformOrigin: '50% 400px', opacity: p}}>
        <Phone x={W / 2 - 300} y={400} screen="#0E0D1C">
          <ChatScreen time={t} />
        </Phone>
      </div>
      <Caption words={['Delete', 'it.', 'Into', 'dust.']} hi={[3]} start={14} y={1450} />
      <Widgy x={920} y={1330} size={160} look={-1} rot={-0.08} />
    </SceneIn>
  );
};

const Code1: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const q = pop(f, sec(2.4));
  const t = time < 2.7 ? 0 : clamp01(((time - 2.7) % 1.65) / 1.35);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <Title text="1. Paint the dust" accent="dust" y={150} size={80} />
      <CodeCard tokens={T.code1} y={260} hl={[7, 9, 10]} file="dust.dart" fs={30} step={2} />
      <Glass x={70} y={1165} w={940} h={255} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <DustBubble x={40} y={130} w={380} h={80} t={t} text="Ugh, wrong chat" mode="uniform" fs={28} />
        <div style={{position: 'absolute', left: 500, top: 40}}>
          <Readout label="t" value={t.toFixed(2)} col={C.amber} size={48} />
        </div>
        <div style={{position: 'absolute', left: 700, top: 40}}>
          <Readout label="opacity" value={(1 - t).toFixed(2)} col={C.cyan} size={48} />
        </div>
      </Glass>
      <Caption words={['Every', 'dot', 'flies', 'and', 'fades.']} hi={[4]} start={sec(3.0)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

const Trap: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const a = pop(f, sec(0.8));
  const t = 0.12 + 0.45 * seg(time, 1.0, 3.8);
  const badge = pop(f, sec(2.6), 10);
  const label = (txt: string, col: string) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', fontFamily: F.mono, fontSize: 28, color: col}}>{txt}</div>
  );
  return (
    <SceneIn>
      <Backdrop tint={[C.pink, C.violet, C.red]} />
      <Title text="The trap" accent="trap" y={150} size={96} />
      <CodeCard tokens={T.trap} y={290} hl={[2, 3]} file="dust.dart" start={4} step={4} fs={33} />
      <Glass x={70} y={750} w={940} h={480} style={{opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <div style={{position: 'absolute', left: 20, top: 20, width: 440, height: 440, borderRadius: 28, background: 'rgba(255,69,58,0.08)', border: `2px solid ${C.red}66`, overflow: 'hidden'}}>
          <DustBubble x={50} y={260} w={340} h={76} t={t} text="Ugh, wrong chat" mode="jitter" fs={26} />
          {label('random in paint()', C.red)}
        </div>
        <div style={{position: 'absolute', left: 480, top: 20, width: 440, height: 440, borderRadius: 28, background: 'rgba(61,220,151,0.08)', border: `2px solid ${C.green}66`, overflow: 'hidden'}}>
          <DustBubble x={50} y={260} w={340} h={76} t={t} text="Ugh, wrong chat" mode="uniform" fs={26} />
          {label('random once', C.green)}
        </div>
      </Glass>
      <div style={{position: 'absolute', top: 1270, width: W, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${badge}) rotate(-3deg)`, padding: '18px 40px', borderRadius: 999, background: C.red, fontFamily: F.display, fontWeight: 700, fontSize: 50, color: 'white', boxShadow: `0 16px 50px ${C.red}88`}}>
          THE DUST JUST BUZZES
        </div>
      </div>
      <Caption words={['New', 'random', 'every', 'frame.']} hi={[3]} start={sec(3.0)} y={1440} />
      <Widgy x={150} y={1760} size={140} mood="o" look={1} rot={0.1} />
    </SceneIn>
  );
};

const Code2: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const q = pop(f, sec(2.4));
  const t = seg(time, 2.8, 4.9) * (1 - seg(time, 5.4, 5.45));
  const kL = clamp01(t * 2);
  const kR = clamp01((t - 0.5) * 2);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.pink, C.green]} />
      <Title text="2. Random once" accent="once" y={150} size={80} />
      <CodeCard tokens={T.code2} y={260} hl={[0, 8, 12]} file="dust.dart" fs={30} step={2} />
      <Glass x={70} y={1165} w={940} h={255} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <DustBubble x={40} y={130} w={380} h={80} t={t} text="Ugh, wrong chat" mode="sweep" fs={28} />
        <div style={{position: 'absolute', left: 480, top: 40}}>
          <Readout label="t" value={t.toFixed(2)} col={C.amber} size={44} />
        </div>
        <div style={{position: 'absolute', left: 620, top: 40}}>
          <Readout label="left k" value={kL.toFixed(2)} col={C.cyan} size={44} />
        </div>
        <div style={{position: 'absolute', left: 790, top: 40}}>
          <Readout label="right k" value={kR.toFixed(2)} col={C.green} size={44} />
        </div>
      </Glass>
      <Caption words={['Left', 'to', 'right.', 'Just', 'like', 'that.']} hi={[2]} start={sec(2.8)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

export const EP19_SCENES: [React.FC, number][] = [[Hook, 4.4], [Code1, 6.0], [Trap, 4.6], [Code2, 6.0], [() => <Ending num={NUM} />, 3.4]];

export const Ep19: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {EP19_SCENES.map(([S, dur], i) => {
        const el = <Sequence key={i} from={from} durationInFrames={sec(dur)}><S /></Sequence>;
        from += sec(dur);
        return el;
      })}
    </AbsoluteFill>
  );
};
export const EP19_FRAMES = EP19_SCENES.reduce((a, [, dur]) => a + sec(dur), 0);

/** Instagram cover (1080x1920, key content inside the 3:4 grid crop) */
export const Cover19: React.FC = () => (
  <Cover num={NUM} line1="Delete into" accent="dust" badge="Particle effect">
    <div style={{position: 'absolute', top: 760, left: 90, width: 900, height: 560}}>
      <Bubble x={40} y={0} text="Did you push the fix?" fs={44} u={1.4} />
      <DustBubble x={900 - 40 - 640} y={330} w={640} h={130} t={0.3} text="Ugh, wrong chat, sorry" mode="sweep" step={12} fs={44} />
    </div>
  </Cover>
);
