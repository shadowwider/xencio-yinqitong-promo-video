import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT_MONO, FONT_UI, Icon} from '../lib';

/** 按参考截图复刻的 Codex 桌面端（Windows，深色主题） */
export const CX_W = 1600;
export const CX_H = 1000;
export const CX_COL_X = 488; // 对话列左边（窗口坐标）
export const CX_COL_W = 760;

const bg = '#181818';
const side = '#1d1d1d';
const txt = '#e8e8e8';
const dim = '#9a9a9a';

const Spinner: React.FC<{s?: number}> = ({s = 14}) => {
	const f = useCurrentFrame();
	return (
		<svg width={s} height={s} viewBox="0 0 24 24" style={{transform: `rotate(${f * 14}deg)`}}>
			<circle cx="12" cy="12" r="9" stroke="#555" strokeWidth="2.4" fill="none" />
			<path d="M12 3a9 9 0 0 1 9 9" stroke="#ddd" strokeWidth="2.4" fill="none" strokeLinecap="round" />
		</svg>
	);
};

const SideItem: React.FC<{children: React.ReactNode; active?: boolean; indent?: boolean; folder?: boolean; spin?: boolean}> = ({children, active, indent, folder, spin}) => (
	<div
		style={{
			height: 36,
			display: 'flex',
			alignItems: 'center',
			gap: 10,
			padding: `0 12px 0 ${indent ? 38 : 12}px`,
			margin: '0 8px',
			borderRadius: 8,
			background: active ? '#2c2c2c' : undefined,
			color: txt,
			fontSize: 15,
			whiteSpace: 'nowrap',
		}}
	>
		{folder && <Icon n="folder" s={17} c="#cfcfcf" />}
		<span style={{flex: 1, overflow: 'hidden', textOverflow: 'ellipsis'}}>{children}</span>
		{spin && <Spinner />}
	</div>
);

export const CodexApp: React.FC<{
	children: React.ReactNode; // 对话内容
	composer: React.ReactNode; // 输入框里的文字
	running?: boolean;
	changes?: string | null;
	threadTitle: string;
	appName?: string; // 侧栏左上角的名字
	scroll?: number;
	style?: React.CSSProperties;
	filesPill?: React.ReactNode;
}> = ({appName = 'Codex', children, composer, running, changes, threadTitle, scroll = 0, style, filesPill}) => (
	<div
		style={{
			position: 'absolute',
			width: CX_W,
			height: CX_H,
			background: bg,
			borderRadius: 10,
			overflow: 'hidden',
			fontFamily: FONT_UI,
			color: txt,
			boxShadow: '0 50px 120px rgba(0,0,0,.55), 0 0 0 1px #2e2e2e',
			...style,
		}}
	>
		{/* 顶部菜单栏 */}
		<div style={{height: 42, display: 'flex', alignItems: 'center', gap: 22, padding: '0 16px', fontSize: 15, color: '#cfcfcf', background: side}}>
			<Icon n="back" s={17} c="#777" />
			<Icon n="fwd" s={17} c="#777" />
			<Icon n="sidebar" s={17} c="#aaa" />
			<span style={{marginLeft: 14}}>文件</span>
			<span>编辑</span>
			<span>视图</span>
			<span>帮助</span>
			<div style={{flex: 1}} />
			{['M5 12h14', 'M7 7h10v10H7z', 'M6 6l12 12M18 6L6 18'].map((d, i) => (
				<svg key={i} width="13" height="13" viewBox="0 0 24 24" style={{margin: '0 12px'}}>
					<path d={d} stroke="#ccc" strokeWidth="1.6" fill="none" />
				</svg>
			))}
		</div>
		<div style={{display: 'flex', height: CX_H - 42}}>
			{/* 图标栏 */}
			<div style={{width: 58, background: side, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, paddingTop: 10}}>
				<div style={{width: 38, height: 38, borderRadius: 10, background: '#2f2f2f', display: 'grid', placeItems: 'center', position: 'relative'}}>
					<Icon n="home" s={20} c="#fff" fill="#fff" />
					<div style={{position: 'absolute', right: 3, top: 3, width: 8, height: 8, borderRadius: 4, background: '#f5a623'}} />
				</div>
				{['plugin', 'clock', 'book', 'globe', 'dots', 'branch', 'grid'].map((n) => (
					<Icon key={n} n={n} s={20} c="#9a9a9a" />
				))}
				<div style={{flex: 1}} />
				<div style={{width: 30, height: 30, borderRadius: 15, background: '#f2b01e', color: '#3a2a00', fontSize: 12, fontWeight: 700, display: 'grid', placeItems: 'center', marginBottom: 18}}>CW</div>
			</div>
			{/* 侧边栏 */}
			<div style={{width: 300, background: side, borderRight: '1px solid #262626', paddingTop: 8}}>
				<div style={{display: 'flex', alignItems: 'center', padding: '6px 20px 14px', gap: 8}}>
					<span style={{fontSize: 21, fontWeight: 700}}>{appName}</span>
					<Icon n="chev" s={14} c="#aaa" />
					<div style={{flex: 1}} />
					<Icon n="bell" s={18} c="#aaa" />
					<Icon n="search" s={18} c="#aaa" style={{marginLeft: 12}} />
				</div>
				<div style={{margin: '0 8px 14px', height: 40, borderRadius: 9, background: '#2a2a2a', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', fontSize: 15}}>
					<Icon n="newchat" s={17} c="#ddd" />
					新聊天
				</div>
				<div style={{fontSize: 14, color: dim, padding: '6px 20px'}}>置顶</div>
				<SideItem>整理 Q3 回款对账脚本</SideItem>
				<div style={{fontSize: 14, color: dim, padding: '14px 20px 6px'}}>项目</div>
				<SideItem folder>yunfan-erp</SideItem>
				<SideItem indent active spin={running}>
					{threadTitle}
				</SideItem>
				<SideItem indent>修复库存导出分页</SideItem>
				<SideItem indent>销售报表加毛利列</SideItem>
				<SideItem folder>finance-report</SideItem>
				<SideItem indent>月结凭证自动生成</SideItem>
				<SideItem indent>应收账龄看板</SideItem>
				<SideItem folder>crm-web</SideItem>
				<SideItem indent>客户去重规则</SideItem>
				<SideItem folder>D:\code\scripts</SideItem>
				<SideItem indent>批量重命名发票 PDF</SideItem>
			</div>
			{/* 主区域 */}
			<div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>
				<div style={{height: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 28px', fontSize: 16, fontWeight: 700, position: 'relative', zIndex: 2, background: bg}}>
					<Icon n="folder" s={18} c="#ddd" />
					yunfan-erp
					<Icon n="chev" s={14} c="#aaa" />
					<div style={{flex: 1}} />
					<Icon n="share" s={18} c="#bbb" />
					<div style={{width: 32, height: 32, borderRadius: 8, background: '#2a2a2a', display: 'grid', placeItems: 'center', marginLeft: 8}}>
						<Icon n="list" s={17} c="#ddd" />
					</div>
					<Icon n="panel" s={18} c="#bbb" style={{marginLeft: 8}} />
				</div>
				{changes && (
					<div style={{position: 'absolute', right: 18, top: 70, width: 290, borderRadius: 12, background: '#232323', border: '1px solid #2f2f2f', padding: '14px 18px', zIndex: 3}}>
						<div style={{display: 'flex', fontSize: 15, color: '#ddd'}}>
							yunfan-erp<div style={{flex: 1}} />
							<Icon n="dots" s={18} c="#aaa" w={3} />
						</div>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, fontSize: 15}}>
							<Icon n="file" s={16} c="#ddd" />
							变更
							<div style={{flex: 1}} />
							<span style={{color: '#3fb950'}}>{changes}</span>
							<span style={{color: '#f85149'}}>-0</span>
						</div>
					</div>
				)}
				{/* 对话列 */}
				<div style={{position: 'absolute', left: CX_COL_X - 358, top: 56, width: CX_COL_W, bottom: 178, overflow: 'hidden'}}>
					<div style={{transform: `translateY(${-scroll}px)`, paddingTop: 16}}>{children}</div>
				</div>
				{filesPill && <div style={{position: 'absolute', left: CX_COL_X - 358, width: CX_COL_W, bottom: 188, display: 'flex', justifyContent: 'center', zIndex: 3}}>{filesPill}</div>}
				{/* 输入框 */}
				<div style={{position: 'absolute', left: CX_COL_X - 358 - 10, width: CX_COL_W + 20, bottom: 20, height: 150, borderRadius: 22, background: '#262626', border: '1px solid #343434', padding: '16px 20px', zIndex: 3}}>
					<div style={{fontSize: 16, color: txt, lineHeight: 1.55, height: 78, overflow: 'hidden'}}>{composer}</div>
					<div style={{position: 'absolute', left: 18, right: 18, bottom: 14, display: 'flex', alignItems: 'center', gap: 16, fontSize: 15}}>
						<Icon n="plus" s={20} c="#ddd" />
						<span style={{color: '#f5a623', display: 'flex', alignItems: 'center', gap: 5}}>
							<Icon n="warn" s={16} c="#f5a623" />
							完全访问
						</span>
						<div style={{flex: 1}} />
						{running && <Spinner s={15} />}
						<span style={{display: 'flex', alignItems: 'center', gap: 5, color: '#ddd'}}>
							<Icon n="bolt" s={15} c="#ddd" fill="#ddd" />
							GPT-Pro <span style={{color: dim}}>极高</span>
							<Icon n="chev" s={13} c="#aaa" />
						</span>
						<Icon n="mic" s={18} c="#ddd" />
						<div style={{width: 34, height: 34, borderRadius: 17, background: running ? '#f5a623' : '#e8e8e8', display: 'grid', placeItems: 'center'}}>
							{running ? <div style={{width: 11, height: 11, borderRadius: 2, background: '#fff'}} /> : <Icon n="arrowup" s={18} c="#111" w={2.4} />}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
);

/** 对话里的工具调用行（灰色小字+图标） */
export const ToolLine: React.FC<{icon: string; children: React.ReactNode; style?: React.CSSProperties; hi?: boolean}> = ({icon, children, style, hi}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 16, color: hi ? '#e8e8e8' : dim, height: 38, whiteSpace: 'nowrap', overflow: 'hidden', ...style}}>
		<Icon n={icon} s={17} c={hi ? '#16D97A' : '#8a8a8a'} />
		<span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{children}</span>
	</div>
);

export const Para: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{fontSize: 17, lineHeight: 1.75, color: txt, fontWeight: 700, margin: '10px 0 14px', ...style}}>{children}</div>
);

export const Code: React.FC<{children: React.ReactNode}> = ({children}) => (
	<code style={{fontFamily: FONT_MONO, fontSize: 15, background: '#2b2b2b', borderRadius: 5, padding: '1px 6px', fontWeight: 400, color: '#e6e6e6'}}>{children}</code>
);

/** 简单 TS 语法着色 */
const KW = /\b(const|async|function|await|return|export|import|from|new|type|string|object|undefined)\b/g;
export const hl = (line: string) => {
	const parts: React.ReactNode[] = [];
	const re = /('[^']*'|`[^`]*`)|(\/\/.*$)|\b(const|async|function|await|return|export|import|from|new|type|undefined)\b|\b(\d+)\b/g;
	let last = 0;
	let m: RegExpExecArray | null;
	let k = 0;
	while ((m = re.exec(line))) {
		if (m.index > last) parts.push(line.slice(last, m.index));
		const color = m[1] ? '#a5d6ff' : m[2] ? '#8b949e' : m[3] ? '#ff7b72' : '#79c0ff';
		parts.push(
			<span key={k++} style={{color}}>
				{m[0]}
			</span>,
		);
		last = m.index + m[0].length;
	}
	parts.push(line.slice(last));
	void KW;
	return parts;
};

export const DiffBlock: React.FC<{file: string; lines: string[]; shown: number; add: string}> = ({file, lines, shown, add}) => (
	<div style={{borderRadius: 12, border: '1px solid #2f2f2f', overflow: 'hidden', margin: '8px 0 14px', background: '#141414'}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 10, height: 40, padding: '0 14px', background: '#1f1f1f', fontSize: 14, color: '#ccc'}}>
			<Icon n="file" s={15} c="#ccc" />
			<span style={{fontFamily: FONT_MONO}}>{file}</span>
			<span style={{color: '#3fb950'}}>{add}</span>
			<span style={{color: '#f85149'}}>-0</span>
		</div>
		<div style={{padding: '8px 0', fontFamily: FONT_MONO, fontSize: 14, lineHeight: '22px'}}>
			{lines.slice(0, shown).map((l, i) => (
				<div key={i} style={{display: 'flex', background: 'rgba(46,160,67,.13)', whiteSpace: 'pre', color: '#e6edf3'}}>
					<span style={{width: 40, textAlign: 'right', color: '#6e7681', paddingRight: 10}}>{i + 1}</span>
					<span style={{color: '#3fb950', width: 16}}>+</span>
					<span>{hl(l)}</span>
				</div>
			))}
		</div>
	</div>
);

export const TermBlock: React.FC<{cmd: string; out: React.ReactNode[]; shown: number}> = ({cmd, out, shown}) => (
	<div style={{borderRadius: 12, border: '1px solid #2f2f2f', overflow: 'hidden', margin: '8px 0 14px', background: '#0f0f0f'}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 10, height: 38, padding: '0 14px', background: '#1f1f1f', fontSize: 14, color: '#ccc'}}>
			<Icon n="term" s={15} c="#ccc" />
			Shell
		</div>
		<div style={{padding: '10px 16px', fontFamily: FONT_MONO, fontSize: 14, lineHeight: '24px', color: '#d0d0d0', whiteSpace: 'pre'}}>
			<div>
				<span style={{color: '#7ee787'}}>PS D:\code\yunfan-erp&gt;</span> {cmd}
			</div>
			{out.slice(0, shown).map((o, i) => (
				<div key={i}>{o}</div>
			))}
		</div>
	</div>
);
