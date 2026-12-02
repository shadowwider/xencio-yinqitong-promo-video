import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT_UI, FPS, Remap, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {CodexScene} from '../scenes/CodexScene';

/**
 * B 版 dev 场景：直接复用原版 CodexScene，用 Remap 把它的 4 句「假句子」压进本场景两句旁白里。
 *  假 L0 开场镜头 / 假 L1 打提示词（对「文档齐全，自带 AI 接入提示词」）/
 *  假 L2 浏览文档 + 假 L3 写代码、跑 200（对「交给 AI 编程助手…」）。
 * 上面叠：常驻角标「示例：Codex」，末尾大字「10–30 分钟 完成 API 接入」。
 */
export const MixDev: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const sec = (fr: number) => fr / FPS;

	// 假句子（秒，相对本场景开头），全部从真句子时间推出来
	const e0 = sec(E(0));
	const l1 = sec(L(1));
	const e1 = sec(E(1));
	const fake: [number, number][] = [
		[0, 0.4],
		[0.4, e0 - 0.3], // 打字：提示词在第一句里打完
		[e0 - 0.2, l1 + (e1 - l1) * 0.18], // 浏览文档
		[l1 + (e1 - l1) * 0.2, e1 - 0.6], // 写代码 → 200（先落地，再出大字）
	];

	// 角标
	const badge = useSpring(6);
	// 末尾大字：在 200 之后、句尾前出现
	const bigAt = Math.round(L(1) + (E(1) - L(1)) * 0.8);
	const big = useSpring(bigAt, {damping: 14, stiffness: 160});
	const scrim = lerp(f, bigAt - 4, bigAt + 8, 0, 1, easeInOut);
	const mk = lerp(f, bigAt + 8, bigAt + 20, 0, 100, easeInOut);

	return (
		<>
			<Remap lines={fake} dur={D / FPS}>
				<CodexScene />
			</Remap>

			{/* 常驻角标：Codex 只是示例 */}
			<div
				style={{
					position: 'absolute',
					left: 60,
					top: 232,
					opacity: badge,
					transform: `translateY(${(1 - badge) * -16}px)`,
					display: 'flex',
					alignItems: 'center',
					gap: 12,
					fontFamily: FONT_UI,
					fontSize: 26,
					fontWeight: 700,
					background: 'rgba(20,20,20,.86)',
					color: '#fff',
					padding: '9px 18px 9px 12px',
					borderRadius: 999,
					boxShadow: '0 6px 20px rgba(0,0,0,.18)',
				}}
			>
				<span style={{background: C.marker, color: '#062b17', padding: '2px 12px', borderRadius: 999, fontSize: 22}}>示例</span>
				<span>Codex</span>
				<span style={{color: 'rgba(255,255,255,.55)', fontWeight: 400}}>· 也可用 Cursor / Claude Code</span>
			</div>

			{/* 末尾大字 */}
			{f >= bigAt - 4 && (
				<>
					<div style={{position: 'absolute', inset: 0, background: `rgba(13,15,14,${0.78 * scrim})`, backdropFilter: `blur(${6 * scrim}px)`}} />
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 640,
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							fontFamily: FONT_UI,
							opacity: Math.min(1, big * 1.4),
							transform: `translateY(${(1 - big) * 40}px) scale(${0.86 + 0.14 * big})`,
						}}
					>
						<div style={{display: 'flex', alignItems: 'baseline', gap: 18, color: '#fff', fontWeight: 700}}>
							<span style={{fontFamily: `'Segoe UI Web', ${FONT_UI}`, fontSize: 190, letterSpacing: -4, color: C.marker, textShadow: '0 10px 60px rgba(22,217,122,.45)'}}>10–30</span>
							<span style={{fontSize: 92}}>分钟</span>
						</div>
						<div style={{marginTop: 20, fontSize: 84, fontWeight: 700, color: '#fff', position: 'relative', padding: '0 20px'}}>
							<div style={{position: 'absolute', left: 0, bottom: 4, height: 30, width: `${mk}%`, background: C.marker, opacity: 0.85, borderRadius: 4}} />
							<span style={{position: 'relative'}}>完成 API 接入</span>
						</div>
					</div>
					<Sfx at={bigAt} s="stamp" v={0.5} />
				</>
			)}
		</>
	);
};
