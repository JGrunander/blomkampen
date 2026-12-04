/** Reported daily additions from saved overview checkpoints, never Git commits or drafts.
 * This is a historical activity chart, NOT a cumulative live content-bank count.
 */
export interface ProgressHistoryRow {
 date: string;
 workstream?: string;
 outcome?: string;
 newEntries?: number | null;
 publishedEntries?: number | null;
 newBaseTasks?: number | null;
 baseTasks?: number | null;
}
export interface ProgressDay {
 date: string;
 ordinaryReports: number;
 soundReports: number;
 ordinaryAdded: number | null;
 soundAdded: number | null;
}

const calendarDay = (value: Date): string =>
 new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Stockholm', year:'numeric', month:'2-digit', day:'2-digit'}).format(value);

function isUsableDate(value: string) {
 return !!value && Number.isFinite(Date.parse(value));
}
function isCount(value: unknown): value is number {
 return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}
function isOrdinary(row: ProgressHistoryRow) {
 return !row.workstream || !['sound-play','ui','ordinary-source','recovery-blocked'].includes(row.workstream);
}
/** Includes sound tasks only when a measured runtime total was recorded.
 *  Draft/source-only rows with baseTasks:null never become playable additions here.
 */
export function buildDailyProgress(
 ordinary: readonly ProgressHistoryRow[], sound: readonly ProgressHistoryRow[],
 days: number, now: Date = new Date(),
): ProgressDay[] {
 const totals = new Map<string, ProgressDay>();
 const count = Math.max(1, Math.min(90, Math.floor(days)));
 for (let offset=count-1;offset>=0;offset--) {
  const day = new Date(now);
  day.setUTCDate(day.getUTCDate()-offset);
  const key=calendarDay(day);
  totals.set(key,{date:key,ordinaryReports:0,soundReports:0,ordinaryAdded:null,soundAdded:null});
 }
 for (const row of ordinary) {
  if (!isUsableDate(row.date) || !isOrdinary(row)) continue;
  const day=totals.get(calendarDay(new Date(row.date)));
  if (!day) continue;
  day.ordinaryReports++;
  if (isCount(row.newEntries) && isCount(row.publishedEntries)) {
   day.ordinaryAdded=(day.ordinaryAdded??0)+row.newEntries;
  }
 }
 for (const row of sound) {
  if (!isUsableDate(row.date) || row.workstream!=='sound-play') continue;
  const day=totals.get(calendarDay(new Date(row.date)));
  if (!day) continue;
  day.soundReports++;
  if (isCount(row.newBaseTasks) && isCount(row.baseTasks)) {
   day.soundAdded=(day.soundAdded??0)+row.newBaseTasks;
  }
 }
 return [...totals.values()];
}

export function reportedSum(days: readonly ProgressDay[], key:'ordinaryAdded'|'soundAdded') {
 const measured=days.filter(day=>day[key]!==null);
 return {value:measured.length ? measured.reduce((sum,day)=>sum+(day[key]??0),0) : null, reportedDays:measured.length};
}
