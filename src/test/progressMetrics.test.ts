import {it,expect} from 'vitest';
import {buildDailyProgress,reportedSum} from '@/pages/dev/progressMetrics';

const now=new Date('2026-11-20T12:00:00Z');
it('keeps unreported days unknown, never false zero activity',()=>{
 const d=buildDailyProgress([],[],3,now);
 expect(d).toHaveLength(3);
 expect(d[2].date).toBe('2026-11-20');
 expect(d[2].ordinaryAdded).toBeNull();
 expect(d[2].soundAdded).toBeNull();
 expect(reportedSum(d,'ordinaryAdded').value).toBeNull();
});
it('uses validated catalogue additions and excludes source-only and GUI events',()=>{
 const d=buildDailyProgress([
 {date:'2026-11-20T08:00:00Z',newEntries:8,publishedEntries:180},
 {date:'2026-11-20T09:00:00Z',newEntries:50,workstream:'ordinary-source',publishedEntries:0},
 {date:'2026-11-20T09:30:00Z',newEntries:0,workstream:'ui',publishedEntries:180},
 {date:'2026-11-19T15:00:00Z',newEntries:0,publishedEntries:180},
 ],[],3,now);
 expect(d[2].ordinaryAdded).toBe(8);
 expect(d[2].ordinaryReports).toBe(1);
 expect(d[1].ordinaryAdded).toBe(0);
 expect(reportedSum(d,'ordinaryAdded')).toEqual({value:8,reportedDays:2});
});
it('does not classify draft sound tasks as playable additions',()=>{
 const d=buildDailyProgress([],[
 {date:'2026-11-20T10:00:00Z',workstream:'sound-play',newBaseTasks:300,baseTasks:null},
 {date:'2026-11-20T11:00:00Z',workstream:'sound-play',newBaseTasks:12,baseTasks:150},
 ],1,now);
 expect(d[0].soundReports).toBe(2);
 expect(d[0].soundAdded).toBe(12);
});
it('respects Stockholm calendar day at midnight',()=>{
 const d=buildDailyProgress([{date:'2026-11-19T23:30:00Z',newEntries:2,publishedEntries:2}],[],1,now);
 expect(d[0].ordinaryAdded).toBe(2);
});
