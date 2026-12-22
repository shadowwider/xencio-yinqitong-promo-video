import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {C, Icon, Paper, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {BrandLogo} from '../brand';
import {Phone} from '../ui/Frames';
import {SEGOE} from './DevScene';

/**
 * 教程短版（PromoHowTo）的片尾 CTA：「打开 go.nexbankapi.com，免费沙盒试用」
 * 浏览器地址栏逐字打出网址 → 回车 → 官网登录页（public/site/login-mobile.png，2026-12-22 取自官网手机版）从下方升起并停住（「免费沙盒试用」只由旁白和字幕交代，画面里不重复）。
 * 所有节奏挂在第 0 句（L(0)–E(0)）上，文案变长变短画面自动跟着走。
 */
export const SITE_URL = 'go.nexbankapi.com';

const PS = 0.70; // 手机在画面里的缩放（外框 760×1560）
const PW = 760 * PS;

export const CtaScene: React.FC<{url?: string}> = ({url = SITE_URL}) => {
	const f = useCurrentFrame();
	const {L, E} = useScene();
	const s = E(0) - L(0);
	const at = (p: number) => L(0) + Math.round(s * p);

	const typeA = L(0) + 3; // 开始打字
	const typeB = at(0.34); // 打完
	const enter = at(0.4); // 回车
	const load0 = enter + 2;
	const load1 = at(0.56); // 页面加载完

	const typed = Math.floor(lerp(f, typeA, typeB, 0, url.length, (x) => x));
	const loading = lerp(f, load0, load1, 0, 1, easeInOut);
	const phoneIn = useSpring(load1 - 6, {damping: 17, stiffness: 120});
	const press = f >= enter && f < enter + 4;
	const loaded = f >= load1;
	const glow = loaded ? 0.5 + 0.5 * Math.sin((f - load1) / 9) : 0;

	return (
		<Paper dark>
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
				<Pop0 at={0}>
					<BrandLogo white w={480} />
				</Pop0>
			</div>

			{/* 浏览器地址栏 */}
			<div
				style={{
					position: 'absolute',
					left: 60,
					top: 490,
					width: 960,
					height: 168,
					borderRadius: 84,
					background: '#fff',
					display: 'flex',
					alignItems: 'center',
					padding: '0 22px 0 46px',
					gap: 24,
					fontFamily: SEGOE,
					boxShadow: `0 24px 70px rgba(0,0,0,.4), 0 0 ${60 * glow}px rgba(60,245,154,${0.28 * glow})`,
					overflow: 'hidden',
				}}
			>
				<Icon n="globe" s={54} c="#555" w={2.2} />
				<div style={{flex: 1, fontSize: 72, fontWeight: 700, color: '#111', whiteSpace: 'nowrap', lineHeight: 1}}>
					{url.slice(0, typed)}
					{f >= typeA && !loaded && (typed < url.length || Math.floor(f / 8) % 2 === 0) && (
						<span style={{display: 'inline-block', width: 4, height: '0.95em', background: C.green, verticalAlign: 'text-bottom', marginLeft: 4}} />
					)}
				</div>
				{/* 回车键 → 加载完变成 ✓ */}
				<div
					style={{
						width: 124,
						height: 124,
						borderRadius: 62,
						flexShrink: 0,
						background: loaded ? C.ink : C.green,
						display: 'grid',
						placeItems: 'center',
						transform: `scale(${press ? 0.86 : 1})`,
						boxShadow: loaded ? `0 0 0 4px ${C.green}` : undefined,
					}}
				>
					{loaded ? <Icon n="check" s={64} c={C.marker} w={3.6} /> : <span style={{fontSize: 64, fontWeight: 700, color: '#062b17', lineHeight: 1}}>↵</span>}
				</div>
				{/* 页面加载进度条 */}
				{!loaded && f >= load0 && <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${loading * 100}%`, background: C.green}} />}
			</div>

			{/* 官网登录页（手机）从下方升起 */}
			{f >= load1 - 6 && (
				<div style={{position: 'absolute', left: (1080 - PW) / 2, top: 820 + (1 - phoneIn) * 1150, width: 760, height: 1560, transform: `scale(${PS})`, transformOrigin: '0 0'}}>
					<Phone time="10:36">
						<Img src={staticFile('site/login-mobile.png')} style={{position: 'absolute', left: 0, top: 70, width: 724, height: 'auto', display: 'block'}} />
					</Phone>
				</div>
			)}

			{/* 打字声 */}
			{f >= typeA && typed < url.length && (f - typeA) % 3 === 0 && <Sfx at={f} s="click" v={0.22} />}
			<Sfx at={enter} s="click" v={0.7} />
			<Sfx at={load1 - 6} s="whoosh" v={0.3} />
			<Sfx at={load1} s="ding" v={0.3} />
		</Paper>
	);
};

/** 出场：上浮 + 淡入（不缩放，logo 保持清晰） */
const Pop0: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
	const s = useSpring(at, {damping: 16, stiffness: 170});
	return <div style={{opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 24}px)`}}>{children}</div>;
};
