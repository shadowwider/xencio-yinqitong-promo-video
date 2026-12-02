import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_UI, Icon, Paper, Sfx, lerp, useScene, useSpring} from '../lib';
import {Btn, ErpShell, ROWS, StatementTable} from '../ui/Erp';
import {Phone} from '../ui/Frames';
import {BankLogo, BrandLogo, bank} from '../brand';

/**
 * 结果：客户在系统里点「授权银行账户」，银企通的授权页直接打开（电脑、手机一模一样，没有“复制链接”这一步），
 * 自己授权、3 分钟签好，流水自动进系统。
 * L0 电脑上点按钮 → 授权页直接打开；L1 电脑上签好；L2 手机上点 → 签好；L3 两端并排：页面银企通已做好；L4 流水进来
 */

// 文档里的签约 / 同步状态（/api/v2/customer/syncDataInfo）
export const STATUS = ['未签约', '签约中', '签约成功', '数据同步中', '数据同步完成'];
export const PICK = ['工商银行', '招商银行', '建设银行', '中国银行', '平安银行', '宁波银行'];

/** 银企通提供的授权页（自适应：电脑上是弹窗，手机上是整页），宽 724 */
export const SignPage: React.FC<{pick: number; auth: number; st: number}> = ({pick, auth, st}) => {
	const f = useCurrentFrame();
	return (
		<div style={{padding: '18px 40px', fontFamily: FONT_UI, width: 724, boxSizing: 'border-box'}}>
			<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '6px 0 26px'}}>
				<BrandLogo w={300} />
				<div style={{fontSize: 24, color: '#6b4ce6', background: '#f1edff', borderRadius: 30, padding: '8px 18px', fontWeight: 700}}>⏱ 预计 3 分钟</div>
			</div>
			<div style={{fontSize: 46, fontWeight: 700, color: '#111'}}>银行账户授权</div>
			<div style={{marginTop: 18, background: '#fff', borderRadius: 22, padding: '22px 26px', fontSize: 26, color: '#555', lineHeight: 1.6}}>
				授权企业：<b style={{color: '#111'}}>华东精密制造有限公司</b>
				<div style={{fontSize: 23, color: '#888'}}>由企业本人在网银完成授权，可随时解除</div>
			</div>
			<div style={{marginTop: 30, fontSize: 28, fontWeight: 700, color: '#333'}}>① 选择开户银行</div>
			<div style={{marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
				{PICK.map((b, i) => {
					const on = i === 1 && f >= pick;
					return (
						<div key={b} style={{height: 92, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', fontSize: 28, fontWeight: 700, color: '#222', boxShadow: on ? '0 0 0 4px #6b4ce6' : '0 0 0 1px #e6e6e6'}}>
							<BankLogo code={bank(b).code} s={46} />
							{b}
						</div>
					);
				})}
			</div>
			<div style={{marginTop: 30, fontSize: 28, fontWeight: 700, color: '#333'}}>② 登录网银，确认授权</div>
			<div style={{marginTop: 16, height: 96, borderRadius: 48, background: f >= auth && f < auth + 5 ? '#4f32c2' : '#6b4ce6', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 700, opacity: f >= pick ? 1 : 0.4}}>
				前往招商银行网银授权
			</div>
			<div style={{marginTop: 30, fontSize: 28, fontWeight: 700, color: '#333'}}>③ 签约状态</div>
			<div style={{marginTop: 14, display: 'flex', gap: 10}}>
				{STATUS.slice(0, 3).map((s, i) => {
					const done = i < st || st >= 2;
					const cur = i === st && st < 2;
					return (
						<div key={s} style={{flex: 1, height: 70, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 26, fontWeight: 700, background: done ? '#e9f9ef' : cur ? '#eef3ff' : '#f0f0f0', color: done ? '#16a34a' : cur ? '#1677ff' : '#aaa'}}>
							{done && <Icon n="check" s={24} c="#16a34a" w={3} />}
							{s}
						</div>
					);
				})}
			</div>
		</div>
	);
};

// ── 电脑端：桌面版授权弹窗（左品牌引导 + 右选银行，ERP 坐标；内容区原点 216,94，尺寸 1384×906） ──
export const DW = 1000;
export const DH = 640;
export const DX = 216 + (1384 - DW) / 2; // 弹窗左上角（ERP 坐标）
export const DY = 94 + (906 - DH) / 2;
export const LP = 330; // 左侧品牌栏宽
export const RP = DW - LP;
export const PAD = 36;
export const TILE_W = (RP - PAD * 2 - 16 * 2) / 3;
export const TILE_H = 70;
export const GRID_Y = 196;
export const DESK_BANKS = ['工商银行', '招商银行', '建设银行', '中国银行', '平安银行', '宁波银行', '浦发银行', '中信银行', '兴业银行'];
export const tileAt = (i: number) => ({x: LP + PAD + (i % 3) * (TILE_W + 16), y: GRID_Y + Math.floor(i / 3) * (TILE_H + 14)});
export const FOOT_H = 96;
export const BTN = {w: 250, h: 54};
// 点击位置（ERP 坐标）
export const D_PICK = {x: DX + tileAt(1).x + TILE_W / 2, y: DY + tileAt(1).y + TILE_H / 2};
export const D_AUTH = {x: DX + DW - PAD - BTN.w / 2, y: DY + DH - FOOT_H / 2};
export const PURPLE = '#6b4ce6';

export const DeskSign: React.FC<{pick: number; auth: number; st: number}> = ({pick, auth, st}) => {
	const f = useCurrentFrame();
	const picked = f >= pick;
	const step = st >= 2 ? 3 : st >= 1 ? 2 : picked ? 1 : 0;
	const steps = ['选择开户银行', '网银登录确认', '授权完成'];
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', fontFamily: FONT_UI, background: '#fff'}}>
			{/* 左：品牌 + 步骤 */}
			<div style={{width: LP, flexShrink: 0, position: 'relative', background: 'linear-gradient(160deg,#7b5cf0 0%,#5a3bd6 55%,#4527b8 100%)', color: '#fff', padding: '34px 32px', boxSizing: 'border-box', overflow: 'hidden'}}>
				<div style={{position: 'absolute', right: -80, top: -60, width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,.08)'}} />
				<div style={{position: 'absolute', left: -60, bottom: -90, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,.06)'}} />
				<BrandLogo w={230} white />
				<div style={{marginTop: 34, fontSize: 30, fontWeight: 700}}>银行账户授权</div>
				<div style={{marginTop: 8, fontSize: 17, color: 'rgba(255,255,255,.75)'}}>企业本人在网银完成，可随时解除</div>
				<div style={{marginTop: 34, position: 'relative'}}>
					<div style={{position: 'absolute', left: 17, top: 20, bottom: 20, width: 2, background: 'rgba(255,255,255,.25)'}} />
					{steps.map((s, i) => {
						const done = i < step;
						const cur = i === step;
						return (
							<div key={s} style={{display: 'flex', alignItems: 'center', gap: 16, height: 62, position: 'relative'}}>
								<div style={{width: 36, height: 36, borderRadius: 18, display: 'grid', placeItems: 'center', fontSize: 17, fontWeight: 700, background: done ? '#fff' : cur ? 'rgba(255,255,255,.22)' : '#5a3bd6', color: done ? PURPLE : '#fff', border: done ? 'none' : `2px solid rgba(255,255,255,${cur ? 0.95 : 0.35})`, boxSizing: 'border-box'}}>
									{done ? <Icon n="check" s={18} c={PURPLE} w={3} /> : i + 1}
								</div>
								<div style={{fontSize: 19, fontWeight: cur || done ? 700 : 400, color: cur || done ? '#fff' : 'rgba(255,255,255,.6)'}}>{s}</div>
							</div>
						);
					})}
				</div>
				<div style={{position: 'absolute', left: 32, right: 32, bottom: 30, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 16, color: 'rgba(255,255,255,.85)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
						<Icon n="clock" s={18} c="#fff" />
						预计 3 分钟完成
					</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
						<Icon n="shield" s={18} c="#fff" />
						银行级加密 · 只读流水权限
					</div>
				</div>
			</div>

			{/* 右：内容 */}
			<div style={{flex: 1, position: 'relative'}}>
				<div style={{position: 'absolute', right: 22, top: 20, width: 36, height: 36, borderRadius: 8, display: 'grid', placeItems: 'center', background: '#f5f5f7'}}>
					<Icon n="cross" s={18} c="#888" />
				</div>
				{st < 1 ? (
					<>
						<div style={{position: 'absolute', left: PAD, top: 34, fontSize: 28, fontWeight: 700, color: '#141414'}}>选择开户银行</div>
						<div style={{position: 'absolute', left: PAD, top: 82, fontSize: 17, color: '#888'}}>
							授权企业：<b style={{color: '#333'}}>华东精密制造有限公司</b>
						</div>
						<div style={{position: 'absolute', left: PAD, right: PAD, top: 124, height: 50, borderRadius: 10, background: '#f5f5f7', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', fontSize: 17, color: '#aaa'}}>
							<Icon n="search" s={18} c="#aaa" />
							搜索银行名称
						</div>
						{DESK_BANKS.map((b, i) => {
							const t = tileAt(i);
							const on = i === 1 && picked;
							return (
								<div key={b} style={{position: 'absolute', left: t.x - LP, top: t.y, width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 12, background: on ? '#f4f0ff' : '#fff', border: on ? `2px solid ${PURPLE}` : '1px solid #e8e8ec', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', fontSize: 19, fontWeight: 600, color: '#222'}}>
									<BankLogo code={bank(b).code} s={34} />
									{b}
									{on && (
										<div style={{position: 'absolute', right: -1, top: -1, width: 26, height: 26, borderRadius: '0 11px 0 11px', background: PURPLE, display: 'grid', placeItems: 'center'}}>
											<Icon n="check" s={14} c="#fff" w={3} />
										</div>
									)}
								</div>
							);
						})}
						<div style={{position: 'absolute', left: PAD, right: PAD, top: GRID_Y + 3 * (TILE_H + 14) + 6, display: 'flex', justifyContent: 'space-between', fontSize: 16, color: '#999'}}>
							<span>共 15 家云直联银行 · 线上签约，无需前置机</span>
							<span style={{color: PURPLE}}>查看全部 ›</span>
						</div>
					</>
				) : (
					<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
						{st >= 2 ? (
							<div style={{width: 96, height: 96, borderRadius: 48, margin: '0 auto', background: '#e9f9ef', display: 'grid', placeItems: 'center', transform: `scale(${Math.min(1, 0.6 + 0.08 * Math.max(0, f - auth - 16))})`}}>
								<Icon n="check" s={52} c="#16a34a" w={3.2} />
							</div>
						) : (
							<div style={{width: 96, height: 96, borderRadius: 48, margin: '0 auto', border: '6px solid #ece8ff', borderTopColor: PURPLE, boxSizing: 'border-box', transform: `rotate(${f * 18}deg)`}} />
						)}
						<div style={{marginTop: 28, fontSize: 30, fontWeight: 700, color: '#141414'}}>{st >= 2 ? '授权成功' : '正在等待网银确认…'}</div>
						<div style={{marginTop: 12, fontSize: 18, color: '#888'}}>{st >= 2 ? '招商银行 ****6612 · 流水将自动同步到云帆ERP' : '已在新窗口打开招商银行企业网银'}</div>
					</div>
				)}
				{/* 底部操作栏 */}
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: FOOT_H, borderTop: '1px solid #f0f0f2', display: 'flex', alignItems: 'center', gap: 14, padding: `0 ${PAD}px`, boxSizing: 'border-box'}}>
					<div style={{flex: 1, fontSize: 16, color: '#999', display: 'flex', alignItems: 'center', gap: 6}}>
						<Icon n="shield" s={16} c="#bbb" />由银企通提供
					</div>
					{st < 2 && (
						<div style={{height: BTN.h, padding: '0 26px', borderRadius: 10, border: '1px solid #ddd', display: 'grid', placeItems: 'center', fontSize: 18, color: '#555'}}>取消</div>
					)}
					<div style={{width: BTN.w, height: BTN.h, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 19, fontWeight: 700, color: '#fff', background: st >= 2 ? '#16a34a' : f >= auth && f < auth + 5 ? '#4f32c2' : PURPLE, opacity: picked ? 1 : 0.45, boxShadow: picked ? '0 6px 16px rgba(107,76,230,.3)' : undefined}}>
						{st >= 2 ? '完成' : st >= 1 ? '等待确认…' : '前往网银授权'}
						{st < 1 && <Icon n="chevr" s={18} c="#fff" w={2.4} />}
					</div>
				</div>
			</div>
		</div>
	);
};

/** 电脑端：系统里直接弹出的桌面授权弹窗（不是链接） */
export const PcSign: React.FC<{p: number; pick: number; auth: number; st: number}> = ({p, pick, auth, st}) => (
	<>
		<div style={{position: 'absolute', inset: 0, background: `rgba(15,18,30,${0.45 * p})`}} />
		<div
			style={{
				position: 'absolute',
				left: DX - 216,
				top: DY - 94,
				width: DW,
				height: DH,
				transform: `scale(${0.94 + 0.06 * p})`,
				opacity: p,
				borderRadius: 18,
				overflow: 'hidden',
				boxShadow: '0 30px 80px rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.06)',
			}}
		>
			<DeskSign pick={pick} auth={auth} st={st} />
		</div>
	</>
);

/** 云帆 ERP「银行流水」页 */
export const ErpView: React.FC<{click: number; st: number; rows: number; rowsAt: number; colHi?: (number | false)[]; modal?: React.ReactNode}> = ({click, st, rows, rowsAt, colHi, modal}) => {
	const f = useCurrentFrame();
	const synced = st >= 4;
	return (
		<ErpShell crumb={['资金管理', '银行流水']}>
			<div style={{background: '#fff', borderRadius: 8, padding: '18px 22px', marginBottom: 16, fontFamily: FONT_UI, display: 'flex', alignItems: 'center', gap: 12}}>
				<span style={{fontSize: 18, fontWeight: 700}}>银行流水</span>
				{synced ? (
					<span style={{fontSize: 13, color: '#389e0d', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 4, padding: '2px 8px'}}>● 数据同步完成 · 刚刚</span>
				) : (
					<span style={{fontSize: 13, color: st >= 2 ? '#389e0d' : '#999', background: '#fafafa', border: '1px solid #eee', borderRadius: 4, padding: '2px 8px'}}>{st > 0 ? STATUS[st] + (st === 2 ? ' · 招商银行' : '…') : '未连接银行'}</span>
				)}
				<span style={{fontSize: 13, color: '#999'}}>数据来源：银企通 API</span>
				<div style={{flex: 1}} />
				<Btn icon="filter">筛选</Btn>
				<Btn icon="refresh">同步流水</Btn>
				<Btn primary icon="link" style={{background: f >= click && f < click + 5 ? '#0958d9' : '#1677ff'}}>
					授权银行账户
				</Btn>
			</div>
			{rows > 0 ? (
				<StatementTable rows={rows} colHi={colHi} rowO={(i) => lerp(f, rowsAt + i * 4, rowsAt + i * 4 + 6, 0, 1)} rowY={(i) => lerp(f, rowsAt + i * 4, rowsAt + i * 4 + 8, -20, 0)} />
			) : (
				<div style={{background: '#fff', borderRadius: 8, height: 560, display: 'grid', placeItems: 'center', color: '#aaa', fontSize: 16, fontFamily: FONT_UI}}>暂无数据，请先授权银行账户</div>
			)}
			{modal}
		</ErpShell>
	);
};

/** 手机端：同一个 ERP 的移动版，点同一个按钮，授权页直接打开 */
export const PhoneErp: React.FC<{tap: number; pick: number; auth: number; st: number}> = ({tap, pick, auth, st}) => {
	const f = useCurrentFrame();
	const slide = lerp(f, tap + 3, tap + 15, 0, 1);
	return (
		<Phone time="10:35">
			<div style={{position: 'absolute', left: 0, right: 0, top: 70, bottom: 0, overflow: 'hidden'}}>
				<div style={{position: 'absolute', inset: 0, transform: `translateX(${-slide * 30}%)`}}>
					<div style={{height: 110, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 16, background: '#fff', borderBottom: '1px solid #eee'}}>
						<Icon n="back" s={40} c="#1f2329" w={2.2} />
						<div style={{flex: 1, textAlign: 'center', fontSize: 34, fontWeight: 700, color: '#1f2329', marginRight: 40}}>银行流水</div>
					</div>
					<div style={{margin: '30px 36px', background: '#fff', borderRadius: 24, padding: '30px 32px', fontSize: 28, color: '#555'}}>
						<div style={{fontSize: 32, fontWeight: 700, color: '#111'}}>华东精密制造有限公司</div>
						<div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 10}}>
							<span style={{width: 14, height: 14, borderRadius: 7, background: '#ccc'}} />
							未连接银行
						</div>
					</div>
					<div style={{margin: '0 36px', height: 420, background: '#fff', borderRadius: 24, display: 'grid', placeItems: 'center', color: '#aaa', fontSize: 28}}>
						<div style={{textAlign: 'center'}}>
							<Icon n="bank" s={90} c="#c9c9c9" w={1.4} />
							<div style={{marginTop: 16}}>暂无数据，请先授权银行账户</div>
						</div>
					</div>
					<div style={{position: 'absolute', left: 60, right: 60, top: 700, height: 100, borderRadius: 50, background: f >= tap && f < tap + 5 ? '#0958d9' : '#1677ff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 36, fontWeight: 700, boxShadow: '0 12px 30px rgba(22,119,255,.35)'}}>
						<Icon n="link" s={34} c="#fff" w={2.4} />
						授权银行账户
					</div>
				</div>
				{slide > 0 && (
					<div style={{position: 'absolute', inset: 0, background: '#f5f6f7', transform: `translateX(${(1 - slide) * 100}%)`, boxShadow: '-20px 0 40px rgba(0,0,0,.12)'}}>
						<SignPage pick={pick} auth={auth} st={st} />
					</div>
				)}
			</div>
		</Phone>
	);
};

// 手机里的点击位置（Phone 自然坐标：屏幕原点 18,18 + 状态栏 70）
export const PH = (x: number, y: number) => ({x: 18 + x, y: 88 + y});

export const Tag: React.FC<{o: number; children: React.ReactNode; style?: React.CSSProperties; alt?: boolean}> = ({o, children, style, alt}) => (
	<div style={{position: 'absolute', opacity: o, background: alt ? C.marker : C.ink, color: alt ? C.ink : C.marker, fontFamily: FONT_UI, fontSize: 38, fontWeight: 700, padding: '10px 20px', borderRadius: 12, lineHeight: 1.3, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Result: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const s0 = E(0) - L(0);
	const s2 = E(2) - L(2);
	const s4 = E(4) - L(4);

	// ── 电脑端 ──
	const click = L(0) + Math.round(s0 * 0.42); // “客户点一下「授权银行账户」”
	const pcIn = useSpring(click + 3, {damping: 16, stiffness: 160});
	const pcPick = Math.min(L(1) + 2, Math.max(click + 24, L(1) - 10));
	const pcAuth = pcPick + 14;
	const pcSt = f >= pcAuth + 16 ? 2 : f >= pcAuth + 4 ? 1 : 0;
	const pcOut = lerp(f, L(3) - 6, L(3) + 4, 0, 1);

	// ── 手机端 ──
	const phoneIn = useSpring(L(2) - 6, {damping: 15, stiffness: 120});
	const tap = L(2) + Math.round(s2 * 0.14);
	const phPick = L(2) + Math.round(s2 * 0.42);
	const phAuth = L(2) + Math.round(s2 * 0.58);
	const phSt = f >= L(2) + Math.round(s2 * 0.82) ? 2 : f >= phAuth + 4 ? 1 : 0;

	// ── 并排：同一个授权页 ──
	const two = lerp(f, L(3) - 6, L(3) + 10, 0, 1);
	const twoOut = lerp(f, L(4) - 6, L(4) + 8, 0, 1);
	const phoneShown = f >= L(2) - 6 && twoOut < 1;

	// ── 流水进来 ──
	const st = f >= L(4) + 22 ? 4 : f >= L(4) ? 3 : pcSt;
	const rowsAt = L(4) + 28;
	const rows = Math.max(0, Math.min(ROWS.length, Math.floor((f - rowsAt) / 4) + 1));
	const hiAt = [0.36, 0.48, 0.62, 0.76].map((p) => L(4) + Math.round(s4 * p));
	const colHi: (number | false)[] = [
		lerp(f, hiAt[0], hiAt[0] + 6, 0, 1),
		false,
		lerp(f, hiAt[1], hiAt[1] + 6, 0, 1),
		lerp(f, hiAt[2], hiAt[2] + 6, 0, 1),
		lerp(f, hiAt[2], hiAt[2] + 6, 0, 1),
		lerp(f, hiAt[3], hiAt[3] + 6, 0, 1),
	];

	const mid = {x: DX + DW / 2, y: DY + DH / 2};
	const keys = [
		{f: 0, x: 900, y: 420, s: 0.7, rx: 6, ry: 8},
		{f: 16, x: 1330, y: 240, s: 1.5},
		{f: click + 6, x: 1330, y: 240, s: 1.5},
		{f: click + 22, x: mid.x, y: mid.y, s: 1.04},
		{f: L(2) - 8, x: mid.x, y: mid.y, s: 1.04},
		{f: L(2) + 8, x: 800, y: 480, s: 0.8},
		{f: L(4) + 10, x: 800, y: 480, s: 0.8},
		{f: L(4) + 34, x: 600, y: 420, s: 1.45},
		{f: hiAt[1] + 4, x: 640, y: 420, s: 1.45},
		{f: hiAt[2] + 10, x: 1010, y: 420, s: 1.45},
		{f: E(4), x: 1060, y: 420, s: 1.45},
		{f: D, x: 900, y: 460, s: 0.9},
	];
	const pPick = D_PICK;
	const pAuth = D_AUTH;

	// 手机：屏幕坐标
	const PS = 0.66;
	const px = 540 - (760 * PS) / 2;
	const py = 235;
	const hTap = PH(362, 750);
	const hPick = PH(527, 443);
	const hAuth = PH(362, 844);

	// 并排小图
	const MON = 0.36; // ERP 缩小
	const PH2 = 0.34; // 手机缩小
	const erpModal = (sF: number) => <PcSign p={1} pick={-1} auth={-1} st={sF} />;

	return (
		<Paper>
			<Camera keys={keys}>
				<ErpView click={click} st={st} rows={rows} rowsAt={rowsAt} colHi={colHi} modal={f >= click + 3 && pcOut < 1 ? <div style={{position: 'absolute', inset: 0, opacity: 1 - pcOut}}><PcSign p={pcIn} pick={pcPick} auth={pcAuth} st={pcSt} /></div> : null} />
				<Cursor
					path={[
						{f: 6, x: 1100, y: 420},
						{f: click - 4, x: 1500, y: 150},
						{f: pcPick - 10, x: pPick.x, y: pPick.y},
						{f: pcAuth - 6, x: pAuth.x, y: pAuth.y},
						{f: L(2), x: pAuth.x + 60, y: pAuth.y + 80},
					]}
					clicks={[click, pcPick, pcAuth]}
				/>
			</Camera>

			{/* 电脑端标注 */}
			<Tag o={lerp(f, click + 10, click + 18, 0, 1) * lerp(f, L(2) - 10, L(2), 1, 0)} style={{left: 40, top: 236, transform: 'rotate(-3deg)', fontSize: 34}}>
				💻 电脑上：点一下，直接签
			</Tag>
			<Tag alt o={lerp(f, pcAuth + 16, pcAuth + 24, 0, 1) * lerp(f, L(2) - 10, L(2), 1, 0)} style={{right: 40, top: 250, transform: 'rotate(3deg)'}}>
				不用复制链接
			</Tag>

			{/* 手机端 */}
			{phoneShown && (
				<>
					<div style={{position: 'absolute', inset: 0, background: `rgba(20,20,20,${0.45 * phoneIn * (1 - two)})`}} />
					<div style={{position: 'absolute', left: px, top: py, width: 760 * PS, height: 1560 * PS, transform: `translateY(${(1 - phoneIn) * 900}px)`, opacity: 1 - two}}>
						<div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1560, transform: `scale(${PS})`, transformOrigin: '0 0'}}>
							<PhoneErp tap={tap} pick={phPick} auth={phAuth} st={phSt} />
							<Cursor hand scale={1.8} path={[{f: L(2) + 2, x: 520, y: 1100}, {f: tap - 3, x: hTap.x, y: hTap.y}, {f: phPick - 4, x: hPick.x, y: hPick.y}, {f: phAuth - 4, x: hAuth.x, y: hAuth.y}]} clicks={[tap, phPick, phAuth]} />
						</div>
					</div>
					<Tag o={lerp(f, tap, tap + 8, 0, 1) * (1 - two)} style={{left: 30, top: 520, transform: 'rotate(-4deg)'}}>
						📱 手机上
						<br />
						也是点一下
					</Tag>
					<Tag alt o={lerp(f, phAuth, phAuth + 8, 0, 1) * (1 - two)} style={{right: 30, top: 900, transform: 'rotate(4deg)'}}>
						企业自己授权
						<br />约 3 分钟签好
					</Tag>
				</>
			)}

			{/* 并排：电脑、手机同一个授权页 */}
			{two > 0 && twoOut < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: two * (1 - twoOut), fontFamily: FONT_UI}}>
					<div style={{position: 'absolute', inset: 0, background: 'rgba(16,17,20,.82)'}} />
					<div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 64, fontWeight: 700}}>同一个授权页</div>
					<div style={{position: 'absolute', top: 420, left: 0, right: 0, textAlign: 'center', color: '#bbb', fontSize: 38}}>电脑、手机都是：点按钮 → 直接签</div>
					{/* 显示器 */}
					<div style={{position: 'absolute', left: 36, top: 700, width: 1600 * MON + 24, transform: `translateX(${(1 - two) * -80}px)`}}>
						<div style={{background: '#222', borderRadius: 18, padding: 12, boxShadow: '0 30px 60px rgba(0,0,0,.4)'}}>
							<div style={{position: 'relative', width: 1600 * MON, height: 1000 * MON, overflow: 'hidden', borderRadius: 6}}>
								<div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transform: `scale(${MON})`, transformOrigin: '0 0'}}>
									<ErpView click={-99} st={2} rows={0} rowsAt={1e9} modal={erpModal(2)} />
								</div>
							</div>
						</div>
						<div style={{width: 90, height: 50, margin: '0 auto', background: 'linear-gradient(#2a2a2a,#1a1a1a)'}} />
						<div style={{width: 220, height: 14, margin: '0 auto', borderRadius: 7, background: '#2a2a2a'}} />
						<div style={{marginTop: 26, textAlign: 'center', color: '#fff', fontSize: 38, fontWeight: 700}}>💻 电脑端</div>
					</div>
					{/* 手机 */}
					<div style={{position: 'absolute', left: 1080 - 36 - 760 * PH2, top: 640, width: 760 * PH2, transform: `translateX(${(1 - two) * 80}px)`}}>
						<div style={{position: 'relative', width: 760 * PH2, height: 1560 * PH2}}>
							<div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1560, transform: `scale(${PH2})`, transformOrigin: '0 0'}}>
								<PhoneErp tap={-99} pick={-1} auth={-1} st={2} />
							</div>
						</div>
						<div style={{marginTop: 26, textAlign: 'center', color: '#fff', fontSize: 38, fontWeight: 700}}>📱 手机端</div>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', transform: `scale(${0.9 + 0.1 * lerp(f, L(3) + 4, L(3) + 14, 0, 1)})`}}>
						<span style={{background: '#fff', color: C.ink, fontSize: 44, fontWeight: 700, padding: '14px 30px', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}>
							签约页面银企通已做好，<span style={{color: '#6b4ce6'}}>你直接用</span>
						</span>
					</div>
				</div>
			)}

			<div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', opacity: lerp(f, rowsAt, rowsAt + 8, 0, 1)}}>
				<div style={{background: C.ink, color: C.marker, fontFamily: FONT_UI, fontSize: 44, fontWeight: 700, padding: '10px 26px', borderRadius: 14}}>流水自动进系统 · 一条不落</div>
			</div>
			<Sfx at={click} s="click" />
			<Sfx at={click + 4} s="pop" v={0.3} />
			<Sfx at={pcPick} s="click" v={0.4} />
			<Sfx at={pcAuth} s="click" v={0.4} />
			<Sfx at={pcAuth + 16} s="ding" v={0.3} />
			<Sfx at={L(2) - 6} s="whoosh" v={0.35} />
			<Sfx at={tap} s="click" v={0.45} />
			<Sfx at={phPick} s="click" v={0.4} />
			<Sfx at={phAuth} s="click" v={0.4} />
			<Sfx at={L(2) + Math.round(s2 * 0.82)} s="ding" v={0.35} />
			<Sfx at={L(3) - 6} s="whoosh" v={0.3} />
			{ROWS.map((_, i) => (
				<Sfx key={i} at={rowsAt + i * 4} s="swish" v={0.12} />
			))}
			<Sfx at={rowsAt + 36} s="ding" v={0.35} />
		</Paper>
	);
};
