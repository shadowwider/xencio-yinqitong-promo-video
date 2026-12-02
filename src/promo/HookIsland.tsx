import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Camera, Cursor, FONT_UI, Icon, Paper, SceneProvider, Sfx, easeInOut, lerp, sceneById, useScene, useSpring} from '../lib';
import {Btn, COLS, COLW, ErpShell} from '../ui/Erp';

/**
 * hook「数据孤岛」：ERP 的「银行流水」页空空如也，唯一的按钮是灰的。
 * 第 0 帧就是完整封面（大标题 + 空页面 + 灰按钮），之后：慢推镜头 → 鼠标点灰按钮 → 按钮抖动 + 报错提示 → 结尾红线划掉 + 压暗，接 wall 场景。
 */

// 世界坐标（ErpShell 1600×1000，左上角为原点）
const FX = 800; // 镜头焦点 x（空状态 / 按钮都居中在这条线上）
const FY = 520;
const CY = 1324; // 焦点放在画面的 y
const BTN = {x: FX, y: 646}; // 灰按钮中心（世界坐标）

const EmptyPage: React.FC<{click: number; strike: number; still?: boolean}> = ({click, strike, still}) => {
	const frame = useCurrentFrame();
	const f = still ? 0 : frame;
	// 点击后按钮左右抖
	const k = f - click - 1;
	const shake = k >= 0 && k < 16 ? Math.sin(k * 1.7) * 14 * (1 - k / 16) : 0;
	const pressed = f >= click && f < click + 4;
	const dim = lerp(f, strike, strike + 10, 0, 1);
	const line = lerp(f, strike, strike + 9, 0, 1, easeInOut);
	return (
		<ErpShell crumb={['资金管理', '银行流水']}>
			<div style={{background: '#fff', borderRadius: 8, height: 64, padding: '0 24px 0 150px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT_UI}}>
				<span style={{fontSize: 26, fontWeight: 700, color: '#222'}}>银行流水</span>
				<span style={{fontSize: 17, color: '#999', background: '#fafafa', border: '1px solid #eee', borderRadius: 4, padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 8}}>
					<span style={{width: 9, height: 9, borderRadius: 5, background: '#ccc'}} />
					未连接银行
				</span>
				<div style={{width: 40}} />
				<Btn icon="filter" style={{fontSize: 16, height: 38, color: '#999'}}>
					筛选
				</Btn>
				<Btn icon="clock" style={{fontSize: 16, height: 38, color: '#999'}}>
					2026-11-01 ~ 2026-11-30
				</Btn>
			</div>
			<div style={{position: 'relative', background: '#fff', borderRadius: 8, height: 786, overflow: 'hidden', fontFamily: FONT_UI}}>
				<div style={{display: 'flex', background: '#fafafa', borderBottom: '1px solid #f0f0f0', height: 52, alignItems: 'center', fontWeight: 700, fontSize: 16, color: '#555', paddingLeft: 134}}>
					{COLS.map((c, i) => (
						<div key={c} style={{width: COLW[i] * 1.12, padding: '0 16px', flexShrink: 0}}>
							{c}
						</div>
					))}
				</div>
				{/* 空表格的淡横线 */}
				{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 52 + 60 * (i + 1), borderTop: '1px dashed #f2f2f2'}} />
				))}
				{/* 空状态 + 灰按钮：居中在镜头焦点线上（表格卡片左边是世界 x=236） */}
				<div style={{position: 'absolute', left: FX - 236 - 330, width: 660, top: 128, textAlign: 'center'}}>
					<div style={{width: 150, height: 150, margin: '0 auto', borderRadius: 75, background: '#f5f5f5', display: 'grid', placeItems: 'center'}}>
						<Icon n="bank" s={92} c="#c4c4c4" w={1.3} />
					</div>
					<div style={{marginTop: 22, fontSize: 34, fontWeight: 700, color: '#8c8c8c'}}>暂无银行流水数据</div>
					<div style={{marginTop: 10, fontSize: 21, color: '#b0b0b0'}}>请从网银导出 Excel 后手工导入</div>
					<div
						style={{
							margin: '40px auto 0',
							width: 440,
							height: 86,
							borderRadius: 14,
							background: pressed ? '#a8a8a8' : '#bfbfbf',
							color: '#fff',
							fontSize: 34,
							fontWeight: 700,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							gap: 12,
							transform: `translateX(${shake}px) scale(${pressed ? 0.97 : 1})`,
							boxShadow: f >= click && f < click + 18 ? `0 0 0 ${lerp(f, click, click + 18, 0, 14)}px rgba(229,72,77,${lerp(f, click, click + 18, 0.35, 0)})` : undefined,
						}}
					>
						<Icon n="link" s={34} c="#fff" w={2.4} />
						连接银行（暂不支持）
					</div>
				</div>
				{/* 结尾：压暗 + 红线划掉 */}
				<div style={{position: 'absolute', inset: 0, background: `rgba(40,40,40,${0.22 * dim})`}} />
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 400,
						width: 1400,
						height: 8,
						borderRadius: 4,
						background: C.red,
						transformOrigin: '0 50%',
						transform: `rotate(-7deg) scaleX(${line})`,
						opacity: line > 0 ? 1 : 0,
						boxShadow: '0 2px 10px rgba(229,72,77,.45)',
					}}
				/>
			</div>
		</ErpShell>
	);
};

/** antd 风格的报错提示 */
const Toast: React.FC<{at: number}> = ({at}) => {
	const s = useSpring(at, {damping: 13, stiffness: 200});
	if (s <= 0.001) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: FX - 300,
				width: 600,
				top: 128,
				display: 'flex',
				justifyContent: 'center',
				opacity: Math.min(1, s * 1.5),
				transform: `translateY(${(1 - s) * -50}px) scale(${0.9 + 0.1 * s})`,
				zIndex: 40,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 14, padding: '18px 32px', boxShadow: '0 14px 40px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06)', fontFamily: FONT_UI, fontSize: 34, fontWeight: 700, color: '#222'}}>
				<div style={{width: 40, height: 40, borderRadius: 20, background: C.red, display: 'grid', placeItems: 'center'}}>
					<Icon n="cross" s={24} c="#fff" w={3.2} />
				</div>
				暂不支持银行直连
			</div>
		</div>
	);
};

const Island: React.FC<{still?: boolean}> = ({still}) => {
	const frame = useCurrentFrame();
	const f = still ? 0 : frame;
	const {E, D} = useScene();
	const click = Math.round(E(0) * 0.3);
	const strike = Math.round(E(0) * 0.85);
	const end = D + 10;

	// 标题：点击报错后「接不进来？」抖一下
	const hk = f - click - 4;
	const hShake = hk >= 0 && hk < 14 ? Math.sin(hk * 1.9) * 9 * (1 - hk / 14) : 0;
	const vig = lerp(f, strike, strike + 14, 0, 1);

	return (
		<Paper>
			{/* ERP：慢推镜头，底部淡出到纸面 */}
			<div style={{position: 'absolute', inset: 0, WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 84%, transparent 99%)', maskImage: 'linear-gradient(to bottom, #000 0%, #000 84%, transparent 99%)'}}>
				<Camera
					cy={CY}
					keys={[
						{f: 0, x: FX, y: FY, s: 1.15, rx: 9},
						{f: end, x: FX, y: FY + 20, s: 1.25, rx: 4},
					]}
				>
					<EmptyPage click={click} strike={strike} still={still} />
					{!still && <Toast at={click + 4} />}
					{!still && (
						<Cursor
							scale={1.6}
							path={[
								{f: 6, x: 1180, y: 930},
								{f: click - 3, x: BTN.x + 40, y: BTN.y + 8},
								{f: click + 22, x: BTN.x + 70, y: BTN.y + 40},
							]}
							clicks={[click]}
						/>
					)}
				</Camera>
			</div>

			{/* 结尾：四周压暗，ERP 成了孤岛 */}
			<div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(ellipse 70% 55% at 50% 62%, transparent 35%, rgba(13,15,14,${0.3 * vig}) 100%)`}} />

			{/* 大标题：第 0 帧即完整 */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 272,
					textAlign: 'center',
					fontFamily: FONT_UI,
					fontWeight: 700,
					fontSize: 150,
					lineHeight: 1.16,
					letterSpacing: 6,
					transform: `scale(${1 + 0.035 * lerp(f, 0, end, 0, 1, easeInOut)})`,
				}}
			>
				<div style={{color: C.ink}}>银行流水</div>
				<div style={{color: C.red, transform: `translateX(${hShake}px)`}}>接不进来？</div>
			</div>

			{!still && (
				<>
					<Sfx at={0} s="impact" v={0.45} />
					<Sfx at={click} s="click" v={0.8} />
					<Sfx at={click + 3} s="stamp" v={0.38} />
					<Sfx at={strike} s="swish" v={0.4} />
				</>
			)}
		</Paper>
	);
};

export const HookIsland: React.FC = () => <Island />;

/** 封面：等同 hook 第 0 帧（Cover still 没有 SceneProvider，这里自己补上） */
export const HookCover: React.FC = () => (
	<SceneProvider value={sceneById('hook')}>
		<Island still />
	</SceneProvider>
);
