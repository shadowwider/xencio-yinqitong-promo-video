import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_UI, Icon, Paper, Pop, Sfx, lerp, useScene, useSpring} from '../lib';
import {ROWS} from '../ui/Erp';
import {Phone} from '../ui/Frames';
import {D_AUTH, D_PICK, DH, DW, DX, DY, ErpView, PH, PcSign, SignPage} from '../scenes/Result';

/**
 * A 版 ready：
 * L0「签约页现成，电脑手机点一下就签」：电脑 ERP 点「授权银行账户」→ 宽版双栏授权弹窗 → 授权成功；
 *     镜头甩到手机：点同一个按钮 → 授权页滑入 → 签约成功；拉远两端同框 +「同一个签约页 · 银企通已做好」。
 * L1「银行流水，自动进你的系统」：弹窗收起，镜头推向流水表，空页面一行行落满，数据同步完成。
 * 世界坐标 = ERP 自然坐标（1600×1000），手机缩放后叠在显示器右下角。
 */

const PS = 0.66; // 手机在世界里的缩放
const PX = 1250; // 手机左上角（世界坐标）
const PY = 250;
const BTN = {x: 1490, y: 149}; // ERP「授权银行账户」按钮中心

/** 手机端：同一个 ERP 的移动版（PhoneErp 的快版：授权页滑入更快 + 签约成功提示） */
const PhoneFlow: React.FC<{tap: number; pick: number; auth: number; st: number; ok: number}> = ({tap, pick, auth, st, ok}) => {
	const f = useCurrentFrame();
	const slide = lerp(f, tap + 2, tap + 11, 0, 1);
	const toast = useSpring(ok, {damping: 13, stiffness: 170});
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
				{f >= ok && (
					<div style={{position: 'absolute', left: 70, right: 70, top: 1040, height: 150, borderRadius: 32, background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 46, fontWeight: 700, boxShadow: '0 20px 50px rgba(22,163,74,.4)', opacity: Math.min(1, toast * 1.5), transform: `translateY(${(1 - toast) * 60}px) scale(${0.8 + 0.2 * toast})`}}>
						<Icon n="check" s={52} c="#fff" w={3.4} />
						签约成功
					</div>
				)}
			</div>
		</Phone>
	);
};

/** 显示器外壳（世界坐标里包住 1600×1000 的 ERP） */
const Monitor: React.FC<{children: React.ReactNode}> = ({children}) => (
	<>
		<div style={{position: 'absolute', left: -26, top: -26, width: 1652, height: 1052, borderRadius: 30, background: '#1b1c1e', boxShadow: '0 50px 110px rgba(0,0,0,.35), inset 0 0 0 2px #333'}} />
		<div style={{position: 'absolute', left: 700, top: 1026, width: 200, height: 90, background: 'linear-gradient(#2b2c2e,#1d1e20)'}} />
		<div style={{position: 'absolute', left: 560, top: 1110, width: 480, height: 26, borderRadius: 13, background: '#252628', boxShadow: '0 16px 30px rgba(0,0,0,.25)'}} />
		<div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000}}>{children}</div>
	</>
);

export const ReadyScene: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();

	// ── 电脑端（L0 前 ~45%）──
	const click = L(0) + 8;
	const pcIn = useSpring(click + 2, {damping: 16, stiffness: 170});
	const pcPick = click + 11;
	const pcAuth = pcPick + 6;
	const pcOk = pcAuth + 12;
	const pcSt = f >= pcOk ? 2 : f >= pcAuth + 2 ? 1 : 0;

	// ── 手机端 ──
	const pan0 = pcOk + 1;
	const pan1 = pan0 + 9;
	const phoneIn = useSpring(pan0 - 4, {damping: 17, stiffness: 120});
	const tap = pan1 + 1;
	const phPick = tap + 12;
	const phAuth = phPick + 5;
	const phOk = phAuth + 7;
	const phSt = f >= phOk ? 2 : f >= phAuth + 2 ? 1 : 0;

	// ── 两端同框 ──
	const both0 = phOk - 2;
	const both1 = Math.min(both0 + 12, L(1) - 2);
	const capAt = both0 + 5;
	const chipAt = capAt + 6;

	// ── 流水进来（L1）──
	const out0 = Math.max(L(1) + 6, chipAt + 12);
	const push1 = out0 + 14;
	const modalOut = lerp(f, out0, out0 + 8, 0, 1);
	const phoneOut = lerp(f, out0 - 2, out0 + 10, 0, 1, (t) => t * t);
	const rowsAt = out0 + 10;
	const rows = f < rowsAt ? 0 : Math.min(ROWS.length, Math.floor((f - rowsAt) / 4) + 1);
	const syncDone = rowsAt + (ROWS.length - 1) * 4 + 8;
	const st = f >= syncDone ? 4 : f >= L(1) ? 3 : pcSt;
	const capOut = lerp(f, out0 - 4, out0 + 4, 0, 1);

	const mid = {x: DX + DW / 2, y: DY + DH / 2};
	const keys = [
		{f: 0, x: 1290, y: 260, s: 1.25},
		{f: click + 3, x: 1300, y: 250, s: 1.25},
		{f: click + 16, x: 800, y: 520, s: 0.62},
		{f: pan0, x: mid.x - 10, y: 540, s: 0.64},
		{f: pan1, x: PX + (760 * PS) / 2, y: PY + (1560 * PS) / 2, s: 1.04},
		{f: both0, x: PX + (760 * PS) / 2, y: PY + (1560 * PS) / 2 + 4, s: 1.04},
		{f: both1, x: 864, y: 640, s: 0.56},
		{f: out0, x: 850, y: 640, s: 0.57},
		{f: push1, x: 800, y: 430, s: 0.92},
		{f: Math.max(push1 + 1, E(1)), x: 760, y: 420, s: 1.04},
		{f: Math.max(push1 + 2, D), x: 755, y: 420, s: 1.05},
	];

	// 手机自然坐标里的点击位置（屏幕原点 18,18 + 状态栏 70）
	const hTap = PH(362, 750);
	const hPick = PH(527, 443);
	const hAuth = PH(362, 844);

	const capP = useSpring(capAt, {damping: 14, stiffness: 160});
	const syncP = useSpring(rowsAt + 2, {damping: 14, stiffness: 150});
	const doneP = useSpring(syncDone, {damping: 12, stiffness: 200});

	return (
		<Paper>
			<Camera keys={keys}>
				<Monitor>
					<ErpView
						click={click}
						st={st}
						rows={rows}
						rowsAt={rowsAt}
						modal={f >= click + 2 && modalOut < 1 ? <div style={{position: 'absolute', inset: 0, opacity: 1 - modalOut}}><PcSign p={pcIn} pick={pcPick} auth={pcAuth} st={pcSt} /></div> : null}
					/>
					<Cursor
						scale={1.5}
						path={[
							{f: 2, x: 1180, y: 420},
							{f: click - 3, x: BTN.x, y: BTN.y},
							{f: pcPick - 2, x: D_PICK.x, y: D_PICK.y},
							{f: pcAuth - 2, x: D_AUTH.x, y: D_AUTH.y},
							{f: pan0, x: D_AUTH.x - 40, y: D_AUTH.y + 60},
						]}
						clicks={[click, pcPick, pcAuth]}
					/>
				</Monitor>
				{f >= pan0 - 4 && phoneOut < 1 && (
					<div style={{position: 'absolute', left: PX, top: PY, width: 760 * PS, height: 1560 * PS, transform: `translateY(${(1 - phoneIn) * 1300 + phoneOut * 1400}px)`}}>
						<div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1560, transform: `scale(${PS})`, transformOrigin: '0 0'}}>
							<PhoneFlow tap={tap} pick={phPick} auth={phAuth} st={phSt} ok={phOk} />
							<Cursor hand scale={1.8} path={[{f: pan0 + 2, x: 560, y: 1150}, {f: tap - 2, x: hTap.x, y: hTap.y}, {f: phPick - 2, x: hPick.x, y: hPick.y}, {f: phAuth - 2, x: hAuth.x, y: hAuth.y}, {f: phOk + 6, x: hAuth.x + 80, y: hAuth.y + 160}]} clicks={[tap, phPick, phAuth]} />
						</div>
					</div>
				)}
			</Camera>

			{/* 两端同框：标题 + 标签 */}
			{f >= capAt && capOut < 1 && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT_UI, opacity: Math.min(1, capP * 1.4) * (1 - capOut), transform: `translateY(${(1 - capP) * 24}px)`}}>
					<div style={{fontSize: 64, fontWeight: 700, color: C.ink, letterSpacing: 2}}>
						同一个签约页 <span style={{color: '#6b4ce6'}}>·</span> 银企通已做好
					</div>
					<div style={{marginTop: 12, display: 'flex', gap: 22, fontSize: 30, color: C.sub, fontWeight: 700}}>
						<span>💻 电脑</span>
						<span>📱 手机</span>
						<span>点一下就签</span>
					</div>
				</div>
			)}
			{f >= chipAt && capOut < 1 && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1262, display: 'flex', justifyContent: 'center', opacity: 1 - capOut}}>
					<Pop at={chipAt} from={0.6} y={10}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.ink, color: C.marker, fontFamily: FONT_UI, fontSize: 42, fontWeight: 700, padding: '14px 30px', borderRadius: 40, boxShadow: '0 14px 34px rgba(0,0,0,.25)'}}>
							<Icon n="clock" s={40} c={C.marker} w={2.4} />
							在线签约约 3 分钟
						</div>
					</Pop>
				</div>
			)}

			{/* 流水进来 */}
			{f >= rowsAt && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT_UI, opacity: Math.min(1, syncP * 1.4), transform: `translateY(${(1 - syncP) * 24}px)`}}>
					<div style={{background: C.ink, color: '#fff', fontSize: 62, fontWeight: 700, padding: '14px 36px', borderRadius: 18, boxShadow: '0 16px 40px rgba(0,0,0,.25)'}}>
						流水<span style={{color: C.marker}}>自动同步</span>进系统
					</div>
					<div style={{marginTop: 22, display: 'flex', alignItems: 'center', gap: 12, fontSize: 34, fontWeight: 700, padding: '8px 24px', borderRadius: 30, background: f >= syncDone ? '#e9f9ef' : '#fff', color: f >= syncDone ? '#16a34a' : C.sub, boxShadow: '0 6px 18px rgba(0,0,0,.1)', transform: `scale(${f >= syncDone ? 1 + 0.12 * (1 - doneP) : 1})`}}>
						{f >= syncDone ? <Icon n="check" s={34} c="#16a34a" w={3.2} /> : <div style={{width: 26, height: 26, borderRadius: 13, border: '4px solid #d9dcd8', borderTopColor: C.green, transform: `rotate(${f * 20}deg)`}} />}
						{f >= syncDone ? '数据同步完成' : `数据同步中 · ${rows} 条`}
					</div>
				</div>
			)}

			<Sfx at={click} s="click" />
			<Sfx at={click + 3} s="pop" v={0.3} />
			<Sfx at={pcPick} s="click" v={0.4} />
			<Sfx at={pcAuth} s="click" v={0.4} />
			<Sfx at={pcOk} s="ding" v={0.3} />
			<Sfx at={pan0} s="whoosh" v={0.3} />
			<Sfx at={tap} s="click" v={0.45} />
			<Sfx at={phPick} s="click" v={0.4} />
			<Sfx at={phAuth} s="click" v={0.4} />
			<Sfx at={phOk} s="ding" v={0.35} />
			<Sfx at={capAt} s="pop" v={0.3} />
			<Sfx at={chipAt} s="stamp" v={0.25} />
			<Sfx at={out0} s="swish" v={0.3} />
			{ROWS.map((_, i) => (
				<Sfx key={i} at={rowsAt + i * 4} s="swish" v={0.1} />
			))}
			<Sfx at={syncDone} s="ding" v={0.35} />
		</Paper>
	);
};
