import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_UI, Icon, Marker, Paper, Pop, Typed, lerp, useScene, useSpring} from '../lib';
import {Bubble, ChatHeader, ChatInput, Phone} from '../ui/Frames';
import {Btn, ErpShell} from '../ui/Erp';
import {WinFrame} from '../ui/Frames';
import {BANKS15, BankLogo, BrandLogo} from '../brand';

export const Sfx: React.FC<{at: number; s: string; v?: number}> = ({at, s, v = 0.6}) => (
	<Sequence from={at} layout="none">
		<Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
	</Sequence>
);

/** 0：开场钩子 / 封面 —— 第 0 帧就是完整画面（可直接当封面） */
export const ShotCover: React.FC<{warn: number; still?: boolean}> = ({warn, still}) => {
	const f = useCurrentFrame();
	const stamp = useSpring(warn, {damping: 11, stiffness: 220});
	const t = still ? 0 : f;
	return (
		<Paper dark>
			<div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
				<BrandLogo white w={520} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, transform: `scale(${1 + t * 0.0012})`}}>
				<div style={{fontSize: 58, color: '#a9aea9'}}>客户天天催的那个功能</div>
				<div style={{fontSize: 140, color: '#fff', marginTop: 14, letterSpacing: 4, textShadow: '0 0 60px rgba(22,217,122,.35)'}}>银行流水直连</div>
				<div style={{marginTop: 26, display: 'inline-block', fontSize: 84, color: '#062b17', background: C.marker, padding: '6px 30px', borderRadius: 10}}>接一次 · 15 家银行全通</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1050, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, padding: '0 150px'}}>
				{BANKS15.map((b, i) => {
					const glow = still ? 0 : Math.max(0, Math.sin((f - i * 3) / 6)) * (f < 60 ? 1 : 0);
					return (
						<div key={b.code} style={{width: 118, height: 118, borderRadius: 26, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: `0 0 ${30 * glow}px rgba(60,245,154,${0.8 * glow})`, transform: `scale(${1 + 0.06 * glow})`}}>
							<BankLogo code={b.code} s={78} />
						</div>
					);
				})}
			</div>
			{!still && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center', opacity: f >= warn ? 1 : 0, transform: `rotate(-6deg) scale(${2.2 - 1.2 * stamp})`, zIndex: 5}}>
					<div style={{border: `9px solid ${C.red}`, color: C.red, fontSize: 92, fontWeight: 700, fontFamily: FONT_UI, padding: '2px 34px', borderRadius: 16, background: 'rgba(20,20,20,.92)'}}>不做 = 丢客户</div>
				</div>
			)}
			{!still && <Sfx at={0} s="impact" v={0.7} />}
			{!still && <Sfx at={warn} s="stamp" v={0.8} />}
		</Paper>
	);
};

/** A：客户在 IM 里问老板 */
export const ShotChat: React.FC<{L1: number}> = ({L1}) => {
	const f = useCurrentFrame();
	const m1 = useSpring(4);
	const m2 = useSpring(22);
	const m3 = useSpring(L1 - 4);
	const typing = f > 40 && f < L1 - 4;
	return (
		<Paper>
			<Camera
				keys={[
					{f: 0, x: 380, y: 780, s: 0.78, ry: -14, rx: 6},
					{f: L1 - 10, x: 380, y: 790, s: 0.8, ry: -6, rx: 2},
					{f: L1 + 12, x: 380, y: 860, s: 1.18, ry: 0, rx: 0},
				]}
			>
				<Phone>
					<ChatHeader name="李总 · 华东精密制造" sub="外部联系人 | 华东精密制造有限公司" />
					<div style={{fontSize: 22, color: '#8f959e', textAlign: 'center', margin: '26px 0 6px'}}>上午 10:21</div>
					<div style={{opacity: m1, transform: `translateY(${(1 - m1) * 30}px)`}}>
						<Bubble name="李总" avatar="李" color="#e8833a">
							王总，你们 ERP 我们用着挺顺手的👍
						</Bubble>
					</div>
					<div style={{opacity: m2, transform: `translateY(${(1 - m2) * 30}px)`}}>
						<Bubble name="李总" avatar="李" color="#e8833a">
							就是财务每天还得登网银导流水，再一笔笔录进去，月底对账能对到半夜😂
						</Bubble>
					</div>
					{typing && <div style={{fontSize: 22, color: '#8f959e', padding: '6px 120px'}}>对方正在输入…</div>}
					{f >= L1 - 4 && (
						<div style={{opacity: m3, transform: `translateY(${(1 - m3) * 40}px) scale(${0.9 + 0.1 * m3})`, transformOrigin: 'left center'}}>
							<Bubble name="李总" avatar="李" color="#e8833a" hi>
								<Marker start={L1 + 14} dur={20}>
									你们系统能不能直接把银行流水接进来？
								</Marker>
							</Bubble>
						</div>
					)}
					<ChatInput />
				</Phone>
			</Camera>
			<Sfx at={4} s="pop" v={0.35} />
			<Sfx at={22} s="pop" v={0.35} />
			<Sfx at={L1 - 4} s="pop" v={0.5} />
		</Paper>
	);
};

/** B1：企业网银 + U 盾 */
export const BANK_ROWS = [
	['2026-11-20 09:12', '苏州恒力机械有限公司', '186,400.00', '', '货款'],
	['2026-11-20 08:47', '国网江苏省电力有限公司', '', '23,871.45', '电费'],
	['2026-11-19 16:30', '宁波东方轴承有限公司', '92,000.00', '', '预付款'],
	['2026-11-19 15:02', '上海顺丰速运有限公司', '', '6,215.00', '物流费'],
	['2026-11-19 11:26', '昆山华宇电子科技有限公司', '240,000.00', '', '尾款'],
	['2026-11-18 17:55', '员工工资代发户', '', '412,630.00', '工资'],
];
export const ShotBank: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const modal = useSpring(34);
	const click = 26;
	return (
		<Paper>
			<Camera
				keys={[
					{f: 0, x: 750, y: 450, s: 0.7, ry: 10, rx: 4},
					{f: 18, x: 1180, y: 300, s: 1.9, ry: 0},
					{f: 32, x: 1180, y: 300, s: 1.9},
					{f: 46, x: 750, y: 450, s: 1.3},
					{f: dur, x: 750, y: 450, s: 1.38},
				]}
			>
				<WinFrame w={1500} h={900} title="企业网上银行 - Microsoft Edge" icon={<Icon n="globe" s={15} c="#0b67c2" />}>
					<div style={{fontFamily: FONT_UI, height: '100%', background: '#f4f5f7'}}>
						<div style={{height: 36, background: '#fff', borderBottom: '1px solid #e5e5e5', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 13, color: '#555', gap: 10}}>
							<Icon n="shield" s={14} c="#2e7d32" />
							https://ebank.corp-bank.com.cn/corporation/account/detail
						</div>
						<div style={{height: 64, background: '#b71c1c', color: '#fff', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 16}}>
							<Icon n="bank" s={30} c="#fff" />
							<span style={{fontSize: 22, fontWeight: 700}}>企业网上银行</span>
							<span style={{fontSize: 14, opacity: 0.8}}>| 华东精密制造有限公司</span>
							<div style={{flex: 1}} />
							<span style={{fontSize: 14}}>操作员：刘会计　安全退出</span>
						</div>
						<div style={{display: 'flex', background: '#8e1515', color: '#fff', fontSize: 15}}>
							{['首页', '账户管理', '转账汇款', '代发业务', '票据业务', '电子回单'].map((m) => (
								<div key={m} style={{padding: '12px 26px', background: m === '账户管理' ? '#6d0f0f' : undefined}}>
									{m}
								</div>
							))}
						</div>
						<div style={{padding: 24}}>
							<div style={{background: '#fff', padding: 20, borderRadius: 4, fontSize: 14, color: '#333'}}>
								<div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16}}>
									<span style={{fontWeight: 700, fontSize: 16}}>账户明细查询</span>
									<span>账号：6222 **** **** 0937</span>
									<span>起止日期：2026-11-01 至 2026-11-20</span>
									<div style={{flex: 1}} />
									<div style={{padding: '7px 18px', background: '#b71c1c', color: '#fff', borderRadius: 3}}>查询</div>
									<div style={{padding: '7px 18px', border: '1px solid #b71c1c', color: '#b71c1c', borderRadius: 3, background: f >= click && f < click + 6 ? '#fde8e8' : '#fff'}}>
										导出 Excel
									</div>
								</div>
								<div style={{display: 'flex', background: '#f1f1f1', fontWeight: 700, padding: '10px 0'}}>
									{['交易时间', '对方户名', '收入', '支出', '摘要'].map((h, i) => (
										<div key={h} style={{width: [200, 380, 180, 180, 200][i], paddingLeft: 12}}>
											{h}
										</div>
									))}
								</div>
								{BANK_ROWS.map((r, i) => (
									<div key={i} style={{display: 'flex', padding: '11px 0', borderBottom: '1px solid #eee'}}>
										{r.map((v, j) => (
											<div key={j} style={{width: [200, 380, 180, 180, 200][j], paddingLeft: 12}}>
												{v}
											</div>
										))}
									</div>
								))}
							</div>
						</div>
						{f >= 34 && (
							<div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.35 * modal})`, display: 'grid', placeItems: 'center'}}>
								<div style={{width: 520, background: '#fff', borderRadius: 6, overflow: 'hidden', transform: `scale(${0.8 + 0.2 * modal})`, opacity: modal, boxShadow: '0 20px 60px rgba(0,0,0,.4)'}}>
									<div style={{background: '#b71c1c', color: '#fff', padding: '12px 18px', fontSize: 16}}>安全认证</div>
									<div style={{padding: '30px 30px 26px', display: 'flex', gap: 22, alignItems: 'center', fontSize: 17, color: '#333'}}>
										<Icon n="usb" s={64} c="#b71c1c" w={1.4} />
										<div>
											请插入您的 USB Key（U盾）
											<div style={{fontSize: 14, color: '#888', marginTop: 8}}>并输入 U盾 密码以完成导出操作</div>
										</div>
									</div>
									<div style={{display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '0 24px 22px'}}>
										<div style={{padding: '7px 22px', border: '1px solid #ccc', borderRadius: 3, fontSize: 14}}>取消</div>
										<div style={{padding: '7px 22px', background: '#b71c1c', color: '#fff', borderRadius: 3, fontSize: 14}}>确定</div>
									</div>
								</div>
							</div>
						)}
					</div>
				</WinFrame>
				<Cursor path={[{f: 0, x: 900, y: 600}, {f: 20, x: 1398, y: 252}]} clicks={[click]} />
			</Camera>
			<Sfx at={click} s="click" />
			<Sfx at={34} s="pop" v={0.4} />
		</Paper>
	);
};

/** B2：Excel 复制，ERP 里手工录入 */
export const ShotExcel: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const sel = Math.min(6, Math.floor(lerp(f, 4, 18, 0, 6, (x) => x)));
	const erp = useSpring(16);
	return (
		<Paper>
			<Camera
				keys={[
					{f: 0, x: 420, y: 380, s: 1.35, rz: -1},
					{f: 18, x: 520, y: 420, s: 1.2, rz: 0},
					{f: dur, x: 880, y: 640, s: 1.3, rz: 0},
				]}
			>
				<WinFrame w={900} h={560} title="账户明细_20261120.xlsx - Excel" titleBg="#107c41" icon={<div style={{width: 16, height: 16, background: '#fff', color: '#107c41', fontSize: 12, fontWeight: 700, display: 'grid', placeItems: 'center', borderRadius: 2}}>X</div>} style={{left: 0, top: 120}}>
					<div style={{fontFamily: FONT_UI, fontSize: 14, color: '#222'}}>
						<div style={{display: 'flex', background: '#f3f3f3', borderBottom: '1px solid #ddd'}}>
							{['', 'A', 'B', 'C', 'D'].map((h, i) => (
								<div key={i} style={{width: [40, 160, 300, 120, 120][i], textAlign: 'center', padding: '4px 0', borderRight: '1px solid #ddd', color: '#666'}}>
									{h}
								</div>
							))}
						</div>
						{BANK_ROWS.map((r, i) => (
							<div key={i} style={{display: 'flex', borderBottom: '1px solid #e6e6e6', background: i < sel ? 'rgba(16,124,65,.12)' : '#fff'}}>
								<div style={{width: 40, textAlign: 'center', padding: '7px 0', background: '#f3f3f3', color: '#666', borderRight: '1px solid #ddd'}}>{i + 2}</div>
								{[r[0].slice(0, 10), r[1], r[2], r[3]].map((v, j) => (
									<div key={j} style={{width: [160, 300, 120, 120][j], padding: '7px 8px', borderRight: '1px solid #e6e6e6', whiteSpace: 'nowrap'}}>
										{v}
									</div>
								))}
							</div>
						))}
					</div>
				</WinFrame>
				<div style={{position: 'absolute', left: 520, top: 420, opacity: erp, transform: `translateY(${(1 - erp) * 80}px)`}}>
					<WinFrame w={760} h={520} title="云帆ERP - 新增收款单（手工录入）" icon={<div style={{width: 16, height: 16, borderRadius: 4, background: 'linear-gradient(135deg,#2f6bff,#16c1ff)'}} />}>
						<div style={{padding: 28, fontFamily: FONT_UI, fontSize: 16, color: '#333', display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 18, alignItems: 'center'}}>
							<span>收款日期</span>
							<div style={{height: 38, border: '1px solid #d9d9d9', borderRadius: 6, padding: '8px 12px'}}>
								<Typed text="2026-11-20" start={20} cps={16} />
							</div>
							<span>付款单位</span>
							<div style={{height: 38, border: '1px solid #1677ff', borderRadius: 6, padding: '8px 12px', boxShadow: '0 0 0 2px rgba(22,119,255,.15)'}}>
								<Typed text="苏州恒力机械有限公司" start={32} cps={9} />
							</div>
							<span>金额</span>
							<div style={{height: 38, border: '1px solid #d9d9d9', borderRadius: 6, padding: '8px 12px'}} />
							<span>摘要</span>
							<div style={{height: 38, border: '1px solid #d9d9d9', borderRadius: 6}} />
						</div>
						<div style={{position: 'absolute', right: 28, bottom: 24, display: 'flex', gap: 12}}>
							<Btn>取消</Btn>
							<Btn primary>保存并新增</Btn>
						</div>
					</WinFrame>
				</div>
				<div style={{position: 'absolute', left: 300, top: 60, opacity: lerp(f, 10, 14, 0, 1) * lerp(f, 30, 36, 1, 0), fontFamily: FONT_UI, fontSize: 44, fontWeight: 700, background: '#111', color: '#fff', padding: '8px 20px', borderRadius: 10}}>
					Ctrl + C
				</div>
			</Camera>
			<Audio src={staticFile('sfx/typing.wav')} volume={0.45} />
		</Paper>
	);
};

/** C：ERP 里「银行流水」——暂不支持 */
export const ShotEmpty: React.FC<{hi: number; no: number; dur: number}> = ({hi, no, dur}) => {
	const f = useCurrentFrame();
	const stamp = useSpring(no, {damping: 11, stiffness: 220});
	return (
		<Paper>
			<Camera
				keys={[
					{f: 0, x: 800, y: 500, s: 0.66, rx: 8, ry: -6},
					{f: dur, x: 900, y: 560, s: 1.15, rx: 0, ry: 0},
				]}
			>
				<ErpShell crumb={['资金管理', '银行流水']}>
					<div style={{background: '#fff', borderRadius: 8, padding: 22, height: '100%', fontFamily: FONT_UI}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
							<span style={{fontSize: 18, fontWeight: 700}}>银行流水</span>
							<div style={{flex: 1}} />
							<Btn icon="download">导入 Excel</Btn>
							<Btn primary icon="plus" style={{background: '#bfbfbf'}}>
								连接银行（暂不支持）
							</Btn>
						</div>
						<div style={{height: 600, display: 'grid', placeItems: 'center', color: '#999', fontSize: 18, textAlign: 'center'}}>
							<div>
								<Icon n="bank" s={110} c="#d0d0d0" w={1.2} />
								<div style={{marginTop: 18, fontSize: 22, color: '#666'}}>暂无银行流水</div>
								<div style={{marginTop: 10}}>本系统暂不支持银行直连，请从网银导出 Excel 后手工导入</div>
							</div>
						</div>
					</div>
				</ErpShell>
			</Camera>
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700}}>
				<Pop at={hi - 4}>
					<div style={{fontSize: 96, color: C.ink}}>
						需求<Marker start={hi}>很值钱</Marker>
					</div>
				</Pop>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 640,
					display: 'flex',
					justifyContent: 'center',
					opacity: f >= no ? 1 : 0,
					transform: `rotate(-8deg) scale(${2.2 - 1.2 * stamp})`,
				}}
			>
				<div style={{border: `10px solid ${C.red}`, color: C.red, fontSize: 120, fontWeight: 700, fontFamily: FONT_UI, padding: '4px 40px', borderRadius: 18, background: 'rgba(255,255,255,.85)'}}>做不了</div>
			</div>
			<Sfx at={no} s="stamp" v={0.8} />
		</Paper>
	);
};

export const Hook: React.FC = () => {
	const {L, E, D} = useScene();
	// L(0) 新钩子；L(1)…L(5) 原来的 5 句
	const span = E(5) - L(5);
	const hi = L(5) + Math.round(span * 0.3);
	const no = L(5) + Math.round(span * 0.78);
	return (
		<>
			<Sequence durationInFrames={L(1)}>
				<ShotCover warn={Math.round((E(0) - L(0)) * 0.55)} />
			</Sequence>
			<Sequence from={L(1)} durationInFrames={L(3) - L(1)}>
				<ShotChat L1={L(2) - L(1)} />
			</Sequence>
			<Sequence from={L(3)} durationInFrames={L(4) - L(3)}>
				<ShotBank dur={L(4) - L(3)} />
			</Sequence>
			<Sequence from={L(4)} durationInFrames={L(5) - L(4)}>
				<ShotExcel dur={L(5) - L(4)} />
			</Sequence>
			<Sequence from={L(5)} durationInFrames={D - L(5) + 12}>
				<ShotEmpty hi={hi - L(5)} no={no - L(5)} dur={D - L(5)} />
			</Sequence>
		</>
	);
};
