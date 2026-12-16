// Same three seats on Queen’s Lawn. These scenes have their own cameras.
// The answer at each lunch changes what the friends remember later.
function atTable(n,...beats){
 const group=n===3?['kit']:['kit','wren']
 return beats.map(row=>({lunch:n,set:'lunch',b:'lunch',group,place:'Imperial  ·  Queen’s Lawn',
   time:'Lunchtime',day:['','FRI 28 AUG','SAT 29 AUG','MON 31 AUG'][n],
   score:n===3?'hyouka':'school',...row}))
}
function firstLunch(){
 return atTable(1,
   line('','Kit’s got us a table by the coffee cart. Wren’s already helping herself to his chips.'),
   line('doc','Oh, good. You’ve met.'),
   line('kit','Have we?'),
   line('wren','Wren. Hi. I thought these were for the table.'),
   line('kit','I did actually say “Do you want chips?”'),
   line('wren','And I didn’t. I wanted about four of yours.'),
   select('Kit moves the chips to my side.',[
    ['“I’ll look after them.”','kit','You’ve got one in your mouth.','custody'],
    ['Divide them up equally.','wren','He’s using a coffee stirrer as a ruler. Where did you find him?','thirds'],
    ['“Wren, you’ve had six.”','kit','Oh, I like you. Can you do my expenses?','sixChips']]),
   line('doc','Don’t you have a radio show to do?'),
   line('wren','Monday. Eight till nine. Bit early for a phone-in, as it turns out.'),
   line('kit','How many people rang last week?'),
   line('wren','Three.'),
   line('kit','That’s all right for eight in the morning.'),
   line('wren','Mum, Mum on the landline and a lady who was after the dental school.'),
   line('doc','Did you put her on?'),
   line('wren','We did twelve minutes on parking in South Ken. Best show I’ve done.'),
   line('kit','I’ll ring in. What do you want me to talk about?'),
   line('wren','Anything you like. Just don’t say you know me.'),
   line('kit','Right. Hello, long-time listener. How’s your mum?'),
   line('','Wren has to put her coffee down. I fold a spare orange serviette into a cat.',{tableDetail:true}),
   line('wren','Oh! He’s got the same wonky ear as the one on my headphones.'),
   line('doc','A little girl on my ward taught me. Mine all come out a bit cross.'),
   line('wren','Can I have him?'),
   line('kit','He’s the only one here who’s left my chips alone.',{echo:{
     custody:'Put him in charge of the chips. Our last bloke was a disaster.',
     thirds:'You’ll have to do the maths again, mate. There’s four of us now.',
     sixChips:'Give him my last chip. Don’t write it down, Doc. It’s a gift.'}}),
   line('doc','I’m going to get another portion.'),
   line('wren','I’m all right, thanks.'),
   line('kit','Get two.'))
}
function secondLunch(){
 return atTable(2,
   line('','Saturday. I come over to return a book and find the two of them at yesterday’s table.'),
   line('kit','Quick. Sit down. She’s going to make me do it again.'),
   line('wren','I need ten seconds of ordinary conversation for the trailer. Just forget I’m recording.'),
   line('kit','Good afternoon, {name}. How was your journey into the university today?'),
   line('doc','I’m sorry, has something happened to Kit?'),
   line('wren','That’s his fifth go.',{echo:{
    run:'Fifth take. First three he was still out of breath from your run.',
    market:'He’s got stage fright. This from a man who sang both parts of a duet in public last night.',
    pod:'Fifth take. You gave me a whole jingle in Thai in one go.'}}),
   line('kit','You do it then. Go on, Doctor. Ordinary conversation.'),
   select('Wren slides the mic over.',[
    ['“Are you going to eat that?”','wren','Perfect. Under three seconds and I know exactly who you’re talking to.','eatThat'],
    ['“How long have you had this cough?”','kit','Since you asked me to take a deep breath in and never told me to breathe out.','cough']]),
   line('','I hear my own voice in the headphones, then Kit laughing through his nose.'),
   line('doc','Do I really sound like that?'),
   line('kit','Only in English. When you ring home you talk about twice as fast.'),
   line('doc','Mum’s usually trying to get the dog to come to the phone. There’s a small window.'),
   line('wren','Does he know it’s you?'),
   line('doc','He goes and sits by the front door.'),
   line('','For a bit we just sit there. Wren reaches over and switches off the mic.'),
   line('kit','Sorry, mate. I didn’t mean to make you miss home.'),
   line('doc','It’s all right. I’ve been eating lunch on the phone to them all week.'),
   line('wren','Come and eat with us. I’m here most days.'),
   line('kit','Most days? I had to let you into the library at nine this morning.'),
   line('wren','I was getting us a table.'),
   line('doc','At nine?'),
   line('wren','I didn’t know what time you’d be back.'),
   line('','Kit takes a photo. Wren props the little orange cat against her coffee so he’s in it too.',{tableDetail:true}),
   line('wren','Sent that to Mum. She wanted to know who I’m having lunch with.'),
   line('kit','What’s she said?'),
   line('wren','“Is the tall one single?”'),
   line('kit','Oh. Well, I mean—'),
   line('wren','“Your auntie’s looking again.”'),
   line('doc','Same time Monday?'),
   line('wren','Half twelve. I’ll bring the recording. Kit, you’re still ringing in at eight.'),
   line('kit','I’m putting a reminder in now. For the radio.'))
}
function emptyPlace(){
 return atTable(3,
   line('','Half twelve. Two of us at the table. I’ve made another cat for Wren.',{tableDetail:true}),
   line('kit','I tried the studio again. They haven’t seen her since yesterday.'),
   line('doc','Hang on. Number I don’t know.',{fx:'ringing',incoming:true}),
   line('wrenMum','Hello? Is this {name}? It’s Wren’s mum. The chap at the radio station gave me your number.'),
   line('doc','Yes. We’re at the café. Is she with you?'),
   line('wrenMum','Oh. I thought she’d be there by now. She said half twelve.'),
   line('','I hear her repeat it to somebody else. “No, she’s not there either.”'),
   line('wrenDad','It’s her dad. We’ve reported her missing. Her flatmate saw her leave before seven, with her recorder.'),
   line('wrenDad','She sent us something a few minutes later. Could you have a listen?'),
   line('','A rustle of paper. A burst of laughter I’d recognise anywhere.',{fx:'chime',echo:{
     eatThat:'My own voice. “Are you going to eat that?” Then Kit, laughing through his nose.',
     cough:'My own voice. “How long have you had this cough?” Then Kit, laughing through his nose.'}}),
   line('doc','That’s Saturday. She was making a trailer.'),
   line('wrenMum','Wait, love. It carries on.',{fx:'recorder'}),
   line('tannoy','The next station is…',{fx:'rail'}),
   line('','Eleven seconds of silence. Then Wren, very close to the microphone.',{fx:'tick'}),
   line('wrenTape','Mum, can you ring me? There’s a girl on the other platform. I think she’s trying to get out.',{clue:'tape'}),
   select('Her dad comes back on the line.',[
     ['“Where was she recording?”','wrenDad','Whitechapel. That’s what she called the file. I’ll forward it to you.','whereTape'],
     ['“Can we have a copy?”','wrenDad','Yes. Here, it’s labelled Whitechapel. The police have got one too.','copyTape']]),
   line('wrenMum','Are you the one who made her the little cat?'),
   line('doc','Yes.'),
   line('wrenMum','She took it home on the bus in her hands. She was worried about the ears.'),
   line('doc','I’ll keep my phone on. Ring me any time, all right?'),
   line('','Kit’s written WHITECHAPEL on a receipt. Underneath it he’s written Dani’s address.'))
}

