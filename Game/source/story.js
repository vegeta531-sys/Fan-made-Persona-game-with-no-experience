// The Lamplight Murders. The scene numbers match the outline, including the two free evenings.
const portraits={doc:'doc',mask:'mask',kit:'kit',wolf:'wolf',wren:'wren',alf:'alf',att:'att',igor:'igor',vale:'vale',mina:'mina',rose:'rose',kofi:'kofi',fox:'fox',stray:'fox',shadow:'wolf',jivaka:'jivaka',shuck:'shuck'}
const line=(s,t,other={})=>({k:'line',s,t,...other})
const still=(b,t='',s='',other={})=>line(s,t,{b,full:true,...other})
const select=(t,answers,b)=>({k:'choice',t,answers,...(b?{b}:{})})
const walk=area=>({k:'walk',area})
const scene=(id,day,time,place,b,score,...steps)=>({id,day,time,place,b,score,steps})
const clues={
  letter:['Offer of a place','Imperial College London. MSc Global Health Management. One year away from the ward.'],
  watch:['The stopped watch','The watch in the theatre read 11:17. It was still in my hand when I woke up.'],
  blind:['Blind spots','Wren’s software found eleven missing seconds on three separate cameras. Fog on every recording.'],
  missing:['Off air','Monday, 31 August. Wren missed her eight o’clock show. At nine, even the next presenter hadn’t heard from her.'],
  tape:['The extra eleven seconds','Wren’s parents played us Saturday’s lunch recording. She’d added a station announcement, eleven seconds of silence and a plea for help.'],
  nell:['Dani','Kit’s oldest friend. The police think someone arranged her body to resemble an 1888 killing.'],
  lily:['The lily','The florist’s card was left face down. On the back, a drawing of a gas lamp.'],
  camera:['Frozen frame','The camera above the arch stopped at 23:17. The same minute as my watch.'],
  rumour:['The last train','The window opposite the disused platform shows the face of the next victim.'],
  face:['The reflection','We both saw Wren in the glass. She was the only person the window showed.'],
  door:['Service entrance','Wren’s last recording places her at the old station. Her headphone charm was lying by the broken door.'],
  scarf:['A name in wool','The knitted scarf says TREACLE. The fox remembers the rules of the station, but nothing about her own life.'],
  lamp:['The lamp seal','A brass stamp on the platform matches the drawing on the lilies. Someone has been here before.'],
  call:['A second train','Wren got a message out. Somewhere below the platform, a second train is due.']
}
const activities=[
 {id:'notes',title:'Study at the library',place:'South Kensington',b:'library',stat:'Insight',benefit:'+4 SP',s:'wren',text:'You know the library shuts in ten minutes? You’ve still got the same page open.',reply:'We draw the last train line on the back of my lecture notes. Wren adds a little cat at every stop.'},
 {id:'run',title:'Run with Kit',place:'Hyde Park',b:'campus',stat:'Stamina',benefit:'+12 HP',s:'kit',text:'Easy lap, I said. You can still see the café. That counts as easy.',reply:'We finish the lap at a walk. Kit sends a photograph of our times to Dani. She replies with two snails.'},
 {id:'dinner',title:'Cook with Alfie',place:'The flat',b:'flat',stat:'Care',benefit:'+8 healing',s:'alf',text:'If my mum rings, tell her I made the curry. She thinks I’m living on toast.',reply:'Alfie takes the washing-up. There’s a second bowl in the fridge with my name on it.'},
 {id:'market',title:'Visit the night market',place:'Portobello Road',b:'carnival',stat:'Nerve',benefit:'+3 to attacks',s:'me',text:'All right. One song. And nobody films it.',reply:'The bloke running the karaoke stall joins in for the chorus. I nearly get the last note.'},
 {id:'phone',title:'Ring home',place:'The flat',b:'flat',stat:'Focus',benefit:'+4 skill damage',s:'ma',text:'It’s nearly two in the morning here. Yes, I was awake. How’s the room?',reply:'We talk until the kettle goes cold. For once, neither of us mentions the hospital.'},
 {id:'pod',title:'Record with Wren',place:'College radio',b:'listen',stat:'Trust',benefit:'+1 starting spark',s:'wren',text:'Say something for the levels. Anything except “testing”. Everyone says “testing”.',reply:'I say “testing” in Thai. She makes it the opening sting for her podcast.'}
]
const story=[
 scene(1,'31 AUG 1888','Night','Whitechapel','alley','silence'),
 scene(2,'THU 20 AUG','Night shift','Medical ward  ·  Bangkok','ward','ward'),
 scene(3,'FRI 21 AUG','In flight','The operating theatre','theatre','dream'),
 scene(4,'SAT 22 AUG','Afternoon','Hammersmith  ·  The flat','flat','day'),
 scene(5,'WED 26 AUG','Morning','Imperial  ·  South Kensington','campus','day'),
 scene(6,'THU 27 AUG','Afternoon','Central Library','library','day'),
 scene(7,'FRI 28 AUG','Lunchtime','Imperial  ·  Queen’s Lawn','campus','school'),
 scene(8,'SUN 30 AUG','Morning','Notting Hill Carnival','carnival','carnival'),
 scene(9,'MON 31 AUG','Morning','Hammersmith  ·  The flat','flat','school'),
 scene(10,'MON 31 AUG','Late afternoon','Whitechapel  ·  East London','street','libraryMystery'),
 scene(11,'TUE 01 SEP','Morning','Central Library  ·  Imperial','library','libraryMystery'),
 scene(12,'TUE 01 SEP','Last train','Eastbound  ·  District line','glass','libraryMystery'),
 scene(13,'TUE 01 SEP','23:24','Lantern Lane  ·  Whitechapel','door','libraryMystery'),
 scene(14,'TUE 01 SEP','Borrowed time','Gaslight London  ·  Arrivals','vault','midnight',
 walk('arrival'),
 line('kit','Two of them. What are those things?'),
 line('unknown','Shadows. You know what to do, Doctor.'),
 still('match','A single dry match in the lining of my coat. Kit cups his hands against the draught.'),
 {k:'spark'},
 line('jivaka','I am Jivaka. When the last light goes, whose hand will you hold?',{b:'strike',fx:'wake',score:'awakening'}),
 line('mask','Whoever’s still here. Persona!',{score:'awakening'}),
 {k:'battle',score:'battle',boss:false}),
 scene(15,'TUE 01 SEP','Borrowed time','Gaslight London  ·  Lost property','vault','midnight',
 line('stray','You’ve got about thirty seconds before the floor remembers it’s a ceiling. This way.'),
 line('kit','Did that fox just speak?'),
 line('stray','Would it help if I barked?'),
 line('mask','Do you know where we are?'),
 line('stray','I know the way out. I can’t remember coming in. Or my name, come to that.'),
 line('mask','It says “Treacle” on your scarf.'),
 line('fox','Right. Treacle it is. That gate opens at the minute the station stole. Your watch should know.',{clue:'scarf'}),
 walk('clock'),
 {k:'clock'}),
 scene(16,'TUE 01 SEP','Borrowed time','Gaslight London  ·  Platform Zero','vault','hyouka',
 line('shadow','Kit. You’ve got a missed call.',{fx:'buzz'}),
 line('kit','That’s my voice.'),
 line('shadow','Sunday night. Dani rang twice. You were awake, weren’t you?'),
 line('kit','I was tired. I was going to ring her back in the morning.',{mood:'sad'}),
 line('shadow','You saw her name and turned the phone face down. Go on. Tell him.'),
 select('Kit looks at you.',[
 ['“I’m here. Take your time.”','kit','I thought if I said it out loud, you’d look at me the way he does.','wait'],
 ['“You couldn’t have known.”','kit','I know. I still wish I’d picked up.','know']]),
 line('kit','I did turn it over. And I hate that I did. You’re the part of me that keeps hearing it ring.',{mood:'sad'}),
 line('kit','You’re me. Come on, then. We’ll answer it together.',{score:'awakening'}),
 line('fox','Look! He’s taken his face back. The guilt’s still got teeth.',{score:'awakening'}),
 line('shuck','I am Black Shuck. I have kept watch at your door for years. Let me walk beside you.',{b:'howl',fx:'wake',score:'awakening'}),
 line('wolf','I’m with you, Doc. Let’s get Wren home.',{score:'awakening'})),
 scene(17,'TUE 01 SEP','Borrowed time','Gaslight London  ·  Platform Zero','vault','awakening',
 line('fox','That husk is still feeding on him. Light both your matches and I’ll show you a trick.'),
 {k:'battle',score:'battle',boss:true}),
 scene(18,'TUE 01 SEP','Near midnight','Whitechapel  ·  Street level','street','hyouka',
 line('fox','That’s our train. Both of you, in!',{score:'midnight'}),
 still('rail','The carriage tilts. Suddenly we’re on the pavement, gasping for air.','',{fx:'rail',score:'midnight'}),
 line('kit','Doc. My phone. It’s her.',{fx:'buzz'}),
 still('glass','Don’t get on the second train. I’m underneath it.','wren',{clue:'call'}),
 line('fox','Well? We’d better find a timetable.'),
 {k:'end',score:'dream'})
]
// Old checkpoints are mapped to the start of their chapter after the script rewrite.
const previousChapters=[4,9,10,6,8,9,8,3,6,7,3,10,10,8,9,11,2,6].flatMap((n,i)=>Array(n).fill(i+1))
story[0].steps=[{k:'film'}]
expandDays(story)
// The two investigation scores mark authored story scenes. Walks retain the
// music but release the frame so the player can read every prompt.
function storyFrameFor(row){
 return ['line','choice','phone','reflect'].includes(row.k)&&
   (row.score==='hyouka'||row.score==='libraryMystery'||row.score==='awakening')
}
const scriptRoute=story.flatMap(sc=>sc.steps.map((step,j)=>{
 const row={...sc,steps:undefined,...step,j}
 row.storyBeat=storyFrameFor(row)
 return row
}))

