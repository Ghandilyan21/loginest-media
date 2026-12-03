import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, F, W} from '../kit/theme';
import {pop, clamp01, sec} from '../kit/anim';
import {Backdrop, SceneIn, SeriesPill, Title, Caption, CodeCard, Glass, Phone, Widgy, Ending, Cover, Tok} from '../kit/components';
import tokens from './ep20.tokens.json';

/** tokyo-night comments (#51597D) are too dim on a phone; lift them */
const T = Object.fromEntries(Object.entries(tokens as unknown as Record<string, Tok[][]>).map(([k, block]) =>
  [k, block.map((line) => line.map((t) => (t.k === '#51597D' ? {...t, k: '#A9B1D6'} : t)))])) as Record<string, Tok[][]>;
const NUM = 20;

/** same speed as kTick in the code: one char every 30 ms */
const CPS = 1000 / 30;
const shown = (t: number, len: number) => Math.max(0, Math.min(len, Math.floor(t * CPS)));

const ANSWER = 'Wrap it in a Center widget. It takes one child and puts it right in the middle of its parent.';
const SHORT = 'Wrap it in a Center. It puts its child in the middle.';

/** blinking cursor: solid while typing, blinks when done */
const Cursor: React.FC<{typing: boolean; h?: number; col?: string}> = ({typing, h = 1.05, col = C.pink}) => {
  const f = useCurrentFrame();
  const on = typing || Math.floor(f / 12) % 2 === 0;
  return <span style={{display: 'inline-block', width: '0.42em', height: `${h}em`, marginLeft: 4, verticalAlign: '-0.18em', borderRadius: 3,
    background: col, opacity: on ? 1 : 0, boxShadow: `0 0 14px ${col}`}} />;
};

/** text typed up to n chars, with cursor */
const Typed: React.FC<{text: string; n: number; fs?: number; col?: string}> = ({text, n, fs = 30, col = C.text}) => (
  <span style={{fontFamily: F.ui, fontSize: fs, lineHeight: 1.42, color: col}}>
    {text.slice(0, n)}
    <Cursor typing={n < text.length} />
  </span>
);

const Readout: React.FC<{label: string; value: string; col?: string; size?: number}> = ({label, value, col = C.text, size = 40}) => (
  <div style={{marginBottom: 14}}>
    <div style={{fontFamily: F.mono, fontSize: 24, color: C.dim}}>{label}</div>
    <div style={{fontFamily: F.mono, fontSize: size, color: col, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
  </div>
);

/** invented AI chat app "Nova" (568 x 1148 screen) */
const AiChat: React.FC<{time: number; n?: number}> = ({time, n}) => {
  const ask = pop(time * 30, 4, 14);
  const think = time > 0.5 && time < 0.9;
  const c = n ?? shown(time - 0.9, ANSWER.length);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0E0D1C', fontFamily: F.ui, color: C.text}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#15142A', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
        <div style={{position: 'absolute', left: 36, top: 86, width: 62, height: 62, borderRadius: 31, background: `conic-gradient(${C.violet}, ${C.cyan}, ${C.pink}, ${C.violet})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 26, height: 26, borderRadius: 13, background: '#15142A'}} />
        </div>
        <div style={{position: 'absolute', left: 118, top: 88, fontWeight: 600, fontSize: 30}}>Nova</div>
        <div style={{position: 'absolute', left: 118, top: 126, fontSize: 22, color: C.dim}}>AI assistant</div>
      </div>
      <div style={{position: 'absolute', right: 28, top: 230, padding: '20px 28px', borderRadius: 30, borderBottomRightRadius: 9, background: C.violet,
        fontWeight: 500, fontSize: 30, opacity: ask, transform: `scale(${0.8 + 0.2 * ask})`, transformOrigin: 'right bottom'}}>
        How do I center a widget?
      </div>
      <div style={{position: 'absolute', left: 28, top: 350, width: 470, display: 'flex', gap: 18}}>
        <div style={{flex: 'none', width: 44, height: 44, borderRadius: 22, background: `conic-gradient(${C.violet}, ${C.cyan}, ${C.pink}, ${C.violet})`, opacity: time > 0.45 ? 1 : 0}} />
        <div style={{paddingTop: 2}}>
          {think ? <Cursor typing={false} /> : time >= 0.9 ? <Typed text={ANSWER} n={c} fs={30} /> : null}
        </div>
      </div>
      <div style={{position: 'absolute', left: 28, right: 28, bottom: 60, height: 92, borderRadius: 46, background: '#1D1B33',
        border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 26, color: 'rgba(255,255,255,0.35)'}}>
        Ask anything
        <div style={{marginLeft: 'auto', width: 56, height: 56, borderRadius: 28, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="26" height="26" viewBox="0 0 26 26"><path d="M13 21 V5 M6 12 L13 5 L20 12" stroke="#0E0D1C" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  );
};

/** a widget box with a build counter */
const BuildBox: React.FC<{label: string; builds: number; hot: boolean; h: number; flash: number; children?: React.ReactNode}> = ({label, builds, hot, h, flash, children}) => (
  <div style={{position: 'relative', height: h, borderRadius: 20, marginBottom: 14, padding: '0 26px', display: 'flex', alignItems: 'center',
    background: hot ? `rgba(255,69,58,${0.08 + 0.14 * flash})` : 'rgba(255,255,255,0.05)',
    border: `2.5px solid ${hot ? C.red : 'rgba(255,255,255,0.14)'}`, boxShadow: hot ? `0 0 ${10 + 24 * flash}px ${C.red}88` : 'none'}}>
    <span style={{fontFamily: F.mono, fontSize: 28, color: C.text}}>{label}</span>
    {children}
    <span style={{marginLeft: 'auto', fontFamily: F.mono, fontSize: 28, color: hot ? C.red : C.dim, whiteSpace: 'nowrap'}}>build #{builds}</span>
  </div>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const p = pop(f, 2, 15);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <SeriesPill num={NUM} />
      <Title text="Streaming answer" accent="Streaming" y={225} size={96} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 300}px) scale(0.76)`, transformOrigin: '50% 400px', opacity: p}}>
        <Phone x={W / 2 - 300} y={400} screen="#0E0D1C">
          <AiChat time={t} />
        </Phone>
      </div>
      <Caption words={['AI', 'chat', 'typing,', 'in', 'Flutter.']} hi={[2]} start={14} y={1450} />
      <Widgy x={920} y={1330} size={160} look={-1} rot={-0.08} />
    </SceneIn>
  );
};

const Code1: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const q = pop(f, sec(2.3));
  const lt = time < 2.6 ? 0 : (time - 2.6) % 2.2;
  const n = shown(lt, SHORT.length);
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.cyan, C.pink]} />
      <Title text="1. One char per tick" accent="tick" y={150} size={78} />
      <CodeCard tokens={T.code1} y={260} hl={[3, 5, 12]} file="streaming_text.dart" fs={30} step={2} />
      <Glass x={70} y={1110} w={940} h={300} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <div style={{position: 'absolute', left: 44, top: 44, width: 560}}>
          <Typed text={SHORT} n={n} fs={36} />
        </div>
        <div style={{position: 'absolute', left: 680, top: 50}}>
          <Readout label="_shown" value={`${n} / ${SHORT.length}`} col={C.amber} size={46} />
          <Readout label="every" value="30 ms" col={C.cyan} size={46} />
        </div>
      </Glass>
      <Caption words={['A', 'Timer', 'reveals', 'one', 'char.']} hi={[1]} start={sec(2.8)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

const Trap: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const a = pop(f, sec(0.6));
  const typ = Math.max(0, time - 1.0);
  const n = shown(typ, 400);
  const flash = typ > 0 ? 0.5 + 0.5 * Math.sin(f * 1.7) : 0;
  const hot = typ > 0;
  const badge = pop(f, sec(2.4), 10);
  return (
    <SceneIn>
      <Backdrop tint={[C.pink, C.violet, C.red]} />
      <Title text="The trap" accent="trap" y={150} size={96} />
      <CodeCard tokens={T.trap} y={280} hl={[1]} file="chat_page.dart" start={4} step={4} fs={33} />
      <Glass x={70} y={650} w={940} h={580} style={{opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <div style={{position: 'absolute', left: 36, right: 36, top: 34}}>
          <BuildBox label="AppBar" builds={1 + n} hot={hot} h={84} flash={flash} />
          <BuildBox label="MessageList (200)" builds={1 + n} hot={hot} h={150} flash={flash} />
          <BuildBox label="Text(answer)" builds={1 + n} hot={hot} h={84} flash={flash} />
          <BuildBox label="InputBar" builds={1 + n} hot={hot} h={84} flash={flash} />
          <div style={{textAlign: 'center', fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4}}>
            chars typed: <span style={{color: C.amber}}>{n}</span>
          </div>
        </div>
      </Glass>
      <div style={{position: 'absolute', top: 1270, width: W, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${badge}) rotate(-3deg)`, padding: '18px 40px', borderRadius: 999, background: C.red, fontFamily: F.display, fontWeight: 700, fontSize: 50, color: 'white', boxShadow: `0 16px 50px ${C.red}88`}}>
          33 PAGE REBUILDS A SECOND
        </div>
      </div>
      <Caption words={['The', 'whole', 'page', 'rebuilds.']} hi={[3]} start={sec(2.9)} y={1440} />
      <Widgy x={150} y={1760} size={140} mood="o" look={1} rot={0.1} />
    </SceneIn>
  );
};

const Code2: React.FC = () => {
  const f = useCurrentFrame();
  const time = f / 30;
  const q = pop(f, sec(2.4));
  const lt = time < 2.7 ? 0 : (time - 2.7) % 2.3;
  const n = shown(lt, SHORT.length);
  const total = time < 2.7 ? 0 : Math.floor((time - 2.7) / 2.3) * SHORT.length + n;
  return (
    <SceneIn>
      <Backdrop tint={[C.violet, C.green, C.cyan]} />
      <Title text="2. Rebuild only the Text" accent="Text" y={150} size={74} />
      <CodeCard tokens={T.code2} y={260} hl={[0, 3, 10]} file="streaming_text.dart" fs={30} step={2} />
      <Glass x={70} y={1170} w={940} h={245} style={{opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <div style={{position: 'absolute', left: 40, top: 34, width: 520}}>
          <Typed text={SHORT} n={n} fs={32} />
        </div>
        <div style={{position: 'absolute', left: 620, top: 34}}>
          <Readout label="page builds" value="1" col={C.green} size={44} />
          <Readout label="Text builds" value={`${1 + total}`} col={C.amber} size={44} />
        </div>
      </Glass>
      <Caption words={['Page', 'builds', 'once.', 'Smooth.']} hi={[3]} start={sec(2.8)} y={1450} />
      <Widgy x={150} y={1760} size={130} look={1} />
    </SceneIn>
  );
};

export const EP20_SCENES: [React.FC, number][] = [[Hook, 4.4], [Code1, 6.0], [Trap, 4.6], [Code2, 6.0], [() => <Ending num={NUM} />, 3.4]];

export const Ep20: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {EP20_SCENES.map(([S, dur], i) => {
        const el = <Sequence key={i} from={from} durationInFrames={sec(dur)}><S /></Sequence>;
        from += sec(dur);
        return el;
      })}
    </AbsoluteFill>
  );
};
export const EP20_FRAMES = EP20_SCENES.reduce((a, [, dur]) => a + sec(dur), 0);

/** Instagram cover (1080x1920, key content inside the 3:4 grid crop) */
export const Cover20: React.FC = () => (
  <Cover num={NUM} line1="AI answer" accent="streaming" badge="Timer + ValueNotifier">
    <div style={{position: 'absolute', inset: 0, transform: 'scale(0.62) rotate(-5deg)', transformOrigin: '50% 760px'}}>
      <Phone x={W / 2 - 300} y={520} screen="#0E0D1C">
        <AiChat time={3} n={52} />
      </Phone>
    </div>
  </Cover>
);
