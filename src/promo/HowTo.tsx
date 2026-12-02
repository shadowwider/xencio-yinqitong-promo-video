import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_MONO, FONT_UI, Icon, Marker, Paper, Pop, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {BrandLogo} from '../brand';
import {BTN, CODE, DocsPage, ED_H, ED_W, Editor, MAIN_X, OUT, SEGOE, TITLE_H, BAR_H, WIN_H, WIN_W} from './DevScene';

/**
 * 教程短版（PromoHowTo）：「三步，把银行流水接进你的 ERP」
 * hook → step1 复制写好的提示词 → step2 粘贴给 AI 编程助手 → step3 客户授权、流水进系统（ReadyScene）→ cta
 */

// ================= hook =================
const STEPS = ['复制提示词', '粘贴给 Codex', '客户授权'];

/** 首页 / 封面：标签「只需 3 步」→ 两行大标题 → 1-2-3 步骤轨道（第 0 帧就是完整封面） */
export const HowToCover: React.FC<{stepAt?: number; still?: boolean}> = ({stepAt = 0, still}) => {
	const frame = useCurrentFrame();
	const f = still ? 9999 : frame;
	const t = still ? 0 : frame;
	const gap = 7;
	const fill = (i: number) => (still ? 1 : lerp(f, stepAt + i * gap, stepAt + i * gap + 6, 0, 1));
	const track = still ? 1 : lerp(f, stepAt, stepAt + gap * 2 + 6, 0, 1, easeInOut);
	const CX = [210, 540, 870];
	return (
		<Paper dark>
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
				<BrandLogo white w={360} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, transform: `scale(${1 + t * 0.0008})`}}>
				<div style={{display: 'inline-flex', alignItems: 'center', gap: 22, fontSize: 44, color: C.marker, letterSpacing: 6}}>
					<span style={{width: 70, height: 3, background: 'rgba(60,245,154,.6)'}} />
					接入教程 · 只需 3 步
					<span style={{width: 70, height: 3, background: 'rgba(60,245,154,.6)'}} />
				</div>
				<div style={{fontSize: 132, color: '#fff', marginTop: 34, letterSpacing: 4, lineHeight: 1.22}}>
					把银行流水
					<br />
					接进你的 <span style={{color: C.marker}}>ERP</span>
				</div>
			</div>
			{/* 1-2-3 步骤轨道 */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1000, height: 260, fontFamily: FONT_UI}}>
				<div style={{position: 'absolute', left: CX[0], width: CX[2] - CX[0], top: 58, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.14)'}} />
				<div style={{position: 'absolute', left: CX[0], width: (CX[2] - CX[0]) * track, top: 58, height: 6, borderRadius: 3, background: C.marker}} />
				{STEPS.map((s, i) => {
					const p = fill(i);
					return (
						<div key={s} style={{position: 'absolute', left: CX[i] - 150, width: 300, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<div style={{width: 122, height: 122, borderRadius: 61, display: 'grid', placeItems: 'center', background: p > 0.5 ? C.marker : C.dark, boxShadow: `0 0 0 5px ${p > 0.5 ? C.marker : 'rgba(255,255,255,.3)'}, 0 0 ${50 * p}px rgba(60,245,154,${0.45 * p})`, transform: `scale(${1 + 0.18 * Math.sin(Math.PI * p)})`, fontFamily: SEGOE, fontSize: 64, fontWeight: 700, color: p > 0.5 ? '#062b17' : '#fff'}}>
								{i + 1}
							</div>
							<div style={{marginTop: 26, fontSize: 44, fontWeight: 700, color: '#f2f2f2', whiteSpace: 'nowrap'}}>{s}</div>
						</div>
					);
				})}
			</div>
			{!still && <Sfx at={0} s="impact" v={0.6} />}
			{!still && STEPS.map((_, i) => <Sfx key={i} at={stepAt + i * gap} s="pop" v={0.35} />)}
		</Paper>
	);
};

export const HowToHook: React.FC = () => {
	const {L, E} = useScene();
	return <HowToCover stepAt={L(0) + Math.round((E(0) - L(0)) * 0.3)} />;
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
