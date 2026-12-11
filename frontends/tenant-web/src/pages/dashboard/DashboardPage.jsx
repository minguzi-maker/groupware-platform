/** 메인 대시보드 목업 (시안 4). 위젯마다 권한이 있을 때만 보인다. 데이터는 mockDashboard.js. */
import { useState } from 'react'
import { MOCK, PERMS } from './mockDashboard'

const card = 'rounded-lg border border-line bg-white p-4'
const tag = 'rounded border px-1.5 py-0.5 text-xs'
const btn = 'rounded-md px-3 py-1.5 text-sm'
const STATUS = { IN_PROGRESS: ['진행 중', 'border-brand text-brand'], REJECTED: ['반려', 'border-red-500 text-red-600'], APPROVED: ['승인', 'border-green-600 text-green-700'] }
const hm = (m) => `${Math.floor(m / 60)}시간 ${m % 60}분`

function Card({ title, right, children, className = '' }) {
  return (
    <section className={`${card} ${className}`}>
      <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">{title}</h2>{right}</div>
      {children}
    </section>
  )
}

function Row({ title, sub, children }) {
  return (
    <li className="flex items-center gap-2 border-t border-line py-2.5">
      <div className="min-w-0 flex-1"><div className="text-sm">{title}</div><div className="text-xs text-tool">{sub}</div></div>
      {children}
    </li>
  )
}

/** 출근 체크인 누적: 오늘·지난주 선 + 출근 대상 점선 */
function CheckInChart({ hours, today, lastWeek, target }) {
  const W = 440, H = 170, max = 150
  const x = (i) => 30 + (i * (W - 40)) / (hours.length - 1)
  const y = (v) => H - 20 - (v / max) * (H - 30)
  const line = (vs) => vs.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="출근 체크인 누적">
      {[0, 50, 100, 150].map((v) => <g key={v}><line x1={30} x2={W - 10} y1={y(v)} y2={y(v)} stroke="#e5e8ee" /><text x={24} y={y(v) + 4} fontSize={10} textAnchor="end" fill="#5d6b82">{v}</text></g>)}
      <line x1={30} x2={W - 10} y1={y(target)} y2={y(target)} stroke="#f2703d" strokeDasharray="3 3" />
      <polyline points={line(lastWeek)} fill="none" stroke="#5d6b82" strokeDasharray="4 3" strokeWidth={1.5} />
      <polyline points={line(today)} fill="none" stroke="#2d5bd7" strokeWidth={2.5} />
      {hours.map((h, i) => i % 2 === 0 && <text key={h} x={x(i)} y={H - 4} fontSize={10} textAnchor="middle" fill="#5d6b82">{h}시</text>)}
    </svg>
  )
}

function DeptBars({ departments }) {
  return (
    <ul className="space-y-2.5 text-sm">
      {departments.map((d) => (
        <li key={d.name} className="flex items-center gap-3">
          <span className="w-16 shrink-0">{d.name}</span>
          <span className="flex h-3 flex-1 overflow-hidden rounded-sm bg-label">
            {[[d.present, 'bg-brand'], [d.onLeave, 'bg-blue-300'], [d.notIn, 'bg-check']].map(([n, c]) => <span key={c} className={c} style={{ width: `${(n / d.total) * 100}%` }} />)}
          </span>
          <span className="w-6 text-right">{d.total}</span>
        </li>
      ))}
    </ul>
  )
}

export default function DashboardPage() {
  const [perms, setPerms] = useState(PERMS)
  const [clockedOut, setClockedOut] = useState(false)
  const has = (p) => perms.includes(p)
  const toggle = (p) => setPerms(has(p) ? perms.filter((x) => x !== p) : [...perms, p])
  const { clock, leave, leavesToday, holidays, today, pending, mine, payroll, payslip, activity } = MOCK
  const admin = has('attendance:getDashboard')
  const approval = has('approval:readDocument')
  const pay = has('payroll:getDashboard')
  const kpis = [
    admin && ['오늘 출근', `${today.presentCount} / ${today.targetCount}명`, `지각 ${today.lateCount} · 미출근 ${today.notInCount}`],
    admin && ['오늘 휴가', `${today.onLeaveCount}명`, '출근 대상에서 제외'],
    admin && ['재직 인원', `${today.headcount}명`, '휴직 포함'],
    pay && [`${payroll.month}월 급여 정산`, payroll.currentRun.status, `미배정 ${payroll.todo.unassigned}명 · 정보 누락 ${payroll.todo.missingInfo}명`],
  ].filter(Boolean)

  return (
    <div className="mx-auto w-full max-w-[1340px] space-y-4 p-6">
      <div className="flex items-start justify-between">
        <div><h1 className="text-xl font-bold">오늘의 업무</h1><p className="text-sm text-tool">2026년 12월 9일 수요일 14:05 기준</p></div>
        <button type="button" className={`${btn} border border-brand text-brand`} onClick={() => document.querySelector('button[aria-label$=" 열기"]')?.click()}>✦ AI 에이전트</button>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-line p-2 text-xs">
        <span className="text-tool">목업 권한</span>
        {PERMS.map((p) => <button key={p} type="button" aria-pressed={has(p)} onClick={() => toggle(p)} className={`rounded-full border px-3 py-1 ${has(p) ? 'border-brand bg-brand text-white' : 'border-line'}`}>{p}</button>)}
      </div>

      {kpis.length > 0 && (
        <div className="grid divide-x divide-line rounded-lg border border-line bg-white" style={{ gridTemplateColumns: `repeat(${kpis.length}, 1fr)` }}>
          {kpis.map(([label, value, sub]) => <div key={label} className="p-4"><div className="text-sm text-tool">{label}</div><div className="text-2xl font-bold">{value}</div><div className="text-xs text-tool">{sub}</div></div>)}
        </div>
      )}

      <div className="grid grid-cols-[1fr_320px] items-start gap-4">
        <div className="space-y-4">
          {(approval || pay) && (
            <Card title="내 할 일">
              {approval && <>
                <h3 className="text-xs text-tool">결재할 문서 {pending.length}건</h3>
                <ul className="mb-3">{pending.map((d) => <Row key={d.title} title={d.title} sub={`${d.drafterName} 기안 · ${d.submitted} 상신`}>
                  <span className={`${tag} ${d.days ? 'border-red-500 text-red-600' : 'border-line text-tool'}`}>{d.days ? `${d.days}일` : '오늘'}</span>
                  <button type="button" className={`${btn} bg-brand text-white`}>결재하기</button></Row>)}</ul>
                <h3 className="text-xs text-tool">내가 올린 문서</h3>
                <ul className="mb-3">{mine.map((d) => <Row key={d.title} title={d.title} sub={d.sub}>
                  <span className={`${tag} ${STATUS[d.status][1]}`}>{STATUS[d.status][0]}</span>
                  <button type="button" className={`${btn} border border-brand text-brand`}>보기</button></Row>)}</ul>
              </>}
              {pay && <>
                <h3 className="text-xs text-tool">급여</h3>
                <ul><Row title={`2026-${payroll.month} 정기 급여 정산 ${payroll.currentRun.status}`} sub={`미배정 ${payroll.todo.unassigned}명 · 정보 누락 ${payroll.todo.missingInfo}명을 먼저 처리해야 확정할 수 있어요`}>
                  <span className={`${tag} border-red-500 text-red-600`}>처리 필요</span>
                  <button type="button" className={`${btn} border border-brand text-brand`}>정산 열기</button></Row></ul>
              </>}
            </Card>
          )}

          {admin && (
            <Card title="오늘 근태 현황" right={<span className="text-xs text-tool">14:05 기준</span>}>
              <div className="grid grid-cols-2 gap-4">
                <div className={card}><h3 className="text-sm font-semibold">출근 체크인 누적 (오늘)</h3><p className="mb-1 text-xs text-tool"><span className="text-brand">━ 오늘</span> · ┅ 지난주 같은 요일 · <span className="text-check">┅ 출근 대상 {today.targetCount}</span></p><CheckInChart {...today.checkIns} target={today.targetCount} /></div>
                <div className={card}><h3 className="text-sm font-semibold">부서별 오늘 근태</h3><p className="mb-3 text-xs text-tool"><span className="text-brand">■ 출근</span> <span className="text-blue-300">■ 휴가</span> <span className="text-check">■ 미출근</span></p><DeptBars departments={today.departments} /><p className="mt-3 text-xs text-tool">막대 오른쪽 숫자는 부서 재직 인원이에요</p></div>
              </div>
            </Card>
          )}

          <Card title="내 최근 활동" right={<span className="text-xs text-tool">출퇴근 · 내가 올린 결재</span>}>
            <ul>{activity.filter(([, kind]) => approval || kind === '근태').map(([at, kind, text]) => (
              <li key={at} className="flex gap-4 border-t border-line py-2 text-sm"><span className="w-24 text-tool">{at}</span><span className={tag}>{kind}</span><span>{text}</span></li>
            ))}</ul>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card title="출퇴근" right={<span className={`${tag} border-brand text-brand`}>정상 출근</span>}>
            <p className="mb-3"><b>{clockedOut ? '퇴근 처리됨' : '근무 중'}</b> <span className="text-sm text-tool">{clock.clockInAt} 출근 · 5시간 3분 {clockedOut ? '근무' : '경과'}</span></p>
            <button type="button" disabled={clockedOut} onClick={() => setClockedOut(true)} className={`${btn} w-full py-2.5 ${clockedOut ? 'border border-line text-tool' : 'bg-brand text-white'}`}>{clockedOut ? '퇴근 완료' : '퇴근하기'}</button>
            <p className="mt-3 text-xs text-tool">이번 주 누적 {hm(clock.weekMinutes)} / 40시간</p>
            <div className="mt-1 h-1.5 rounded bg-label"><div className="h-full rounded bg-brand" style={{ width: `${(clock.weekMinutes / 2400) * 100}%` }} /></div>
          </Card>

          <Card title="내 연차" right={<a href="/attendance/leaves" className="text-sm text-brand">내역</a>}>
            <p><b className="text-2xl">{leave.remain}일</b> <span className="text-sm text-tool">남음 / {leave.granted}일 부여</span></p>
            <div className="my-3 h-1.5 rounded bg-label"><div className="h-full rounded bg-brand" style={{ width: `${(leave.remain / leave.granted) * 100}%` }} /></div>
            <a href="/approvals/new" className={`${btn} block bg-brand text-center text-white`}>연차 신청서 작성</a>
          </Card>

          <Card title="오늘 자리에 없는 사람" right={<span className={`${tag} border-line`}>휴가 {leavesToday.count}명</span>}>
            {admin ? <ul>{leavesToday.people.map((p) => <li key={p.name} className="flex justify-between border-t border-line py-2 text-sm"><span>{p.name}</span><span>{p.leaveType}</span></li>)}
              <li className="pt-2 text-sm text-brand">외 {leavesToday.count - leavesToday.people.length}명 모두 보기</li></ul>
              : <p className="text-sm text-tool">오늘 휴가 중인 동료가 {leavesToday.count}명 있어요</p>}
          </Card>

          <Card title="다가오는 일정" right={<span className="text-xs text-tool">휴일</span>}>
            <ul>{holidays.map((h) => <li key={h.date} className="flex items-center gap-4 border-t border-line py-2 text-sm"><span className="w-16 text-tool">{h.date}</span><span className="flex-1">{h.name}</span><span className={`${tag} border-line`}>{h.type}</span></li>)}</ul>
          </Card>

          {has('payroll:getMyPayslips') && (
            <Card title="내 급여명세서">
              <ul><Row title={payslip.title} sub={`${payslip.payDate} 지급`}>
                {payslip.isNew && <span className={`${tag} border-red-500 text-red-600`}>미열람</span>}
                <button type="button" className={`${btn} border border-brand text-brand`}>열람</button></Row></ul>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
