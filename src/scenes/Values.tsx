import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT_UI, Icon, Marker, Paper, Pop, Sfx, lerp, useScene} from '../lib';

export const Card: React.FC<{n: number; title: string; desc: string; active: boolean; at: number; children: React.ReactNode}> = ({n, title, desc, active, at, children}) => (
	<Pop at={at} from={0.8} y={60}>
		<div
			style={{
				height: 270,
				borderRadius: 30,
				background: '#fff',
				display: 'flex',
				alignItems: 'center',
				padding: '0 36px',
				gap: 26,
				fontFamily: FONT_UI,
				boxShadow: active ? `0 0 0 5px ${C.green}, 0 24px 60px rgba(22,217,122,.25)` : '0 14px 34px rgba(0,0,0,.08)',
				opacity: active ? 1 : 0.55,
				transform: `scale(${active ? 1.02 : 0.97})`,
			}}
		>
			<div style={{fontSize: 130, fontWeight: 700, color: active ? C.green : '#ccc', fontFamily: `'Segoe UI Web'`, width: 90, textAlign: 'center'}}>{n}</div>
			<div style={{flex: 1}}>
				<div style={{fontSize: 56, fontWeight: 700, color: C.ink}}>{title}</div>
				<div style={{fontSize: 30, color: C.sub, marginTop: 10, lineHeight: 1.4}}>{desc}</div>
			</div>
			<div style={{width: 230, height: 210, position: 'relative'}}>{children}</div>
		</div>
	</Pop>
);

/** 一次接入 → ERP / OA / TMS 都能用 */
export const Systems: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const sys = ['ERP', 'OA', 'TMS'];
	return (
		<>
			<div style={{position: 'absolute', left: 0, top: 75, width: 78, height: 60, borderRadius: 14, background: C.green, color: '#062b17', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700}}>接一次</div>
			<svg width={230} height={210} style={{position: 'absolute', inset: 0}}>
				{sys.map((_, i) => {
					const p = lerp(f, at + 10 + i * 6, at + 22 + i * 6, 0, 1);
					const y = 35 + i * 70;
					return <path key={i} d={`M78,105 C110,105 110,${y} 136,${y}`} fill="none" stroke={C.green} strokeWidth={4} strokeDasharray="120" strokeDashoffset={120 * (1 - p)} />;
				})}
			</svg>
			{sys.map((t, i) => {
				const p = lerp(f, at + 18 + i * 6, at + 26 + i * 6, 0, 1);
				return (
					<div key={t} style={{position: 'absolute', left: 136, top: 12 + i * 70, width: 94, height: 46, borderRadius: 12, background: p > 0.5 ? C.ink : '#e6e6e6', color: p > 0.5 ? C.marker : '#999', display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 700, fontFamily: `'Segoe UI Web', ${FONT_UI}`, transform: `scale(${0.85 + 0.15 * p})`}}>
						{t}
					</div>
				);
			})}
		</>
	);
};

export const Flow: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	return (
		<>
			<div style={{position: 'absolute', left: 120, top: 40, width: 110, height: 130, borderRadius: 16, background: C.ink, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 22, fontWeight: 700}}>
				你的
				<br />
				系统
			</div>
			{Array.from({length: 5}, (_, i) => {
				const t0 = at + 10 + i * 9;
				const p = lerp(f, t0, t0 + 14, 0, 1);
				return <div key={i} style={{position: 'absolute', left: 0 + 120 * p, top: 52 + i * 22, width: 100, height: 14, borderRadius: 7, background: C.green, opacity: p < 1 ? 1 : 0}} />;
			})}
			<div style={{position: 'absolute', left: 0, top: 172, fontSize: 26, fontWeight: 700, color: C.green, fontFamily: `'Segoe UI Web', ${FONT_UI}`}}>秒级同步</div>
		</>
	);
};

export const Bars: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const p = lerp(f, at + 8, at + 30, 0, 1);
	const q = lerp(f, at + 30, at + 46, 0, 1);
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', gap: 30, justifyContent: 'center', paddingBottom: 34}}>
			<div style={{textAlign: 'center'}}>
				<div style={{width: 80, height: 150 * p, background: '#c9c9c9', borderRadius: 10}} />
				<div style={{fontSize: 22, color: C.sub, marginTop: 6, position: 'absolute', bottom: 0, width: 100, marginLeft: -10}}>逐家对接</div>
			</div>
			<div style={{textAlign: 'center'}}>
				<div style={{width: 80, height: 34 * q, background: C.green, borderRadius: 10}} />
				<div style={{fontSize: 22, color: C.ink, fontWeight: 700, position: 'absolute', bottom: 0, width: 100, marginLeft: -10}}>银企通</div>
			</div>
		</div>
	);
};

export const Values: React.FC = () => {
	const f = useCurrentFrame();
	const {L} = useScene();
	const a1 = L(1) - 4;
	const a2 = L(2) - 4;
	const a3 = L(3) - 4;
	const act = f >= a3 ? 3 : f >= a2 ? 2 : f >= a1 ? 1 : 0;
	return (
		<Paper>
			<div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, fontSize: 84, color: C.ink}}>
				<Pop at={L(0)}>
					变化就 <Marker start={L(0) + 12}>三点</Marker>
				</Pop>
			</div>
			<div style={{position: 'absolute', top: 440, left: 60, right: 60, display: 'flex', flexDirection: 'column', gap: 36}}>
				{f >= a1 && (
					<Card n={1} title="接一次，全系统用" desc="ERP、OA、TMS…所有业务系统共用一条银行通道" active={act === 1} at={a1}>
						<Systems at={a1} />
					</Card>
				)}
				{f >= a2 && (
					<Card n={2} title="授权即入账" desc="客户授权银行账户后，流水秒级进入你的系统" active={act === 2} at={a2}>
						<Flow at={a2} />
					</Card>
				)}
				{f >= a3 && (
					<Card n={3} title="成本更低" desc="远低于一家一家去对接" active={act === 3} at={a3}>
						<Bars at={a3} />
					</Card>
				)}
			</div>
			<Sfx at={a1} s="pop" v={0.5} />
			<Sfx at={a2} s="pop" v={0.5} />
			<Sfx at={a3} s="pop" v={0.5} />
		</Paper>
	);
};
