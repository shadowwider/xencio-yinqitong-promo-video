import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {C, FONT_UI, Icon, Marker, Paper, Pop, Sfx, Typed, lerp, useScene, useSpring} from '../lib';
import {Logo} from './Reveal';

export const PartBig: React.FC = () => (
	<Paper>
		<div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, color: C.ink}}>
			<Pop at={2}>
				<div style={{fontSize: 70, color: C.sub}}>而且这件事</div>
			</Pop>
			<Pop at={22}>
				<div style={{fontSize: 120, marginTop: 20}}>
					比你想的<Marker start={34}>更大</Marker>
				</div>
			</Pop>
		</div>
	</Paper>
);

export const TILES = ['工商信息', '合同', '发票', '订单', '库存', '客户'];
export const PartPuzzle: React.FC<{fit: number}> = ({fit}) => {
	const f = useCurrentFrame();
	const fly = useSpring(fit - 12, {damping: 14, stiffness: 120});
	const R = 330;
	const cx = 540;
	const cy = 820;
	const pos = (i: number, n = 7) => {
		const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
		return {x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R};
	};
	const slot = pos(6);
	return (
		<Paper dark>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 7}, (_, i) => {
					const p = pos(i);
					const on = i < 6 || f >= fit;
					return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={i === 6 ? C.green : '#3b3f3c'} strokeWidth={i === 6 ? 6 : 3} opacity={on ? 1 : 0.2} />;
				})}
			</svg>
			<div style={{position: 'absolute', left: cx - 150, top: cy - 150, width: 300, height: 300, borderRadius: 150, background: '#1c201e', border: '3px solid #3b3f3c', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: FONT_UI, color: '#fff', fontSize: 44, fontWeight: 700, lineHeight: 1.35, boxShadow: f >= fit ? '0 0 120px rgba(22,217,122,.45)' : undefined}}>
				企业系统
				<br />& AI
			</div>
			{TILES.map((t, i) => {
				const p = pos(i);
				return (
					<Pop key={t} at={4 + i * 5} style={{position: 'absolute', left: p.x - 110, top: p.y - 50}}>
						<div style={{width: 220, height: 100, borderRadius: 18, background: '#262a28', color: '#ddd', display: 'grid', placeItems: 'center', fontFamily: FONT_UI, fontSize: 36, fontWeight: 700}}>{t}</div>
					</Pop>
				);
			})}
			{/* 缺的那块 */}
			<div style={{position: 'absolute', left: slot.x - 120, top: slot.y - 55, width: 240, height: 110, borderRadius: 20, border: `4px dashed ${C.green}`, opacity: f >= fit ? 0 : 0.5 + 0.5 * Math.sin(f / 5)}} />
			<div
				style={{
					position: 'absolute',
					left: slot.x - 120 + (1 - fly) * 300,
					top: slot.y - 55 + (1 - fly) * 600,
					width: 240,
					height: 110,
					borderRadius: 20,
					background: C.green,
					color: '#062b17',
					display: 'grid',
					placeItems: 'center',
					fontFamily: FONT_UI,
					fontSize: 42,
					fontWeight: 700,
					opacity: f >= fit - 12 ? 1 : 0,
					transform: `rotate(${(1 - fly) * 25}deg)`,
					boxShadow: '0 0 60px rgba(22,217,122,.6)',
				}}
			>
				银行流水
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: FONT_UI, fontSize: 52, fontWeight: 700, color: '#fff'}}>
				最缺的一块<span style={{color: C.green}}>上下文</span>
			</div>
			<Sfx at={fit} s="impact" v={0.6} />
		</Paper>
	);
};

export const Slab: React.FC<{y: number; title: string; sub: string; green?: boolean; at: number}> = ({y, title, sub, green, at}) => {
	const s = useSpring(at, {damping: 14});
	return (
		<div style={{position: 'absolute', left: 140, top: y, width: 800, height: 230, opacity: s, transform: `translateY(${(1 - s) * 120}px) perspective(1600px) rotateX(28deg)`, transformOrigin: 'center bottom'}}>
			<div style={{width: '100%', height: '100%', borderRadius: 30, background: green ? C.green : '#d5d7d3', boxShadow: green ? '0 30px 90px rgba(22,217,122,.45)' : '0 30px 60px rgba(0,0,0,.15)', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: FONT_UI}}>
				<div>
					<div style={{fontSize: 76, fontWeight: 700, color: green ? '#062b17' : C.ink}}>{title}</div>
					<div style={{fontSize: 50, fontWeight: 700, color: green ? '#0b4d2a' : C.sub, marginTop: 6}}>{sub}</div>
				</div>
			</div>
		</div>
	);
};

export const PartInfra: React.FC<{a: number; b: number; c: number}> = ({a, b, c}) => {
	const f = useCurrentFrame();
	return (
		<Paper>
			<div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 22, opacity: lerp(f, b + 10, b + 22, 0, 1)}}>
				{[
					['grid', 'ERP'],
					['user', 'CRM'],
					['wallet', '财务系统'],
					['bolt', 'AI Agent'],
				].map(([ic, t]) => (
					<div key={t} style={{background: '#fff', borderRadius: 18, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_UI, fontSize: 30, fontWeight: 700, color: C.ink, boxShadow: '0 10px 24px rgba(0,0,0,.08)'}}>
						<Icon n={ic} s={30} c={C.ink} />
						{t}
					</div>
				))}
			</div>
			<Slab y={540} title="流水层" sub="银企通" green at={b} />
			<Slab y={860} title="工商信息层" sub="天眼查" at={a} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 1230, textAlign: 'center', fontFamily: FONT_UI, fontSize: 80, fontWeight: 700, color: C.ink, opacity: lerp(f, c - 4, c + 4, 0, 1)}}>
				<Marker start={c}>基础设施</Marker>
			</div>
			<Sfx at={a} s="stamp" v={0.4} />
			<Sfx at={b} s="impact" v={0.5} />
		</Paper>
	);
};

export const PartEnd: React.FC<{search: number; btn: number}> = ({search, btn}) => {
	const f = useCurrentFrame();
	const b = useSpring(btn, {damping: 10, stiffness: 180});
	return (
		<Paper dark>
			<div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<Pop at={0}>
					<Logo s={0.9} />
				</Pop>
			</div>
			<div style={{position: 'absolute', top: 620, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontSize: 46, color: '#ddd', fontWeight: 700}}>
				<Pop at={6}>银行流水接入，接一次就够了</Pop>
			</div>
			<div style={{position: 'absolute', left: 110, right: 110, top: 780, height: 120, borderRadius: 60, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px 0 40px', gap: 20, fontFamily: FONT_UI, opacity: lerp(f, search - 8, search, 0, 1)}}>
				<Icon n="search" s={46} c="#555" w={2.4} />
				<div style={{flex: 1, fontSize: 50, fontWeight: 700, color: '#111'}}>
					<Typed text="银企通" start={search} cps={6} caretColor="#111" />
				</div>
				<div style={{height: 92, padding: '0 40px', borderRadius: 46, background: '#fe2c55', color: '#fff', fontSize: 40, fontWeight: 700, display: 'grid', placeItems: 'center'}}>搜索</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 980, display: 'flex', justifyContent: 'center', opacity: f >= btn ? 1 : 0, transform: `scale(${0.6 + 0.4 * b})`}}>
				<div style={{background: C.green, color: '#062b17', fontFamily: FONT_UI, fontSize: 60, fontWeight: 700, padding: '24px 70px', borderRadius: 24, boxShadow: '0 0 80px rgba(22,217,122,.5)'}}>免费沙盒试用 →</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: `'Segoe UI Web', ${FONT_UI}`, fontSize: 38, color: '#aaa', opacity: lerp(f, btn + 6, btn + 14, 0, 1)}}>
				go.nexbankapi.com
				<div style={{fontFamily: FONT_UI, fontSize: 28, color: '#777', marginTop: 14}}>已支持 15 家主流银行云直联 · 网银线上签约</div>
			</div>
			<Sfx at={btn} s="ding" v={0.5} />
		</Paper>
	);
};

/** 营销短版的片尾：只有 CTA 一句，PartEnd 的节奏挂在第 0 句上 */
export const EndScene: React.FC = () => {
	const {L, E, D} = useScene();
	const s = E(0) - L(0);
	return (
		<Sequence from={L(0)} durationInFrames={D - L(0) + 60}>
			<PartEnd search={Math.round(s * 0.38)} btn={Math.round(s * 0.7)} />
		</Sequence>
	);
};

export const Vision: React.FC = () => {
	const {L, E, D} = useScene();
	const s1 = E(1) - L(1);
	const s2 = E(2) - L(2);
	const s3 = E(3) - L(3);
	return (
		<>
			<Sequence durationInFrames={L(1)}>
				<PartBig />
			</Sequence>
			<Sequence from={L(1)} durationInFrames={L(2) - L(1)}>
				<PartPuzzle fit={Math.round(s1 * 0.8)} />
			</Sequence>
			<Sequence from={L(2)} durationInFrames={L(3) - L(2)}>
				<PartInfra a={4} b={Math.round(s2 * 0.45)} c={Math.round(s2 * 0.82)} />
			</Sequence>
			<Sequence from={L(3)} durationInFrames={D - L(3) + 60}>
				<PartEnd search={Math.round(s3 * 0.38)} btn={Math.round(s3 * 0.7)} />
			</Sequence>
		</>
	);
};
