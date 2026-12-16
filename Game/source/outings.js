// Each return picks up at the next scene. No story beat assumes a particular visit.
// Dates count from 1 August. Periods 0, 1 and 2 are morning, afternoon and evening.
const outings=[
 {id:'vinyl',title:'Play records with Alfie',place:'The flat',area:'home',set:'flat',periods:[0,1,2],from:23,until:37,stat:'Care',who:'alf',scenes:[
  [
   ['alf','When I say now, lift the needle.'],
   ['doc','Why?'],
   ['','The singer gets as far as “darling” and stays there.'],
   ['alf','That’s why. You can put your tea down. We’ve got all day.']
  ],[
   ['doc','Riverside Records have got another copy. Two quid.'],
   ['alf','Yeah, but this one’s got my dad on it.'],
   ['doc','Your dad was in a band?'],
   ['alf','In the audience. Side two, just before they do the slow one.']
  ],[
   ['','I sit on the carpet with one ear to the speaker. Someone in the back row yells “Go on, Denise!”'],
   ['doc','That’s him?'],
   ['alf','Yeah. They didn’t go out till years after this.'],
   ['doc','Hang on. Which one’s your mum?'],
   ['alf','The one he’s shouting at.']
  ],[
   ['alf','Mum wants to hear it. Can you get it on my phone?'],
   ['doc','Yeah. Everyone’s got to be quiet, though.'],
   ['','We manage a beautiful recording of his dad, three trains and Alfie telling a pigeon to shut up.']
  ],[
   ['alf','Listen. She’s sent something back.'],
   ['','A woman sings the first verse over the sound of a running tap. Right on cue, she starts skipping.'],
   ['doc','Darling, darling, darling…'],
   ['alf','Oh, brilliant. She’s got you doing it now.']
  ]
 ]},
 {id:'fleet',title:'Race model boats',place:'The Serpentine',area:'park',set:'park',periods:[0,1,2],from:23,until:37,stat:'Nerve',who:'',scenes:[
  [
   ['','A little red yacht goes aground by my shoe. I push it off with the toe of my trainer.'],
   ['','Its owner waves me over. There’s a spare controller hanging from the back of her chair.'],
   ['doc','I should warn you. I’ve never driven anything with a sail.'],
   ['','She sticks a learner plate the size of a postage stamp on the stern.']
  ],[
   ['','Today I get the red boat all the way out to the yellow buoy.'],
   ['','On the way back a swan settles across the finish line. Half the fleet piles up behind it.'],
   ['doc','Does that count as a draw?'],
   ['','The woman with the clipboard writes “Swan” in first place.']
  ],[
   ['','The little red boat has a name. Someone points out the tiny letters on the bow.'],
   ['doc','Out of Office. I could do with one of those.'],
   ['','For a whole race my phone stays zipped up in my coat. I come fourth.']
  ],[
   ['','A boy wants to have a go but he’s worried about the swans. Fair enough.'],
   ['doc','Tell you what. You steer, I’ll keep watch.'],
   ['','He takes the first turn so neatly I forget to keep watch.']
  ],[
   ['','Out of Office slides over the line a good length ahead of the field. The boy nearly drops the controller.'],
   ['doc','Go on. Get your name on the board.'],
   ['','He comes back for my name. Apparently I’m crew.']
  ]
 ]},
 {id:'post',title:'Write home',place:'King Street',area:'home',set:'hammersmith',periods:[0,1,2],from:23,until:37,stat:'Care',who:'',scenes:[
  [
   ['','I buy five postcards at Goldhawk News. All five show the same bus going past Buckingham Palace.'],
   ['','On the first one I draw the two blue doors to our flats. I put a star over mine.'],
   ['doc','There you go, Mum. You’re already doing better than I did.']
  ],[
   ['','I start the second card with a list of everything I’ve eaten. It takes up the entire back.'],
   ['','I go back and underline each vegetable in green. I get as far as “beans”.'],
   ['','I buy a bag of peas so I can squeeze “and peas” down the side.']
  ],[
   ['','I take the photo out of my passport. Mum’s got a gap in her front teeth too, just a little one.'],
   ['','On card three I try to draw us both. I get her smile right on the very first go.'],
   ['','I take a picture before I post it. I want a copy.']
  ],[
   ['','I write a card to the ward. For a while all I’ve got is “Dear everyone”.'],
   ['','Then I remember the night staff wanted to know what an English breakfast costs.'],
   ['','By the time I’ve done the conversion and drawn the size of the sausage, the card’s full.']
  ],[
   ['','One card left. I put my own name and the address of the flat on it.'],
   ['','I try to think what I’d have liked to find on the mat when I arrived.'],
   ['','“The key works. Give the door a little lift.”']
  ]
 ]},
 {id:'flowers',title:'Help at the florist’s',place:'Petal Flowers',area:'home',set:'hammersmith',periods:[0,1],from:23,until:37,stat:'Care',who:'',scenes:[
  [
   ['','Petal’s short a pair of hands. I offer to do a shift and get handed a roll of brown paper.'],
   ['','The florist wraps a bunch in six seconds. My first one takes four minutes.'],
   ['doc','That’s roughly the shape, isn’t it?'],
   ['','She turns it the right way up.']
  ],[
   ['','A man buys a single pink carnation. He’s got his own ribbon in his pocket.'],
   ['','He wants the stem cut to exactly the length of his little finger.'],
   ['','He holds it up against the glass. I get it right to the millimetre.']
  ],[
   ['','It’s the man with the ribbon again. He lays a tiny photograph on the counter.'],
   ['','A girl in school uniform has pinned the carnation to her blazer. There’s a silver cup in her hands.'],
   ['doc','What did she win?'],
   ['','He beams. Apparently I’ve got ten minutes to learn the rules of chess.']
  ],[
   ['','The chess champion comes in with a fistful of change. She wants a flower for her grandad.'],
   ['doc','Pink?'],
   ['','She shakes her head. Grandad wears yellow at tournaments so she can find him in the crowd.'],
   ['','I slip in an extra one for her.']
  ],[
   ['','A new photo goes up by the till. The pair of them are wearing yellow carnations.'],
   ['','On the back, beside a drawing of a chess piece, she’s written “Thank you for the spare.”'],
   ['','The florist gives me a fresh roll of paper. This time I can do it in six seconds.']
  ]
 ]},
 {id:'proof',title:'Proofread a print run',place:'Aldgate Press',area:'east',set:'print',periods:[0,1,2],from:23,until:37,stat:'Insight',who:'',scenes:[
  [
   ['','There’s a notice in the printer’s window. “Second pair of eyes wanted. Apply within.”'],
   ['','The owner hands me a red pencil and the menu for the café next door.'],
   ['doc','Is the extra egg really forty pounds?'],
   ['','I get the job.']
  ],[
   ['','The café owner wants the menu in bigger print. There’s no room left on the page.'],
   ['','I go next door to see what people actually order. In twenty minutes I hear the same question eight times.'],
   ['doc','What comes with the set breakfast?']
  ],[
   ['','I put the set breakfasts across the top and give each one a number. We try it out on a regular.'],
   ['','He peers at my lovely big numbers, then points to the board above the till.'],
   ['doc','Ah. Number three on there’s a completely different breakfast.']
  ],[
   ['','We fix the board. I sit in the back corner, where the light’s worst, and read both menus from my seat.'],
   ['','Someone behind me orders a three with an extra egg. The cook calls it straight back.'],
   ['','I order the same. I’ve been thinking about that egg since I got the job.']
  ],[
   ['','The printer’s kept me a copy of the finished menu. In the margin there’s a line in red pencil.'],
   ['','“To our proofreader. Breakfast on the house.”'],
   ['','I circle the full stop, put a little tick beside it and go next door.']
  ]
 ]},
 {id:'screen',title:'Join the film society',place:'South Kensington',area:'imperial',set:'hall',periods:[0,1,2],from:23,until:37,stat:'Nerve',who:'',scenes:[
  [
   ['','The film society need a hand testing the projector. I follow the arrows to an empty lecture theatre.'],
   ['','The screen lights up. A London bus the size of a house drives across my shirt.'],
   ['doc','Should I move?'],
   ['','Someone up in the booth gives me a very enthusiastic thumbs up.']
  ],[
   ['','We’re making a short film to run before the Wednesday screenings. Everyone gets ten seconds of London.'],
   ['','I show them a shot of the view from my window. One of the windows opposite starts to open.'],
   ['','The whole room leans forward. That’s where I’ve cut it.']
  ],[
   ['','The society vote to give me another ten seconds. They want to know who lives opposite.'],
   ['doc','Shall I go and ask?'],
   ['','There’s a long pause. It occurs to me that none of us has ever met a neighbour that way.']
  ],[
   ['','I bring back a clip the neighbours made on their phone. It starts in their kitchen.'],
   ['','A hand opens the window. Across the street, in our flat, a bloke with a very long scarf is waving.'],
   ['doc','I did say I’d wave. I didn’t realise how long ten seconds was.']
  ],[
   ['','We watch the two clips back to back. Someone in the front row waves back at me.'],
   ['','Then the credits come up. The family opposite have asked to be listed as “The View”.'],
   ['','Next to my name they’ve put “The Other View”.']
  ]
 ]},
 {id:'doubles',title:'Play doubles with Kit',place:'Hyde Park',area:'park',set:'park',periods:[0,1],from:27,until:37,stat:'Nerve',who:'kit',scenes:[
  [
   ['kit','Those two need another pair for badminton. Fancy it?'],
   ['doc','How good are you?'],
   ['kit','I’ve got a racket.'],
   ['','It’s still in the plastic.']
  ],[
   ['','A high shot drops neatly between us. We both apologise. Again.'],
   ['kit','Right. If either of us can get it, shout “mine”.'],
   ['doc','Mine!'],
   ['kit','That one was in the next game, mate.']
  ],[
   ['doc','You’re looking over at me every time you get a point.'],
   ['kit','Am I? Habit. Used to play with Dani. She’d do the commentary under her breath.'],
   ['doc','Mercer, looking very composed there.'],
   ['kit','Go on.'],
   ['doc','Despite having put his shorts on inside out.']
  ],[
   ['','We’re a point down. Kit’s gone quiet.'],
   ['doc','Want to swap sides?'],
   ['kit','I was trying to work out if you’d still come if we lost every time.'],
   ['doc','Kit. We have lost every time.'],
   ['','He looks at me for a second, then starts to laugh.']
  ],[
   ['kit','Match point. Ready?'],
   ['','The shuttle hangs right between us. Kit takes a step back.'],
   ['doc','Mine!'],
   ['','It clips the tape and drops over the net. Kit grabs me round the shoulders.'],
   ['kit','And the crowd, all three of them, have gone absolutely mental.']
  ]
 ]},
 {id:'foyer',title:'Have tea with Vale',place:'Queen’s Lawn',area:'imperial',set:'campus',periods:[1],from:26,until:37,stat:'Insight',who:'vale',scenes:[
  [
   ['vale','There you are. I said after four, didn’t I? I’m afraid the good biscuits went at three.'],
   ['doc','I brought some.'],
   ['vale','Oh, good. There’s an art to eating these without covering your shirt in crumbs.'],
   ['doc','Can you show me?'],
   ['vale','No, I’m afraid you’ll have to find someone who’s mastered it.']
  ],[
   ['vale','May I run a question past you? I’m trying to write an exam paper.'],
   ['doc','Am I allowed to hear it?'],
   ['vale','At this rate you’ll be the only person who ever hears it.'],
   ['','He unfolds a sheet of paper. The first sentence is nine lines long.']
  ],[
   ['doc','I’ve got your question down to twelve words.'],
   ['vale','Let’s hear it.'],
   ['doc','Who has to take a day off work to attend this clinic?'],
   ['vale','Eleven, surely?'],
   ['','He takes my pen, counts again and quietly hands it back.']
  ],[
   ['vale','I tried your question on a colleague. She asked me who looks after the children.'],
   ['doc','While their parents are at the clinic?'],
   ['vale','While their parents are running it. I spent ten years drawing up rotas. I used to know that.']
  ],[
   ['','Professor Vale hands me a single sheet of paper. Our question sits at the top.'],
   ['doc','Is this going in the exam?'],
   ['vale','No. We’re taking it to the people who run the clinic. Would you like to come?'],
   ['doc','What time?'],
   ['vale','Three. You really ought to try those biscuits.']
  ]
 ]},
 {id:'dial',title:'Mix sound with Wren',place:'Central Library',area:'imperial',set:'library',periods:[1,2],from:27,until:30,stat:'Insight',who:'wren',scenes:[
  [
   ['wren','Put these on. Close your eyes. Where are you?'],
   ['doc','A station. There’s a train coming in.'],
   ['wren','That’s the hand dryer in the library. You can hear my bracelet hitting it.'],
   ['doc','Can I have another go?'],
   ['wren','Knew you’d be trouble.']
  ],[
   ['','I bring Wren a recording of the rattling window at the flat.'],
   ['wren','District line. Upstairs flat. Something glass on the sill, probably a jar.'],
   ['doc','How did you get that?'],
   ['wren','You’ve called the file “Jam jar when the District line goes past”.']
  ],[
   ['wren','I want to do this on air. Twenty seconds of sound, first correct answer picks a song.'],
   ['doc','Can I play?'],
   ['wren','You’re going to be my first caller in case nobody rings.'],
   ['doc','You could’ve just asked.'],
   ['wren','I just did.']
  ],[
   ['','We try a rehearsal. Wren gets as far as her name, stops and starts again.'],
   ['doc','Something wrong with the mic?'],
   ['wren','I keep picturing everyone listening.'],
   ['doc','All right. Give me one earphone. You can do the whole thing to me.']
  ],[
   ['wren','I owe you an apology. I had to cut you off.'],
   ['doc','How many people rang in?'],
   ['wren','Six. Five of them were in the same kitchen.'],
   ['doc','Did anyone get it?'],
   ['wren','Someone called Alfie wants to know what you’re doing with his jam jar.']
  ]
 ]},
 {id:'fittings',title:'Help with a fitting',place:'Portobello Road',area:'market',set:'carnival',periods:[0,1],from:30,until:37,stat:'Insight',who:'mina',scenes:[
  [
   ['mina','Oh, it’s you. Where’s the one who stood on my dress?'],
   ['doc','I’ve left him somewhere safe. I’m {name}. A friend wanted to know how your crown opens.'],
   ['mina','I remember you. Here, put your hand out.'],
   ['','She drops a tiny brass hinge into my palm. I take a photo to send to Dani.'],
   ['mina','Jewellery box. Thirty pence for the pair.']
  ],[
   ['mina','I need someone tall for a fitting. Turn round.'],
   ['doc','What’s it for?'],
   ['mina','My little brother’s first suit. He’s shot up. I’ve had to let the trousers down twice.'],
   ['','She chalks a line on the cuff, steps back and rubs it out with her thumb.']
  ],[
   ['doc','Why’s there a second pocket inside this one?'],
   ['mina','Where do you put your hands when someone takes a picture?'],
   ['doc','Oh.'],
   ['mina','He does the same. Now he can put his hands in without pulling the jacket out of shape.']
  ],[
   ['','Mina shows me a photo. Her brother looks about six feet tall and very pleased with himself.'],
   ['doc','He’s got his hands in his pockets.'],
   ['mina','Course he has. Look at his feet.'],
   ['','He’s standing on a biscuit tin.'],
   ['mina','Apparently he wanted to be taller than Dad in the family photo.']
  ],[
   ['mina','Can I borrow your scarf? I’ll give it back in ten minutes.'],
   ['','She sits on the kerb, head bent over her sewing. When I get the scarf back there’s a tiny orange crown on the hem.'],
   ['doc','That’s your mark.'],
   ['mina','First one I’ve done on something that’s going to get worn every day.']
  ]
 ]}
]
