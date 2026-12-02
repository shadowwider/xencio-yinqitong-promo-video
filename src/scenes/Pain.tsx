import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {C, FONT_UI, Icon, Marker, Paper, Pop, Sfx, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankChip} from '../brand';

export const BANKS = BANKS15.map((b) => b.name);

/** 1：一家一家银行 */
export const PartBanks: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Paper>
			<div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, fontSize: 100, color: C.ink}}>
				<Pop at={2}>
					<Marker start={14} dur={14}>
						一家一家
					</Marker>
					<div style={{fontSize: 80, marginTop: 6}}>银行去谈</div>
				</Pop>
			</div>
			<div style={{position: 'absolute', top: 560, left: 40, right: 40, display: 'flex', flexWrap: 'wrap', gap: 22, justifyContent: 'center'}}>
				{BANKS.map((b, i) => (
					<Pop key={b} at={20 + i * 5}>
						<BankChip name={b} w={300} h={92} fs={30} style={{transform: `rotate(${((i * 37) % 7) - 3}deg)`}} />
					</Pop>
				))}
			</div>
			{BANKS.map((_, i) => (
				<Sfx key={i} at={20 + i * 5} s="pop" v={0.15} />
			))}
			<div style={{position: 'absolute', top: 1330, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontSize: 34, color: C.sub, opacity: lerp(f, 90, 100, 0, 1)}}>……每家银行，都要单独谈</div>
		</Paper>
	);
};

/** 2：签协议、走审批、架前置机、拉专线 */
export const STEPS: [string, string, string][] = [
	['doc', '签协议', '商务谈判、合同盖章'],
	['shield', '走审批', '银行总分行层层审批'],
	['grid', '架前置机', '机房部署银企前置机'],
	['link', '拉专线', '专线 / Host-to-Host 连接'],
];
export const PartSteps: React.FC<{at: number[]}> = ({at}) => (
	<Paper>
		<div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<BankChip name="工商银行" style={{transform: 'scale(1.15)'}} />
		</div>
		<div style={{position: 'absolute', top: 470, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 26}}>
			{STEPS.map(([ic, t, d], i) => (
				<Pop key={t} at={at[i]} from={0.7}>
					<div style={{display: 'flex', alignItems: 'center', gap: 28, background: '#fff', borderRadius: 22, padding: '26px 34px', boxShadow: '0 12px 30px rgba(0,0,0,.08)', fontFamily: FONT_UI}}>
						<div style={{width: 84, height: 84, borderRadius: 20, background: C.ink, display: 'grid', placeItems: 'center'}}>
							<Icon n={ic} s={46} c={C.marker} w={1.8} />
						</div>
						<div style={{flex: 1}}>
							<div style={{fontSize: 48, fontWeight: 700, color: C.ink}}>{t}</div>
							<div style={{fontSize: 28, color: C.sub, marginTop: 4}}>{d}</div>
						</div>
						<div style={{fontSize: 30, color: C.sub, fontFamily: `'Segoe UI Web'`}}>{`0${i + 1}`}</div>
					</div>
				</Pop>
			))}
		</div>
		{at.map((a, i) => (
			<Sfx key={i} at={a} s="stamp" v={0.45} />
		))}
	</Paper>
);

/** 3：客户多一家银行，你就再接一遍 —— 连线越来越乱 */
export const PartTangle: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const n = 6;
	const CW = 280; // 卡片宽
	const bx = (i: number) => (1080 - (3 * CW + 2 * 40)) / 2 + (i % 3) * (CW + 40);
	const by = (i: number) => 380 + Math.floor(i / 3) * 200;
	const sys = {x: 540, y: 1180};
	const lineAt = (i: number) => 4 + i * Math.round((dur - 30) / n);
	const shown = Array.from({length: n}, (_, i) => lerp(f, lineAt(i), lineAt(i) + 16, 0, 1));
	const count = shown.filter((v) => v > 0.05).length;
	return (
		<Paper>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{shown.map((p, i) => {
					const x1 = sys.x;
					const y1 = sys.y - 70;
					const x2 = bx(i) + CW / 2;
					const y2 = by(i) + 48;
					const cx = (x1 + x2) / 2 + (i % 2 ? 160 : -160);
					const d = `M${x1},${y1} Q${cx},${(y1 + y2) / 2 + 60} ${x2},${y2}`;
					return <path key={i} d={d} fill="none" stroke={i % 2 ? '#E5484D' : '#333'} strokeWidth={5} strokeDasharray="1600" strokeDashoffset={1600 * (1 - p)} opacity={0.85} />;
				})}
			</svg>
			{Array.from({length: n}, (_, i) => (
				<div key={i} style={{position: 'absolute', left: bx(i), top: by(i)}}>
					<BankChip name={BANKS[i]} w={CW} h={88} fs={28} dim={shown[i] > 0.05 ? 1 : 0.35} />
					{shown[i] > 0.05 && (
						<div style={{marginTop: 10, height: 12, width: CW, background: 'rgba(0,0,0,.08)', borderRadius: 6, overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${lerp(f, lineAt(i), lineAt(i) + 120, 5, 100)}%`, background: C.orange}} />
						</div>
					)}
				</div>
			))}
			<div style={{position: 'absolute', left: sys.x - 230, top: sys.y - 70, width: 460, height: 140, borderRadius: 26, background: C.ink, color: '#fff', fontFamily: FONT_UI, display: 'grid', placeItems: 'center', fontSize: 44, fontWeight: 700}}>
				你的系统
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, fontSize: 58, color: C.red}}>
				第 {Math.max(1, count)} 次重复对接…
			</div>
			{Array.from({length: n}, (_, i) => (
				<Sfx key={i} at={lineAt(i)} s="swish" v={0.25} />
			))}
		</Paper>
	);
};

/** 4：官网原话 —— 传统直联的问题 */
export const PartQuote: React.FC<{a: number; b: number; no: number}> = ({a, b, no}) => {
	const f = useCurrentFrame();
	const stamp = useSpring(no, {damping: 11, stiffness: 220});
	return (
		<Paper>
			<div style={{position: 'absolute', left: 70, right: 70, top: 330, transform: `rotate(-1.5deg) scale(${lerp(f, 0, 120, 1, 1.06)})`, transformOrigin: 'center top'}}>
				<div style={{background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,.18)', fontFamily: FONT_UI}}>
					<div style={{height: 50, background: '#f1f3f4', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', fontSize: 22, color: '#555'}}>
						<Icon n="shield" s={20} c="#2e7d32" />
						nexbankapi.com/nexbank/
					</div>
					<div style={{padding: '36px 44px 44px'}}>
						<div style={{fontSize: 40, fontWeight: 700, color: '#1a1a1a', marginBottom: 26}}>银企通相比其他厂商的直联有什么不同？</div>
						<div style={{fontSize: 36, lineHeight: 1.75, color: '#333'}}>
							市面的银企直联厂商往往是通过传统的前置机或专线 (Host-to-Host) 模式开通。
							<Marker start={a} dur={12}>
								实施周期长
							</Marker>
							，
							<Marker start={b} dur={14}>
								实施价格及银行收费昂贵
							</Marker>
							，
							<Marker start={b + 16} dur={10}>
								运维要求高
							</Marker>
							，并
							<Marker start={b + 30} dur={10}>
								只支持单一业务系统
							</Marker>
							。
						</div>
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', opacity: f >= no ? 1 : 0, transform: `rotate(-8deg) scale(${2.2 - 1.2 * stamp})`}}>
				<div style={{border: `10px solid ${C.red}`, color: C.red, fontSize: 110, fontWeight: 700, fontFamily: FONT_UI, padding: '4px 40px', borderRadius: 18, background: 'rgba(255,255,255,.88)'}}>干脆不做了</div>
			</div>
			<Sfx at={no} s="stamp" v={0.8} />
		</Paper>
	);
};

export const Pain: React.FC = () => {
	const {L, E, D} = useScene();
	const s1 = E(1) - L(1);
	const at = [0, 0.27, 0.52, 0.76].map((p) => Math.round(p * s1));
	const s3 = E(3) - L(3);
	return (
		<>
			<Sequence durationInFrames={L(1)}>
				<PartBanks />
			</Sequence>
			<Sequence from={L(1)} durationInFrames={L(2) - L(1)}>
				<PartSteps at={at} />
			</Sequence>
			<Sequence from={L(2)} durationInFrames={L(3) - L(2)}>
				<PartTangle dur={L(3) - L(2)} />
			</Sequence>
			<Sequence from={L(3)} durationInFrames={D - L(3) + 12}>
				<PartQuote a={2} b={Math.round(s3 * 0.2)} no={Math.round(s3 * 0.72)} />
			</Sequence>
		</>
	);
};
