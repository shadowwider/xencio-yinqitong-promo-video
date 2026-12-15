import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_MONO, FONT_UI, Icon, Marker, Paper, Sfx, easeInOut, lerp, useScene, useSpring} from '../lib';
import {Code, CodexApp, DiffBlock, Para, TermBlock, ToolLine} from '../ui/Codex';
import {CODE, DOCS, OUT} from '../scenes/CodexScene';

/**
 * 教程版第 2 步：AI Agent 界面（复用 CodexApp）。全片只在 L0 旁白/字幕里提一次 Codex，画面上不要再写
 * L0「粘贴给你的 AI Agent，比如 Codex」：Agent 窗口 → Ctrl+V 粘贴整份提示词 → 发送，气泡里三段快速高亮
 * L1「它自己读文档、写代码，你还没来得及催，就接好了」：读文档 → 写代码 → 四个接口 200 → 大字
 */

const SEGOE = `'Segoe UI Web', ${FONT_UI}`;

const SECTIONS: {k: string; v: string}[] = [
	{k: '接口', v: 'customer/create → sign/generateLink → customer/syncDataInfo → bs/list'},
	{k: '参数', v: '请求头 x-app-id / x-app-secret / x-customer-code；流水按账号、记账日期分页'},
	{k: '签约流程', v: 'ERP 放「授权银行账户」按钮，客户点开银企通签约页自助授权，签约成功后自动同步流水'},
];

/** 提示词气泡（对话里，用户发出的那条） */
const PromptBubble: React.FC<{hiAt: number[]}> = ({hiAt}) => {
	const f = useCurrentFrame();
	return (
		<div style={{width: 640, background: '#2b2b2b', borderRadius: 18, padding: '16px 20px', fontSize: 16, lineHeight: 1.6, color: '#e8e8e8'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#9a9a9a', marginBottom: 8}}>
				<Icon n="file" s={15} c="#9a9a9a" />
				已粘贴 · 银企通接入提示词（来自 go.nexbankapi.com/docs/v2）
			</div>
			<div style={{fontWeight: 700}}>把银行流水接进当前 ERP 项目，按下面的约定实现：</div>
			{SECTIONS.map((s, i) => {
				const on = lerp(f, hiAt[i], hiAt[i] + 6, 0, 1);
				return (
					<div key={s.k} style={{marginTop: 8, borderRadius: 10, padding: '6px 10px', background: `rgba(60,245,154,${0.16 * on})`, boxShadow: `inset 3px 0 0 rgba(60,245,154,${on})`}}>
						<span style={{fontWeight: 700, color: on > 0.5 ? C.marker : '#e8e8e8'}}>{s.k}：</span>
						<span style={{fontFamily: FONT_MONO, fontSize: 14, color: '#cfcfcf'}}>{s.v}</span>
					</div>
				);
			})}
			<div style={{marginTop: 8, fontSize: 14, color: '#9a9a9a'}}>先用沙盒 go.nexbankapi.com 跑通四个接口的自测，再告诉我改了哪些文件。</div>
		</div>
	);
};

const KeyCap: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const s = useSpring(at, {damping: 10, stiffness: 220});
	const o = lerp(f, at + 20, at + 28, 1, 0);
	if (f < at || o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1230, display: 'flex', justifyContent: 'center', gap: 16, opacity: Math.min(1, s * 1.5) * o, transform: `scale(${0.6 + 0.4 * s})`}}>
			{['Ctrl', 'V'].map((k) => (
				<div key={k} style={{minWidth: 110, height: 100, padding: '0 26px', borderRadius: 18, background: '#fff', boxShadow: `0 8px 0 #c9ccc9, 0 0 0 3px ${C.ink}`, display: 'grid', placeItems: 'center', fontFamily: SEGOE, fontSize: 46, fontWeight: 700, color: C.ink}}>
					{k}
				</div>
			))}
		</div>
	);
};

export const Step2Codex: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const s0 = E(0) - L(0);
	const s1 = E(1) - L(1);

	// L0：粘贴
	const pasteAt = L(0) + Math.round(s0 * 0.32); // 「粘贴」之后
	const pasted = f >= pasteAt;
	// 「比如 Codex」时发送，三段快速高亮
	const send = L(0) + Math.round(s0 * 0.72);
	const sent = f >= send;
	const hiAt = [8, 13, 18].map((d) => send + d);
	// L1：读文档 → 写代码 → 200 → 大字
	const docAt = [0.0, 0.05, 0.1, 0.15, 0.2].map((p) => L(1) + Math.round(s1 * p));
	const paraAt = L(1) + Math.round(s1 * 0.25);
	const codeAt = L(1) + Math.round(s1 * 0.3); // 「写代码」
	const termAt = codeAt + 22;
	const codeShown = Math.floor(lerp(f, codeAt, termAt - 2, 0, CODE.length, (x) => x));
	const outShown = f < termAt + 4 ? 0 : Math.min(OUT.length, 1 + Math.floor((f - termAt - 4) / 4));
	const okAt = termAt + 4 + 4 * 4;
	const bigAt = L(1) + Math.round(s1 * 0.5); // 「你还没来得及催」
	const markAt = L(1) + Math.round(s1 * 0.8); // 「就接好了」
	const running = sent && f < okAt + 6;
	const bubble = useSpring(send);

	// 对话滚动（窗口坐标）
	const scroll = interpolate(f, [docAt[0], paraAt, codeAt, codeAt + 16, termAt, termAt + 12], [0, 260, 330, 760, 760, 1150], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: easeInOut,
	});

	const conv = (
		<div style={{fontFamily: FONT_UI}}>
			{/* 新对话的空白状态（发送前） */}
			{!sent && (
				<div style={{height: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: lerp(f, send - 6, send, 1, 0)}}>
					<div style={{width: 76, height: 76, borderRadius: 20, background: '#262626', border: '1px solid #3a3a3a', display: 'grid', placeItems: 'center'}}>
						<Icon n="term" s={40} c="#e8e8e8" w={1.6} />
					</div>
					<div style={{marginTop: 22, fontSize: 40, fontWeight: 700, color: '#f0f0f0'}}>开始构建</div>
					<div style={{marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 22, color: '#9a9a9a'}}>
						<Icon n="folder" s={20} c="#9a9a9a" />
						yunfan-erp
						<Icon n="chev" s={18} c="#9a9a9a" />
					</div>
				</div>
			)}
			{sent && (
				<div style={{display: 'flex', justifyContent: 'flex-end', opacity: bubble, transform: `translateY(${(1 - bubble) * 30}px)`, marginBottom: 18}}>
					<PromptBubble hiAt={hiAt} />
				</div>
			)}
			{DOCS.map(([p, t], i) =>
				f >= docAt[i] ? (
					<ToolLine key={p} icon="globe" hi={f < (docAt[i + 1] ?? paraAt)}>
						已浏览 go.nexbankapi.com/docs/v2/{p} <span style={{color: '#6f6f6f'}}>· {t}</span>
					</ToolLine>
				) : null,
			)}
			{f >= paraAt && (
				<Para>
					链路清楚：<Code>customer/create</Code> → <Code>sign/generateLink</Code> → <Code>customer/syncDataInfo</Code> → <Code>bs/list</Code>，开始写代码。
				</Para>
			)}
			{f >= codeAt && (
				<>
					<ToolLine icon="edit">编辑了文件运行了命令</ToolLine>
					<DiffBlock file="server/integrations/nexbank/client.ts" lines={CODE} shown={codeShown} add={`+${CODE.length}`} />
				</>
			)}
			{f >= termAt && <TermBlock cmd="npm run test:nexbank -- --env=sandbox" out={OUT} shown={outShown} />}
		</div>
	);

	// 镜头（世界坐标 = Codex 窗口坐标）：先看输入框，发送后看气泡，再跟着代码
	const keys = [
		{f: 0, x: 800, y: 520, s: 0.68, rx: 8, ry: -10},
		{f: pasteAt - 12, x: 868, y: 600, s: 1.12, rx: 2, ry: -2},
		{f: pasteAt + 4, x: 868, y: 640, s: 1.22},
		{f: send + 2, x: 868, y: 640, s: 1.22},
		{f: send + 14, x: 868, y: 330, s: 1.5},
		{f: Math.max(send + 15, L(1) - 4), x: 868, y: 330, s: 1.54},
		{f: L(1) + 8, x: 868, y: 440, s: 1.36},
		{f: D, x: 868, y: 460, s: 1.3},
	];

	const big = useSpring(bigAt, {damping: 11, stiffness: 190, mass: 0.7});
	const mk = useSpring(markAt - 4, {damping: 15, stiffness: 160});
	const scrim = lerp(f, bigAt - 4, bigAt + 8, 0, 1);

	return (
		<Paper>
			<Camera keys={keys}>
				<CodexApp
					appName="AI Agent"
					threadTitle="接入银企通银行流水"
					running={running}
					changes={f >= codeAt + 6 ? `+${Math.min(312, Math.round(lerp(f, codeAt + 6, okAt, 24, 312)))}` : null}
					scroll={scroll}
					composer={
						sent ? (
							<span style={{color: '#7a7a7a'}}>描述你要做的事</span>
						) : pasted ? (
							<div>
								<div style={{display: 'inline-flex', alignItems: 'center', gap: 8, background: '#333', border: `1px solid ${lerp(f, pasteAt, pasteAt + 14, 1, 0) > 0.05 ? C.marker : '#444'}`, borderRadius: 8, padding: '2px 10px', fontSize: 14, color: '#ddd'}}>
									<Icon n="file" s={14} c={C.marker} />
									银企通接入提示词 · 已粘贴 1,846 字
								</div>
								<div style={{marginTop: 6, color: '#cfcfcf'}}>把银行流水接进当前 ERP 项目，按下面的约定实现：接口 customer/create → sign/generateLink → …</div>
							</div>
						) : (
							<span style={{color: '#7a7a7a'}}>描述你要做的事</span>
						)
					}
				>
					{conv}
				</CodexApp>
				<Cursor path={[{f: pasteAt + 8, x: 1150, y: 980}, {f: send - 2, x: 1223, y: 949}]} clicks={[send]} />
			</Camera>

			{/* Ctrl+V */}
			<KeyCap at={pasteAt - 6} />

			{/* 200 ✓ */}
			{f >= okAt && f < bigAt + 4 && (
				<div style={{position: 'absolute', right: 70, top: 270, transform: `rotate(-6deg) scale(${lerp(f, okAt, okAt + 6, 1.6, 1)})`, background: C.green, color: '#062b17', fontFamily: SEGOE, fontSize: 80, fontWeight: 700, padding: '6px 30px', borderRadius: 18}}>200 ✓</div>
			)}

			{/* 大字：还没催，就接好了（压在 Codex 画面上） */}
			{f >= bigAt - 4 && (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 860, height: 600, background: `linear-gradient(transparent, rgba(232,233,230,${0.97 * scrim}) 26%)`}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 985, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT_UI}}>
						<div style={{fontSize: 150, lineHeight: 1.15, fontWeight: 700, letterSpacing: 4, color: C.ink, opacity: Math.min(1, big * 1.5), transform: `scale(${0.6 + 0.4 * big})`}}>还没催，</div>
						{f >= markAt - 4 && (
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, mk * 1.5), transform: `translateY(${(1 - mk) * 30}px)`}}>
								<div style={{fontSize: 150, lineHeight: 1.15, fontWeight: 700, letterSpacing: 4, color: C.ink}}>
									<Marker start={markAt} dur={10}>
										就接好了
									</Marker>
								</div>
								<div style={{marginTop: 22, fontSize: 40, fontWeight: 700, color: C.sub}}>约 10–30 分钟完成 API 接入</div>
							</div>
						)}
					</div>
				</>
			)}

			<Sfx at={pasteAt - 6} s="click" v={0.5} />
			<Sfx at={pasteAt} s="pop" v={0.45} />
			<Sfx at={send} s="click" />
			{hiAt.map((a, i) => (
				<Sfx key={i} at={a} s="pop" v={0.3} />
			))}
			{docAt.map((a, i) => (
				<Sfx key={`d${i}`} at={a} s="pop" v={0.2} />
			))}
			<Sfx at={okAt} s="ding" v={0.5} />
			<Sfx at={bigAt} s="stamp" v={0.6} />
			<Sfx at={markAt} s="ding" v={0.55} />
		</Paper>
	);
};
