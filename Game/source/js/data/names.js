// Script tokens and beta speaker keys share a single registry. Some characters
// have a production name that the player is not supposed to know yet.
const scriptNames=Object.freeze({
 MC:'Johnny',FLATMATE:'Alfie',SURGEON:'his brother',NAV:'Wren',DIRECTOR:'Professor Vale',
 FRIEND:'Kit Mercer',VICTIM:'Dani',WGIRL:'Rose Bell',EMPRESS:'Rich Girl — Empress',STATION:'Station Worker',DETECTIVE:'Detective',
 FOX:'Treacle',ATTENDANT:'The Attendant',MC_PERSONA:'Jivaka',FRIEND_PERSONA:'Black Shuck',
 SHADOW_KIT:'The Hollow',GASLIGHT:'Gaslight London',GHOST_STATION:'Lantern Lane',
 SENIOR:'Dr Anan',SISTER:'Ward Sister',GRAYLE:'Mrs Grayle',MUM:'Mum',BEV:'Bev',
 OKAFOR:'Mr Okafor',AMA:'Ama',LUKAS:'Lukas'
})
const names={doc:'{name}',mask:'{name}',kit:scriptNames.FRIEND,wolf:scriptNames.FRIEND,
 wren:scriptNames.NAV,alf:scriptNames.FLATMATE,att:scriptNames.ATTENDANT,vale:scriptNames.DIRECTOR,
 mina:'Girl in the crown',rose:'Medical Student',kofi:scriptNames.STATION,fox:scriptNames.FOX,
 stray:'Fox',shadow:scriptNames.SHADOW_KIT,senior:scriptNames.SENIOR,sister:scriptNames.SISTER,
 news:'London News',ma:scriptNames.MUM,jivaka:scriptNames.MC_PERSONA,shuck:scriptNames.FRIEND_PERSONA,
 unknown:'???',me:'You',team:'Intake 2026',thought:'{name}',dani:scriptNames.VICTIM,
 bev:scriptNames.BEV,grayle:scriptNames.GRAYLE,okafor:scriptNames.OKAFOR,ama:scriptNames.AMA,lukas:scriptNames.LUKAS}
function scriptText(text,player){
 return String(text??'').replace(/\{(name|[A-Z][A-Z_]*)\}/g,(original,token)=>
   token==='name'||token==='MC'?player||scriptNames.MC:
   Object.hasOwn(scriptNames,token)?scriptNames[token]:original)
}
