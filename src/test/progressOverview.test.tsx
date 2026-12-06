import {render,screen,within,fireEvent} from '@testing-library/react';
import {vi,afterEach,it,expect} from 'vitest';
vi.mock('@/content/runtime',()=>({publishedCatalog:{entries:[{language:'da',displayWord:'HUND',categoryIds:['animals']}],languageVariants:{sv:{name:'Svenska'},fi:{name:'Suomi'},nb:{name:'Norsk bokmål'},da:{name:'Dansk'}}},publishedWords:()=>[]}));
vi.mock('@/utils/wordSelection',()=>({eligibleGameplayWords:()=>[]}));
const { overviewState } = vi.hoisted(() => ({
 overviewState: { vocabulary: 0, grammar: 0, levels: { easy: 0, medium: 0, hard: 0 } },
}));
vi.mock('@/content/progress.generated.json',()=>({default:{languages:{fi:{status:'Klart för överenskommen omfattning',remaining:'Slutöversyn',date:'2026-11-06'},nb:{status:'Infört – slutkontroller återstår',remaining:'Uppläsning',date:null},da:{status:'Pågår',remaining:'Betydelser',date:'2026-11-09'},is:{status:'Planerat',remaining:'Väntar',date:null},it:{status:'Planerat',remaining:'Väntar',date:null},uk:{status:'Planerat',remaining:'Väntar',date:null},prs:{status:'Planerat',remaining:'Väntar',date:null}},icelandicOrdinary:overviewState,runs:[{id:'ui-sample',date:'2026-11-17T09:00:00Z',workstream:'ui',language:'sv',outcome:'Kodad',summary:'Knapparna fick större träffytor.',remaining:'Testa på iPad',newEntries:0,reviewedPairs:0,commit:null}],stages:[],counters:[],gitActivity:{head:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',coverage:'limited',commits:[{sha:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',date:'2026-11-20T12:00:00Z',subject:'Fixa mobilens knappar',area:'Design och gränssnitt',filesChanged:2}]},gui:{checkpoint:'gui-sample',date:'2026-11-12T22:00:00Z',summary:'GUI-funktioner kontrollerade.',remaining:'Fysisk iPad återstår.'},fingerprint:'current',builtAt:'2026-11-09T17:00:00Z',reviewedAt:'2026-11-09',checkpoint:'danish75',commit:null}}));
import ProgressOverview from '@/pages/dev/ProgressOverview';
afterEach(()=>{
 Object.assign(overviewState, { vocabulary: 0, grammar: 0 });
 vi.unstubAllGlobals();
 localStorage.clear();
});
it('shows built languages while displaying planned Icelandic only outside playable language selector',async()=>{
 localStorage.setItem('blomkampen.content.draft.v1',JSON.stringify({bank:{languageVariants:{sv:{name:'Old'}}}}));
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 expect(screen.getAllByText('Dansk').length).toBeGreaterThan(0);expect(screen.getAllByText('Norsk bokmål').length).toBeGreaterThan(0);
 expect(screen.getByText('Íslenska')).toBeInTheDocument();
 const playable=screen.getByLabelText('Välj språk för huvudspelet') as HTMLSelectElement;
 expect([...playable.options].some(option=>option.value==='is')).toBe(false);
 expect(screen.getByText('Klart för överenskommen omfattning')).toBeInTheDocument();expect(screen.getByText('Infört – slutkontroller återstår')).toBeInTheDocument();
 await screen.findByText('Den inlästa versionen matchar serverns version.');
 expect(JSON.parse(localStorage.getItem('blomkampen.content.draft.v1')!).bank.languageVariants.sv.name).toBe('Old');
});
it('shows the playable Icelandic pilot with verified counts per level',async()=>{
 Object.assign(overviewState, { vocabulary: 438, grammar: 68, levels: { easy: 110, medium: 153, hard: 175 } });
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 const pilot=screen.getByRole('region',{name:'Isländska i Alla ord'});
 expect(pilot).toHaveTextContent('438 unika ordsvar och 68 grammatikövningar');
 expect(pilot).toHaveTextContent('Lätt 110, Medel 153, Svår 175');
 const planned=screen.getByRole('region',{name:'Kommande språk i arbetslistan'});
 expect(within(planned).queryByText('Íslenska')).toBeNull();
 expect(within(planned).getByText('Italiano')).toBeInTheDocument();
 expect(within(planned).getByText('Ukrainska (українська)')).toBeInTheDocument();
 expect(within(planned).getByText('Dari')).toBeInTheDocument();
 expect(screen.getAllByRole('option').some(option=>['uk','prs'].includes((option as HTMLOptionElement).value))).toBe(false);
 await screen.findByText('Den inlästa versionen matchar serverns version.');
});
it('offers reload when server version differs without reloading or clearing drafts',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'new'})}));
 render(<ProgressOverview/>);await screen.findByRole('button',{name:'Ladda om sidan'});
 expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/build-info.json?check='),{cache:'no-store'});
});
it('reports a failed version check without claiming latest publication',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('offline')));render(<ProgressOverview/>);
 await screen.findByText('Kunde inte kontrollera serverns version. Tabellen visar den inlästa versionen.');
 expect(screen.queryByRole('button',{name:'Ladda om sidan'})).toBeNull();
});

it('shows a separately labelled GUI checkpoint without adding catalogue counters',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 const card=screen.getByRole('complementary',{name:'GUI och spelregler'});
 expect(card).toHaveTextContent('gui-sample');
 expect(card).toHaveTextContent('GUI-funktioner kontrollerade.');
 expect(card).toHaveTextContent('Fysisk iPad återstår.');
 expect(card).not.toHaveTextContent('nya ord');
 await screen.findByText('Den inlästa versionen matchar serverns version.');
});

it('separates design reports from code commits and does not claim a UI fix added words',()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 const feed=screen.getByRole('region',{name:'Senaste utvecklingsarbetet'});
 fireEvent.change(within(feed).getByLabelText('Aktivitetsperiod'),{target:{value:'all'}});
 expect(within(feed).getByText('Fixa mobilens knappar')).toBeInTheDocument();
 expect(within(feed).getByText('Knapparna fick större träffytor.')).toBeInTheDocument();
 expect(within(feed).getByText(/Rapporteringsglapp/)).toBeInTheDocument();
 expect(within(feed).queryByText(/0 nya poster/)).toBeNull();
 fireEvent.change(within(feed).getByLabelText('Händelsekälla'),{target:{value:'Arbetsrapport'}});
 expect(within(feed).queryByText('Fixa mobilens knappar')).toBeNull();
 expect(within(feed).getByText('Knapparna fick större träffytor.')).toBeInTheDocument();
});

it('shows recorded unmerged proposals separately from published playable exercises',()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 const panel=screen.getByRole('region',{name:'Utfört men inte infört'});
 expect(within(panel).getByText(/PR-inventeringen gjordes/)).toBeInTheDocument();
 expect(within(panel).getByText('Ändringar som väntar på avstämning (18)')).toBeInTheDocument();
 expect(within(panel).getByText(/kodändringar som saknar direkt rapportkoppling/i)).toBeInTheDocument();
 fireEvent.change(within(panel).getByLabelText('Filtrera väntande arbete'),{target:{value:'16'}});
 expect(within(panel).getByText('Ändringar som väntar på avstämning (5)')).toBeInTheDocument();
 expect(within(panel).queryByText('Ändringar som väntar på avstämning (18)')).toBeNull();
});

it('shows development progression with separate ordinary and Bornholmslek goals',()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({fingerprint:'current'})}));
 render(<ProgressOverview/>);
 const panel=screen.getByRole('region',{name:'Progression mot utvecklingsmål'});
 expect(within(panel).getByText('Progression och mål')).toBeInTheDocument();
 expect(within(panel).getByText(/Unika Lätt-svar/)).toBeInTheDocument();
 expect(within(panel).getByText(/Mål: 500 självständiga grunduppgifter/)).toBeInTheDocument();
 expect(within(panel).getAllByText(/Ej rapporterat/).length).toBeGreaterThan(0);
 fireEvent.change(within(panel).getByLabelText('Tidsperiod för progression'),{target:{value:'7'}});
 expect(within(panel).getByLabelText('Tidsperiod för progression')).toHaveValue('7');
});
