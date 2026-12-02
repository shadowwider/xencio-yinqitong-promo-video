import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_UI, Paper, Sfx, lerp, useScene, useSpring} from '../lib';
import {ROWS} from '../ui/Erp';
import {D_AUTH, D_PICK, DH, DW, DX, DY, ErpView, PH, PcSign, PhoneErp, Tag} from '../scenes/Result';

/**
 * B 版「签约页现成 · 流水自动进」：原版 Result 场景的压缩重排（约 5.6 秒）。
 * L0「签约页现成，电脑手机点一下就签」：电脑点「授权银行账户」→ 桌面授权弹窗 → 授权成功；
 *    手机点同一个按钮 → 授权页直接打开 → 签好；两端并排「同一个授权页」。
 * L1「银行流水，自动进你的系统」：ERP 状态变「数据同步完成」，流水逐行落入，镜头沿列扫过。
 * 原版右上角那条关于链接的标签按项目约定去掉；所有时间挂在 L()/E()/D 上。
 */
export const MixReady: React.FC = () => {
	const f = useCurrentFrame();
	const {L, E, D} = useScene();
	const s0 = E(0) - L(0);
	const s1 = E(1) - L(1);

	// ── 电脑端（L0 前 ~45%）──
	const click = L(0) + 5;
	const pcIn = useSpring(click + 2, {damping: 17, stiffness: 190});
	const pcPick = click + 13;
	const pcAuth = pcPick + 8;
	const pcOk = pcAuth + 9;
	const pcSt = f >= pcOk ? 2 : f >= pcAuth + 3 ? 1 : 0;

	// ── 手机端（L0 后半）──
	const phIn0 = L(0) + Math.round(s0 * 0.44);
	const phoneIn = useSpring(phIn0, {damping: 16, stiffness: 150});
	const tap = phIn0 + 9;
	const phPick = tap + 11;
	const phAuth = phPick + 6;
	const phOk = phAuth + 7;
	const phSt = f >= phOk ? 2 : f >= phAuth + 3 ? 1 : 0;

	// ── 并排：同一个授权页（L0 句尾 → L1 句首）──
	const twoAt = phOk + 2;
	const two = lerp(f, twoAt, twoAt + 9, 0, 1);
	const twoOut = lerp(f, L(1) + 6, L(1) + 14, 0, 1);
	const phoneShown = f >= phIn0 - 2 && two < 1;

	// ── 流水进来（L1）──
	const st = f >= L(1) + 14 ? 4 : f >= L(1) + 2 ? 3 : pcSt;
	const rowsAt = L(1) + 12;
	const rows = Math.max(0, Math.min(ROWS.length, Math.floor((f - rowsAt) / 3) + 1));
	const hiAt = [0.4, 0.52, 0.64, 0.76].map((p) => L(1) + Math.round(s1 * p));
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
		{f: 0, x: 1180, y: 300, s: 1.2, rx: 4, ry: 6},
		{f: click - 3, x: 1330, y: 250, s: 1.5},
		{f: click + 3, x: 1330, y: 250, s: 1.5},
		{f: click + 15, x: mid.x, y: mid.y, s: 1.04},
		{f: phIn0 + 4, x: mid.x, y: mid.y, s: 1.0},
		{f: phIn0 + 14, x: 800, y: 480, s: 0.8},
		{f: L(1) + 4, x: 800, y: 480, s: 0.8},
		{f: rowsAt + 10, x: 600, y: 420, s: 1.45},
		{f: hiAt[1] + 4, x: 640, y: 420, s: 1.45},
		{f: hiAt[2] + 10, x: 1010, y: 420, s: 1.45},
		{f: D, x: 1060, y: 420, s: 1.45},
	];

	// 手机：屏幕坐标
	const PS = 0.66;
	const px = 540 - (760 * PS) / 2;
	const py = 250;
	const hTap = PH(362, 750);
	const hPick = PH(527, 443);
	const hAuth = PH(362, 844);

	// 并排小图
	const MON = 0.36;
	const PH2 = 0.34;

	return (
		<Paper>
			<Camera keys={keys}>
				<ErpView
					click={click}
					st={st}
					rows={rows}
					rowsAt={rowsAt}
					colHi={colHi}
					modal={f >= click + 2 && f < L(1) + 2 ? <PcSign p={pcIn} pick={pcPick} auth={pcAuth} st={pcSt} /> : null}
				/>
				<Cursor
					path={[
						{f: 0, x: 1250, y: 330},
						{f: click - 3, x: 1500, y: 150},
						{f: pcPick - 4, x: D_PICK.x, y: D_PICK.y},
						{f: pcAuth - 3, x: D_AUTH.x, y: D_AUTH.y},
						{f: phIn0, x: D_AUTH.x + 60, y: D_AUTH.y + 80},
					]}
					clicks={[click, pcPick, pcAuth]}
				/>
			</Camera>

			{/* 电脑端标注 */}
			<Tag o={lerp(f, click + 8, click + 14, 0, 1) * lerp(f, phIn0 - 4, phIn0 + 2, 1, 0)} style={{left: 40, top: 250, transform: 'rotate(-3deg)', fontSize: 36}}>
				💻 电脑上：点一下，直接签
			</Tag>

			{/* 手机端 */}
			{phoneShown && (
				<>
					<div style={{position: 'absolute', inset: 0, background: `rgba(20,20,20,${0.45 * phoneIn * (1 - two)})`}} />
					<div style={{position: 'absolute', left: px, top: py, width: 760 * PS, height: 1560 * PS, transform: `translateY(${(1 - phoneIn) * 1000}px) scale(${1 - 0.06 * two})`, opacity: Math.max(0, 1 - two * 2.2)}}>
						<div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1560, transform: `scale(${PS})`, transformOrigin: '0 0'}}>
							<PhoneErp tap={tap} pick={phPick} auth={phAuth} st={phSt} />
							<Cursor
								hand
								scale={1.8}
								path={[
									{f: phIn0 + 2, x: 520, y: 1100},
									{f: tap - 2, x: hTap.x, y: hTap.y},
									{f: phPick - 3, x: hPick.x, y: hPick.y},
									{f: phAuth - 3, x: hAuth.x, y: hAuth.y},
								]}
								clicks={[tap, phPick, phAuth]}
							/>
						</div>
					</div>
					<Tag o={lerp(f, tap, tap + 6, 0, 1) * (1 - two)} style={{left: 30, top: 560, transform: 'rotate(-4deg)'}}>
						📱 手机上
						<br />
						也是点一下
					</Tag>
				</>
			)}

			{/* 并排：电脑、手机同一个授权页 */}
			{two > 0 && twoOut < 1 && (
				<div style={{position: 'absolute', inset: 0, opacity: two * (1 - twoOut), fontFamily: FONT_UI}}>
					<div style={{position: 'absolute', inset: 0, background: 'rgba(16,17,20,.84)'}} />
					<div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 70, fontWeight: 700, transform: `scale(${0.92 + 0.08 * two})`}}>同一个授权页</div>
					<div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
						<div style={{background: C.marker, color: C.ink, fontSize: 34, fontWeight: 700, padding: '8px 22px', borderRadius: 40}}>⏱ 在线签约约 3 分钟</div>
					</div>
					{/* 显示器 */}
					<div style={{position: 'absolute', left: 36, top: 720, width: 1600 * MON + 24, transform: `translateX(${(1 - two) * -80}px)`}}>
						<div style={{background: '#222', borderRadius: 18, padding: 12, boxShadow: '0 30px 60px rgba(0,0,0,.4)'}}>
							<div style={{position: 'relative', width: 1600 * MON, height: 1000 * MON, overflow: 'hidden', borderRadius: 6}}>
								<div style={{position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transform: `scale(${MON})`, transformOrigin: '0 0'}}>
									<ErpView click={-99} st={2} rows={0} rowsAt={1e9} modal={<PcSign p={1} pick={-1} auth={-1} st={2} />} />
								</div>
							</div>
						</div>
						<div style={{width: 90, height: 50, margin: '0 auto', background: 'linear-gradient(#2a2a2a,#1a1a1a)'}} />
						<div style={{width: 220, height: 14, margin: '0 auto', borderRadius: 7, background: '#2a2a2a'}} />
						<div style={{marginTop: 22, textAlign: 'center', color: '#fff', fontSize: 36, fontWeight: 700}}>💻 电脑端</div>
					</div>
					{/* 手机 */}
					<div style={{position: 'absolute', left: 1080 - 36 - 760 * PH2, top: 640, width: 760 * PH2, transform: `translateX(${(1 - two) * 80}px)`}}>
						<div style={{position: 'relative', width: 760 * PH2, height: 1560 * PH2}}>
							<div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1560, transform: `scale(${PH2})`, transformOrigin: '0 0'}}>
								<PhoneErp tap={-99} pick={-1} auth={-1} st={2} />
							</div>
						</div>
						<div style={{marginTop: 22, textAlign: 'center', color: '#fff', fontSize: 36, fontWeight: 700}}>📱 手机端</div>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', transform: `scale(${0.9 + 0.1 * lerp(f, twoAt + 4, twoAt + 12, 0, 1)})`}}>
						<span style={{background: '#fff', color: C.ink, fontSize: 44, fontWeight: 700, padding: '14px 30px', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}>
							签约页银企通已做好，<span style={{color: '#6b4ce6'}}>你直接用</span>
						</span>
					</div>
				</div>
			)}

			<div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', opacity: lerp(f, rowsAt + 4, rowsAt + 12, 0, 1), transform: `translateY(${lerp(f, rowsAt + 4, rowsAt + 14, -16, 0)}px)`}}>
				<div style={{background: C.ink, color: C.marker, fontFamily: FONT_UI, fontSize: 46, fontWeight: 700, padding: '12px 28px', borderRadius: 14}}>流水自动进系统 · 一条不落</div>
			</div>

			<Sfx at={click} s="click" />
			<Sfx at={click + 3} s="pop" v={0.3} />
			<Sfx at={pcPick} s="click" v={0.4} />
			<Sfx at={pcAuth} s="click" v={0.4} />
			<Sfx at={pcOk} s="ding" v={0.28} />
			<Sfx at={phIn0 - 2} s="whoosh" v={0.32} />
			<Sfx at={tap} s="click" v={0.45} />
			<Sfx at={phPick} s="click" v={0.35} />
			<Sfx at={phAuth} s="click" v={0.35} />
			<Sfx at={phOk} s="ding" v={0.3} />
			<Sfx at={twoAt} s="whoosh" v={0.26} />
			{ROWS.map((_, i) => (
				<Sfx key={i} at={rowsAt + i * 3} s="swish" v={0.1} />
			))}
			<Sfx at={rowsAt + ROWS.length * 3 + 2} s="ding" v={0.32} />
		</Paper>
	);
};
