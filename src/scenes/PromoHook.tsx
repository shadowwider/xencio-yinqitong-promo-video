import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT_UI, Icon, Paper, Sfx, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankLogo, BrandLogo} from '../brand';

/**
 * 营销短版开场钩子（约 3 秒）：第 0 帧就把答案摆出来（静音自动播放也看得懂，可直接当封面），
 * 旁白同时抛问题；后半句盖章「页面现成 · 接上就用」。
 */
export const PromoCover: React.FC<{strike: number; stamp: number; still?: boolean}> = ({strike, stamp, still}) => {
	const f = useCurrentFrame();
	const t = still ? 0 : f;
	const st = useSpring(stamp, {damping: 11, stiffness: 220});
	return (
		<Paper dark>
			<div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center'}}>
				<BrandLogo white w={440} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 450, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, transform: `scale(${1 + t * 0.0012})`}}>
				<div style={{fontSize: 54, color: '#a9aea9'}}>做 ERP / SaaS 的老板看过来</div>
				<div style={{fontSize: 128, color: '#fff', marginTop: 10, letterSpacing: 4, textShadow: '0 0 60px rgba(22,217,122,.35)'}}>你的系统</div>
				<div style={{fontSize: 128, color: '#fff', letterSpacing: 4, textShadow: '0 0 60px rgba(22,217,122,.35)'}}>直连银行流水</div>
				<div style={{marginTop: 22, display: 'inline-block', fontSize: 74, color: '#062b17', background: C.marker, padding: '6px 28px', borderRadius: 10}}>一套 API · 15 家银行全通</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 990, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, padding: '0 248px'}}>
				{BANKS15.map((b, i) => {
					const glow = still ? 0 : Math.max(0, Math.sin((f - i * 3) / 6)) * (f < 60 ? 1 : 0);
					return (
						<div key={b.code} style={{width: 104, height: 104, borderRadius: 24, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: `0 0 ${30 * glow}px rgba(60,245,154,${0.8 * glow})`, transform: `scale(${1 + 0.06 * glow})`}}>
							<BankLogo code={b.code} s={70} />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1362, display: 'flex', justifyContent: 'center', gap: 22, fontFamily: FONT_UI, fontSize: 38, fontWeight: 700}}>
				{['电脑签约页', '手机签约页', 'Codex 直接接'].map((s) => (
					<div key={s} style={{display: 'flex', alignItems: 'center', gap: 8, color: '#e8e8e8', background: 'rgba(255,255,255,.08)', border: '2px solid rgba(60,245,154,.45)', borderRadius: 14, padding: '8px 18px'}}>
						<Icon n="check" s={34} c={C.green} w={3} />
						{s}
					</div>
				))}
			</div>
			{!still && (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: f >= stamp ? 1 : 0, transform: `rotate(-6deg) scale(${2.2 - 1.2 * st})`, zIndex: 5}}>
						<div style={{border: `9px solid ${C.green}`, color: C.green, fontSize: 84, fontWeight: 700, fontFamily: FONT_UI, padding: '2px 34px', borderRadius: 16, background: 'rgba(20,20,20,.92)'}}>页面现成 · 接上就用</div>
					</div>
					<Sfx at={0} s="impact" v={0.7} />
					<Sfx at={strike} s="whoosh" v={0.35} />
					<Sfx at={stamp} s="stamp" v={0.8} />
				</>
			)}
		</Paper>
	);
};

export const PromoHook: React.FC = () => {
	const {L, E} = useScene();
	const s = E(0) - L(0);
	return <PromoCover strike={L(0) + Math.round(s * 0.45)} stamp={L(0) + Math.round(s * 0.75)} />;
};
