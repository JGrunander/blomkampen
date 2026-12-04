import {afterEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {readApprovedSoundPlayBanks,mergeApprovedCountRounds} from "../content/soundPlayBankRegistry";
import {approvedCategoriesFor,approvedSoundPlayBankEntries} from "../content/approvedSoundPlayBanks";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {soundTapReveal} from "../content/soundTapReveal";
import {createSoundPlayDeck} from "../content/soundRoundQueue";
import SoundPlayModePicker from "../components/SoundPlayModePicker";
import WholeGameSearch from "../components/WholeGameSearch";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
vi.mock("@/components/FlowerDisplay",()=>({default:()=>null}));
vi.mock("@/utils/speechHelper",()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
const initialLength=approvedSoundPlayBankEntries.length;
afterEach(()=>{cleanup();approvedSoundPlayBankEntries.splice(initialLength);vi.clearAllMocks();});
const task=(id:string,words:string[])=>({id,spokenPrompt:words.join(" "),answer:words.length,answerUnits:words});
const bank=(id:string,language:"sv"|"fi",label:string,tasks:ReturnType<typeof task>[])=>({
  schemaVersion:1,status:"approved",id,language,mode:"sentence",category:{id:"qa-forest",label},tasks,
});
const a=task("qa-count-sv-a",["En","lila","drake","vilar","på","en","randig","kudde"]);
const b=task("qa-count-sv-b",["Tre","gröna","grodor","sover","under","en","röd","bro"]);
const f=task("qa-count-fi-a",["Pieni","siili","nukkuu","sinisen","hatun","alla"]);
const sv=bank("qa-sv-a","sv","Ord i skogen",[a]);
const fi=bank("qa-fi-a","fi","Metsän sanat",[f]);
const entries=()=>readApprovedSoundPlayBanks({sv,sv2:bank("qa-sv-b","sv","Ord i skogen",[b]),fi});
describe("Approved count-bank adapter #391",()=>{
  it("validates the actual loaded bank set against active queues",()=>{
    for(const language of ["sv","fi"] as const)for(const mode of ["sentence","syllables","all","course"] as const)
      expect(()=>playableSoundRounds(language,mode)).not.toThrow();
  });
  it("rejects pending, malformed boundaries, unsupported modes, duplicate IDs and prompts",()=>{
    for(const bad of [{...sv,status:"pending-review"},{...sv,mode:"rhyme"},{...sv,language:"en"},
      {...sv,tasks:[{...a,answer:1}]},
      {...sv,tasks:[{...a,answerUnits:["En lila",...a.answerUnits.slice(2)],answer:7}]}])
      expect(()=>readApprovedSoundPlayBanks({bad})).toThrow();
    expect(()=>readApprovedSoundPlayBanks({sv,again:{...sv,id:"qa-sv-other"}})).toThrow();
    expect(()=>readApprovedSoundPlayBanks({sv,again:{...sv,id:"qa-sv-other",tasks:[{...a,id:"qa-other"}]}})).toThrow();
    expect(()=>readApprovedSoundPlayBanks({sv,again:bank("qa-sv-other","sv","Annat",[b])})).toThrow();
  });
  it("rejects overlap with a legacy prompt or existing stable ID and never falls back for an unknown category",()=>{
    const old:SoundPlayRound[]=[[a.spokenPrompt+".",String(a.answer),[],{unit:"ord",taps:a.answer}]];
    expect(()=>mergeApprovedCountRounds(old,entries(),"sv","sentence")).toThrow(/overlaps/);
    const oldId:SoundPlayRound[]=[["Annan mening.","2",[],{oralTaskId:a.id,taps:2,unit:"ord"}]];
    expect(()=>mergeApprovedCountRounds(oldId,entries(),"sv","sentence")).toThrow(/overlaps/);
    expect(mergeApprovedCountRounds([],entries(),"fi","sentence","not-a-category")).toEqual([]);
  });
  it("uses explicit reviewed syllable boundaries and no category for an existing mode",()=>{
    const syllables={schemaVersion:1,status:"approved",id:"qa-syllables",language:"fi",mode:"syllables",
      tasks:[{id:"qa-syllable-one",spokenPrompt:"sateenvarjot",answer:4,answerUnits:["sa","teen","var","jot"]}]};
    const [e]=readApprovedSoundPlayBanks({syllables});
    expect(e.category).toBeUndefined();
    expect(soundTapReveal(e.round,"fi")).toMatchObject({exactBreaks:true,parts:["sa","teen","var","jot"]});
  });
  it("merges multiple approved banks into real direct, mixed and course queues without losing old rounds",()=>{
    const base=playableSoundRounds("sv","sentence");
    const oldFinnish=playableSoundRounds("fi","sentence");
    const oldMemory=playableSoundRounds("sv","memory");
    approvedSoundPlayBankEntries.push(...entries());
    expect(playableSoundRounds("sv","sentence").slice(0,base.length)).toEqual(base);
    expect(playableSoundRounds("sv","sentence")).toHaveLength(base.length+2);
    expect(playableSoundRounds("fi","sentence")).toHaveLength(oldFinnish.length+1);
    expect(playableSoundRounds("sv","memory")).toEqual(oldMemory);
    expect(approvedCategoriesFor("sv").filter(c=>c.id==="qa-forest")).toEqual([{id:"qa-forest",label:"Ord i skogen",mode:"sentence"}]);
    expect(approvedCategoriesFor("fi").find(c=>c.id==="qa-forest")?.label).toBe("Metsän sanat");
    for(const mode of ["sentence","all","course"] as const){
      const ids=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.5).map(r=>r[3]?.oralTaskId);
      for(const row of [a,b])expect(ids.filter(id=>id===row.id)).toHaveLength(1);
      expect(ids).not.toContain(f.id);
    }
    const selected=playableSoundRounds("sv","sentence","qa-forest");
    expect(selected.map(r=>r[3]?.oralTaskId)).toEqual([a.id,b.id]);
    expect(soundTapReveal(selected[0],"sv")).toMatchObject({exactBreaks:true,parts:a.answerUnits});
  });
  it.each([false,true])("finds localized approved categories through whole-game search (reduced=%s)",(reduced)=>{
    approvedSoundPlayBankEntries.push(...entries());
    const choose=vi.fn();
    const search=render(<WholeGameSearch language="sv" reduced={reduced} onSelect={choose}/>);
    fireEvent.change(screen.getByRole("searchbox"),{target:{value:"Ord i skogen"}});
    expect(screen.getAllByRole("button",{name:/Ord i skogen/})).toHaveLength(1);
    fireEvent.click(screen.getByRole("button",{name:/Ord i skogen/}));
    expect(choose).toHaveBeenLastCalledWith({mode:"sentence",categoryId:"qa-forest"});
    const target=choose.mock.calls.at(-1)![0] as {mode:"sentence";categoryId:string};
    expect(playableSoundRounds("sv",target.mode,target.categoryId).map(r=>r[3]?.oralTaskId)).toEqual([a.id,b.id]);
    search.rerender(<WholeGameSearch language="fi" reduced={reduced} onSelect={choose}/>);
    expect(screen.queryByRole("button",{name:/Ord i skogen/})).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"),{target:{value:"Metsän sanat"}});
    fireEvent.click(screen.getByRole("button",{name:/Metsän sanat/}));
    expect(choose).toHaveBeenLastCalledWith({mode:"sentence",categoryId:"qa-forest"});
    expect(playableSoundRounds("fi",target.mode,target.categoryId).map(r=>r[3]?.oralTaskId)).toEqual([f.id]);
    search.rerender(<WholeGameSearch language="sv" reduced={reduced} onSelect={choose}/>);
    fireEvent.change(screen.getByRole("searchbox"),{target:{value:"Räkna ord"}});
    const regular=screen.getAllByRole("button").find(button=>button.querySelector("strong")?.textContent?.startsWith("Räkna ord"));
    expect(regular).toBeTruthy();
    fireEvent.click(regular!);
    expect(choose).toHaveBeenLastCalledWith({mode:"sentence"});
  });
  it("shows exactly one localized category card, follows selection into real question, facit and next",()=>{
    approvedSoundPlayBankEntries.push(...entries());
    const choose=vi.fn();
    const picker=render(<SoundPlayModePicker language="fi" value="all" open onChange={choose}/>);
    expect(screen.queryByRole("button",{name:"Ord i skogen"})).toBeNull();
    expect(screen.getByRole("button",{name:"Metsän sanat"})).toBeTruthy();
    picker.rerender(<SoundPlayModePicker language="sv" value="all" open onChange={choose}/>);
    fireEvent.click(screen.getByRole("button",{name:"Ord i skogen"}));
    expect(choose).toHaveBeenCalledWith("sentence","qa-forest");
    picker.unmount();
    const game=render(<SwedishSoundPlay language="sv" trainingMode="sentence" categoryId="qa-forest" muted/>);
    const section=game.container.querySelector("[data-sound-play]")!;
    expect(section.getAttribute("data-round-count")).toBe("2");
    const first=section.getAttribute("data-current-oral-task-id");
    expect([a.id,b.id]).toContain(first);
    for(let i=0;i<8;i++)fireEvent.click(screen.getByRole("button",{name:"Tryck här"}));
    fireEvent.click(screen.getByRole("button",{name:"Kolla svaret"}));
    expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("8 ord");
    fireEvent.click(screen.getByRole("button",{name:"Nästa"}));
    expect(section.getAttribute("data-current-oral-task-id")).not.toBe(first);
    expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  });
});
