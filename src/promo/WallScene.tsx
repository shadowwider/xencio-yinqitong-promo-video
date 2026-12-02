import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {C, Camera, FONT_MONO, FONT_UI, Icon, Marker, Paper, Sfx, lerp, useScene, useSpring} from '../lib';
import {BANKS15, BankLogo, bank} from '../brand';
import {Btn, ErpShell} from '../ui/Erp';

/**
 * wall：为什么接不进来 —— 四拍递进
 * W0 每家银行单独谈（15 家 = 15 次对接） → W1 签协议/架前置机/拉专线（逐词盖章）
 * → W2 数据格式家家不一样 → W3 周期长/成本高/运维重 → ERP 空页 + 「接不进来」
 */

const NUM = `'Segoe UI Web', ${FONT_UI}`;
const XF = 6; // 拍与拍之间的交叉淡入帧数

/** 一拍：在 from 处淡入并轻微推近，叠在上一拍上面 */
const Beat: React.FC<{from: number; to: number; children: React.ReactNode; first?: boolean}> = ({from, to, children, first}) => (
	<Sequence from={from} durationInFrames={to - from}>
		<BeatIn first={first}>{children}</BeatIn>
	</Sequence>
);
const BeatIn: React.FC<{children: React.ReactNode; first?: boolean}> = ({children, first}) => {
	const f = useCurrentFrame();
	const p = first ? 1 : lerp(f, 0, XF, 0, 1);
	return <div style={{position: 'absolute', inset: 0, opacity: p, transform: `scale(${1.04 - 0.04 * p})`}}>{children}</div>;
};

/** 盖章式出场：大 → 小，带一点回弹 */
const useStamp = (at: number) => useSpring(at, {damping: 12, stiffness: 260, mass: 0.7});

/** 落章时整个画面的轻微震动 */
const shake = (f: number, hits: number[], amp = 10) => {
	let x = 0;
	let y = 0;
	for (const h of hits) {
		const d = f - h;
		if (d >= 0 && d < 8) {
			const k = (1 - d / 8) * amp;
			x += Math.sin(d * 2.7 + h) * k;
			y += Math.cos(d * 3.1 + h) * k * 0.6;
		}
	}
	return `translate(${x}px, ${y}px)`;
};

// ---------------------------------------------------------------- W0
const ChipTodo: React.FC<{name: string; at: number; i: number}> = ({name, at, i}) => {
	const s = useSpring(at, {damping: 13, stiffness: 200, mass: 0.6});
	const tag = useSpring(at + 5, {damping: 12, stiffness: 240});
	const rot = ((i * 37) % 5) - 2;
	return (
		<div style={{position: 'relative', width: 300, height: 100, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.6 + 0.4 * s}) rotate(${rot * 0.6}deg)`}}>
			<div
				style={{
					width: 300,
					height: 100,
					borderRadius: 18,
					background: '#fff',
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					padding: '0 22px',
					fontFamily: FONT_UI,
					fontSize: 32,
					fontWeight: 700,
					color: C.ink,
					boxShadow: '0 10px 28px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.05)',
					whiteSpace: 'nowrap',
				}}
			>
				<BankLogo code={bank(name).code} s={44} />
				{name}
			</div>
			<div
				style={{
					position: 'absolute',
					right: -8,
					top: -16,
					background: '#7d817c',
					color: '#fff',
					fontFamily: FONT_UI,
					fontSize: 20,
					fontWeight: 700,
					padding: '3px 10px',
					borderRadius: 8,
					opacity: tag,
					transform: `scale(${0.5 + 0.5 * tag}) rotate(4deg)`,
					boxShadow: '0 4px 10px rgba(0,0,0,.15)',
				}}
			>
				待谈判
			</div>
		</div>
	);
};

const BeatBanks: React.FC<{t0: number; dur: number}> = ({t0, dur}) => {
	const f = useCurrentFrame();
	const step = 3;
	const ats = BANKS15.map((_, i) => t0 + i * step);
	const n = ats.filter((a) => f >= a + 2).length;
	const full = ats[ats.length - 1] + 2;
	const pulse = useSpring(full, {damping: 9, stiffness: 260});
	const cnt = useSpring(t0 - 4);
	return (
		<Paper>
			<div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(f, 0, dur, 1, 1.04, (x) => x)})`}}>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 300px)', columnGap: 26, rowGap: 38}}>
					{BANKS15.map((b, i) => (
						<ChipTodo key={b.code} name={b.name} at={ats[i]} i={i} />
					))}
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1060, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, color: C.ink, opacity: cnt, transform: `translateY(${(1 - cnt) * 30}px)`}}>
				<div style={{display: 'inline-flex', alignItems: 'baseline', gap: 26, fontSize: 92, transform: `scale(${1 + 0.08 * Math.sin(Math.min(1, pulse) * Math.PI)})`}}>
					<span>
						<span style={{fontFamily: NUM, fontSize: 150, display: 'inline-block', minWidth: 170, textAlign: 'right'}}>{n}</span> 家
					</span>
					<span style={{color: C.sub}}>=</span>
					<span style={{color: C.red}}>
						<span style={{fontFamily: NUM, fontSize: 150, display: 'inline-block', minWidth: 170, textAlign: 'right'}}>{n}</span> 次对接
					</span>
				</div>
				<div style={{marginTop: 10, fontSize: 40, color: C.sub, opacity: lerp(f, full, full + 10, 0, 1)}}>
					每一家，都是<Marker start={full + 4} dur={12}>一个独立项目</Marker>
				</div>
			</div>
			{ats.map((a, i) => (i % 2 === 0 ? <Sfx key={i} at={a} s="pop" v={0.16} /> : null))}
			<Sfx at={full} s="ding" v={0.35} />
		</Paper>
	);
};

// ---------------------------------------------------------------- W1
const STEPS3: [string, string, string][] = [
	['doc', '签协议', '商务谈判 · 合同盖章'],
	['grid', '架前置机', '机房部署银企前置机'],
	['link', '拉专线', '专线 / Host-to-Host 连接'],
];
const StepCard: React.FC<{ic: string; t: string; d: string; at: number; i: number}> = ({ic, t, d, at, i}) => {
	const f = useCurrentFrame();
	const s = useStamp(at);
	const rot = [-1.2, 1, -0.6][i];
	return (
		<div style={{opacity: f >= at ? Math.min(1, s * 2) : 0, transform: `scale(${1.7 - 0.7 * s}) rotate(${rot}deg)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, background: '#fff', borderRadius: 26, padding: '30px 40px', boxShadow: `0 ${12 + 20 * (1 - s)}px ${30 + 40 * (1 - s)}px rgba(0,0,0,.1)`, fontFamily: FONT_UI}}>
				<div style={{width: 112, height: 112, borderRadius: 24, background: C.ink, display: 'grid', placeItems: 'center', flexShrink: 0}}>
					<Icon n={ic} s={62} c={C.marker} w={1.8} />
				</div>
				<div style={{flex: 1}}>
					<div style={{fontSize: 68, fontWeight: 700, color: C.ink, lineHeight: 1.1}}>{t}</div>
					<div style={{fontSize: 30, color: C.sub, marginTop: 8}}>{d}</div>
				</div>
				<div style={{fontSize: 40, color: '#b5b8b4', fontFamily: NUM, fontWeight: 700}}>{`0${i + 1}`}</div>
			</div>
		</div>
	);
};

const BeatSteps: React.FC<{at: number[]; dur: number}> = ({at, dur}) => {
	const f = useCurrentFrame();
	const head = useSpring(0);
	const tail = at[2] + 16;
	const x15 = useStamp(tail);
	return (
		<Paper>
			<div style={{position: 'absolute', inset: 0, transform: `${shake(f, at, 9)} scale(${lerp(f, 0, dur, 1, 1.03, (x) => x)})`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 280, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontFamily: FONT_UI, fontSize: 38, fontWeight: 700, color: C.sub, opacity: head}}>
					接
					<div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 16, padding: '12px 24px', color: C.ink, boxShadow: '0 8px 24px rgba(0,0,0,.08)'}}>
						<BankLogo code="ICBC" s={46} />
						工商银行
					</div>
					一家，就要：
				</div>
				{/* 竖向进度线 */}
				<div style={{position: 'absolute', left: 146, top: 470, width: 6, height: 560, borderRadius: 3, background: 'rgba(0,0,0,.08)'}}>
					<div style={{width: '100%', height: `${lerp(f, at[0], at[2] + 8, 0, 100, (x) => x)}%`, background: C.ink, borderRadius: 3}} />
				</div>
				<div style={{position: 'absolute', top: 430, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 40}}>
					{STEPS3.map(([ic, t, d], i) => (
						<StepCard key={t} ic={ic} t={t} d={d} at={at[i]} i={i} />
					))}
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', opacity: f >= tail ? 1 : 0, transform: `scale(${1.6 - 0.6 * x15}) rotate(-3deg)`}}>
					<div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 64, color: '#fff', background: C.ink, padding: '12px 36px', borderRadius: 16, display: 'flex', alignItems: 'baseline', gap: 18}}>
						<span style={{color: C.marker, fontFamily: NUM, fontSize: 84}}>× 15</span>
						每家再来一遍
					</div>
				</div>
			</div>
			{at.map((a, i) => (
				<Sfx key={i} at={a} s="stamp" v={0.5} />
			))}
			<Sfx at={tail} s="impact" v={0.35} />
		</Paper>
	);
};

// ---------------------------------------------------------------- W2
type Fmt = {code: string; name: string; file: string; cols: string[]; vals: string[]; w: number[]; date: number; amt: number; mono?: boolean};
const FMTS: Fmt[] = [
	{code: 'ICBC', name: '工商银行', file: '账户明细.xls', cols: ['交易日期', '对方户名', '借方发生额'], vals: ['2026-11-28', '苏州恒力机械', '-12,800.00'], w: [270, 330, 300], date: 0, amt: 2},
	{code: 'CMB', name: '招商银行', file: '交易流水.csv', cols: ['支出', '记账日', '对手方'], vals: ['12800', '20261128', '恒力机械有限公司'], w: [220, 260, 420], date: 1, amt: 0, mono: true},
	{code: 'CCB', name: '建设银行', file: 'statement.txt', cols: ['Amount', 'Payee', 'Date'], vals: ['Dr (12,800.00)', 'HENGLI MACH.', '28/11/2026'], w: [330, 300, 270], date: 2, amt: 0, mono: true},
];
const RED_HI = 'rgba(229,72,77,.26)';

const FmtWin: React.FC<{fm: Fmt; at: number; i: number; hiDate: number; hiAmt: number}> = ({fm, at, i, hiDate, hiAmt}) => {
	const f = useCurrentFrame();
	const s = useSpring(at, {damping: 15, stiffness: 150, mass: 0.8});
	const dir = i % 2 === 0 ? -1 : 1;
	const restRot = [-2.2, 1.8, -1][i];
	const restX = [-18, 22, -6][i];
	const flash = (start: number) => (f >= start + 8 ? 0.75 + 0.25 * Math.cos((f - start - 8) / 3) : 1);
	const cell = (idx: number, txt: string, head: boolean) => {
		const isDate = idx === fm.date;
		const isAmt = idx === fm.amt;
		const st = isDate ? hiDate : isAmt ? hiAmt : -1;
		const content =
			st >= 0 ? (
				<Marker start={st} dur={8} color={RED_HI} style={{opacity: flash(st), color: f >= st + 4 ? '#b3262b' : undefined}}>
					{txt}
				</Marker>
			) : (
				txt
			);
		return (
			<div key={idx} style={{width: fm.w[idx], padding: '0 20px', flexShrink: 0, whiteSpace: 'nowrap', overflow: 'hidden'}}>
				{content}
			</div>
		);
	};
	return (
		<div
			style={{
				width: 920,
				borderRadius: 18,
				overflow: 'hidden',
				background: '#fff',
				boxShadow: '0 24px 60px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.06)',
				fontFamily: FONT_UI,
				opacity: Math.min(1, s * 1.6),
				transform: `translateX(${(1 - s) * dir * 900 + restX}px) rotate(${restRot + (1 - s) * dir * 14}deg)`,
			}}
		>
			<div style={{height: 76, background: '#f3f4f2', display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', borderBottom: '1px solid #e4e5e2'}}>
				<BankLogo code={fm.code} s={44} />
				<span style={{fontSize: 34, fontWeight: 700, color: C.ink}}>{fm.name}</span>
				<div style={{flex: 1}} />
				<Icon n="file" s={26} c="#8a8d89" />
				<span style={{fontSize: 26, color: '#7d817c', fontFamily: NUM}}>{fm.file}</span>
			</div>
			<div style={{display: 'flex', height: 64, alignItems: 'center', background: '#fafafa', borderBottom: '1px solid #eee', fontSize: 28, fontWeight: 700, color: '#555'}}>
				{fm.cols.map((c, j) => cell(j, c, true))}
			</div>
			<div style={{display: 'flex', height: 84, alignItems: 'center', fontSize: 36, color: C.ink, fontFamily: fm.mono ? FONT_MONO : NUM}}>{fm.vals.map((v, j) => cell(j, v, false))}</div>
		</div>
	);
};

const BeatFormats: React.FC<{dur: number; capAt: number}> = ({dur, capAt}) => {
	const f = useCurrentFrame();
	const ats = [0, 7, 14];
	const hiDate = capAt - 18;
	const hiAmt = capAt - 6;
	const cap = useStamp(capAt);
	return (
		<Paper>
			<div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${lerp(f, 0, dur, 1, 1.035, (x) => x)})`}}>
				{FMTS.map((fm, i) => (
					<FmtWin key={fm.code} fm={fm} at={ats[i]} i={i} hiDate={hiDate + i * 3} hiAmt={hiAmt + i * 3} />
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 700, fontSize: 112, color: C.ink, opacity: f >= capAt ? Math.min(1, cap * 2) : 0, transform: `scale(${1.5 - 0.5 * cap})`}}>
				<Marker start={capAt + 4} dur={10}>
					格式
				</Marker>
				<span style={{marginLeft: 24}}>
					家家<span style={{color: C.red}}>不一样</span>
				</span>
			</div>
			{ats.map((a, i) => (
				<Sfx key={i} at={a} s="swish" v={0.3} />
			))}
			<Sfx at={hiDate} s="click" v={0.4} />
			<Sfx at={hiAmt} s="click" v={0.4} />
			<Sfx at={capAt} s="impact" v={0.4} />
		</Paper>
	);
};

// ---------------------------------------------------------------- W3
const SlamWord: React.FC<{text: string; at: number; accent: string}> = ({text, at, accent}) => {
	const f = useCurrentFrame();
	const s = useStamp(at);
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 34,
				opacity: f >= at ? Math.min(1, s * 2) : 0,
				transform: `scale(${2.3 - 1.3 * s})`,
				filter: s < 0.9 ? `blur(${(1 - s) * 10}px)` : undefined,
			}}
		>
			<div style={{width: 20, height: 150, borderRadius: 6, background: accent}} />
			<div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 190, color: '#fff', letterSpacing: 10, lineHeight: 1}}>{text}</div>
		</div>
	);
};

const BeatSlam: React.FC<{at: number[]; dur: number}> = ({at, dur}) => {
	const f = useCurrentFrame();
	const tag = lerp(f, at[2] + 8, at[2] + 18, 0, 1);
	return (
		<Paper dark>
			<div style={{position: 'absolute', inset: 0, transform: `${shake(f, at, 16)} scale(${lerp(f, 0, dur, 1, 1.06, (x) => x)})`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 70}}>
					<SlamWord text="周期长" at={at[0]} accent={C.orange} />
					<SlamWord text="成本高" at={at[1]} accent={C.red} />
					<SlamWord text="运维重" at={at[2]} accent={C.marker} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center', opacity: tag}}>
					<div style={{fontFamily: FONT_UI, fontSize: 28, color: 'rgba(255,255,255,.62)', border: '1px solid rgba(255,255,255,.22)', borderRadius: 999, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 10}}>
						<Icon n="doc" s={24} c="rgba(255,255,255,.62)" />
						银企通官网 FAQ：传统前置机 / 专线模式
					</div>
				</div>
			</div>
			{at.map((a, i) => (
				<Sfx key={i} at={a} s="impact" v={0.5} />
			))}
		</Paper>
	);
};

const BeatEmpty: React.FC<{no: number; dur: number}> = ({no, dur}) => {
	const f = useCurrentFrame();
	const stamp = useSpring(no, {damping: 11, stiffness: 220});
	const ring = lerp(f, 10, 22, 0, 1);
	return (
		<Paper>
			<div style={{position: 'absolute', inset: 0, transform: shake(f, [no], 14)}}>
				<Camera
					keys={[
						{f: 0, x: 800, y: 470, s: 0.6, rx: 8, ry: -6},
						{f: no, x: 820, y: 480, s: 0.66, rx: 2, ry: -2},
						{f: dur, x: 830, y: 480, s: 0.68, rx: 0, ry: 0},
					]}
				>
					<ErpShell crumb={['资金管理', '银行流水']}>
						<div style={{background: '#fff', borderRadius: 8, padding: 22, height: '100%', fontFamily: FONT_UI}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
								<span style={{fontSize: 18, fontWeight: 700}}>银行流水</span>
								<div style={{flex: 1}} />
								<Btn icon="download">导入 Excel</Btn>
								<div style={{position: 'relative'}}>
									<Btn primary icon="plus" style={{background: '#bfbfbf'}}>
										连接银行（暂不支持）
									</Btn>
									<div style={{position: 'absolute', inset: -8, borderRadius: 10, border: `3px solid ${C.red}`, opacity: ring, transform: `scale(${1.3 - 0.3 * ring})`}} />
								</div>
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
				<div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', opacity: f >= no ? 1 : 0, transform: `rotate(-8deg) scale(${2.2 - 1.2 * stamp})`}}>
					<div style={{border: `12px solid ${C.red}`, color: C.red, fontSize: 140, fontWeight: 700, fontFamily: FONT_UI, padding: '6px 46px', borderRadius: 20, background: 'rgba(255,255,255,.9)', letterSpacing: 6, boxShadow: '0 20px 50px rgba(229,72,77,.25)'}}>
						接不进来
					</div>
				</div>
			</div>
			<Sfx at={no} s="stamp" v={0.85} />
		</Paper>
	);
};

// ---------------------------------------------------------------- scene
export const WallScene: React.FC = () => {
	const {L, E, D} = useScene();
	const END = D + 10; // 下一场景转场期间继续播放
	// 词在句中的位置（按字符比例估算）
	const word = (i: number, pos: number, len: number) => L(i) + Math.round(((E(i) - L(i)) * pos) / len);

	// W1 「签协议、架前置机、拉专线；」 13 字：签0 架4 拉9
	const s1 = [0, 4, 9].map((p) => word(1, p, 13) - L(1));
	// W2 「接回来的数据，格式还家家不一样。」 16 字：格式 7
	const capAt = word(2, 7, 16) - L(2);
	// W3 「周期长、成本高，很多软件只能放弃。」 17 字：周0 成4 放14
	const slam = [word(3, 0, 17), word(3, 4, 17)].map((v) => v - L(3) - 1);
	slam.push(slam[1] + Math.round((E(3) - L(3)) * 0.13)); // 运维重：紧跟成本高（画面补充，FAQ 原文）
	const erpAt = L(3) + Math.round((E(3) - L(3)) * 0.55);
	const no = word(3, 14, 17);

	return (
		<>
			<Beat from={0} to={L(1) + XF} first>
				<BeatBanks t0={L(0)} dur={L(1) + XF} />
			</Beat>
			<Beat from={L(1)} to={L(2) + XF}>
				<BeatSteps at={s1} dur={L(2) - L(1)} />
			</Beat>
			<Beat from={L(2)} to={L(3) + XF}>
				<BeatFormats dur={L(3) - L(2) + XF} capAt={capAt} />
			</Beat>
			<Beat from={L(3) - 2} to={erpAt + XF}>
				<BeatSlam at={slam.map((v) => v + 2)} dur={erpAt - L(3) + XF} />
			</Beat>
			<Beat from={erpAt} to={END}>
				<BeatEmpty no={no - erpAt} dur={END - erpAt} />
			</Beat>
		</>
	);
};
