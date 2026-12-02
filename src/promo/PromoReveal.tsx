import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {C, FONT_MONO, FONT_UI, Marker, Paper, Pop, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankLogo, BrandLogo, bank} from '../brand';

/**
 * reveal：「现在，有了 银企通。」→「各家银行，它统一接好；」→「你只接一套 API，15 家主流银行全通。」
 * R0：红章「接不进来」碎裂 → 银企通 logo 砸下 + 标语（停顿 0.8s 有扫光）
 * R1：三家银行格式各异的流水卡 → 汇入中枢 → 输出一张统一 JSON
 * R2：接口 pill + 计数器 15 次对接 → 1 次对接 → 15 家 logo 墙逐个点亮
 * 所有时间挂在 L()/E()/D 上；词内位置按旁白能量包络取比例。
 */

const SEGOE = `'Segoe UI Web', ${FONT_UI}`;

// ---------- R0：红章碎裂 ----------
const STAMP_W = 640;
const STAMP_H = 250;
// 以 (48,55) 为碎裂中心的扇形碎片（百分比坐标）
const RING: [number, number][] = [
	[0, 0], [34, 0], [68, 0], [100, 0], [100, 46], [100, 100], [62, 100], [26, 100], [0, 100], [0, 48],
];
const CC: [number, number] = [48, 55];
const SHARDS = RING.map((p, i) => {
	const q = RING[(i + 1) % RING.length];
	const cx = (p[0] + q[0] + CC[0]) / 3;
	const cy = (p[1] + q[1] + CC[1]) / 3;
	const dx = cx - CC[0];
	const dy = cy - CC[1];
	const len = Math.hypot(dx, dy) || 1;
	return {poly: `polygon(${CC[0]}% ${CC[1]}%, ${p[0]}% ${p[1]}%, ${q[0]}% ${q[1]}%)`, vx: (dx / len) * (9 + (i % 3) * 3), vy: (dy / len) * 8 - 4, rot: (i % 2 ? 1 : -1) * (4 + (i % 4) * 3)};
});

const StampFace: React.FC = () => (
	<div
		style={{
			width: STAMP_W,
			height: STAMP_H,
			border: `12px solid ${C.red}`,
			borderRadius: 24,
			display: 'grid',
			placeItems: 'center',
			fontFamily: FONT_UI,
			fontWeight: 700,
			fontSize: 138,
			color: C.red,
			letterSpacing: 8,
			background: 'rgba(229,72,77,.04)',
		}}
	>
		接不进来
	</div>
);

const Shatter: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const crack = lerp(f, at - 5, at, 0, 1);
	const t = Math.max(0, f - at);
	if (t > 34) return null;
	return (
		<div style={{position: 'absolute', left: 540 - STAMP_W / 2, top: 820 - STAMP_H / 2, width: STAMP_W, height: STAMP_H, transform: 'rotate(-8deg)'}}>
			{SHARDS.map((s, i) => {
				const x = s.vx * t * (1 + i * 0.04);
				const y = s.vy * t + 0.9 * t * t;
				const o = lerp(f, at + 10, at + 30, 1, 0);
				return (
					<div key={i} style={{position: 'absolute', inset: 0, clipPath: s.poly, opacity: o, transform: `translate(${x}px, ${y}px) rotate(${s.rot * t}deg) scale(${1 - t * 0.008})`}}>
						<StampFace />
					</div>
				);
			})}
			{/* 裂纹 */}
			{t === 0 && (
				<svg width={STAMP_W} height={STAMP_H} viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, opacity: crack}}>
					{RING.map((p, i) => (
						<line key={i} x1={CC[0]} y1={CC[1]} x2={CC[0] + (p[0] - CC[0]) * crack} y2={CC[1] + (p[1] - CC[1]) * crack} stroke={C.paper} strokeWidth={5} vectorEffect="non-scaling-stroke" />
					))}
				</svg>
			)}
		</div>
	);
};

// ---------- R1：格式各异的三家流水 ----------
const MESSY = [
	{name: '工商银行', lines: ['2026/11/28', '-12,800.00'], tilt: -3},
	{name: '招商银行', lines: ['20261128', '支出 12800'], tilt: 2},
	{name: '建设银行', lines: ['28-11-2026', '12800.00 借'], tilt: -1.5},
];
const JSON_LINES: [string, string, string][] = [
	['bookingDate', '"2026-11-28"', '#0a7d45'],
	['amount', '-12800.00', '#1663d6'],
	['counterparty', '"华东物流有限公司"', '#0a7d45'],
];

const MessyCard: React.FC<{i: number}> = ({i}) => {
	const m = MESSY[i];
	return (
		<div style={{width: 300, borderRadius: 22, background: '#fff', boxShadow: '0 14px 34px rgba(0,0,0,.10), 0 0 0 1px rgba(0,0,0,.05)', padding: '20px 22px', fontFamily: FONT_UI}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, color: C.ink}}>
				<BankLogo code={bank(m.name).code} s={42} />
				{m.name}
			</div>
			<div style={{marginTop: 14, borderTop: '2px dashed #ddd', paddingTop: 12, fontFamily: FONT_MONO, fontSize: 30, lineHeight: 1.45, color: '#555'}}>
				{m.lines.map((l, k) => (
					<div key={k} style={{color: k === 0 ? '#555' : C.red}}>{l}</div>
				))}
			</div>
		</div>
	);
};

// ---------- 组件主体 ----------
export const PromoReveal: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const at = (i: number, p: number) => L(i) + Math.round((E(i) - L(i)) * p);

	// R0 节拍
	const crackAt = 7;
	const logoAt = at(0, 0.7); // “银企通”
	const slam = useSpring(logoAt, {damping: 11, stiffness: 190, mass: 0.9});
	const tagAt = logoAt + 12;
	const shake = f >= logoAt && f < logoAt + 10 ? Math.sin((f - logoAt) * 2.6) * (10 - (f - logoAt)) * 1.6 : 0;
	const ring = lerp(f, logoAt, logoAt + 22, 0, 1);

	// R0 -> R1：logo 缩进中枢
	const toHub = lerp(f, L(1) - 10, L(1) + 6, 0, 1, easeInOut);
	const logoCY = 780 + (690 - 780) * toHub;
	const logoW = 780 + (330 - 780) * toHub;
	const hubBox = lerp(f, L(1) - 2, L(1) + 10, 0, 1);

	// R1 节拍
	const cardsAt = L(1);
	const flyAt = at(1, 0.66); // “统一接好”
	const hubPulse = lerp(f, flyAt + 10, flyAt + 22, 0, 1);
	const jsonAt = flyAt + 12;
	const r1Out = lerp(f, L(2), L(2) + 10, 1, 0, easeInOut);

	// R2 节拍
	const r2In = L(2) + 4;
	const rollAt = at(2, 0.19); // “一套 API”
	const wallAt = at(2, 0.5); // “15 家主流银行”
	const allAt = at(2, 0.87); // “全通”
	const roll = lerp(f, rollAt, rollAt + 14, 0, 1, easeInOut);

	const shine = lerp(f, E(0) + 2, E(0) + 26, -0.4, 1.4, easeInOut);

	return (
		<Paper>
			{/* ======== R0 / R1 共用：logo → 中枢 ======== */}
			{r1Out > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: r1Out, transform: `translateY(${(1 - r1Out) * -60}px)`}}>
					{/* 冲击波 */}
					{ring > 0 && ring < 1 && (
						<div style={{position: 'absolute', left: 540 - 500, top: 780 - 500, width: 1000, height: 1000, borderRadius: '50%', border: `${10 * (1 - ring)}px solid ${C.green}`, opacity: 0.6 * (1 - ring), transform: `scale(${0.3 + 0.9 * ring})`}} />
					)}
					{/* R1 连线 */}
					{f >= cardsAt && (
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							{MESSY.map((_, i) => {
								const x = 195 + i * 345;
								const p = lerp(f, cardsAt + 8 + i * 3, cardsAt + 24 + i * 3, 0, 1);
								return <path key={i} d={`M${x},505 C${x},590 540,560 540,600`} fill="none" stroke="#b9bcb7" strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-f * 1.5} opacity={p} />;
							})}
							<line x1={540} y1={780} x2={540} y2={780 + 100 * lerp(f, jsonAt - 4, jsonAt + 6, 0, 1)} stroke={C.green} strokeWidth={6} strokeDasharray="12 10" strokeDashoffset={-f * 2} />
						</svg>
					)}
					{/* 中枢底板 */}
					{hubBox > 0 && (
						<div
							style={{
								position: 'absolute',
								left: 540 - 230,
								top: 690 - 85,
								width: 460,
								height: 170,
								borderRadius: 34,
								background: '#fff',
								opacity: hubBox,
								boxShadow: `0 0 0 ${4 + 6 * Math.sin(Math.PI * hubPulse)}px ${C.green}, 0 20px ${50 + 60 * Math.sin(Math.PI * hubPulse)}px rgba(22,217,122,.35)`,
								transform: `scale(${(0.9 + 0.1 * hubBox) * (1 + 0.06 * Math.sin(Math.PI * hubPulse))})`,
							}}
						/>
					)}
					{/* logo */}
					{slam > 0.01 && (
						<div
							style={{
								position: 'absolute',
								left: 540 - logoW / 2 + shake,
								top: logoCY - (logoW * 195) / 800 / 2 + shake * 0.4,
								width: logoW,
								opacity: Math.min(1, slam * 1.6),
								transform: `scale(${(2.3 - 1.3 * slam) * (1 + 0.06 * Math.sin(Math.PI * hubPulse))})`,
								filter: `drop-shadow(0 ${18 * (1 - toHub)}px ${40 * (1 - toHub)}px rgba(0,0,0,.14))`,
							}}
						>
							<BrandLogo w={logoW} />
							{/* 停顿时的扫光 */}
							{shine > -0.4 && shine < 1.4 && (
								<div
									style={{
										position: 'absolute',
										inset: 0,
										WebkitMaskImage: `url(${staticFile('logo.png')})`,
										WebkitMaskSize: '100% 100%',
										background: `linear-gradient(105deg, transparent ${(shine - 0.15) * 100}%, rgba(255,255,255,.85) ${shine * 100}%, transparent ${(shine + 0.15) * 100}%)`,
									}}
								/>
							)}
						</div>
					)}
					{/* 标语 */}
					{f >= tagAt && toHub < 1 && (
						<div style={{position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', opacity: 1 - toHub}}>
							<Pop at={tagAt} y={24}>
								<div style={{display: 'inline-block', fontFamily: FONT_UI, fontSize: 64, fontWeight: 700, color: C.ink}}>
									银行流水的
									<Marker start={tagAt + 8} dur={12}>
										统一 API
									</Marker>
								</div>
							</Pop>
						</div>
					)}

					{/* ======== R1：三家格式 → 统一 JSON ======== */}
					{MESSY.map((_, i) => {
						const x = 45 + i * 345;
						const fly = lerp(f, flyAt + i * 3, flyAt + 12 + i * 3, 0, 1, easeInOut);
						const ghostX = (540 - (x + 150)) * fly;
						const ghostY = (690 - 400) * fly;
						return (
							<React.Fragment key={i}>
								<Pop at={cardsAt + i * 4} from={0.7} y={50} style={{position: 'absolute', left: x, top: 290, transform: `rotate(${MESSY[i].tilt}deg)`}}>
									<div style={{opacity: 1 - 0.45 * lerp(f, flyAt + 10, flyAt + 20, 0, 1)}}>
										<MessyCard i={i} />
									</div>
								</Pop>
								{fly > 0 && fly < 1 && (
									<div style={{position: 'absolute', left: x, top: 290, opacity: 1 - fly * 0.7, transform: `translate(${ghostX}px, ${ghostY}px) scale(${1 - 0.8 * fly}) rotate(${MESSY[i].tilt * (1 - fly)}deg)`}}>
										<MessyCard i={i} />
									</div>
								)}
							</React.Fragment>
						);
					})}
					{f >= jsonAt - 2 && (
						<Pop at={jsonAt} from={0.6} y={-80} style={{position: 'absolute', left: 110, top: 880, width: 860}}>
							<div style={{borderRadius: 28, background: '#fff', boxShadow: `0 0 0 4px ${C.green}, 0 24px 60px rgba(22,217,122,.22)`, overflow: 'hidden'}}>
								<div style={{background: C.ink, color: C.marker, fontFamily: FONT_UI, fontWeight: 700, fontSize: 30, padding: '14px 28px', display: 'flex', justifyContent: 'space-between'}}>
									<span>统一格式</span>
									<span style={{fontFamily: FONT_MONO, color: '#9aa', fontWeight: 400}}>JSON</span>
								</div>
								<div style={{padding: '22px 34px 26px', fontFamily: FONT_MONO, fontSize: 36, lineHeight: 1.6, color: C.ink}}>
									<div style={{color: '#888'}}>{'{'}</div>
									{JSON_LINES.map(([k, v, c], j) => (
										<div key={k} style={{paddingLeft: 40, opacity: lerp(f, jsonAt + 4 + j * 4, jsonAt + 10 + j * 4, 0, 1), transform: `translateX(${lerp(f, jsonAt + 4 + j * 4, jsonAt + 12 + j * 4, -24, 0)}px)`}}>
											<span style={{color: '#7a3fbf'}}>"{k}"</span>: <span style={{color: c}}>{v}</span>
											{j < JSON_LINES.length - 1 ? ',' : ''}
										</div>
									))}
									<div style={{color: '#888'}}>{'}'}</div>
								</div>
							</div>
						</Pop>
					)}
				</div>
			)}

			{/* R0 红章碎裂（在最上层） */}
			<Shatter at={crackAt} />

			{/* ======== R2：一套 API → 15 家全通 ======== */}
			{f >= r2In && (
				<div style={{position: 'absolute', inset: 0}}>
					{/* 接口 pill */}
					<Pop at={r2In} y={-30} style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.ink, borderRadius: 50, padding: '16px 30px', fontFamily: FONT_MONO, fontSize: 32, color: '#e8e8e8', boxShadow: '0 14px 34px rgba(0,0,0,.18)'}}>
							<span style={{background: C.green, color: '#062b17', fontWeight: 700, borderRadius: 10, padding: '2px 12px'}}>POST</span>
							go.nexbankapi.com/api/v2/bs/list
						</div>
					</Pop>
					{/* 计数器：15 次对接 → 1 次对接 */}
					<Pop at={r2In + 4} style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'baseline', fontFamily: FONT_UI, fontWeight: 700, color: C.ink}}>
						<div style={{position: 'relative', height: 200, width: 220, overflow: 'hidden', fontFamily: SEGOE, fontSize: 190, lineHeight: '200px', textAlign: 'right'}}>
							<div style={{position: 'absolute', right: 0, top: -200 * roll, filter: roll > 0 && roll < 1 ? `blur(${Math.sin(Math.PI * roll) * 5}px)` : undefined}}>
								<div style={{color: '#9c9f9a', textDecoration: roll > 0 ? 'line-through' : undefined}}>15</div>
								<div style={{color: '#0a7d45'}}>1</div>
							</div>
						</div>
						<div style={{fontSize: 96, marginLeft: 18}}>
							<Marker start={rollAt + 12} dur={10}>
								次对接
							</Marker>
						</div>
					</Pop>
					{/* 15 家 logo 墙 */}
					<div style={{position: 'absolute', top: 650, left: 64, width: 952, display: 'grid', gridTemplateColumns: 'repeat(5, 176px)', gap: 18}}>
						{BANKS15.map((b, i) => {
							const appear = springish(f, wallAt + i);
							const litAt = allAt - 4 + i * 1.2;
							const lit = lerp(f, litAt, litAt + 5, 0, 1);
							return (
								<div
									key={b.code}
									style={{
										height: 172,
										borderRadius: 24,
										background: '#fff',
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										justifyContent: 'center',
										gap: 10,
										opacity: appear * (0.45 + 0.55 * lit),
										transform: `translateY(${(1 - appear) * 30}px) scale(${0.92 + 0.08 * appear + 0.08 * Math.sin(Math.PI * lit)})`,
										boxShadow: lit > 0 ? `0 0 0 ${3 * lit}px ${C.green}, 0 12px 30px rgba(22,217,122,${0.25 * lit})` : '0 8px 20px rgba(0,0,0,.06)',
									}}
								>
									<BankLogo code={b.code} s={84} style={{filter: `grayscale(${1 - lit})`}} />
									<div style={{fontFamily: FONT_UI, fontSize: 26, fontWeight: 700, color: lit > 0.5 ? C.ink : '#999'}}>{b.name}</div>
								</div>
							);
						})}
					</div>
					{/* 云直联 chip */}
					<Pop at={wallAt + 14} style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
						<div style={{background: C.ink, color: C.marker, borderRadius: 40, padding: '12px 34px', fontFamily: FONT_UI, fontWeight: 700, fontSize: 34}}>云直联 · 网银线上签约 · 无需前置机</div>
					</Pop>
					{/* 你的系统 */}
					<div style={{position: 'absolute', top: 1352, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontFamily: FONT_UI}}>
						<div style={{fontSize: 28, color: C.sub, fontWeight: 700, opacity: lerp(f, wallAt + 22, wallAt + 30, 0, 1)}}>你的系统</div>
						{['CRM', 'ERP', 'OA', 'TMS'].map((s, i) => (
							<Pop key={s} at={wallAt + 24 + i * 3} from={0.6}>
								<div style={{background: '#fff', border: `2px solid ${C.ink}`, borderRadius: 12, padding: '4px 18px', fontFamily: SEGOE, fontWeight: 700, fontSize: 28, color: C.ink}}>{s}</div>
							</Pop>
						))}
					</div>
				</div>
			)}

			{/* ======== 音效 ======== */}
			<Sfx at={crackAt} s="stamp" v={0.35} />
			<Sfx at={crackAt + 1} s="swish" v={0.4} />
			<Sfx at={logoAt - 40} s="riser" v={0.3} />
			<Sfx at={logoAt} s="impact" v={0.8} />
			<Sfx at={tagAt} s="pop" v={0.3} />
			<Sfx at={E(0) + 4} s="swish" v={0.2} />
			{[0, 1, 2].map((i) => (
				<Sfx key={i} at={cardsAt + i * 4} s="pop" v={0.22} />
			))}
			<Sfx at={flyAt} s="whoosh" v={0.4} />
			<Sfx at={jsonAt} s="ding" v={0.4} />
			<Sfx at={r2In} s="click" v={0.4} />
			<Sfx at={rollAt} s="swish" v={0.45} />
			<Sfx at={rollAt + 12} s="pop" v={0.35} />
			{[0, 5, 10].map((k) => (
				<Sfx key={k} at={Math.round(allAt - 4 + k * 1.2)} s="pop" v={0.18} />
			))}
			<Sfx at={allAt + 6} s="ding" v={0.5} />
			{void D}
		</Paper>
	);
};

/** 非 hook 版的弹性出场（循环里不能用 useSpring） */
const springish = (f: number, at: number) => {
	const t = Math.max(0, f - at);
	if (t <= 0) return 0;
	return Math.min(1, 1 - Math.exp(-t / 3.2) * Math.cos(t * 0.45));
};
