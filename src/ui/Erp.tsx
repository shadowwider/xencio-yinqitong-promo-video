import React from 'react';
import {FONT_UI, Icon} from '../lib';
import {WinFrame} from './Frames';

/** 一个典型国产企业 SaaS / ERP 的外壳（左侧深色导航 + 顶栏 + 面包屑） */
export const ERP_W = 1600;
export const ERP_H = 1000;

const NAV: [string, string, string[]?][] = [
	['home', '工作台'],
	['cart', '销售管理'],
	['box', '采购与库存'],
	['wallet', '资金管理', ['银行账户', '银行流水', '收付款', '资金日报']],
	['doc', '应收应付'],
	['chart', '经营报表'],
	['setting', '系统设置'],
];

export const ErpShell: React.FC<{children: React.ReactNode; active?: string; crumb: string[]; style?: React.CSSProperties}> = ({children, active = '银行流水', crumb, style}) => (
	<WinFrame
		w={ERP_W}
		h={ERP_H}
		title="云帆ERP - 资金管理"
		icon={<div style={{width: 16, height: 16, borderRadius: 4, background: 'linear-gradient(135deg,#2f6bff,#16c1ff)'}} />}
		style={style}
	>
		<div style={{display: 'flex', height: '100%', fontFamily: FONT_UI}}>
			<div style={{width: 216, background: '#001529', color: 'rgba(255,255,255,.65)', fontSize: 14, flexShrink: 0}}>
				<div style={{height: 60, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', color: '#fff', fontSize: 18, fontWeight: 700}}>
					<div style={{width: 26, height: 26, borderRadius: 7, background: 'linear-gradient(135deg,#2f6bff,#16c1ff)', display: 'grid', placeItems: 'center', fontSize: 15}}>云</div>
					云帆ERP
				</div>
				{NAV.map(([ic, name, sub]) => (
					<div key={name}>
						<div style={{height: 46, display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', color: sub ? '#fff' : undefined}}>
							<Icon n={ic} s={16} />
							<span style={{flex: 1}}>{name}</span>
							{sub && <Icon n="chev" s={12} />}
						</div>
						{sub && (
							<div style={{background: '#000c17'}}>
								{sub.map((s) => (
									<div
										key={s}
										style={{
											height: 42,
											display: 'flex',
											alignItems: 'center',
											paddingLeft: 48,
											background: s === active ? '#1677ff' : undefined,
											color: s === active ? '#fff' : undefined,
										}}
									>
										{s}
									</div>
								))}
							</div>
						)}
					</div>
				))}
			</div>
			<div style={{flex: 1, background: '#f5f5f5', display: 'flex', flexDirection: 'column', minWidth: 0}}>
				<div style={{height: 56, background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 18, fontSize: 14, color: '#555'}}>
					<Icon n="list" s={18} c="#555" />
					<span style={{color: '#999'}}>{crumb.slice(0, -1).join(' / ')} /</span>
					<span style={{color: '#222'}}>{crumb[crumb.length - 1]}</span>
					<div style={{flex: 1}} />
					<div style={{width: 220, height: 32, borderRadius: 6, background: '#f5f5f5', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', color: '#aaa'}}>
						<Icon n="search" s={15} c="#aaa" />
						搜索功能、单据
					</div>
					<Icon n="bell" s={18} c="#555" />
					<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
						<div style={{width: 28, height: 28, borderRadius: 14, background: '#fa8c16', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13}}>刘</div>
						刘会计 · 华东精密制造
					</div>
				</div>
				<div style={{flex: 1, padding: 20, position: 'relative', overflow: 'hidden'}}>{children}</div>
			</div>
		</div>
	</WinFrame>
);

export const Btn: React.FC<{children: React.ReactNode; primary?: boolean; style?: React.CSSProperties; icon?: string}> = ({children, primary, style, icon}) => (
	<div
		style={{
			height: 34,
			padding: '0 16px',
			borderRadius: 6,
			display: 'inline-flex',
			alignItems: 'center',
			gap: 6,
			fontSize: 14,
			background: primary ? '#1677ff' : '#fff',
			color: primary ? '#fff' : '#333',
			border: primary ? 'none' : '1px solid #d9d9d9',
			boxShadow: primary ? '0 2px 0 rgba(5,145,255,.1)' : undefined,
			...style,
		}}
	>
		{icon && <Icon n={icon} s={15} />}
		{children}
	</div>
);

// 样例流水（演示数据，字段名取自 /api/v2/bs/list 文档）
export const ROWS = [
	['2026-11-20', '招商银行 ****6612', '苏州恒力机械有限公司', 'R', '186,400.00', '', '1,302,566.20', '货款 HL-2611-087'],
	['2026-11-20', '招商银行 ****6612', '国网江苏省电力有限公司', 'P', '', '23,871.45', '1,116,166.20', '10月电费'],
	['2026-11-19', '工商银行 ****0937', '宁波东方轴承有限公司', 'R', '92,000.00', '', '1,140,037.65', '预付款'],
	['2026-11-19', '工商银行 ****0937', '上海顺丰速运有限公司', 'P', '', '6,215.00', '1,048,037.65', '物流费 11月上'],
	['2026-11-19', '建设银行 ****2280', '昆山华宇电子科技有限公司', 'R', '240,000.00', '', '1,054,252.65', '合同 HY2026-114 尾款'],
	['2026-11-18', '建设银行 ****2280', '员工工资代发户', 'P', '', '412,630.00', '814,252.65', '10月工资'],
	['2026-11-18', '招商银行 ****6612', '无锡新锐模具有限公司', 'P', '', '58,300.00', '1,226,882.65', '模具采购'],
	['2026-11-17', '工商银行 ****0937', '杭州远景自动化有限公司', 'R', '135,500.00', '', '1,285,182.65', '设备款'],
	['2026-11-17', '招商银行 ****6612', '国家税务总局苏州市税务局', 'P', '', '74,210.33', '1,149,682.65', '增值税'],
];

export const COLS = ['记账日期', '本方账户', '对方户名', '收入金额', '支出金额', '余额', '摘要'];
export const COLW = [120, 170, 250, 130, 130, 150, 200];

export const StatementTable: React.FC<{rows: number; flash?: number[]; colHi?: (number | false)[]; rowY?: (i: number) => number; rowO?: (i: number) => number}> = ({
	rows,
	colHi = [],
	rowY = () => 0,
	rowO = () => 1,
}) => (
	<div style={{background: '#fff', borderRadius: 8, fontSize: 14, color: '#333'}}>
		<div style={{display: 'flex', background: '#fafafa', borderBottom: '1px solid #f0f0f0', height: 48, alignItems: 'center', fontWeight: 700}}>
			{COLS.map((c, i) => (
				<div key={c} style={{width: COLW[i], padding: '0 14px', flexShrink: 0}}>
					<span style={{background: colHi[i] !== undefined && colHi[i] !== false ? `rgba(60,245,154,${colHi[i]})` : undefined, padding: '3px 4px', borderRadius: 3}}>{c}</span>
				</div>
			))}
		</div>
		{ROWS.slice(0, rows).map((r, i) => (
			<div key={i} style={{display: 'flex', height: 50, alignItems: 'center', borderBottom: '1px solid #f0f0f0', transform: `translateY(${rowY(i)}px)`, opacity: rowO(i)}}>
				{[r[0], r[1], r[2], r[4], r[5], r[6], r[7]].map((v, j) => (
					<div
						key={j}
						style={{
							width: COLW[j],
							padding: '0 14px',
							flexShrink: 0,
							whiteSpace: 'nowrap',
							overflow: 'hidden',
							textOverflow: 'ellipsis',
							color: j === 3 && v ? '#389e0d' : j === 4 && v ? '#cf1322' : undefined,
							fontFamily: j >= 3 && j <= 5 ? `'Segoe UI Web', ${FONT_UI}` : undefined,
							textAlign: j >= 3 && j <= 5 ? 'right' : undefined,
						}}
					>
						{v ? (j === 3 ? '+' + v : j === 4 ? '-' + v : v) : ''}
					</div>
				))}
			</div>
		))}
	</div>
);
