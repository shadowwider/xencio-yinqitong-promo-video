import React, {createContext, useContext} from 'react';
import {Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './timeline.json';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
	paper: '#E8E9E6',
	paper2: '#DCDDD9',
	ink: '#141414',
	sub: '#5D605C',
	green: '#16D97A',
	marker: '#3CF59A',
	dark: '#0D0F0E',
	blue: '#1677FF',
	red: '#E5484D',
	orange: '#F5A623',
};

export const FONT_UI = `'YaHei UI', 'Segoe UI Web', 'Noto Sans CJK SC', sans-serif`;
export const FONT_MONO = `'Cascadia Mono Web', 'Consolas Web', 'Noto Sans Mono CJK SC', monospace`;

export const FontFaces: React.FC = () => (
	<style>{`
@font-face{font-family:'YaHei UI';src:url(${staticFile('fonts/msyh.ttc')});font-weight:400;}
@font-face{font-family:'YaHei UI';src:url(${staticFile('fonts/msyhbd.ttc')});font-weight:700;}
@font-face{font-family:'Segoe UI Web';src:url(${staticFile('fonts/segoeui.ttf')});font-weight:400;}
@font-face{font-family:'Segoe UI Web';src:url(${staticFile('fonts/segoeuib.ttf')});font-weight:700;}
@font-face{font-family:'Cascadia Mono Web';src:url(${staticFile('fonts/CascadiaMono.ttf')});}
@font-face{font-family:'Consolas Web';src:url(${staticFile('fonts/consola.ttf')});}
*{box-sizing:border-box;}
`}</style>
);

// ---------- timeline ----------
export type Line = {text: string; start: number; end: number};
export type SceneT = {id: string; start: number; end: number; lines: Line[]};
export const TL = timeline as {duration: number; scenes: SceneT[]};
export const sceneById = (id: string) => TL.scenes.find((s) => s.id === id)!;

const SceneCtx = createContext<SceneT | null>(null);
export const SceneProvider = SceneCtx.Provider;

/** 当前场景的时间工具：L(i) = 第 i 句开始的帧（相对场景开头），E(i) = 结束帧，D = 场景总帧数 */
export const useScene = () => {
	const sc = useContext(SceneCtx)!;
	const f = (sec: number) => Math.round((sec - sc.start) * FPS);
	return {
		sc,
		L: (i: number) => f(sc.lines[i].start),
		E: (i: number) => f(sc.lines[i].end),
		D: Math.round((sc.end - sc.start) * FPS),
	};
};

/**
 * 把一个按句子驱动的旧场景（用 useScene 的 L/E/D）塞进新时间段：
 * lines 给出「假句子」的起止秒（相对当前 Sequence 开头），dur 是假场景总秒数。
 * 旧场景里所有挂在 L(i)/E(i) 上的动画都会按新时间重排。
 */
export const Remap: React.FC<{lines: [number, number][]; dur: number; children: React.ReactNode}> = ({lines, dur, children}) => (
	<SceneProvider value={{id: 'remap', start: 0, end: dur, lines: lines.map(([start, end]) => ({text: '', start, end}))}}>{children}</SceneProvider>
);

// ---------- easing helpers ----------
export const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const lerp = (f: number, a: number, b: number, from: number, to: number, e = easeOut) =>
	interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const useSpring = (delay: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping: 16, stiffness: 140, mass: 0.8, ...cfg}});
};

/** 按关键帧移动的虚拟镜头：world 坐标里的焦点 (x,y) 放到画面中心，缩放 s，可带 3D 倾角 */
export type Key = {f: number; x: number; y: number; s: number; rx?: number; ry?: number; rz?: number};
export const Camera: React.FC<{keys: Key[]; children: React.ReactNode; cx?: number; cy?: number}> = ({keys, children, cx = W / 2, cy = 860}) => {
	const frame = useCurrentFrame();
	let k0 = keys[0];
	let k1 = keys[0];
	for (let i = 0; i < keys.length; i++) {
		if (frame >= keys[i].f) {
			k0 = keys[i];
			k1 = keys[i + 1] ?? keys[i];
		}
	}
	if (frame < keys[0].f) k1 = k0;
	const p = k1 === k0 ? 0 : interpolate(frame, [k0.f, k1.f], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeInOut});
	const m = (a: number | undefined, b: number | undefined) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * p;
	// interpolate scale geometrically for natural zoom
	const s = Math.exp(Math.log(k0.s) + (Math.log(k1.s) - Math.log(k0.s)) * p);
	const x = m(k0.x, k1.x);
	const y = m(k0.y, k1.y);
	return (
		<div style={{position: 'absolute', inset: 0, perspective: 2400, overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					transformOrigin: '0 0',
					transform: `translate(${cx}px, ${cy}px) rotateX(${m(k0.rx, k1.rx)}deg) rotateY(${m(k0.ry, k1.ry)}deg) rotateZ(${m(k0.rz, k1.rz)}deg) scale(${s}) translate(${-x}px, ${-y}px)`,
				}}
			>
				{children}
			</div>
		</div>
	);
};

/** 鼠标指针（Windows 箭头），按关键帧移动；clicks 里的帧会有按下动画 */
export const Cursor: React.FC<{path: {f: number; x: number; y: number}[]; clicks?: number[]; scale?: number; hand?: boolean}> = ({path, clicks = [], scale = 1, hand}) => {
	const frame = useCurrentFrame();
	let x = path[0].x;
	let y = path[0].y;
	for (let i = 0; i < path.length - 1; i++) {
		const a = path[i];
		const b = path[i + 1];
		if (frame >= a.f && frame <= b.f) {
			const p = interpolate(frame, [a.f, b.f], [0, 1], {easing: easeInOut});
			x = a.x + (b.x - a.x) * p;
			y = a.y + (b.y - a.y) * p;
		} else if (frame > b.f) {
			x = b.x;
			y = b.y;
		}
	}
	const opacity = lerp(frame, path[0].f - 6, path[0].f, 0, 1);
	let press = 1;
	let ring = 0;
	let ringO = 0;
	for (const c of clicks) {
		if (frame >= c - 3 && frame < c + 4) press = 0.82;
		if (frame >= c && frame < c + 14) {
			ring = (frame - c) / 14;
			ringO = 1 - ring;
		}
	}
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity, zIndex: 50, pointerEvents: 'none'}}>
			{ringO > 0 && (
				<div
					style={{
						position: 'absolute',
						left: -28 * scale,
						top: -28 * scale,
						width: 56 * scale,
						height: 56 * scale,
						borderRadius: '50%',
						border: `${3 * scale}px solid rgba(22,217,122,${ringO})`,
						transform: `scale(${0.4 + ring})`,
					}}
				/>
			)}
			<svg width={26 * scale} height={38 * scale} viewBox="0 0 13 19" style={{transform: `scale(${press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.35))'}}>
				{hand ? (
					<path d="M4 1.5c0-.8 1.6-.8 1.6 0V8l.4-1c.3-.7 1.6-.5 1.6.3v1.2c.3-.7 1.6-.5 1.6.3V10c.3-.6 1.5-.4 1.5.4v4.1c0 2-1.4 3.6-3.6 3.6H6.4c-1 0-1.8-.5-2.4-1.3L1.3 13c-.5-.7.4-1.6 1.1-1L4 13.4z" fill="#fff" stroke="#000" strokeWidth=".8" />
				) : (
					<path d="M1 1 L1 15.5 L4.6 12.2 L7.1 17.8 L9.4 16.8 L6.9 11.3 L11.6 11.2 Z" fill="#fff" stroke="#000" strokeWidth="1" strokeLinejoin="round" />
				)}
			</svg>
		</div>
	);
};

/** 荧光笔高亮（差评君那种从左往右刷出来的绿色块） */
export const Marker: React.FC<{start: number; dur?: number; children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({start, dur = 10, children, color = C.marker, style}) => {
	const frame = useCurrentFrame();
	const p = lerp(frame, start, start + dur, 0, 100, easeInOut);
	return (
		<span
			style={{
				backgroundImage: `linear-gradient(${color}, ${color})`,
				backgroundRepeat: 'no-repeat',
				backgroundSize: `${p}% 100%`,
				padding: '0 .12em',
				boxDecorationBreak: 'clone',
				WebkitBoxDecorationBreak: 'clone',
				...style,
			}}
		>
			{children}
		</span>
	);
};

/** 逐字打字 */
export const Typed: React.FC<{text: string; start: number; cps?: number; caret?: boolean; caretColor?: string}> = ({text, start, cps = 18, caret = true, caretColor = 'currentColor'}) => {
	const frame = useCurrentFrame();
	const n = Math.max(0, Math.min(text.length, Math.floor(((frame - start) / FPS) * cps)));
	const typing = frame >= start && n < text.length;
	const blink = Math.floor(frame / 15) % 2 === 0;
	return (
		<>
			{text.slice(0, n)}
			{caret && frame >= start && (typing || blink) && (
				<span style={{display: 'inline-block', width: 2, height: '1.1em', background: caretColor, verticalAlign: 'text-bottom', marginLeft: 1}} />
			)}
		</>
	);
};
export const typedDone = (text: string, start: number, cps = 18) => start + Math.ceil((text.length / cps) * FPS);

/** 浅色网格纸背景 + 暗角（差评君常用底） */
export const Paper: React.FC<{children?: React.ReactNode; dark?: boolean}> = ({children, dark}) => {
	const frame = useCurrentFrame();
	const bg = dark ? C.dark : C.paper;
	const dot = dark ? 'rgba(22,217,122,.10)' : 'rgba(0,0,0,.075)';
	return (
		<div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					inset: -60,
					backgroundImage: `radial-gradient(${dot} 1.6px, transparent 1.6px)`,
					backgroundSize: '36px 36px',
					transform: `translateY(${(frame * 0.25) % 36}px)`,
				}}
			/>
			{dark && (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						backgroundImage: 'linear-gradient(rgba(22,217,122,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(22,217,122,.06) 1px, transparent 1px)',
						backgroundSize: '144px 144px',
					}}
				/>
			)}
			{children}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					pointerEvents: 'none',
					background: dark
						? 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,.65) 100%)'
						: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.16) 100%)',
				}}
			/>
		</div>
	);
};

/** 出场：缩放+上浮+淡入 */
export const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; y?: number}> = ({at, children, style, from = 0.85, y = 30}) => {
	const s = useSpring(at);
	return <div style={{...style, opacity: Math.min(1, s * 1.4), transform: `${style?.transform ?? ''} translateY(${(1 - s) * y}px) scale(${from + (1 - from) * s})`}}>{children}</div>;
};

/** 简单 SVG 图标（lucide 风格线性图标） */
const P: Record<string, string> = {
	folder: 'M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2h9A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z',
	edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
	newchat: 'M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M17 3l4 4-8 8H9v-4z',
	search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4',
	bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
	home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
	clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 2',
	book: 'M4 5h5v14H4zM9 5h5v14H9zM15 6l4-1 2 13-4 1z',
	plugin: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9 9h6v6H9z',
	branch: 'M6 4v12M6 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8c0 5-12 3-12 8',
	grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
	dots: 'M5 12h.01M12 12h.01M19 12h.01',
	chev: 'M6 9l6 6 6-6',
	chevr: 'M9 6l6 6-6 6',
	plus: 'M12 5v14M5 12h14',
	mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
	term: 'M4 4h16v16H4zM8 9l3 3-3 3M13 15h3',
	globe: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
	file: 'M6 3h8l4 4v14H6zM14 3v4h4',
	check: 'M5 12l5 5L20 7',
	share: 'M12 4v12M7 9l5-5 5 5M5 14v6h14v-6',
	list: 'M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11',
	panel: 'M4 5h16v14H4zM15 5v14',
	back: 'M15 6l-6 6 6 6',
	fwd: 'M9 6l6 6-6 6',
	sidebar: 'M4 5h16v14H4zM9 5v14',
	warn: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8v5M12 16h.01',
	bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
	image: 'M4 5h16v14H4zM8 10a1.5 1.5 0 1 0 0-.01M20 16l-5-5-8 8',
	arrowup: 'M12 19V5M5 12l7-7 7 7',
	user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
	bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
	link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
	refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
	download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
	filter: 'M4 5h16l-6 8v6l-4-2v-4z',
	cart: 'M3 4h2l2.5 11h11L21 7H6.5M9 20h.01M18 20h.01',
	box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
	wallet: 'M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3zM3 7l13-3v3M16 13h.01',
	chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
	setting: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L6 9.5 4 9l-1 3 2 1v2l-2 1 1 3 2-.5L7.5 17 7 19l3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z',
	key: 'M8 14a4 4 0 1 1 3.5-6H21v3h-2v2h-3v-2h-4.5A4 4 0 0 1 8 14z',
	shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
	doc: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
	cross: 'M6 6l12 12M18 6L6 18',
	usb: 'M9 2h6v6H9zM7 8h10v10a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM11 4h.01M13 4h.01',
	msg: 'M4 5h16v11H9l-5 4z',
	phone: 'M7 2h10v20H7zM11 19h2',
	mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
	pin: 'M15 3l6 6-3 1-4 4 1 4-2 2-4-5-5 5M9 9l6 6',
	camera: 'M3 7h4l2-3h6l2 3h4v12H3zM12 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
	smile: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8 14c1 1.5 2.4 2 4 2s3-.5 4-2M9 9h.01M15 9h.01',
	stop: 'M8 8h8v8H8z',
};
export const Icon: React.FC<{n: keyof typeof P | string; s?: number; c?: string; w?: number; style?: React.CSSProperties; fill?: string}> = ({n, s = 18, c = 'currentColor', w = 1.8, style, fill = 'none'}) => (
	<svg width={s} height={s} viewBox="0 0 24 24" style={{flexShrink: 0, ...style}}>
		<path d={P[n] ?? ''} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const Sfx: React.FC<{at: number; s: string; v?: number}> = ({at, s, v = 0.6}) => (
	<Sequence from={at} layout="none">
		<Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
	</Sequence>
);
