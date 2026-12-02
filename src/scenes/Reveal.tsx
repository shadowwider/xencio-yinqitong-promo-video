import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT_MONO, FONT_UI, Icon, Marker, Paper, Pop, Sfx, Typed, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankLogo, BrandLogo, bank} from '../brand';

/** 官方 logo。s=1 时宽 820px；light=浅底用彩色版，否则白色版 */
export const Logo: React.FC<{s?: number; light?: boolean}> = ({s = 1, light}) => <BrandLogo w={820 * s} white={!light} />;

export const MODELS = ['GPT', 'Claude', 'Gemini', 'DeepSeek', 'Qwen', 'Kimi'];
export const BANKS = ['工商银行', '建设银行', '招商银行', '中国银行', '平安银行', ''];

export const Reveal: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const logoAt = L(0) + Math.round((E(0) - L(0)) * 0.78);
	const logo = useSpring(logoAt, {damping: 12, stiffness: 160});
	const diagram = lerp(f, L(1) - 6, L(1) + 10, 0, 1);
	const m = lerp(f, L(2) + 4, L(2) + 24, 0, 1); // 中转站 -> 银企通
	const spec = useSpring(L(3) + 10);
	const all = lerp(f, L(4), L(4) + 30, 0, 1);
	const logoOut = lerp(f, L(1) - 8, L(1) + 6, 1, 0);

	// 布局
	const top = {x: 540, y: 400};
	const hub = {x: 540, y: 720};
	const chip = (i: number) => ({x: 200 + (i % 3) * 340, y: 1010 + Math.floor(i / 3) * 150});

	return (
		<Paper dark>
			{/* A：更聪明的办法 + Logo */}
			{logoOut > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: logoOut}}>
					<div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontSize: 64, fontWeight: 700, color: '#bbb', opacity: lerp(f, logoAt - 4, logoAt + 6, 1, 0.5)}}>
						<Typed text="有个更聪明的办法" start={L(0) + 18} cps={9} caretColor={C.green} />
					</div>
					<div style={{position: 'absolute', top: 700, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: logo, transform: `scale(${1.6 - 0.6 * logo})`, filter: `drop-shadow(0 0 ${60 * logo}px rgba(140,90,255,.55))`}}>
						<Logo s={1} />
					</div>
				</div>
			)}
			<Sfx at={logoAt - 46} s="riser" v={0.35} />
			<Sfx at={logoAt} s="impact" v={0.8} />

			{/* B/C：中转站 -> 银企通 */}
			{diagram > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: diagram * lerp(f, L(4) - 6, L(4) + 4, 1, 0.06)}}>
					<div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_UI, fontSize: 40, fontWeight: 700, color: '#9a9a9a'}}>
						<span style={{opacity: 1 - m}}>大模型的 API 中转站</span>
					</div>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<line x1={top.x} y1={top.y + 60} x2={hub.x} y2={hub.y - 90} stroke={C.green} strokeWidth={8} strokeDasharray="14 12" strokeDashoffset={-f * 2} />
						{Array.from({length: 6}, (_, i) => {
							const c = chip(i);
							const p = lerp(f, L(1) + 10 + i * 4, L(1) + 30 + i * 4, 0, 1);
							return <path key={i} d={`M${hub.x},${hub.y + 90} C${hub.x},${hub.y + 200} ${c.x},${c.y - 160} ${c.x},${c.y - 45}`} fill="none" stroke={m > 0.5 ? C.green : '#5c6bff'} strokeOpacity={0.4 + 0.6 * all} strokeWidth={4} strokeDasharray="700" strokeDashoffset={700 * (1 - p)} />;
						})}
					</svg>
					{/* 顶部：一个 Key -> 你的系统 */}
					<div style={{position: 'absolute', left: top.x - 300, top: top.y - 60, width: 600, height: 120, borderRadius: 60, background: '#1b1e1c', border: `2px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontFamily: FONT_UI, fontSize: 40, fontWeight: 700, color: '#fff'}}>
						<div style={{position: 'absolute', opacity: 1 - m, display: 'flex', alignItems: 'center', gap: 16}}>
							<Icon n="key" s={44} c={C.green} />
							<span style={{fontFamily: FONT_MONO}}>sk-••••••••</span>
						</div>
						<div style={{position: 'absolute', opacity: m, display: 'flex', alignItems: 'center', gap: 16}}>
							<Icon n="term" s={44} c={C.green} />
							你的系统 · 一套 API
						</div>
					</div>
					{/* 中间：中转站 -> 银企通 */}
					<div style={{position: 'absolute', left: hub.x - 230, top: hub.y - 90, width: 460, height: 180, borderRadius: 36, background: m > 0.5 ? C.green : '#5c6bff', display: 'grid', placeItems: 'center', fontFamily: FONT_UI, fontWeight: 700, color: m > 0.5 ? '#062b17' : '#fff', boxShadow: `0 0 80px ${m > 0.5 ? 'rgba(22,217,122,.5)' : 'rgba(92,107,255,.5)'}`, transform: `scale(${1 + 0.12 * Math.sin(Math.PI * m)})`}}>
						<div style={{fontSize: 60, opacity: Math.abs(m - 0.5) * 2}}>{m > 0.5 ? '银企通' : 'API 中转站'}</div>
					</div>
					{/* 底部：模型 -> 银行 */}
					{Array.from({length: 6}, (_, i) => {
						const c = chip(i);
						const lit = lerp(f, L(4) + i * 4, L(4) + i * 4 + 8, 0, 1);
						return (
							<Pop key={i} at={L(1) + 14 + i * 4} style={{position: 'absolute', left: c.x - 150, top: c.y - 45}}>
								<div
									style={{
										width: 300,
										height: 90,
										borderRadius: 18,
										background: lit > 0 ? `rgba(22,217,122,${0.15 + 0.2 * lit})` : '#1b1e1c',
										border: `2px solid ${m > 0.5 ? C.green : '#5c6bff'}`,
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										gap: 12,
										fontFamily: FONT_UI,
										fontSize: 34,
										fontWeight: 700,
										color: '#fff',
									}}
								>
									<span style={{position: 'absolute', opacity: 1 - m, fontFamily: `'Segoe UI Web', ${FONT_UI}`}}>{MODELS[i]}</span>
									<span style={{position: 'absolute', opacity: m, display: 'flex', alignItems: 'center', gap: 10}}>
										{BANKS[i] ? (
											<>
												<BankLogo code={bank(BANKS[i]).code} s={44} style={{background: '#fff', borderRadius: 10, padding: 4}} />
												{BANKS[i]}
											</>
										) : (
											<>等 15 家银行</>
										)}
									</span>
								</div>
							</Pop>
						);
					})}
					{/* 文档里的统一接口规范 */}
					{f >= L(3) + 10 && (
						<div style={{position: 'absolute', left: 90, right: 90, top: 1180 + 150, opacity: spec * lerp(f, L(4) - 4, L(4) + 6, 1, 0), transform: `translateY(${(1 - spec) * 40}px)`}}>
							<div style={{background: '#121413', border: '1px solid #2b302d', borderRadius: 18, padding: '20px 26px', fontFamily: FONT_MONO, fontSize: 26, color: '#ddd', lineHeight: 1.6}}>
								<div>
									<span style={{color: '#062b17', background: C.green, padding: '0 10px', borderRadius: 6, fontWeight: 700}}>POST</span> api/v2/{'{接口路径}'}
								</div>
								<div style={{color: '#8b949e'}}>x-app-id · x-app-secret · timestamp</div>
							</div>
						</div>
					)}
				</div>
			)}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Sfx key={i} at={L(1) + 14 + i * 4} s="pop" v={0.15} />
			))}
			<Sfx at={L(2) + 4} s="whoosh" v={0.4} />

			{/* D：接一次，所有银行都通了 */}
			{f >= L(4) && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700}}>
					<Pop at={L(4)}>
						<div style={{fontSize: 96, color: '#fff'}}>接一次</div>
						<div style={{fontSize: 96, color: '#062b17', marginTop: 10}}>
							<Marker start={L(4) + 10} dur={12} color={C.green}>
								15 家银行全通了
							</Marker>
						</div>
					</Pop>
					<div style={{marginTop: 56, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, padding: '0 90px'}}>
						{BANKS15.map((b, i) => (
							<div key={b.code} style={{opacity: lerp(f, L(4) + 14 + i * 2, L(4) + 20 + i * 2, 0, 1), background: '#fff', borderRadius: 14, padding: 7}}>
								<BankLogo code={b.code} s={62} />
							</div>
						))}
					</div>
					<div style={{marginTop: 30, fontSize: 30, color: '#aaa', fontWeight: 400, opacity: lerp(f, L(4) + 40, L(4) + 52, 0, 1)}}>
						云直联 · 网银线上签约 · 无需前置机
					</div>
				</div>
			)}
			<Sfx at={L(4)} s="ding" v={0.45} />
			{void D}
		</Paper>
	);
};
