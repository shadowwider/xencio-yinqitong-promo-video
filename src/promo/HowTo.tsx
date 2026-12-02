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
const STEPS = ['复制写好的提示词', '粘贴给 AI 编程助手', '客户授权，流水进系统'];

export const HowToCover: React.FC<{pillsAt?: number; still?: boolean}> = ({pillsAt = 9999, still}) => {
	const f = useCurrentFrame();
	const t = still ? 0 : f;
	return (
		<Paper dark>
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 26px', borderRadius: 40, border: '2px solid rgba(255,255,255,.18)'}}>
					<BrandLogo white w={210} />
					<span style={{fontFamily: FONT_UI, fontSize: 32, color: '#cfd3cf', fontWeight: 700, letterSpacing: 2}}>接入教程</span>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, transform: `scale(${1 + t * 0.0009})`}}>
				<div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10, color: C.marker}}>
					<span style={{fontFamily: SEGOE, fontSize: 330, lineHeight: 1, letterSpacing: -6, textShadow: '0 0 80px rgba(60,245,154,.35)'}}>3</span>
					<span style={{fontSize: 150}}>步</span>
				</div>
				<div style={{fontSize: 104, color: '#fff', marginTop: 20, letterSpacing: 3, lineHeight: 1.25}}>
					把银行流水
					<br />
					接进你的 ERP
				</div>
			</div>
			{!still && (
				<div style={{position: 'absolute', left: 120, right: 120, top: 1070, display: 'flex', flexDirection: 'column', gap: 22}}>
					{STEPS.map((s, i) => (
						<Pop key={s} at={pillsAt + i * 6} y={24}>
							<div style={{display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,.07)', border: '2px solid rgba(255,255,255,.12)', borderRadius: 22, padding: '18px 28px', fontFamily: FONT_UI}}>
								<div style={{width: 64, height: 64, borderRadius: 32, background: C.marker, color: '#062b17', fontFamily: SEGOE, fontSize: 38, fontWeight: 700, display: 'grid', placeItems: 'center'}}>{i + 1}</div>
								<div style={{fontSize: 46, fontWeight: 700, color: '#f2f2f2'}}>{s}</div>
							</div>
						</Pop>
					))}
				</div>
			)}
			{!still && <Sfx at={0} s="impact" v={0.6} />}
			{!still && STEPS.map((_, i) => <Sfx key={i} at={pillsAt + i * 6} s="pop" v={0.35} />)}
		</Paper>
	);
};

export const HowToHook: React.FC = () => {
	const {L, E} = useScene();
	return <HowToCover pillsAt={L(0) + Math.round((E(0) - L(0)) * 0.45)} />;
};

// ================= step1：复制写好的提示词 =================
const PROMPT_ITEMS: {k: string; v: string}[] = [
	{k: '接口', v: 'customer/create · sign/generateLink · customer/syncDataInfo · bs/list'},
	{k: '参数', v: 'x-app-id · x-app-secret · x-customer-code · 账号 / 记账日期 / 分页'},
	{k: '签约流程', v: '建客户 → 「授权银行账户」→ 查签约状态 → 拉流水'},
	{k: '测试', v: '沙盒环境 + 四个接口的自测用例'},
];

const PromptSheet: React.FC<{itemAt: number[]; stampAt: number}> = ({itemAt, stampAt}) => {
	const f = useCurrentFrame();
	const st = useSpring(stampAt, {damping: 11, stiffness: 220});
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 300}}>
			<div style={{borderRadius: 28, background: '#0f1411', boxShadow: '0 40px 90px rgba(0,0,0,.35), 0 0 0 3px rgba(60,245,154,.5)', padding: '34px 40px 40px', fontFamily: FONT_UI}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
					<Icon n="file" s={34} c={C.marker} w={2} />
					<div style={{fontFamily: FONT_MONO, fontSize: 34, color: C.marker, fontWeight: 700}}># 银企通接入提示词</div>
					<div style={{marginLeft: 'auto', fontSize: 24, fontWeight: 700, color: '#062b17', background: C.marker, borderRadius: 20, padding: '4px 16px'}}>官方写好</div>
				</div>
				<div style={{fontFamily: FONT_MONO, fontSize: 24, color: '#7f8c85', marginTop: 14}}>按 go.nexbankapi.com/docs/v2 把银行流水接进当前项目：</div>
				<div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 20}}>
					{PROMPT_ITEMS.map((it, i) => {
						const on = lerp(f, itemAt[i], itemAt[i] + 8, 0, 1);
						return (
							<div key={it.k} style={{display: 'flex', gap: 20, alignItems: 'flex-start', opacity: 0.35 + 0.65 * on}}>
								<div style={{width: 46, height: 46, flexShrink: 0, borderRadius: 23, background: on > 0.5 ? C.green : '#2a312d', display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.25 * Math.sin(Math.PI * on)})`}}>
									<Icon n="check" s={28} c={on > 0.5 ? '#062b17' : '#55605a'} w={3} />
								</div>
								<div>
									<div style={{fontSize: 44, fontWeight: 700, color: '#fff'}}>{it.k}</div>
									<div style={{fontFamily: FONT_MONO, fontSize: 24, color: '#b8c4bd', marginTop: 6, lineHeight: 1.5}}>{it.v}</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>
			{f >= stampAt && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', transform: `rotate(-5deg) scale(${2 - st})`, opacity: Math.min(1, st * 2)}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 18, border: `8px solid ${C.green}`, background: '#fff', color: '#0a7d45', borderRadius: 18, padding: '8px 34px', fontFamily: FONT_UI, fontSize: 78, fontWeight: 700}}>
						<span style={{position: 'relative', display: 'inline-flex', color: '#9aa29d', fontSize: 56}}>
							自己敲
							<span style={{position: 'absolute', left: -6, right: -6, top: '50%', height: 7, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)'}} />
						</span>
						复制即用
					</div>
				</div>
			)}
		</div>
	);
};

export const Step1Scene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E} = useScene();
	const s0 = E(0) - L(0);
	const s1 = E(1) - L(1);
	const scrollSide = lerp(f, L(0) + 2, L(0) + Math.round(s0 * 0.4), 0, 470, easeInOut);
	const hot = lerp(f, L(0), L(0) + Math.round(s0 * 0.4), 120, 760, easeInOut);
	const pushB = L(0) + Math.round(s0 * 0.45);
	const clickAt = L(0) + Math.round(s0 * 0.8); // 「复制」
	const focus = {x: MAIN_X + 450, y: TITLE_H + BAR_H + 560};
	const keys = [
		{f: 0, x: WIN_W / 2, y: WIN_H / 2, s: 0.82, rx: 6, ry: -5},
		{f: pushB, x: focus.x, y: focus.y, s: 1.24},
		{f: E(0) + 6, x: focus.x, y: focus.y + 10, s: 1.32},
	];
	// L1：提示词展开成整张
	const sheetIn = L(1) - 6;
	const sheet = useSpring(sheetIn, {damping: 17, stiffness: 130});
	const docsOut = lerp(f, sheetIn, sheetIn + 12, 0, 1, easeInOut);
	const itemAt = [0.0, 0.16, 0.32, 0.46].map((p) => L(1) + Math.round(s1 * p));
	const stampAt = L(1) + Math.round(s1 * 0.66); // 「不用自己敲」
	return (
		<Paper>
			{docsOut < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - docsOut, filter: docsOut > 0 ? `blur(${docsOut * 10}px)` : undefined}}>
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
				</div>
			)}
			{f >= sheetIn && (
				<div style={{position: 'absolute', inset: 0, opacity: Math.min(1, sheet * 1.6), transform: `translateY(${(1 - sheet) * 160}px) scale(${0.85 + 0.15 * sheet})`, transformOrigin: '50% 30%'}}>
					<PromptSheet itemAt={itemAt} stampAt={stampAt} />
				</div>
			)}
			<Sfx at={clickAt} s="click" v={0.7} />
			<Sfx at={clickAt + 2} s="pop" v={0.35} />
			<Sfx at={sheetIn} s="swish" v={0.4} />
			{itemAt.map((a, i) => (
				<Sfx key={i} at={a} s="pop" v={0.3} />
			))}
			<Sfx at={stampAt} s="stamp" v={0.6} />
		</Paper>
	);
};

// ================= step2：粘贴给 AI 编程助手 =================

const Chip: React.FC<{at: number; text: string}> = ({at, text}) => {
	const s = useSpring(at, {damping: 12, stiffness: 180, mass: 0.7});
	return (
		<div style={{height: 84, padding: '0 30px', borderRadius: 42, background: '#fff', boxShadow: `0 0 0 3px ${C.ink}, 0 14px 30px rgba(0,0,0,.12)`, display: 'flex', alignItems: 'center', fontFamily: FONT_UI, fontSize: 42, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 30}px) scale(${0.7 + 0.3 * s})`}}>
			{text}
		</div>
	);
};

const KeyCap: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const s = useSpring(at, {damping: 10, stiffness: 220});
	const o = lerp(f, at + 22, at + 30, 1, 0);
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', gap: 16, opacity: Math.min(1, s * 1.5) * o, transform: `scale(${0.6 + 0.4 * s})`}}>
			{['Ctrl', 'V'].map((k) => (
				<div key={k} style={{minWidth: 110, height: 100, padding: '0 26px', borderRadius: 18, background: '#fff', boxShadow: `0 8px 0 #c9ccc9, 0 0 0 3px ${C.ink}`, display: 'grid', placeItems: 'center', fontFamily: SEGOE, fontSize: 46, fontWeight: 700, color: C.ink}}>
					{k}
				</div>
			))}
		</div>
	);
};

export const Step2Scene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E} = useScene();
	const s0 = E(0) - L(0);
	const s1 = E(1) - L(1);
	// L0：编辑器进场 → Ctrl+V 粘贴 → 「比如 Codex」出一个「以 Codex 为例」标签（只举这一个例子，不罗列其他工具）
	const edIn = 0;
	const pasteAt = L(0) + Math.round(s0 * 0.3);
	const chipAt = L(0) + Math.round(s0 * 0.74); // 「比如 Codex」
	// L1：写代码 → 200 ✓ → 「10–30 分钟」「完成 API 接入」
	const codeA = L(1);
	const codeShown = Math.floor(lerp(f, codeA, codeA + 24, 0, CODE.length, (x) => x));
	const termAt = codeA + 20;
	const outShown = f < termAt + 4 ? 0 : Math.min(OUT.length, 1 + Math.floor((f - termAt - 4) / 5));
	const edScroll = lerp(f, termAt - 2, termAt + 12, 0, 196, easeInOut);
	const bigAt = L(1) + Math.round(s1 * 0.36); // 「10 到 30 分钟」
	const markAt = L(1) + Math.round(s1 * 0.72); // 「完成 API 接入」

	const edP = useSpring(edIn, {damping: 18, stiffness: 120});
	const shrink = lerp(f, bigAt - 6, bigAt + 10, 0, 1, easeInOut);
	const chipsGone = lerp(f, bigAt - 8, bigAt + 2, 0, 1, easeInOut);
	const big = useSpring(bigAt, {damping: 11, stiffness: 190, mass: 0.7});
	const mk = useSpring(markAt - 4, {damping: 15, stiffness: 160});
	const edScale = interpolate(shrink, [0, 1], [1.6, 1.22]);
	const edTop = interpolate(shrink, [0, 1], [400, 268]);
	const edW = ED_W * edScale;

	return (
		<Paper>
			{/* 编辑器 */}
			<div style={{position: 'absolute', left: (1080 - edW) / 2, top: edTop + (1 - edP) * 200, width: ED_W, transform: `scale(${edScale})`, transformOrigin: '0 0', opacity: Math.min(1, edP * 1.5)}}>
				<Editor pasteAt={pasteAt} codeShown={codeShown} termAt={termAt} outShown={outShown} scroll={edScroll} />
			</div>
			<KeyCap at={pasteAt - 6} />
			{/* 「以 Codex 为例」 */}
			{f >= chipAt - 2 && chipsGone < 1 && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1336, display: 'flex', justifyContent: 'center', opacity: 1 - chipsGone}}>
					<Chip at={chipAt} text="以 Codex 为例" />
				</div>
			)}
			{/* 大字 */}
			{f >= bigAt && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 268 + ED_H * 1.22 + 40, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT_UI}}>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 18, color: C.ink, opacity: Math.min(1, big * 1.5), transform: `scale(${0.6 + 0.4 * big})`}}>
						<span style={{fontFamily: SEGOE, fontSize: 200, fontWeight: 700, letterSpacing: -4, lineHeight: 1}}>10–30</span>
						<span style={{fontSize: 96, fontWeight: 700}}>分钟</span>
					</div>
					{f >= markAt - 4 && (
						<div style={{marginTop: 18, fontSize: 82, fontWeight: 700, color: C.ink, opacity: Math.min(1, mk * 1.5), transform: `translateY(${(1 - mk) * 30}px)`}}>
							<Marker start={markAt} dur={12}>
								完成 API 接入
							</Marker>
						</div>
					)}
				</div>
			)}
			<Sfx at={pasteAt - 6} s="click" v={0.5} />
			<Sfx at={pasteAt} s="pop" v={0.4} />
			<Sfx at={chipAt} s="pop" v={0.35} />
			<Sfx at={termAt + 4 + 15} s="ding" v={0.35} />
			<Sfx at={bigAt} s="stamp" v={0.6} />
			<Sfx at={markAt} s="ding" v={0.55} />
		</Paper>
	);
};
