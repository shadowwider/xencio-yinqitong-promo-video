import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Audio, Sequence, staticFile} from 'remotion';
import {C, Camera, Cursor, FONT_MONO, FONT_UI, Paper, Sfx, Typed, easeInOut, lerp, useScene, useSpring} from '../lib';
import {Code, CodexApp, DiffBlock, Para, TermBlock, ToolLine} from '../ui/Codex';

// 程序员在 Codex 里说的话
export const PROMPT = '照着银企通的沙盒文档 go.nexbankapi.com/docs/v2 把银行流水接进 ERP：新建客户 → 生成签约链接 → 查签约状态 → 拉流水，存进 bank_statement 表';

// Codex 读的文档页（与真实文档路径一致）
export const DOCS = [
	['quick-start', '快速开始'],
	['new-customer', '新建客户'],
	['sign-url', '获取签约链接'],
	['sign-status', '查询签约状态'],
	['transaction-query', '流水查询'],
];
// 每个文档页对应的接口（取自文档）
export const API = [
	['', 'Sandbox: https://go.nexbankapi.com'],
	['POST', '/api/v2/customer/create'],
	['POST', '/api/v2/sign/generateLink'],
	['GET', '/api/v2/customer/syncDataInfo'],
	['POST', '/api/v2/bs/list'],
];

export const CODE = [
	`const BASE = process.env.NEXBANK_BASE ?? 'https://go.nexbankapi.com';`,
	``,
	`async function call(path: string, body?: object, customerCode?: string) {`,
	`  const res = await fetch(BASE + path, {`,
	`    method: body ? 'POST' : 'GET',`,
	`    headers: {`,
	`      'Content-Type': 'application/json',`,
	`      'x-app-id': process.env.NEXBANK_APP_ID!,`,
	`      'x-app-secret': process.env.NEXBANK_APP_SECRET!,`,
	`      ...(customerCode ? { 'x-customer-code': customerCode } : {}),`,
	`    },`,
	`    body: body && JSON.stringify(body),`,
	`  });`,
	`  return res.json();`,
	`}`,
	``,
	`export const nexbank = {`,
	`  createCustomer: (customerName: string) =>`,
	`    call('/api/v2/customer/create', { customerName }),`,
	`  signLink: (code: string) => call('/api/v2/sign/generateLink', {}, code),`,
	`  syncStatus: (code: string) => call('/api/v2/customer/syncDataInfo', undefined, code),`,
	`  statements: (code: string, q: StatementQuery) => call('/api/v2/bs/list', q, code),`,
	`};`,
];

export const OK = (s: string) => <span style={{color: '#3fb950'}}>{s}</span>;
export const OUT: React.ReactNode[] = [
	<>
		POST /api/v2/customer/create {OK('200')} customerCode=CUSTFA48DD8EFF437956
	</>,
	<>
		POST /api/v2/sign/generateLink {OK('200')} signLink ✓
	</>,
	<>
		GET /api/v2/customer/syncDataInfo {OK('200')} syncDataStatus=2 签约成功
	</>,
	<>
		POST /api/v2/bs/list {OK('200')} successResponse=true
	</>,
	<>{OK('✓ 4 passed')} (sandbox)</>,
];

export const CodexScene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const typeStart = L(1) + 4;
	const cps = PROMPT.length / ((E(1) - typeStart - 6) / 30);
	const send = E(1) + 4;
	const sent = f >= send;
	const s2 = E(2) - L(2);
	const docAt = [0.05, 0.33, 0.5, 0.68, 0.86].map((p) => L(2) + Math.round(s2 * p));
	const paraAt = E(2) - 30;
	const s3 = E(3) - L(3);
	const codeAt = L(3) - 6;
	const termAt = Math.max(L(3) + Math.round(s3 * 0.28), codeAt + 34);
	const codeShown = Math.floor(lerp(f, codeAt, termAt - 4, 0, CODE.length, (x) => x));
	const okAt = Math.max(L(3) + Math.round(s3 * 0.5), termAt + 16);
	const outShown = f < termAt + 6 ? 0 : Math.min(OUT.length, 1 + Math.floor((f - termAt - 6) / Math.max(1, (okAt - termAt) / 4)));
	const doneAt = Math.max(L(3) + Math.round(s3 * 0.8), okAt + 14);
	const running = sent && f < doneAt;
	const bubble = useSpring(send);
	const done = useSpring(doneAt);

	// 对话滚动（窗口坐标）
	const scroll = interpolate(f, [codeAt, codeAt + 30, termAt, termAt + 14, doneAt, doneAt + 14], [0, 470, 470, 860, 860, 990], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: easeInOut,
	});

	const conv = (
		<div style={{fontFamily: FONT_UI}}>
			{sent && (
				<div style={{display: 'flex', justifyContent: 'flex-end', opacity: bubble, transform: `translateY(${(1 - bubble) * 30}px)`, marginBottom: 18}}>
					<div style={{maxWidth: 560, background: '#2b2b2b', borderRadius: 18, padding: '12px 18px', fontSize: 16, lineHeight: 1.6, color: '#e8e8e8'}}>{PROMPT}</div>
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
					接入链路很清楚：<Code>customer/create</Code> 建客户拿到 customerCode → <Code>sign/generateLink</Code> 生成签约链接给客户授权 →{' '}
					<Code>customer/syncDataInfo</Code> 查签约与同步状态 → <Code>bs/list</Code> 按账号和记账日期分页拉流水。请求头统一带 x-app-id、x-app-secret，客户相关接口再加
					x-customer-code。
				</Para>
			)}
			{f >= codeAt && (
				<>
					<ToolLine icon="edit">编辑了文件运行了命令</ToolLine>
					<DiffBlock file="server/integrations/nexbank/client.ts" lines={CODE} shown={codeShown} add={`+${CODE.length}`} />
				</>
			)}
			{f >= termAt && <TermBlock cmd="npm run test:nexbank -- --env=sandbox" out={OUT} shown={outShown} />}
			{f >= doneAt && (
				<div style={{opacity: done}}>
					<ToolLine icon="edit">编辑了文件运行了命令</ToolLine>
					<Para>
						已接通银企通沙盒：ERP 新增「银行流水」模块，客户点击授权后自动同步流水，写入 <Code>bank_statement</Code> 表。上线前把 BASE 换成 Live 环境 open.nexbankapi.com 即可。
					</Para>
				</div>
			)}
		</div>
	);

	// 镜头
	const keys = [
		{f: 0, x: 800, y: 500, s: 0.64, rx: 10, ry: -12},
		{f: L(1) - 8, x: 800, y: 500, s: 0.66, rx: 4, ry: -4},
		{f: L(1) + 10, x: 868, y: 630, s: 1.42},
		{f: send + 4, x: 868, y: 630, s: 1.42},
		{f: send + 22, x: 868, y: 516, s: 1.42},
		{f: doneAt + 6, x: 868, y: 516, s: 1.42},
		{f: D, x: 868, y: 540, s: 1.3},
	];

	// 屏幕上方的注释气泡（差评君式标注）
	const curApi = docAt.reduce((acc, a, i) => (f >= a ? i : acc), -1);
	const showApi = f >= docAt[0] && f < paraAt;

	return (
		<Paper>
			<Camera keys={keys}>
				<CodexApp
					threadTitle="接入银企通银行流水"
					running={running}
					changes={f >= codeAt + 10 ? `+${Math.min(312, Math.round(lerp(f, codeAt + 10, doneAt, 24, 312)))}` : null}
					scroll={scroll}
					composer={
						sent ? (
							<span style={{color: '#7a7a7a'}}>和 Codex 一起工作</span>
						) : f >= typeStart ? (
							<Typed text={PROMPT} start={typeStart} cps={cps} caretColor="#ddd" />
						) : (
							<span style={{color: '#7a7a7a'}}>和 Codex 一起工作</span>
						)
					}
					filesPill={
						f >= doneAt ? (
							<div style={{background: '#262626', border: '1px solid #343434', borderRadius: 12, padding: '8px 16px', fontSize: 16, color: '#ddd', opacity: done}}>
								5 个文件已更改 <span style={{color: '#3fb950'}}>+312</span> <span style={{color: '#f85149'}}>-0</span>
							</div>
						) : null
					}
				>
					{conv}
				</CodexApp>
				<Cursor path={[{f: E(1) - 20, x: 1150, y: 980}, {f: send - 2, x: 1223, y: 949}]} clicks={[send]} />
			</Camera>
			{/* 标注 */}
			{showApi && curApi >= 0 && (
				<div style={{position: 'absolute', left: 60, right: 60, top: 900, display: 'flex', justifyContent: 'center'}}>
					<div key={curApi} style={{background: C.marker, color: '#062b17', fontFamily: FONT_MONO, fontSize: 36, fontWeight: 700, padding: '12px 26px', borderRadius: 14, boxShadow: '0 10px 40px rgba(22,217,122,.4)', transform: `scale(${lerp(f, docAt[curApi], docAt[curApi] + 6, 0.8, 1)})`}}>
						{API[curApi][0] && <span style={{marginRight: 14}}>{API[curApi][0]}</span>}
						{API[curApi][1]}
					</div>
				</div>
			)}
			{f >= okAt && f < doneAt + 20 && (
				<div style={{position: 'absolute', right: 70, top: 250, transform: `rotate(-6deg) scale(${lerp(f, okAt, okAt + 6, 1.6, 1)})`, background: C.green, color: '#062b17', fontFamily: `'Segoe UI Web', ${FONT_UI}`, fontSize: 80, fontWeight: 700, padding: '6px 30px', borderRadius: 18}}>
					200 ✓
				</div>
			)}
			<Sequence from={typeStart} durationInFrames={E(1) - typeStart}>
				<Audio src={staticFile('sfx/typing.wav')} volume={0.5} loop />
			</Sequence>
			<Sfx at={send} s="click" />
			{docAt.map((a, i) => (
				<Sfx key={i} at={a} s="pop" v={0.3} />
			))}
			<Sfx at={okAt} s="ding" v={0.6} />
		</Paper>
	);
};
