import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_MONO, FONT_UI, Icon, Marker, Paper, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {WinFrame} from '../ui/Frames';
import {DiffBlock, TermBlock} from '../ui/Codex';

/**
 * dev（A 版）：
 * L0「文档齐全，自带 AI 接入提示词」—— 浏览器里的银企通文档页（侧栏接口列表快速滚过），镜头推到「使用 AI 接入」卡片，点「复制接入提示词」→「已复制」
 * L1「交给 AI 编程助手，10 到 30 分钟完成接入」—— 「以 Codex 为例」标签 → 通用 AI 编辑器（示例）粘贴提示词、写代码、四个接口 200 ✓
 *     → 大字「10–30 分钟」+「完成 API 接入」
 */

export const SEGOE = `'Segoe UI Web', ${FONT_UI}`;

// ---------- 文档页（world 坐标，窗口 1240×1240） ----------
export const WIN_W = 1240;
export const WIN_H = 1240;
export const SIDE_W = 330;
export const BAR_H = 64; // 地址栏
export const TITLE_H = 38; // WinFrame 标题栏

type SideRow = {h: string} | {t: string} | {api: string; cn: string};
export const SIDE: SideRow[] = [
	{h: '指南'},
	{t: '概览'},
	{t: '快速开始'},
	{t: '鉴权与请求头'},
	{t: '沙盒环境'},
	{t: '使用 AI 接入'},
	{h: '客户与签约'},
	{api: 'customer/create', cn: '新建客户'},
	{api: 'sign/generateLink', cn: '获取签约链接'},
	{api: 'customer/syncDataInfo', cn: '查询签约状态'},
	{h: '流水与余额'},
	{api: 'bs/list', cn: '流水查询'},
	{api: 'bs/dailyBalance', cn: '日终余额'},
	{h: '电子回单'},
	{api: 'ebill/download', cn: '回单下载'},
	{h: '支付'},
	{api: 'commonPay', cn: '单笔支付'},
	{api: 'batchTransfer', cn: '批量转账'},
	{h: '附录'},
	{t: '错误码'},
	{t: '支持银行'},
];
export const rowH = (r: SideRow) => ('h' in r ? 64 : 'api' in r ? 84 : 58);

export const Sidebar: React.FC<{scroll: number; hot: number}> = ({scroll, hot}) => {
	let y = 18;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: SIDE_W, bottom: 0, background: '#f6f7f8', borderRight: '1px solid #e4e6e9', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${-scroll}px)`}}>
				{SIDE.map((r, i) => {
					const top = y;
					y += rowH(r);
					const mid = top + rowH(r) / 2 - scroll;
					const on = !('h' in r) && Math.abs(mid - hot) < rowH(r) / 2;
					if ('h' in r)
						return (
							<div key={i} style={{position: 'absolute', top, left: 30, height: 64, display: 'flex', alignItems: 'flex-end', paddingBottom: 10, fontSize: 21, fontWeight: 700, color: '#8a9099', letterSpacing: 2}}>
								{r.h}
							</div>
						);
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								top: top + 4,
								left: 14,
								right: 14,
								height: rowH(r) - 8,
								borderRadius: 10,
								background: on ? '#e3f9ee' : 'transparent',
								boxShadow: on ? `inset 4px 0 0 ${C.green}` : undefined,
								display: 'flex',
								flexDirection: 'column',
								justifyContent: 'center',
								padding: '0 18px',
							}}
						>
							{'api' in r ? (
								<>
									<div style={{fontFamily: FONT_MONO, fontSize: 22, color: on ? '#0a7a45' : '#24292f', whiteSpace: 'nowrap'}}>{r.api}</div>
									<div style={{fontSize: 18, color: '#8a9099', marginTop: 2}}>{r.cn}</div>
								</>
							) : (
								<div style={{fontSize: 24, color: on ? '#0a7a45' : '#24292f', fontWeight: on ? 700 : 400}}>{r.t}</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
};

export const AddressBar: React.FC = () => (
	<div style={{height: BAR_H, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', background: '#f3f3f3', borderBottom: '1px solid #e2e2e2'}}>
		<Icon n="back" s={24} c="#555" />
		<Icon n="fwd" s={24} c="#aaa" />
		<Icon n="refresh" s={22} c="#555" />
		<div style={{flex: 1, height: 44, borderRadius: 22, background: '#fff', border: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', fontSize: 24, color: '#222'}}>
			<svg width="18" height="20" viewBox="0 0 18 20">
				<rect x="2" y="8" width="14" height="11" rx="2" fill="#555" />
				<path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#555" strokeWidth="2" fill="none" />
			</svg>
			<span>
				go.nexbankapi.com<span style={{color: '#888'}}>/docs/v2</span>
			</span>
		</div>
		<Icon n="dots" s={24} c="#555" w={3} />
	</div>
);

// AI 卡片里按钮的位置（world 坐标，用于光标）
export const MAIN_X = SIDE_W;
export const BTN = {x: MAIN_X + 84 + 160, y: TITLE_H + BAR_H + 620};

export const DocsPage: React.FC<{scroll: number; hot: number; clickAt: number}> = ({scroll, hot, clickAt}) => {
	const f = useCurrentFrame();
	const pressed = f >= clickAt;
	const toast = useSpring(clickAt + 2, {damping: 13, stiffness: 180});
	const glow = lerp(f, clickAt, clickAt + 18, 1, 0);
	return (
		<WinFrame w={WIN_W} h={WIN_H} title="银企通开放平台 · API 文档" icon={<Icon n="book" s={16} c="#1677FF" />} style={{left: 0, top: 0}}>
			<AddressBar />
			<div style={{position: 'absolute', left: 0, right: 0, top: BAR_H, bottom: 0, background: '#fff'}}>
				<Sidebar scroll={scroll} hot={hot} />
				<div style={{position: 'absolute', left: SIDE_W, right: 0, top: 0, bottom: 0, padding: '40px 60px 0 60px'}}>
					<div style={{fontSize: 22, color: '#8a9099'}}>文档 / 概览</div>
					<div style={{fontSize: 58, fontWeight: 700, color: '#111', marginTop: 14, letterSpacing: 1}}>把银行能力，接进你的产品</div>
					<div style={{fontSize: 26, color: '#5d636b', marginTop: 16, lineHeight: 1.6}}>一套 API 接入 15 家主流银行：客户签约、流水、余额、回单、支付。</div>

					{/* AI 卡片 */}
					<div
						style={{
							marginTop: 40,
							borderRadius: 22,
							padding: '32px 36px 34px',
							background: 'linear-gradient(135deg, #f0fff7 0%, #ffffff 70%)',
							boxShadow: `0 0 0 3px ${C.green}, 0 18px 40px rgba(22,217,122,.16)`,
							position: 'relative',
						}}
					>
						<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
							<div style={{width: 58, height: 58, borderRadius: 16, background: C.ink, display: 'grid', placeItems: 'center'}}>
								<Icon n="bolt" s={30} c={C.marker} fill={C.marker} />
							</div>
							<div style={{fontSize: 40, fontWeight: 700, color: '#111'}}>使用 AI 接入</div>
							<div style={{marginLeft: 'auto', fontSize: 20, fontWeight: 700, color: '#0a7a45', background: '#d6f7e6', borderRadius: 20, padding: '6px 16px'}}>推荐</div>
						</div>
						<div style={{fontSize: 28, color: '#3c4148', marginTop: 18}}>将提示词和接入资料交给 AI 编程工具</div>
						<div style={{marginTop: 22, borderRadius: 14, background: '#0f1411', padding: '18px 22px', fontFamily: FONT_MONO, fontSize: 20, lineHeight: 1.65, color: '#b8c4bd', height: 120, overflow: 'hidden', position: 'relative'}}>
							<div>
								<span style={{color: C.marker}}># 银企通接入提示词</span>
							</div>
							<div>按 go.nexbankapi.com/docs/v2 接入银行流水：</div>
							<div>customer/create → sign/generateLink → …</div>
							<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: 'linear-gradient(transparent, #0f1411)'}} />
						</div>
						<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 26}}>
							<div
								style={{
									height: 72,
									padding: '0 34px',
									borderRadius: 14,
									background: pressed ? C.green : C.ink,
									color: pressed ? '#062b17' : '#fff',
									fontSize: 30,
									fontWeight: 700,
									display: 'flex',
									alignItems: 'center',
									gap: 12,
									boxShadow: `0 0 0 ${glow * 14}px rgba(22,217,122,${glow * 0.35})`,
								}}
							>
								<Icon n={pressed ? 'check' : 'file'} s={28} c={pressed ? '#062b17' : C.marker} w={2.4} />
								{pressed ? '已复制提示词' : '复制接入提示词'}
							</div>
							<div style={{fontSize: 24, color: '#6b7178'}}>附带 OpenAPI 与沙盒密钥说明</div>
						</div>
						{/* toast */}
						{f >= clickAt && (
							<div
								style={{
									position: 'absolute',
									right: 40,
									top: -34,
									opacity: Math.min(1, toast * 1.4),
									transform: `translateY(${(1 - toast) * 24}px) scale(${0.8 + 0.2 * toast})`,
									background: C.ink,
									color: '#fff',
									fontSize: 30,
									fontWeight: 700,
									padding: '14px 26px',
									borderRadius: 40,
									display: 'flex',
									alignItems: 'center',
									gap: 12,
									boxShadow: '0 14px 34px rgba(0,0,0,.3)',
								}}
							>
								<div style={{width: 36, height: 36, borderRadius: 18, background: C.green, display: 'grid', placeItems: 'center'}}>
									<Icon n="check" s={24} c="#062b17" w={3} />
								</div>
								已复制
							</div>
						)}
					</div>

					{/* 三步指南卡片 */}
					<div style={{marginTop: 32, borderRadius: 22, padding: '30px 36px', background: '#fff', boxShadow: '0 0 0 2px #e6e8eb'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
							<div style={{width: 58, height: 58, borderRadius: 16, background: '#eef3ff', display: 'grid', placeItems: 'center'}}>
								<Icon n="doc" s={30} c={C.blue} />
							</div>
							<div style={{fontSize: 36, fontWeight: 700, color: '#111'}}>按照文档接入 · 三步指南</div>
						</div>
						<div style={{display: 'flex', gap: 14, marginTop: 24}}>
							{['创建客户', '客户授权签约', '拉取流水'].map((t, i) => (
								<div key={t} style={{flex: 1, borderRadius: 14, background: '#f6f7f8', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: '#333'}}>
									<div style={{width: 36, height: 36, borderRadius: 18, background: C.ink, color: '#fff', fontFamily: SEGOE, fontSize: 20, fontWeight: 700, display: 'grid', placeItems: 'center'}}>{i + 1}</div>
									{t}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</WinFrame>
	);
};

// ---------- AI 编辑器（示例，world 宽 600） ----------
export const ED_W = 600;
export const ED_H = 560;
export const CODE = [
	`const BASE = 'https://go.nexbankapi.com';`,
	``,
	`export const nexbank = {`,
	`  createCustomer: (name: string) =>`,
	`    call('/api/v2/customer/create', { customerName: name }),`,
	`  signLink: (code: string) =>`,
	`    call('/api/v2/sign/generateLink', {}, code),`,
	`  syncStatus: (code: string) =>`,
	`    call('/api/v2/customer/syncDataInfo', undefined, code),`,
	`  statements: (code: string, q: Query) =>`,
	`    call('/api/v2/bs/list', q, code),`,
	`};`,
];
export const ok = (s: string) => <span style={{color: '#3fb950', fontWeight: 700}}>{s}</span>;
export const OUT: React.ReactNode[] = [
	<>POST /api/v2/customer/create {ok('200 ✓')}</>,
	<>POST /api/v2/sign/generateLink {ok('200 ✓')}</>,
	<>GET /api/v2/customer/syncDataInfo {ok('200 ✓')}</>,
	<>POST /api/v2/bs/list {ok('200 ✓')}</>,
	<>{ok('✓ 4 passed')} (sandbox)</>,
];

export const Editor: React.FC<{pasteAt: number; codeShown: number; termAt: number; outShown: number; scroll: number}> = ({pasteAt, codeShown, termAt, outShown, scroll}) => {
	const f = useCurrentFrame();
	const paste = useSpring(pasteAt, {damping: 14, stiffness: 170});
	const flash = lerp(f, pasteAt, pasteAt + 14, 1, 0);
	return (
		<div style={{width: ED_W, height: ED_H, borderRadius: 16, background: '#161616', overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,.4), 0 0 0 1px #2c2c2c', fontFamily: FONT_UI, position: 'relative'}}>
			<div style={{height: 42, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#1f1f1f', borderBottom: '1px solid #2a2a2a'}}>
				{['#ff5f57', '#febc2e', '#28c840'].map((c) => (
					<div key={c} style={{width: 11, height: 11, borderRadius: 6, background: c}} />
				))}
				<div style={{marginLeft: 12, fontSize: 15, color: '#ddd', fontWeight: 700}}>AI 编程助手</div>
				<div style={{fontSize: 13, color: '#888', marginLeft: 6}}>· yunfan-erp</div>
				<div style={{marginLeft: 'auto', fontSize: 13, color: '#bbb', border: '1px solid #444', borderRadius: 6, padding: '2px 10px'}}>示例</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 42, bottom: 0, overflow: 'hidden'}}>
				<div style={{padding: '14px 16px', transform: `translateY(${-scroll}px)`}}>
					{f >= pasteAt && (
						<div style={{display: 'flex', justifyContent: 'flex-end', opacity: Math.min(1, paste * 1.5), transform: `translateY(${(1 - paste) * 20}px)`}}>
							<div style={{width: 470, background: '#2a2a2a', borderRadius: 14, padding: '10px 14px', boxShadow: `0 0 0 ${2 * flash}px rgba(60,245,154,${flash})`}}>
								<div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.marker, fontWeight: 700}}>
									<Icon n="doc" s={15} c={C.marker} />
									银企通接入提示词 · 已粘贴
								</div>
								<div style={{fontFamily: FONT_MONO, fontSize: 13, color: '#cfcfcf', lineHeight: 1.6, marginTop: 4}}>按 go.nexbankapi.com/docs/v2 接入：新建客户 → 签约链接 → 签约状态 → 拉流水</div>
							</div>
						</div>
					)}
					{codeShown > 0 && <DiffBlock file="server/nexbank/client.ts" lines={CODE} shown={codeShown} add={`+${CODE.length}`} />}
					{f >= termAt && <TermBlock cmd="npm run test:nexbank" out={OUT} shown={outShown} />}
				</div>
			</div>
		</div>
	);
};

export const TOOLS = ['以 Codex 为例']; // 只举 Codex 一个例子，不罗列国外工具

export const DevScene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E} = useScene();

	// ---- L0：文档 ----
	const s0 = E(0) - L(0);
	const scrollSide = lerp(f, L(0) + 4, L(0) + Math.round(s0 * 0.42), 0, 470, easeInOut);
	const hot = lerp(f, L(0) + 2, L(0) + Math.round(s0 * 0.42), 120, 760, easeInOut);
	const pushA = L(0) + Math.round(s0 * 0.36);
	const pushB = L(0) + Math.round(s0 * 0.62);
	const clickAt = L(0) + Math.round(s0 * 0.82);
	const focus = {x: MAIN_X + 450, y: TITLE_H + BAR_H + 560};
	const keys = [
		{f: 0, x: WIN_W / 2, y: WIN_H / 2, s: 0.8, rx: 9, ry: -6},
		{f: pushA, x: WIN_W / 2 + 20, y: WIN_H / 2, s: 0.82, rx: 2, ry: -2},
		{f: pushB, x: focus.x, y: focus.y, s: 1.24},
		{f: L(1) + 8, x: focus.x, y: focus.y + 10, s: 1.3},
	];

	// ---- L1：AI 编程助手 ----
	const s1 = E(1) - L(1);
	const at = (p: number) => L(1) + Math.round(s1 * p);
	const outA = L(1) + 2; // 文档页离场
	const chipAt = [at(0.1), at(0.16), at(0.22)];
	const edIn = at(0.3);
	const pasteAt = edIn + 6;
	const codeA = pasteAt + 8;
	const bigAt = at(0.54); // 「10 到 30 分钟」
	const markAt = at(0.76); // 「完成接入」
	const codeShown = Math.floor(lerp(f, codeA, codeA + 22, 0, CODE.length, (x) => x));
	const termAt = codeA + 18;
	const outShown = f < termAt + 4 ? 0 : Math.min(OUT.length, 1 + Math.floor((f - termAt - 4) / 6));
	const edScroll = lerp(f, termAt - 2, termAt + 12, 0, 196, easeInOut);

	const docsOut = lerp(f, outA, outA + 12, 0, 1, easeInOut);
	const chipsUp = lerp(f, edIn - 4, edIn + 10, 0, 1, easeInOut);
	const chipsGone = lerp(f, bigAt - 6, bigAt + 4, 0, 1, easeInOut);
	const edP = useSpring(edIn, {damping: 18, stiffness: 120});
	const shrink = lerp(f, bigAt - 6, bigAt + 10, 0, 1, easeInOut);
	const big = useSpring(bigAt, {damping: 11, stiffness: 190, mass: 0.7});
	const mk = useSpring(markAt - 4, {damping: 15, stiffness: 160});

	// 编辑器在屏幕上的位置：先大（宽 960），再缩到上方给大字让位
	const edScale = interpolate(shrink, [0, 1], [1.6, 1.22]);
	const edTop = interpolate(shrink, [0, 1], [430, 268]);
	const edW = ED_W * edScale;

	return (
		<Paper>
			{/* L0 文档页 */}
			{docsOut < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - docsOut, transform: `translateY(${-docsOut * 120}px) scale(${1 - docsOut * 0.08})`, filter: docsOut > 0 ? `blur(${docsOut * 12}px)` : undefined}}>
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

			{/* L1 三个工具：等权文字标签 */}
			{f >= chipAt[0] - 2 && chipsGone < 1 && (
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: interpolate(chipsUp, [0, 1], [700, 268]),
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						opacity: 1 - chipsGone,
						transform: `scale(${interpolate(chipsUp, [0, 1], [1, 0.74])})`,
						transformOrigin: '50% 0',
					}}
				>
					<div style={{fontSize: 34, color: C.sub, fontWeight: 700, letterSpacing: 4, marginBottom: 30, opacity: lerp(f, chipAt[0], chipAt[0] + 8, 0, 1) * (1 - chipsUp)}}>AI 编程助手</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
						{TOOLS.map((t, i) => (
							<Chip key={t} at={chipAt[i]} text={t} />
						))}
					</div>
				</div>
			)}

			{/* L1 编辑器 */}
			{f >= edIn - 2 && (
				<div
					style={{
						position: 'absolute',
						left: (1080 - edW) / 2,
						top: edTop + (1 - edP) * 260,
						width: ED_W,
						transform: `scale(${edScale})`,
						transformOrigin: '0 0',
						opacity: Math.min(1, edP * 1.5),
					}}
				>
					<Editor pasteAt={pasteAt} codeShown={codeShown} termAt={termAt} outShown={outShown} scroll={edScroll} />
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

			{/* 音效 */}
			<Sfx at={clickAt} s="click" v={0.7} />
			<Sfx at={clickAt + 2} s="pop" v={0.35} />
			{chipAt.map((a, i) => (
				<Sfx key={i} at={a} s="pop" v={0.4} />
			))}
			<Sfx at={edIn - 2} s="swish" v={0.4} />
			<Sfx at={pasteAt} s="click" v={0.5} />
			<Sfx at={termAt + 4 + 18} s="ding" v={0.35} />
			<Sfx at={bigAt} s="stamp" v={0.6} />
			<Sfx at={markAt} s="ding" v={0.55} />
		</Paper>
	);
};

export const Chip: React.FC<{at: number; text: string}> = ({at, text}) => {
	const s = useSpring(at, {damping: 12, stiffness: 180, mass: 0.7});
	return (
		<div
			style={{
				height: 104,
				padding: '0 38px',
				borderRadius: 52,
				background: '#fff',
				boxShadow: `0 0 0 3px ${C.ink}, 0 14px 30px rgba(0,0,0,.12)`,
				display: 'flex',
				alignItems: 'center',
				fontFamily: SEGOE,
				fontSize: 50,
				fontWeight: 700,
				color: C.ink,
				whiteSpace: 'nowrap',
				opacity: Math.min(1, s * 1.5),
				transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
			}}
		>
			{text}
		</div>
	);
};
