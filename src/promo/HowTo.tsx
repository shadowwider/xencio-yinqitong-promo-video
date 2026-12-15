import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_MONO, FONT_UI, Icon, Marker, Paper, Pop, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankChip, BrandLogo} from '../brand';
import {BTN, CODE, DocsPage, ED_H, ED_W, Editor, MAIN_X, OUT, SEGOE, TITLE_H, BAR_H, WIN_H, WIN_W} from './DevScene';

/**
 * 教程短版（PromoHowTo）：「15 家主流银行直接连，3 步接进你的 ERP」
 * hook → step1 复制写好的提示词 → step2 粘贴给 AI 编程助手 → step3 客户授权、流水进系统（ReadyScene）→ cta
 */

// ================= hook =================
/**
 * 首页 / 封面：「15 家主流银行 直接连」+ 15 家银行墙 + 「3 步，接进你的 ERP」。
 * 第 0 帧就是完整信息；随后 15 家按旁白逐家点亮打勾，allAt 时全部连通。still = 封面（全部已点亮）。
 */
export const HowToCover: React.FC<{litAt?: number; allAt?: number; still?: boolean}> = ({litAt = 0, allAt = 30, still}) => {
	const frame = useCurrentFrame();
	const f = still ? 9999 : frame;
	const step = (allAt - litAt) / BANKS15.length;
	const at = (i: number) => Math.round(litAt + i * step);
	const done = lerp(f, allAt, allAt + 8, 0, 1);
	const bump = still ? 0 : Math.sin(Math.PI * done);
	const cw = 304;
	const ch = 108;
	const gap = 16;
	const x0 = (1080 - cw * 3 - gap * 2) / 2;
	// 内容放在 Paper 外面，避免暗角把两侧的银行卡片压灰
	return (
		<>
			<Paper dark />
			<div style={{position: 'absolute', left: 0, right: 0, top: 246, display: 'flex', justifyContent: 'center'}}>
				<BrandLogo white w={300} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 338, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap'}}>
				<div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 20}}>
					<span style={{fontFamily: SEGOE, fontSize: 250, lineHeight: 1, letterSpacing: -8, color: C.marker, textShadow: `0 0 ${50 + 50 * bump}px rgba(60,245,154,.45)`, display: 'inline-block', transform: `scale(${1 + 0.07 * bump})`}}>15</span>
					<span style={{fontSize: 118, letterSpacing: 2}}>家主流银行</span>
				</div>
				<div style={{fontSize: 112, lineHeight: 1.2, marginTop: 2, letterSpacing: 4}}>
					流水<span style={{color: '#062b17', background: C.marker, padding: '0 20px', marginLeft: 18, borderRadius: 14}}>直接连</span>
				</div>
			</div>
			{/* 15 家银行墙 */}
			<div style={{position: 'absolute', left: 0, top: 806, fontFamily: FONT_UI}}>
				{BANKS15.map((b, i) => {
					const p = lerp(f, at(i), at(i) + 6, 0, 1);
					const pulse = still ? 0 : Math.sin(Math.PI * p);
					return (
						<div key={b.code} style={{position: 'absolute', left: x0 + (i % 3) * (cw + gap), top: Math.floor(i / 3) * (ch + gap), transform: `scale(${1 + 0.07 * pulse + 0.03 * bump})`}}>
							<BankChip name={b.name} w={cw} h={ch} fs={38} style={{boxShadow: `0 0 0 ${5 * p}px ${C.marker}, 0 0 ${34 * p}px rgba(60,245,154,${0.35 * p})`}} />
							<div style={{position: 'absolute', right: -10, top: -12, width: 42, height: 42, borderRadius: 21, background: C.green, display: 'grid', placeItems: 'center', opacity: p, transform: `scale(${p})`}}>
								<Icon n="check" s={28} c="#062b17" w={3.6} />
							</div>
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1446, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700}}>
				<div style={{fontSize: 70, color: '#fff', letterSpacing: 2}}>
					<span style={{color: C.marker}}>3 步</span>，接进你的 ERP
				</div>
				<div style={{fontSize: 36, color: '#b4bab6', marginTop: 14}}>客户线上签约 3 分钟左右 · 无需前置机</div>
			</div>
			{!still && <Sfx at={0} s="impact" v={0.6} />}
			{!still && BANKS15.map((b, i) => <Sfx key={b.code} at={at(i)} s="pop" v={0.18} />)}
			{!still && <Sfx at={allAt} s="ding" v={0.5} />}
		</>
	);
};

export const HowToHook: React.FC = () => {
	const {L, E} = useScene();
	const s = E(0) - L(0);
	// 「15 家主流银行」时逐家点亮，「全通了」时全部连通
	return <HowToCover litAt={L(0) + Math.round(s * 0.25)} allAt={L(0) + Math.round(s * 0.8)} />;
};

// ================= step1：复制写好的提示词 =================
export const Step1Scene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const s0 = E(0) - L(0);
	const scrollSide = lerp(f, L(0) + 2, L(0) + Math.round(s0 * 0.4), 0, 470, easeInOut);
	const hot = lerp(f, L(0), L(0) + Math.round(s0 * 0.4), 120, 760, easeInOut);
	const pushB = L(0) + Math.round(s0 * 0.45);
	const clickAt = L(0) + Math.round(s0 * 0.78); // 「复制」
	const focus = {x: MAIN_X + 450, y: TITLE_H + BAR_H + 560};
	const keys = [
		{f: 0, x: WIN_W / 2, y: WIN_H / 2, s: 0.86, rx: 6, ry: -5},
		{f: pushB, x: focus.x, y: focus.y, s: 1.24},
		{f: D, x: focus.x, y: focus.y + 10, s: 1.34},
	];
	return (
		<Paper>
			<Camera keys={keys}>
				<DocsPage scroll={scrollSide} hot={hot} clickAt={clickAt} />
				<Cursor
					path={[
						{f: pushB - 10, x: BTN.x + 340, y: BTN.y + 210},
						{f: clickAt - 3, x: BTN.x, y: BTN.y + 6},
					]}
					clicks={[clickAt]}
					scale={1.3}
				/>
			</Camera>
			<Sfx at={clickAt} s="click" v={0.7} />
			<Sfx at={clickAt + 2} s="pop" v={0.35} />
		</Paper>
	);
};
