const STORE="sf_intelligence_characters_v2",LEGACY="sf_intelligence_characters_v1";
const $=s=>document.querySelector(s);
const ITEMS_STORE="sf_intelligence_items_v1";
const EQUIPMENT_SLOTS=[["weapon","Broń"],["offhand","Druga ręka / tarcza"],["head","Hełm"],["chest","Pancerz"],["hands","Rękawice"],["feet","Buty"],["neck","Naszyjnik"],["ring","Pierścień"],["talisman","Talizman"],["belt","Pas"]];
const uid=()=>globalThis.crypto?.randomUUID?.()||("sf-"+Date.now()+"-"+Math.random().toString(36).slice(2));
let characters=loadCharacters(),selectedId=characters[0]?.id||null,characterSearch="",items=loadItems(),itemSearch="";
function loadCharacters(){return window.SFIntelligenceProfileStore.loadCharacters(uid)}
function save(){window.SFIntelligenceProfileStore.saveCharacters(characters);render();renderItems();renderGuild()}
function loadItems(){try{const v=JSON.parse(localStorage.getItem(ITEMS_STORE)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
function saveItems(){localStorage.setItem(ITEMS_STORE,JSON.stringify(items));renderItems()}
function pickView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));const labels={overview:"Przegląd",characters:"Postacie",items:"Przedmioty",dungeons:"Symulator lochów",optimizer:"Optymalizator",economy:"Ekonomia",guild:"Gildia",assistant:"Asystent",world:"Świat gry",engine:"Pełny silnik SFTools"};$("#page-title").textContent=labels[name]||"Przegląd";if(name==="items")renderItems();if(name==="guild")renderGuild();if(["dungeons","optimizer","economy","assistant","world"].includes(name))renderAdvanced(name);if(name==="engine"){const frame=$("#sftools-engine-frame");if(frame&&!frame.dataset.loaded){frame.src=frame.dataset.src;frame.dataset.loaded="1"}renderEngineBridge()}}
function first(...values){return values.find(v=>v!==undefined&&v!==null&&v!=="")}
function num(v){if(typeof v==="string")v=v.replace(/[ ,]/g,"");const n=Number(v);return Number.isFinite(n)?n:null}
function object(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
function read(obj,...keys){if(!obj||typeof obj!=="object")return undefined;for(const key of keys){if(obj[key]!==undefined&&obj[key]!==null&&obj[key]!=="")return obj[key];const found=Object.keys(obj).find(k=>k.toLowerCase()===String(key).toLowerCase());if(found&&obj[found]!==undefined&&obj[found]!==null&&obj[found]!=="")return obj[found]}return undefined}
function statValue(v){if(v&&typeof v==="object"&&!Array.isArray(v))return first(read(v,"Total","total","Value","value","Base","base"));return v}
function decodeSftoolsSave(root){
 const save=read(root,"save");
 if(!Array.isArray(save)||num(read(root,"saveVersion"))!==2||save.length<48)return {};
 let ptr=0,bytes=[];
 const long=()=>num(save[ptr++])||0;
 const split=()=>{const word=long();bytes=[word&255,(word>>>8)&255,(word>>>16)&255,(word>>>24)&255]};
 const short=()=>{if(!bytes.length)split();return (bytes.shift()||0)+((bytes.shift()||0)<<8)};
 const byte=()=>{if(!bytes.length)split();return bytes.shift()||0};
 const clear=()=>{bytes=[]},skip=n=>{ptr+=n};
 try{
  skip(1);long();skip(1);const level=short();clear();
  const xp=long(),xpNext=long(),honor=long(),rank=long();
  skip(10);const race=short();clear();
  const gender=byte(),mirror=byte(),serverId=short(),classId=short();clear();
  const mount=short(),tower=short(),flags=long(),armor=long(),damageMin=long(),damageMax=long(),groupBonus=long();
  skip(1);const playerBonus=long(),mountExpire=long(),attributeStart=ptr;
  const names=["strength","dexterity","intelligence","constitution","luck"],attributes={};
  names.forEach((name,i)=>{attributes[name]={base:num(save[attributeStart+i]),bonus:num(save[attributeStart+5+i]),purchased:num(save[attributeStart+10+i])}});
  names.forEach(name=>{const a=attributes[name];a.total=a.base!==null&&a.bonus!==null?a.base+a.bonus:null});
  return {level,xp,xpNext,honor,rank,race,gender,mirror,serverId,classId,mount,tower,flags,armor,damageMin,damageMax,groupBonus,playerBonus,mountExpire,attributes,attributeStart};
 }catch{return {}}
}
function decodeSftoolsEquipment(root){
 const data=read(root,"equippedItems");
 if(!Array.isArray(data)||data.length<19)return {};
 const slots=["head","chest","hands","feet","neck","belt","ring","talisman","weapon","offhand"];
 const attrNames=["strength","dexterity","intelligence","constitution","luck"];
 const result={};
 for(let i=0;i<10;i++){
  const d=data.slice(i*19,i*19+19);
  if(d.length!==19)break;
  const type=num(d[0])||0;
  if(type<=0)continue;
  const attrTypes=d.slice(7,10).map(x=>num(x)||0),attrValues=d.slice(10,13).map(x=>num(x)||0);
  const stats={damageMin:num(d[5])||0,damageMax:num(d[6])||0,armor:num(d[5])||0};
  attrNames.forEach((name,index)=>{
   let value=0;
   for(let j=0;j<3;j++){
    const t=attrTypes[j];
    if(t===6||t===index+1||t===20+index+1||(index>=3&&t>=21&&t<=23))value+=attrValues[j];
   }
   if(value)stats[name]=value;
  });
  const runeType=attrTypes[2]>30?attrTypes[2]-30:0,pictureIndex=num(d[3])||0,details=sftoolsItemDetails(type,pictureIndex,d);
  result[slots[i]]={
   id:"sftools-"+slots[i],name:details.name,image:details.image,rarity:type===10?"Specjalny":(type>=8?"Epicki":"Typ "+type),
   stats,itemType:type,pictureIndex,itemClass:details.itemClass,itemIndex:details.itemIndex,socket:num(d[1])||0,enchantment:num(d[2])||0,
   upgradeLevel:num(d[15])||0,gemPower:num(d[16])||0,itemLevel:num(d[17])||0,
   runeType,runeValue:runeType?(num(d[12])||0):0,imported:true,sourceRecord:d.slice()
  };
 }

 return result;
}

let sftoolsItemCatalog={};
function syncImportedEquipment(c){
 if(!c||!c.equipment||!c.sftoolsRaw)return false;
 let changed=false;
 for(const [slot,item] of Object.entries(c.equipment)){
  if(!item||!item.imported)continue;
  const details=sftoolsItemDetails(item.itemType,item.pictureIndex,item.sourceRecord||[]);
  Object.assign(item,{name:details.name,image:details.image,itemClass:details.itemClass,itemIndex:details.itemIndex});
  const id="sftools-equipped-"+c.id+"-"+slot,entry={id,name:item.name,slot,rarity:item.rarity,stats:{...item.stats},image:item.image,imported:true,source:"SFTools",characterId:c.id,itemType:item.itemType,pictureIndex:item.pictureIndex,itemClass:item.itemClass,itemIndex:item.itemIndex,createdAt:c.updatedAt||new Date().toISOString()};
  const index=items.findIndex(x=>x.id===id);
  if(index<0){items.push(entry);changed=true}else if(JSON.stringify(items[index])!==JSON.stringify(entry)){items[index]=entry;changed=true}
 }
 return changed;
}
fetch("./data/sftools-items-pl.json").then(response=>{if(!response.ok)throw new Error("Katalog przedmiotów HTTP "+response.status);return response.json()}).then(data=>{
 sftoolsItemCatalog=data||{};
 let itemsChanged=false;
 characters.forEach(c=>{if(c.sftoolsRaw){c.equipment=decodeSftoolsEquipment(c.sftoolsRaw);c.inventoryItems=decodeSftoolsInventory(c.sftoolsRaw);itemsChanged=syncImportedEquipment(c)||itemsChanged}});
 if(itemsChanged)localStorage.setItem(ITEMS_STORE,JSON.stringify(items));
 renderItems();
}).catch(error=>console.warn("Nie udało się załadować polskiego katalogu SFTools:",error));
function sftoolsItemDetails(type,pictureIndex,record){
 const itemClass=Math.trunc(pictureIndex/1000)+1,itemIndex=pictureIndex%1000;
 const shownClass=type>1&&itemIndex>=100?1:itemClass;
 const key=type>=8
  ?"item_type_"+String(type).padStart(2,"0")+"_pic_"+String(itemIndex).padStart(3,"0")
  :"item_type_"+String(type).padStart(2,"0")+"_class_"+shownClass+"_pic_"+String(itemIndex).padStart(3,"0");
 const name=sftoolsItemCatalog[key]||("Przedmiot #"+itemIndex);
 const color=(itemIndex>=50||type===10)?0:((Number(record[5]||0)+Number(record[6]||0)+record.slice(7,10).reduce((a,v)=>a+Number(v||0),0)+record.slice(10,13).reduce((a,v)=>a+Number(v||0),0))%5);
 const image=type>=10
  ?"./sftools/res/items/"+type+"_"+itemIndex+"_1_1.png"
  :"./sftools/res/items/"+type+"_"+itemIndex+"_"+(color+1)+"_"+itemClass+".png";
 return {name,image,itemClass,itemIndex};
}
function decodeSftoolsInventory(root){
 const groups=[["backpackItems","Plecak i skrzynia"],["shakesItems","Sklep Shakes"],["fidgetItems","Sklep Fidget"]];
 const names=["strength","dexterity","intelligence","constitution","luck"];
 const output=[];
 for(const [field,source] of groups){
  const data=read(root,field);
  if(!Array.isArray(data))continue;
  for(let offset=0,index=0;offset+18<data.length;offset+=19,index++){
   const d=data.slice(offset,offset+19),type=num(d[0])||0;
   if(type<=0)continue;
   const pic=num(d[3])||0,attrTypes=d.slice(7,10).map(x=>num(x)||0),attrValues=d.slice(10,13).map(x=>num(x)||0),stats={},details=sftoolsItemDetails(type,pic,d);
   names.forEach((name,n)=>{let value=0;for(let j=0;j<3;j++){const t=attrTypes[j];if(t===6||t===n+1||t===21+n||(n>=3&&t>=21&&t<=23))value+=attrValues[j]}if(value)stats[name]=value});
   output.push({id:"sftools-"+field+"-"+index,source,position:field==="backpackItems"?(index<20?"Plecak":"Skrzynia"):"Oferta sklepu",name:details.name,image:details.image,itemType:type,pictureIndex:pic,itemClass:details.itemClass,itemIndex:details.itemIndex,itemLevel:num(d[17])||0,upgradeLevel:num(d[15])||0,gemPower:num(d[16])||0,socket:num(d[1])||0,enchantment:num(d[2])||0,rarity:type===10?"Specjalny":(type>=8?"Epicki":"Typ "+type),stats,damageMin:num(d[5])||0,damageMax:num(d[6])||0,record:d});
  }
 }
 return output;
}
function hasPlayerFields(v){return !!(read(v,"Name","CharacterName","PlayerName","Class","Level","Strength","Dexterity","Intelligence","Constitution","Luck","Attributes","Stats","Items","Equipment"))}
function extractPlayers(data){
 if(Array.isArray(data))return data.filter(x=>x&&typeof x==="object"&&!Array.isArray(x));
 if(!data||typeof data!=="object")return [];
 for(const key of ["characters","profiles","players","simulatorPlayers","SimulatorPlayers","characterList","playerList","data","playerData"]){
  const value=read(data,key);if(value===undefined||value===data)continue;
  if(Array.isArray(value)){const found=value.filter(x=>x&&typeof x==="object"&&!Array.isArray(x));if(found.length)return found}
  if(value&&typeof value==="object"){const nested=extractPlayers(value);if(nested.length)return nested;if(hasPlayerFields(value))return[value]}
 }
 const single=read(data,"SimulatorPlayer","simulatorPlayer","character","player","hero","profile");
 if(single&&typeof single==="object"&&!Array.isArray(single))return[single];
 return hasPlayerFields(data)?[data]:[];
}
function snapshot(c){return{at:new Date().toISOString(),level:c.level,honor:c.honor,attributes:{...c.attributes}}}
function sanitizeSftools(value){
 if(Array.isArray(value))return value.map(sanitizeSftools);
 if(!value||typeof value!=="object")return value;
 const out={};
 for(const [key,val] of Object.entries(value)){
  if(/^(webshopid|token|access_token|refresh_token|cookie|cookies|session|sessionid|password|authorization)$/i.test(key))continue;
  out[key]=sanitizeSftools(val);
 }
 return out;
}
function normalize(data,fileName,source="import-json",guildData=null){
 const wrapped=object(data),nested=read(wrapped,"character","player","hero","profile","SimulatorPlayer","simulatorPlayer");
 const root=object(nested&&typeof nested==="object"?nested:data);
 const sftools=Array.isArray(read(root,"save"))&&read(root,"prefix")!==undefined;
 const stats=object(first(read(root,"attributes","stats","attributesTotal","baseAttributes"),{}));
 const equipment=first(read(root,"equipment","items","gear"),{});
 const attr=(...keys)=>num(statValue(first(read(stats,...keys),read(root,...keys))));
 const rawName=read(root,"name","characterName","playerName","username","nickname");
 const rawWorld=read(root,"world","server","realm","serverName");
 const rawClass=read(root,"className","characterClass","className","heroClass");
 const classValue=read(root,"class");
 const guildValue=read(root,"guild");
 const guildName=typeof guildValue==="object"?read(guildValue,"name","Name"):first(guildValue,read(root,"groupname","guildName"));
 const name=String(first(rawName,fileName.replace(/\.json$/i,""),"Nieznana postać"));
 const world=String(first(rawWorld, sftools?read(root,"prefix"):"Nieznany świat"));
 const decodedSave=sftools?decodeSftoolsSave(root):{};
 const level=first(num(read(root,"level","lvl","characterLevel")),decodedSave.level??null);
 const rawItems=sftools?decodeSftoolsEquipment(root):sanitizeSftools(equipment);
 const decodedAttrs=decodedSave.attributes||{};
  const rawAttrs={...stats,strength:first(attr("strength","str","s"),decodedAttrs.strength?.total,decodedAttrs.strength?.base),dexterity:first(attr("dexterity","dex","d"),decodedAttrs.dexterity?.total,decodedAttrs.dexterity?.base),intelligence:first(attr("intelligence","int","i"),decodedAttrs.intelligence?.total,decodedAttrs.intelligence?.base),constitution:first(attr("constitution","con","c"),decodedAttrs.constitution?.total,decodedAttrs.constitution?.base),luck:first(attr("luck","luk","l"),decodedAttrs.luck?.total,decodedAttrs.luck?.base)};
 return{
  schemaVersion:4,id:String(first(read(root,"characterId","characterID","charId","id","ID"),uid())),
  name,world,className:String(first(rawClass, sftools&&classValue!==undefined?"Klasa #"+classValue:classValue,"Nieznana klasa")),
  classId:sftools?num(classValue):null,level,honor:first(num(read(root,"honor")),decodedSave.honor??null),rank:first(num(read(root,"rank","position")),decodedSave.rank??null),
  guild:String(first(guildName,"")),guildData:guildData?sanitizeSftools(guildData):null,
  armor:first(num(statValue(read(root,"armor"))),decodedSave.armor??null),attributes:rawAttrs,attributeBreakdown:decodedAttrs,
  equipment:rawItems,inventoryItems:sftools?decodeSftoolsInventory(root):[],potions:sftools?sanitizeSftools(read(root,"potions")||[]):object(first(read(root,"potions","flasks"),{})),
  runes:object(first(read(root,"runes","runeBonuses"),{})),gems:object(first(read(root,"gems","jewels"),{})),
  pets:sftools?sanitizeSftools(read(root,"units")||[]):object(first(read(root,"pets","petCollection"),{})),
  fortress:object(first(read(root,"fortress","underworld"),{})),
  resources:sftools?sanitizeSftools(read(root,"resources")||[]):object(first(read(root,"resources","currency"),{})),
  mount:first(read(root,"mount","ride"),null),
  scrapbook:sftools?sanitizeSftools(read(root,"scrapbook")||""):num(read(root,"scrapbook","albumProgress")),
  dungeons:sftools?sanitizeSftools(read(root,"dungeons")||{}):sanitizeSftools(read(root,"dungeons")||{}),
  achievements:sftools?sanitizeSftools(read(root,"achievements")||[]):[],
  dailyTasks:sftools?sanitizeSftools(read(root,"dailyTasks")||[]):[],
  dailyTasksRewards:sftools?sanitizeSftools(read(root,"dailyTasksRewards")||[]):[],
  adventure:sftools?sanitizeSftools(read(root,"adventure")||[]):[],
  calendar:sftools?sanitizeSftools(read(root,"calendar")||[]):[],
  deeds:sftools?sanitizeSftools(read(root,"deeds")||[]):[],
  deedProgress:sftools?sanitizeSftools(read(root,"deedProgress")||[]):[],
  toilet:sftools?sanitizeSftools(read(root,"toilet")||[]):[],
  maximumItemLevel:sftools?num(read(root,"maximumItemLevel")):null,
  sftoolsRaw:sftools?sanitizeSftools(root):null,
  source,sourceFormat:sftools?"SFTools Export JSON":"JSON",updatedAt:new Date().toISOString(),
  history:Array.isArray(read(root,"history"))?read(root,"history"):[]
 };
}
function upsertCharacter(c){const idx=characters.findIndex(x=>(x.name.toLowerCase()===c.name.toLowerCase()&&x.world.toLowerCase()===c.world.toLowerCase())||(x.id===c.id));if(idx>=0){const prev=characters[idx];c.id=prev.id;c.history=[...(prev.history||[]),snapshot(c)].slice(-100);characters[idx]={...prev,...c}}else characters.push(c);selectedId=c.id}
function importData(data,source="sftools-clipboard",fileName="SFTools"){
 const isAppExport=!!(data&&typeof data==="object"&&!Array.isArray(data)&&(data.app==="S&F Intelligence"||(read(data,"schemaVersion")&&Array.isArray(read(data,"characters")))));
 if(isAppExport&&Array.isArray(data.items)){for(const item of data.items)if(item&&item.id&&!items.some(x=>x.id===item.id))items.push(item);localStorage.setItem(ITEMS_STORE,JSON.stringify(items))}
 const valid=extractPlayers(data);
 if(!valid.length){alert("Nie rozpoznano profilu. Sprawdź strukturę pliku JSON.");return false}
 const groups=Array.isArray(read(data,"groups"))?read(data,"groups"):[];
 let imported=0,skipped=0;
 for(let i=0;i<valid.length;i++){
  const raw=valid[i],groupRef=read(raw,"group");
  const guild=groups.find(g=>read(g,"group")===groupRef)||null;
  const c=normalize(raw,fileName+(valid.length>1?"-"+(i+1):""),source,guild);
  const hasData=c.level!==null||c.classId!==null||c.className!=="Nieznana klasa"||Object.values(c.attributes).some(v=>v!==null&&typeof v!=="object")||Object.values(c.equipment||{}).some(v=>Array.isArray(v)&&v.length)||!!(c.dungeons&&Object.keys(c.dungeons).length)||!!c.sftoolsRaw;
  if(!hasData){skipped++;continue}
  upsertCharacter(c);if(c.sftoolsRaw)syncImportedEquipment(characters.find(x=>x.id===c.id));imported++
 }
 if(!imported){alert("JSON zawiera dane, ale nie rozpoznano profilu do zapisania.");return false}
 localStorage.setItem(ITEMS_STORE,JSON.stringify(items));
 save();pickView("characters");alert("Zaimportowano lub zaktualizowano "+imported+" postaci."+(skipped?" Pominięto: "+skipped+".":"")+" Dane zapisano lokalnie. Dane logowania, tokeny, cookies i webshopid pominięto.");return true
}
function parseImportJson(raw){const textValue=String(raw||"").trim();if(!textValue)return null;try{return JSON.parse(textValue)}catch{const a=textValue.indexOf("{"),b=textValue.lastIndexOf("}");if(a>=0&&b>a){try{return JSON.parse(textValue.slice(a,b+1))}catch{}}return null}}
function previewSftoolsPayload(){
 const field=$("#sftools-payload"),preview=$("#sftools-preview");if(!field||!preview)return;
 const data=parseImportJson(field.value);if(!data){preview.textContent=field.value.trim()?"Nie udało się odczytać JSON. Sprawdź nawiasy i format pliku.":"Wklej JSON — aplikacja sprawdzi format lokalnie, bez wysyłania danych.";
 return}
 const players=extractPlayers(data);if(!players.length){preview.textContent="JSON jest poprawny, ale nie rozpoznano obiektu postaci ani listy postaci. Obsługiwane kontenery: characters, profiles, players, SimulatorPlayers i data.";
 return}
 const sample=normalize(players[0],"Postać z importu","sftools-clipboard");
 const detected=[];if(sample.name!=="Postać z importu"&&sample.name!=="Nieznana postać")detected.push("nazwa");if(sample.world!=="Nieznany świat")detected.push("świat");if(sample.className!=="Nieznana klasa")detected.push("klasa");if(sample.level!==null)detected.push("poziom");if(Object.values(sample.attributes).some(v=>v!==null&&typeof v!=="object"))detected.push("atrybuty");if(sample.equipment&&Object.keys(sample.equipment).length)detected.push("ekwipunek");
 preview.textContent="Rozpoznano "+players.length+" profili. Pierwszy: "+sample.name+" · "+sample.className+" · poziom "+(sample.level??"brak")+". Pola wykryte: "+(detected.join(", ")||"brak znanych pól")+". Import pozostaje lokalny.";
}
function importText(text){const data=parseImportJson(text);if(data===null){alert("Nie udało się odczytać danych jako JSON. Nie wklejaj haseł, tokenów ani ciasteczek.");return false}return importData(data,"sftools-clipboard")}
function importFile(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);importData(data,"import-json",file.name)}catch(err){console.error(err);alert("Nie udało się odczytać pliku JSON. Sprawdź jego poprawność.")}};reader.readAsText(file)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmt(v){return v===null||v===undefined||v===""?"—":esc(v)}

let guildSearch="";
function guildGroups(){
 const map=new Map();
 characters.forEach(c=>{const g=c.guildData;if(g&&Array.isArray(g.names)&&g.names.length){const key=String(g.name||c.guild||"Gildia");if(!map.has(key))map.set(key,g)}});
 return [...map.entries()].map(([name,data])=>({name,data,characters:characters.filter(c=>String(c.guild||"").toLocaleLowerCase("pl")===name.toLocaleLowerCase("pl"))}));
}
function renderGuild(){
 const root=$("#guild-dashboard");if(!root)return;
 const groups=guildGroups();
 if(!groups.length){root.innerHTML='<div class="notice"><b>Brak danych gildii</b><p>Zaimportuj eksport SFTools zawierający sekcję groups. Raport nie odczytuje konta gry i nie dopowiada brakujących statystyk.</p></div>';return}
 const selected=groups[0],g=selected.data,names=Array.isArray(g.names)?g.names:[];
 const known=names.map(name=>({name:String(name),profile:characters.find(c=>c.name.toLocaleLowerCase("pl")===String(name).toLocaleLowerCase("pl")&&(!c.guild||c.guild.toLocaleLowerCase("pl")===selected.name.toLocaleLowerCase("pl")))}));
 const filtered=known.filter(x=>x.name.toLocaleLowerCase("pl").includes(guildSearch.toLocaleLowerCase("pl")));
 const linked=known.filter(x=>x.profile).length;
 const profiles=known.filter(x=>x.profile).map(x=>x.profile).sort((a,b)=>(b.level??-1)-(a.level??-1));
 root.innerHTML='<div class="guild-summary-grid"><article class="stat-card"><span>GILDIA</span><strong class="guild-name-value">'+esc(selected.name)+'</strong><small>nazwa z eksportu</small></article><article class="stat-card"><span>RANKING GILDII</span><strong>'+(g.rank??"—")+'</strong><small>wartość z eksportu</small></article><article class="stat-card"><span>CZŁONKOWIE</span><strong>'+names.length+'</strong><small>lista z eksportu</small></article><article class="stat-card"><span>PROFILE W BAZIE</span><strong>'+linked+'/'+names.length+'</strong><small>zaimportowane do Intelligence</small></article></div>'+
 '<div class="detail-block"><div class="guild-toolbar"><div><h4>Skład gildii</h4><p class="muted">Dane członków są łączone wyłącznie po nazwie postaci z lokalnymi profilami.</p></div><input id="guild-search" type="search" placeholder="Szukaj członka…" value="'+esc(guildSearch)+'"></div>'+
 '<div class="guild-member-list">'+filtered.map(x=>'<article class="guild-member"><div><b>'+esc(x.name)+'</b><small>'+(x.profile?esc(x.profile.className)+' · '+esc(x.profile.world):'Brak zaimportowanego profilu')+'</small></div><div class="guild-member-stats">'+(x.profile?'<strong>Poziom '+(x.profile.level??"—")+'</strong><small>Honor: '+(x.profile.honor??"—")+' · Ranking: '+(x.profile.rank??"—")+'</small>':'<span class="muted">Oczekuje na import danych</span>')+'</div></article>').join("")+'</div></div>'+
 '<div class="detail-block"><h4>Porównanie zaimportowanych członków</h4>'+(profiles.length?'<div class="table-wrap"><table class="guild-table"><thead><tr><th>Postać</th><th>Poziom</th><th>Honor</th><th>Ranking</th><th>Klasa</th></tr></thead><tbody>'+profiles.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+(c.level??"—")+'</td><td>'+(c.honor??"—")+'</td><td>'+(c.rank??"—")+'</td><td>'+esc(c.className)+'</td></tr>').join("")+'</tbody></table></div>':'<p class="muted">Zaimportuj więcej postaci z tej gildii, aby porównać ich parametry.</p>')+'</div>'+
 (g.description?'<div class="detail-block"><h4>Opis gildii</h4><p class="guild-description">'+esc(g.description.replace(/\$C/g," ").replace(/\$b/g,"\n"))+'</p></div>':'');
}

function addEnhancements(){
 const side=$(".sidebar-bottom");if(side)side.innerHTML='<span class="status-dot"></span> TRYB ANALITYCZNY<small>Portal oficjalny · bez haseł w aplikacji</small><small class="app-version">WERSJA PROGRAMU · 0.16.0</small>';
 const overview=$("#view-overview");if(overview&&!$("#account-connection")){const n=document.createElement("div");n.id="account-connection";n.className="connection-card";n.innerHTML='<div class="connection-head"><div><div class="eyebrow">OFFICIAL DATA SOURCE</div><h3>Połączenie z S&amp;F</h3></div><span class="connection-state">PORTAL OFICJALNY</span></div><p>Portal Playa Games udostępnia publiczne statystyki postaci i gildii. Otwórz go, wyszukaj swoją postać, a następnie zaimportuj dostępny plik lub dane do profilu. Automatyczna synchronizacja wymaga oficjalnego API/autoryzacji, których publiczna dokumentacja obecnie nie udostępnia.</p><div class="connection-actions"><a class="button primary" href="https://home.sfgame.net/en/stats/" target="_blank" rel="noopener">Otwórz Community Portal ↗</a><a class="button subtle" href="https://playa-games.helpshift.com/hc/pl/4-shakes-fidget-1653988985/faq/260-what-is-the-community-portal/" target="_blank" rel="noopener">Jak działa portal</a></div><div class="connection-foot"><b>Bezpieczeństwo:</b> nie wpisuj hasła, tokenu ani Character ID do S&amp;F Intelligence. Logowanie pozostaje na oficjalnej stronie Playa Games.</div>';overview.appendChild(n)}
 if(overview&&!$("#sftools-endpoint-guide")){const endpoint=document.createElement("div");endpoint.id="sftools-endpoint-guide";endpoint.className="connection-card endpoint-card";endpoint.innerHTML='<div class="connection-head"><div><div class="eyebrow">SFTools · ENDPOINT</div><h3>Import danych z konta gry</h3></div><span class="connection-state">RĘCZNA SYNCHRONIZACJA</span></div><p>SFTools udostępnia Endpoint, który loguje się do gry po stronie SFTools i pobiera dane własnej postaci oraz dozwolonych postaci powiązanych. Logowanie i pobieranie wykonujesz na stronie SFTools — S&F Intelligence nie otrzymuje hasła ani tokenu.</p><ol class="endpoint-steps"><li>Otwórz moduł Statistics w SFTools.</li><li>Przejdź do Files → Import from Game.</li><li>Wybierz Endpoint, zaloguj się na stronie SFTools i wybierz zakres importu.</li><li>Po zakończeniu pobierz/wyeksportuj dane, jeśli moduł udostępnia plik, a następnie zaimportuj je tutaj.</li></ol><div class="connection-actions"><a class="button primary" href="https://sftools.mar21.eu/stats.html" target="_blank" rel="noopener noreferrer">Otwórz SFTools Statistics ↗</a><a class="button subtle" href="https://github.com/HafisCZ/sf-tools/wiki/How-to-use-Endpoint" target="_blank" rel="noopener noreferrer">Instrukcja Endpoint</a></div><div class="connection-foot"><b>Ważne:</b> nie loguj się równocześnie do gry podczas przechwytywania. Nie przesyłaj nam haseł, tokenów, ciasteczek ani plików HAR. Format eksportu do S&F Intelligence nie został jeszcze zweryfikowany — import może wymagać dopasowania.</div>';overview.appendChild(endpoint)}
 const chars=$("#view-characters");if(chars&&!$("#profile-tools")){const tools=document.createElement("div");tools.id="profile-tools";tools.className="profile-tools";tools.innerHTML='<button class="button primary" id="import-sftools">Wklej dane z SFTools</button><button class="button subtle" id="export-characters">Eksportuj wszystkie profile</button><button class="button subtle" id="import-batch">Importuj wiele plików</button><span class="muted">Dane są przechowywane lokalnie w tej przeglądarce.</span>';chars.insertBefore(tools,$("#character-list"));const search=document.createElement("div");search.className="character-search";search.innerHTML='<input id="character-search" type="search" placeholder="Szukaj postaci, świata lub klasy…" aria-label="Szukaj postaci">';chars.insertBefore(search,$("#character-list"));const detail=document.createElement("div");detail.id="profile-detail";detail.className="profile-detail";chars.appendChild(detail)}
}
function sftCell(value){
 if(value===null||value===undefined)return '—';
 if(Array.isArray(value)||typeof value==='object'){const summary=Array.isArray(value)?('Tablica · '+value.length+' elementów'):('Obiekt · '+Object.keys(value).length+' pól');return '<details class="sft-raw"><summary>'+summary+'</summary><pre>'+esc(JSON.stringify(value,null,2))+'</pre></details>';}
 return esc(String(value));
}
function sftoolsDataTable(c){
 const raw=c.sftoolsRaw&&typeof c.sftoolsRaw==='object'?c.sftoolsRaw:{};
 const labels={prefix:'Świat / prefiks',timestamp:'Czas eksportu',offset:'Strefa czasowa',own:'Własna postać',name:'Nazwa postaci',class:'ID klasy',version:'Wersja danych',saveVersion:'Wersja zapisu',maximumItemLevel:'Maksymalny poziom przedmiotu',groupname:'Nazwa gildii',save:'Główny zapis postaci',status:'Status i postęp',potions:'Mikstury',units:'Zwierzęta',resources:'Zasoby',equippedItems:'Założone przedmioty',backpackItems:'Plecak',fidgetItems:'Fidget items',shakesItems:'Shakes items',dungeons:'Lochy',achievements:'Osiągnięcia',scrapbook:'Album / księga',scrapbook_legendary:'Album legendarny',calendar:'Kalendarz',dailyTasks:'Zadania dzienne',dailyTasksRewards:'Nagrody zadań dziennych',toilet:'Toaleta',deeds:'Czyny / kamienie milowe',adventure:'Przygoda',groupMetadata:'Dane gildii',dice:'Kości',deedProgress:'Postęp czynów'};
 const basic=[['Nazwa postaci',c.name],['Świat',c.world],['Klasa',c.className],['ID klasy',c.classId],['Poziom',c.level],['Honor',c.honor],['Ranking',c.rank],['Pancerz',c.armor],['Gildia',c.guild],['Format źródła',c.sourceFormat],['Ostatni import',c.updatedAt]];
 const order=['prefix','timestamp','offset','own','name','class','version','saveVersion','maximumItemLevel','groupname','save','status','potions','units','resources','equippedItems','backpackItems','fidgetItems','shakesItems','dungeons','achievements','scrapbook','scrapbook_legendary','calendar','dailyTasks','dailyTasksRewards','toilet','deeds','adventure','groupMetadata','dice','deedProgress'];
 const keys=order.filter(k=>Object.prototype.hasOwnProperty.call(raw,k)).concat(Object.keys(raw).filter(k=>!order.includes(k)));
 const table=function(rows){return '<div class="table-wrap"><table class="sft-data-table"><thead><tr><th>Pole</th><th>Wartość</th></tr></thead><tbody>'+rows.map(function(row){return '<tr><td>'+esc(row[0])+'</td><td>'+sftCell(row[1])+'</td></tr>'}).join('')+'</tbody></table></div>'};
 const rawRows=keys.map(k=>[labels[k]||k,raw[k]]);
 return '<div class="detail-block"><h4>Podstawowe dane postaci</h4>'+table(basic)+'</div><div class="detail-block"><h4>Pełne dane z eksportu SFTools</h4><p class="muted">Wszystkie zachowane pola JSON. Rozwiń tablice i obiekty, aby zobaczyć pełną zawartość. Dane identyfikacyjne i sesyjne są pomijane.</p>'+(rawRows.length?table(rawRows):'<p class="muted">Brak zachowanego eksportu SFTools. Zaimportuj ponownie plik JSON.</p>')+'</div>';
}
function sftoolsAttributeTable(c){
 const keys=["strength","dexterity","intelligence","constitution","luck"];
 const labels={strength:"Siła",dexterity:"Zręczność",intelligence:"Inteligencja",constitution:"Wytrzymałość",luck:"Szczęście"};
 const breakdown=c.attributeBreakdown||{};
 const rows=keys.map(k=>{const a=breakdown[k]||{};return '<tr><th>'+labels[k]+'</th><td>'+fmt(a.base)+'</td><td>'+fmt(a.bonus)+'</td><td>'+fmt(a.purchased)+'</td><td>'+fmt(a.total)+'</td></tr>'}).join("");
 const has=keys.some(k=>breakdown[k]&&breakdown[k].base!==null&&breakdown[k].base!==undefined);
 return '<div class="detail-block"><div class="section-head"><div><div class="eyebrow">CHARACTER ATTRIBUTES</div><h4>Atrybuty postaci</h4></div><span class="muted">'+(has?"Dane odczytane z zapisu":"Brak danych liczbowych")+'</span></div><div class="table-wrap"><table class="attribute-table"><thead><tr><th>Atrybut</th><th>Baza</th><th>Bonus</th><th>Kupione</th><th>Suma składników</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="muted">Suma obejmuje wyłącznie bazę, bonus i zakupione punkty zapisane w tablicy save. Nie jest pełną wartością końcową — bonusy z ekwipunku, klejnotów, mikstur, zwierząt i klasy są osobnymi składnikami.</p></div>';
}
function detailMarkup(c){if(!c)return '<div class="notice"><b>Wybierz postać</b><p>Po wybraniu profilu zobaczysz szczegóły i historię importów.</p></div>';const attrs=c.attributes||{};const keys=['strength','dexterity','intelligence','constitution','luck'];const labels={strength:'Siła',dexterity:'Zręczność',intelligence:'Inteligencja',constitution:'Wytrzymałość',luck:'Szczęście'};const block=function(title,obj){return '<div class="detail-block"><h4>'+title+'</h4><pre>'+esc(JSON.stringify(obj&&Object.keys(obj).length?obj:'Brak zaimportowanych danych',null,2))+'</pre></div>'};return '<div class="section-head"><div><div class="eyebrow">PROFILE DETAILS</div><h3>'+esc(c.name)+' · '+esc(c.world)+'</h3></div><div class="profile-actions"><button class="button subtle" id="edit-selected">Edytuj profil</button><button class="text-button" id="delete-selected">Usuń profil ×</button></div></div><div class="detail-grid"><div class="detail-tile"><small>POZIOM</small><strong>'+fmt(c.level)+'</strong></div><div class="detail-tile"><small>KLASA</small><strong>'+fmt(c.className)+'</strong></div><div class="detail-tile"><small>HONOR</small><strong>'+fmt(c.honor)+'</strong></div><div class="detail-tile"><small>RANKING</small><strong>'+fmt(c.rank)+'</strong></div></div>'+sftoolsAttributeTable(c)+sftoolsDataTable(c)+block('Ekwipunek i przypisane przedmioty',{imported:c.equipment,loadout:c.loadout||{}})+block('Runy i klejnoty',{runes:c.runes,gems:c.gems})+block('Mikstury, zwierzęta i wierzchowiec',{potions:c.potions,pets:c.pets,mount:c.mount})+block('Forteca i zasoby',{fortress:c.fortress,resources:c.resources})+block('Historia aktualizacji',{updatedAt:c.updatedAt,history:(c.history||[]).slice(-8).reverse()})}
function render(){const count=characters.length;$("#stat-characters").textContent=count;$("#char-count").textContent=count+" postaci";const levels=characters.map(c=>c.level).filter(v=>v!==null&&v!==undefined);$("#stat-level").textContent=levels.length?Math.round(levels.reduce((a,b)=>a+b,0)/levels.length):"—";$("#stat-sync").textContent=count?new Date(Math.max(...characters.map(c=>new Date(c.updatedAt).getTime()))).toLocaleDateString("pl-PL"):"—";const makeCards=list=>list.map(c=>'<article class="character-card '+(c.id===selectedId?"selected":"")+'" data-select="'+esc(c.id)+'"><div class="eyebrow">'+esc(c.world)+'</div><h4>'+esc(c.name)+'</h4><div class="level">'+fmt(c.level)+' <small style="font-size:11px;color:#9299a6">POZIOM</small></div><p>'+esc(c.className)+' · '+(c.honor!==null?fmt(c.honor)+" honoru":"brak danych o honorze")+'</p><button class="text-button" data-remove="'+esc(c.id)+'">Usuń profil ×</button></article>').join("");const filtered=characters.filter(c=>[c.name,c.world,c.className,c.guild].join(" ").toLocaleLowerCase("pl").includes(characterSearch.toLocaleLowerCase("pl")));$("#roster").className=count?"roster":"roster empty";$("#roster").innerHTML=count?makeCards(characters):'<div class="empty-icon">♙</div><b>Brak zaimportowanych postaci</b><p>Dodaj dane postaci, aby rozpocząć analizę.</p><button class="button primary" id="empty-import">Importuj JSON</button>';$("#character-list").className=filtered.length?"character-list":"character-list empty";$("#character-list").innerHTML=filtered.length?makeCards(filtered):(count?"Nie znaleziono postaci pasujących do wyszukiwania.":"Nie dodano jeszcze postaci.");const detail=$("#profile-detail");if(detail)detail.innerHTML=detailMarkup(characters.find(c=>c.id===selectedId))}

function openProfileEditor(){const c=characters.find(x=>x.id===selectedId);if(!c)return;const a=c.attributes||{};const field=(label,id,value,type="text")=>'<label>'+label+'<input id="edit-'+id+'" type="'+type+'" value="'+esc(value??"")+'"></label>';const d=document.createElement("div");d.id="profile-edit-dialog";d.className="import-overlay";d.innerHTML='<div class="import-modal" role="dialog" aria-modal="true"><div class="section-head"><div><div class="eyebrow">CHARACTER PROFILE</div><h3>Edytuj postać</h3></div><button class="text-button" id="close-profile-editor">Zamknij ×</button></div><div class="editor-grid">'+field("Nazwa postaci","name",c.name)+field("Świat / serwer","world",c.world)+field("Klasa","class",c.className)+field("Gildia","guild",c.guild)+field("Poziom","level",c.level,"number")+field("Honor","honor",c.honor,"number")+field("Ranking","rank",c.rank,"number")+'</div><h4>Atrybuty</h4><div class="editor-grid">'+field("Siła","strength",a.strength,"number")+field("Zręczność","dexterity",a.dexterity,"number")+field("Inteligencja","intelligence",a.intelligence,"number")+field("Wytrzymałość","constitution",a.constitution,"number")+field("Szczęście","luck",a.luck,"number")+'</div><div class="connection-foot">Zmiany zostaną zapisane lokalnie. Każdy zapis utworzy punkt w historii profilu.</div><div class="modal-actions"><button class="button subtle" id="close-profile-editor">Anuluj</button><button class="button primary" id="save-profile-editor">Zapisz zmiany</button></div></div>';document.body.appendChild(d)}
function closeProfileEditor(){const d=$("#profile-edit-dialog");if(d)d.remove()}
function saveProfileEditor(){const c=characters.find(x=>x.id===selectedId);if(!c)return;const val=id=>$("#edit-"+id)?.value??"";const nval=id=>val(id).trim()===""?null:num(val(id));c.name=val("name").trim()||c.name;c.world=val("world").trim()||c.world;c.className=val("class").trim()||c.className;c.guild=val("guild").trim();c.level=nval("level");c.honor=nval("honor");c.rank=nval("rank");c.attributes={...(c.attributes||{}),strength:nval("strength"),dexterity:nval("dexterity"),intelligence:nval("intelligence"),constitution:nval("constitution"),luck:nval("luck")};c.updatedAt=new Date().toISOString();c.history=[...(c.history||[]),snapshot(c)].slice(-100);closeProfileEditor();save()}


function slotLabel(id){return EQUIPMENT_SLOTS.find(s=>s[0]===id)?.[1]||id}
function equippedItem(c,slot){const id=c?.loadout?.[slot];return items.find(x=>x.id===id)||c?.equipment?.[slot]||null}
function statKeys(){return ["strength","dexterity","intelligence","constitution","luck","damageMin","damageMax","armor","rune"]}
function statLabel(k){return ({strength:"Siła",dexterity:"Zręczność",intelligence:"Inteligencja",constitution:"Wytrzymałość",luck:"Szczęście",damageMin:"Obrażenia min.",damageMax:"Obrażenia maks.",armor:"Pancerz",rune:"Bonus runy"})[k]||k}
function renderItems(){
 const charSelect=$("#equipment-character"),overview=$("#equipment-overview"),library=$("#item-library");
 if(!charSelect||!overview||!library)return;
 const active=characters.find(c=>c.id===selectedId)||characters[0]||null;
 charSelect.innerHTML=characters.length?characters.map(c=>'<option value="'+esc(c.id)+'" '+(active&&c.id===active.id?"selected":"")+'>'+esc(c.name)+' · '+esc(c.world)+'</option>').join(""):'<option value="">Najpierw dodaj postać</option>';
 const c=characters.find(x=>x.id===charSelect.value)||active;

 const inventory=$("#sftools-inventory");
 if(inventory){
  const rows=c?.inventoryItems||[];
  const bySource=[["Plecak i skrzynia",rows.filter(x=>x.source==="backpackItems")],["Sklep Shakes",rows.filter(x=>x.source==="shakesItems")],["Sklep Fidget",rows.filter(x=>x.source==="fidgetItems")]];
  inventory.innerHTML=c?.sftoolsRaw?'<div class="inventory-summary"><span>Łącznie przedmiotów: <b>'+rows.length+'</b></span><span>Plecak / skrzynia: <b>'+bySource[0][1].length+'</b></span><span>Shakes / Fidget: <b>'+(bySource[1][1].length+bySource[2][1].length)+'</b></span></div>'+bySource.map(([title,list])=>'<div class="inventory-group"><h4>'+title+' · '+list.length+'</h4>'+(list.length?'<div class="inventory-record-grid">'+list.map(x=>'<article class="inventory-record"><div class="inventory-record-identity"><img class="inventory-item-image" src="'+esc(x.image)+'" alt="" loading="lazy" onerror="this.hidden=true"><div><b>'+esc(x.name)+'</b><small>'+esc(x.position)+' · '+esc(x.rarity)+' · klasa '+x.itemClass+'</small></div></div><div class="inventory-record-stats"><span>Poziom: '+fmt(x.itemLevel)+'</span><span>Ulepszenia: '+fmt(x.upgradeLevel)+'</span><span>Obrażenia / pancerz: '+fmt(x.damageMin)+' / '+fmt(x.damageMax)+'</span>'+Object.entries(x.stats).map(([k,v])=>'<span>'+statLabel(k)+': '+fmt(v)+'</span>').join("")+'</div></article>').join("")+'</div>':'<p class="muted">Brak przedmiotów w tej sekcji eksportu.</p>')+'</div>').join(""):'<div class="notice"><b>Pełny magazyn SFTools</b><p>Zaimportuj Export JSON zawierający backpackItems, aby zobaczyć zawartość plecaka, skrzyni i oferty sklepu. Wartości pochodzą z rekordów przedmiotów.</p></div>';
 }
 overview.innerHTML=c?'<div class="equipment-grid">'+EQUIPMENT_SLOTS.map(([slot,label])=>{const item=equippedItem(c,slot);return '<article class="equipment-slot"><div class="eyebrow">'+label.toUpperCase()+'</div>'+(item?'<b>'+esc(item.name)+'</b><small>'+esc(item.rarity||"Przedmiot")+(item.imported?' · z importu SFTools':'')+'</small><div class="slot-stats">'+statKeys().filter(k=>num(item.stats?.[k])!==null&&num(item.stats?.[k])!==0).map(k=>'<span>'+statLabel(k)+': <strong>'+fmt(item.stats[k])+'</strong></span>').join("")+'</div>'+(!item.imported?'<button class="text-button" data-unequip="'+slot+'">Zdejmij przedmiot</button>':''):'<div class="empty-slot">Puste miejsce</div>')+'</article>'}).join("")+'</div>':'<div class="notice"><b>Brak postaci</b><p>Dodaj lub zaimportuj postać, aby prowadzić jej ekwipunek.</p></div>';
 const filtered=items.filter(x=>(x.name+" "+slotLabel(x.slot)+" "+(x.rarity||"")).toLocaleLowerCase("pl").includes(itemSearch.toLocaleLowerCase("pl")));
 $("#item-count").textContent=items.length+" przedmiotów";
 library.innerHTML=filtered.length?filtered.map(x=>'<article class="item-card"><div class="item-card-head"><div><div class="eyebrow">'+esc(slotLabel(x.slot).toUpperCase())+'</div><h4>'+esc(x.name)+'</h4></div><button class="text-button" data-delete-item="'+esc(x.id)+'">Usuń ×</button></div><div class="slot-stats">'+statKeys().filter(k=>num(x.stats?.[k])!==null&&num(x.stats?.[k])!==0).map(k=>'<span>'+statLabel(k)+': <strong>'+fmt(x.stats[k])+'</strong></span>').join("")+'</div>'+(c?'<button class="button subtle" data-equip="'+esc(x.id)+'">Załóż na '+esc(c.name)+'</button>':'')+'</article>').join(""):'<div class="empty">Nie ma jeszcze przedmiotów. Dodaj pierwszy, aby zbudować bazę ekwipunku.</div>';
 const options=items.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+esc(slotLabel(x.slot))+'</option>').join("");
 ["#compare-item-a","#compare-item-b"].forEach((id,i)=>{const el=$(id);if(el){const old=el.value;el.innerHTML=options||'<option value="">Brak przedmiotów</option>';if(items.some(x=>x.id===old))el.value=old;else if(items[i])el.value=items[i].id}});
}
function openItemEditor(){if($("#item-editor"))return;const d=document.createElement("div");d.id="item-editor";d.className="import-overlay";d.innerHTML='<div class="import-modal" role="dialog" aria-modal="true"><div class="section-head"><div><div class="eyebrow">ITEM DATABASE</div><h3>Dodaj przedmiot</h3></div><button class="text-button" id="close-item-editor">Zamknij ×</button></div><label>Nazwa przedmiotu<input id="new-item-name" maxlength="80" placeholder="Nazwa przedmiotu"></label><label>Miejsce wyposażenia<select id="new-item-slot">'+EQUIPMENT_SLOTS.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join("")+'</select></label><label>Rzadkość / opis<input id="new-item-rarity" maxlength="60" placeholder="Opcjonalnie"></label><h4>Statystyki przedmiotu</h4><div class="editor-grid">'+statKeys().map(k=>'<label>'+statLabel(k)+'<input id="new-item-'+k+'" type="number" step="any" placeholder="0"></label>').join("")+'</div><div class="connection-foot">Wpisuj wartości widoczne w grze. Puste pola zostaną zapisane jako zero.</div><div class="modal-actions"><button class="button subtle" id="close-item-editor">Anuluj</button><button class="button primary" id="save-new-item">Zapisz przedmiot</button></div></div>';document.body.appendChild(d)}
function closeItemEditor(){const d=$("#item-editor");if(d)d.remove()}
function saveNewItem(){const name=$("#new-item-name")?.value.trim();if(!name){alert("Podaj nazwę przedmiotu.");return}const stats={};statKeys().forEach(k=>stats[k]=num($("#new-item-"+k)?.value)||0);items.unshift({id:uid(),name,slot:$("#new-item-slot").value,rarity:$("#new-item-rarity").value.trim(),stats,createdAt:new Date().toISOString()});closeItemEditor();saveItems()}
function equipItem(id){const c=characters.find(x=>x.id===$("#equipment-character")?.value)||characters.find(x=>x.id===selectedId);const item=items.find(x=>x.id===id);if(!c||!item)return;c.loadout={...(c.loadout||{}),[item.slot]:item.id};c.equipmentHistory=[...(c.equipmentHistory||[]),{at:new Date().toISOString(),slot:item.slot,itemId:item.id,itemName:item.name}].slice(-100);c.updatedAt=new Date().toISOString();save()}
function unequipItem(slot){const c=characters.find(x=>x.id===$("#equipment-character")?.value)||characters.find(x=>x.id===selectedId);if(!c?.loadout?.[slot])return;delete c.loadout[slot];c.equipmentHistory=[...(c.equipmentHistory||[]),{at:new Date().toISOString(),slot,itemName:"Zdjęto przedmiot"}].slice(-100);c.updatedAt=new Date().toISOString();save()}
function compareItems(){const a=items.find(x=>x.id===$("#compare-item-a")?.value),b=items.find(x=>x.id===$("#compare-item-b")?.value),out=$("#item-compare-result");if(!out)return;if(!a||!b){out.textContent="Dodaj co najmniej dwa przedmioty.";return}const rows=statKeys().map(k=>{const av=num(a.stats?.[k])||0,bv=num(b.stats?.[k])||0,d=bv-av;return '<tr><td>'+statLabel(k)+'</td><td>'+av+'</td><td>'+bv+'</td><td class="'+(d>0?"delta-up":d<0?"delta-down":"")+'">'+(d>0?"+":"")+d+'</td></tr>'}).join("");out.innerHTML='<b>'+esc(a.name)+' → '+esc(b.name)+'</b><div class="table-scroll"><table class="stat-compare"><thead><tr><th>Statystyka</th><th>A</th><th>B</th><th>Różnica</th></tr></thead><tbody>'+rows+'</tbody></table></div><small>To porównanie surowych wartości. Nie wylicza DPS ani skuteczności klasowej.</small>'}

function openSftoolsImport(){if($("#sftools-import-dialog"))return;const d=document.createElement("div");d.id="sftools-import-dialog";d.className="import-overlay";d.innerHTML='<div class="import-modal" role="dialog" aria-modal="true" aria-labelledby="sftools-import-title"><div class="section-head"><div><div class="eyebrow">MANUAL DATA BRIDGE · ADAPTER 0.9</div><h3 id="sftools-import-title">Import z SFTools</h3></div><button class="text-button" id="close-sftools-import">Zamknij ×</button></div><p>Wklej JSON wyeksportowany lub skopiowany z SFTools. Adapter rozpoznaje pojedyncze profile i listy, także pola z wielkimi literami oraz atrybuty w formacie Total.</p><textarea id="sftools-payload" rows="10" placeholder="Wklej zawartość JSON…"></textarea><div id="sftools-preview" class="notice">Wklej JSON — aplikacja sprawdzi format lokalnie, bez wysyłania danych.</div><div class="connection-foot"><b>Prywatność:</b> nie wklejaj haseł, tokenów, ciasteczek ani plików HAR. Import odbywa się lokalnie w tej przeglądarce.</div><div class="modal-actions"><button class="button subtle" id="close-sftools-import">Anuluj</button><button class="button primary" id="confirm-sftools-import">Importuj dane</button></div></div>';document.body.appendChild(d);$("#sftools-payload").addEventListener("input",previewSftoolsPayload);$("#sftools-payload").focus()}
function closeSftoolsImport(){const d=$("#sftools-import-dialog");if(d)d.remove()}
function openImport(){const el=$("#json-file");el.multiple=false;el.click()}
function exportAll(){const blob=new Blob([JSON.stringify({app:"S&F Intelligence",schemaVersion:3,exportedAt:new Date().toISOString(),characters,items},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="sf-intelligence-characters.json";a.click();URL.revokeObjectURL(url)}
function importMany(files){[...files].forEach(importFile)}

const GAME_REFERENCE={
 pets:{title:"Mechanika zwierząt",rows:[["Odblokowanie","Koszyk jaj pojawia się jako nagroda z misji od poziomu 75."],["Woda","Premia do siły."],["Światło","Premia do zręczności."],["Ziemia","Premia do inteligencji."],["Cień","Premia do wytrzymałości."],["Ogień","Premia do szczęścia."],["Bonus za kolekcję","Każde zebrane zwierzę daje +1% do przypisanego atrybutu."],["Bonus poziomu 100","Dodatkowe +0,5%."],["Bonus poziomu 150","Dodatkowe +0,75%."],["Bonus poziomu 200","Dodatkowe +1%."],["Karmienie","Maksymalnie 3 owoce dziennie na zwierzę."],["Maksymalny poziom","100; po pokonaniu wszystkich zwierząt w siedliskach limit wzrasta do 200."],["Cykl przewagi","Woda > Ogień > Ziemia > Światło > Cień > Woda."]]},
 dungeons:{title:"Mechanika lochów",rows:[["Świat Światła","Pierwszy klucz jest nagrodą za osiągnięcie poziomu 10."],["Wieża","100 pięter."],["Portal Demona","50 pięter."],["Pozostałe tryby","Świat Cienia, Twister, Ciągła Pętla Idoli i Loch Legendarny."],["Nagrody","Zależnie od lochu: złoto, zwykłe przedmioty i przedmioty epickie."]]},
 fortress:{title:"Mechanika fortecy",rows:[["Odblokowanie","Fortecę można zbudować od poziomu postaci 25."],["Zależność poziomów","Poziom pozostałych budynków nie może przekraczać poziomu Fortecy."],["Kopalnia klejnotów","Możliwa do zbudowania po podniesieniu Fortecy do poziomu 3."],["Czarna klejnoty","Szansa na czarny klejnot wymaga co najmniej jednego członka gildii z Salą Rycerzy na poziomie 15."],["Klejnoty legendarne","Szansa zależy m.in. od posiadania przedmiotu legendarnego w albumie."]]},
 underworld:{title:"Mechanika podziemi",rows:[["Źródło danych","Poziomy budynków, dusze, ekstraktor, kopalnia złota i maszyna czasu są wyświetlane z importu, jeśli występują."],["Ograniczenie","Nie wyliczamy kosztów ulepszeń bez potwierdzonych poziomów i tabel kosztów."]]},
 blacksmith:{title:"Kuźnia i ulepszanie",rows:[["Odblokowanie","Poziom postaci 90."],["Rozbijanie","Do 5 przedmiotów dziennie; broń liczy się jako 2."],["Ulepszanie przedmiotu","Każdy przedmiot można ulepszyć maksymalnie 20 razy."],["Zmiana runy","Koszt opisany w poradniku: 20 grzybków."],["Zmiana wyglądu","Koszt opisany w poradniku: 10 grzybków."]]},
 tasks:{title:"Karczma i toaleta",rows:[["Toaleta","Klucz może wypaść z misji od poziomu 100."],["Mana — przedmiot epicki","50 punktów."],["Mana — klejnot","30 punktów."],["Mana — przedmiot zwykły","25 punktów."],["Mana — mikstura lub klucz","10 punktów."],["Maksymalna aura","66 poziomów."]]},
 economy:{title:"Sklepy i ekonomia",rows:[["Sklep z bronią","Oferta odświeża się codziennie o północy."],["Sklep magiczny","Mikstury atrybutów występują w wariantach +10%, +15% i +25%."],["Ważne","Ceny i dostępność mogą zależeć od poziomu postaci i aktualizacji gry."]]}
};
function gameReferencePanel(tab){
 const item=GAME_REFERENCE[tab];if(!item)return "";
 return '<div class="detail-block game-reference"><div class="eyebrow">BAZA WIEDZY · SFPORADNIK</div><h4>'+esc(item.title)+'</h4><div class="table-wrap"><table class="guild-table"><thead><tr><th>Temat</th><th>Potwierdzona informacja</th></tr></thead><tbody>'+item.rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join("")+'</tbody></table></div><p class="muted">Dane referencyjne poradnika; przed kalkulacją należy uwzględnić wersję gry i dostępne dane postaci.</p></div>';
}
let activeWorldTab="pets";
const LEDGER_STORE="sf_intelligence_resource_ledger_v1";
function activeCharacter(id){return characters.find(c=>c.id===id)||characters.find(c=>c.id===selectedId)||characters[0]||null}
function selectOptions(id){const el=$(id);if(!el)return;const old=el.value;el.innerHTML=characters.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' · '+esc(c.world)+'</option>').join("")||'<option value="">Brak postaci</option>';if(characters.some(c=>c.id===old))el.value=old;else if(characters.some(c=>c.id===selectedId))el.value=selectedId}
function dataBox(title,value){const empty=value===null||value===undefined||(Array.isArray(value)&&!value.length)||(typeof value==="object"&&!Array.isArray(value)&&!Object.keys(value).length);return '<details class="world-data-card" open><summary>'+esc(title)+' <span>'+(empty?'brak danych':Array.isArray(value)?value.length+' elementów':typeof value==='object'?Object.keys(value).length+' pól':'wartość')+'</span></summary><pre>'+esc(JSON.stringify(empty?'Brak danych w ostatnim eksporcie':value,null,2))+'</pre></details>'}
function renderWorld(){selectOptions("#world-character");const c=activeCharacter($("#world-character")?.value),root=$("#world-content");if(!root)return;const raw=c?.sftoolsRaw||{},maps={pets:["Zwierzęta",first(c?.pets,read(raw,"units"))],bestiary:["Dane bestiariusza / potworów",first(read(raw,"bestiary","monsters"),read(c?.dungeons,"bestiary"),null)],dungeons:["Lochy",first(c?.dungeons,read(raw,"dungeons"))],blacksmith:["Kuźnia",first(read(raw,"blacksmith","smithy"),null)],economy:["Ekonomia", {resources:c?.resources,potions:c?.potions,mount:c?.mount}],fortress:["Forteca",first(c?.fortress,read(raw,"fortress"),read(raw,"resources"))],underworld:["Podziemia",first(read(raw,"underworld"),read(raw,"status"),read(raw,"deeds"))],raids:["Rajdy i aktywności gildii",first(read(c?.guildData,"save","raids"),read(raw,"raids","groupMetadata"),c?.guildData)],scrapbook:["Album i naklejki",first(c?.scrapbook,read(raw,"scrapbook"),read(raw,"scrapbook_legendary"))],achievements:["Osiągnięcia i kamienie milowe",{achievements:c?.achievements,deeds:read(raw,"deeds"),deedProgress:read(raw,"deedProgress")}],history:["Historia postaci",{imports:c?.history||[],equipment:c?.equipmentHistory||[]}],tasks:["Zadania, kalendarz i przygoda",{dailyTasks:c?.dailyTasks,dailyTasksRewards:c?.dailyTasksRewards,calendar:c?.calendar,adventure:c?.adventure,toilet:read(raw,"toilet"),dice:read(raw,"dice")}]};const item=maps[activeWorldTab]||maps.pets;$("#world-source").textContent=c?c.name+" · "+c.world:"Brak postaci";const extra=activeWorldTab==="fortress"?dataBox("Zasoby",c?.resources):activeWorldTab==="underworld"?dataBox("Postęp lochów",c?.dungeons):"";root.innerHTML=(c?'<h4>'+esc(item[0])+'</h4>'+dataBox(item[0],item[1])+extra:'<div class="notice">Najpierw zaimportuj postać.</div>')+gameReferencePanel(activeWorldTab);document.querySelectorAll("[data-world]").forEach(b=>b.classList.toggle("active",b.dataset.world===activeWorldTab))}
function renderDungeons(){selectOptions("#dungeon-character");const c=activeCharacter($("#dungeon-character")?.value),box=$("#dungeon-hero-stats"),progress=$("#dungeon-progress");if(box)box.innerHTML=c?'<div class="mini-stats"><span>Poziom <b>'+fmt(c.level)+'</b></span><span>Pancerz <b>'+fmt(c.armor)+'</b></span><span>Honor <b>'+fmt(c.honor)+'</b></span></div><div class="attribute-grid">'+["strength","dexterity","intelligence","constitution","luck"].map(k=>'<div><small>'+k+'</small><strong>'+fmt(c.attributes?.[k])+'</strong></div>').join("")+'</div>':'Zaimportuj postać.';if(progress)progress.innerHTML=c?dataBox("Zaimportowane dane lochów",c.dungeons):"Brak danych"}
function runEncounter(){const c=activeCharacter($("#dungeon-character")?.value),out=$("#dungeon-result");if(!c){out.textContent="Najpierw zaimportuj postać.";return}const attrs=["strength","dexterity","intelligence","constitution","luck"],enemy=Object.fromEntries(attrs.map(k=>[k,num($("#enemy-"+k)?.value)||0])),hs=attrs.reduce((s,k)=>s+(num(c.attributes?.[k])||0),0),es=attrs.reduce((s,k)=>s+enemy[k],0),level=num($("#enemy-level")?.value)||0,armor=num($("#enemy-armor")?.value)||0,delta=hs-es;out.innerHTML='<h4>Porównanie parametrów</h4><div class="table-wrap"><table class="guild-table"><thead><tr><th>Parametr</th><th>Bohater</th><th>Przeciwnik</th><th>Różnica</th></tr></thead><tbody><tr><td>Poziom</td><td>'+(c.level??"—")+'</td><td>'+level+'</td><td>'+((c.level??0)-level)+'</td></tr><tr><td>Suma atrybutów</td><td>'+hs+'</td><td>'+es+'</td><td>'+delta+'</td></tr><tr><td>Pancerz</td><td>'+(c.armor??"—")+'</td><td>'+armor+'</td><td>'+((c.armor||0)-armor)+'</td></tr></tbody></table></div><p class="muted">Zestawienie parametrów, nie prognoza zwycięstwa.</p>'}
function renderOptimizer(){selectOptions("#optimizer-character");const c=activeCharacter($("#optimizer-character")?.value),box=$("#build-analysis");if(!box)return;if(!c){box.textContent="Zaimportuj postać.";return}const vals=["strength","dexterity","intelligence","constitution","luck"].map(k=>({name:k,value:num(c.attributes?.[k])})).filter(x=>x.value!==null).sort((a,b)=>b.value-a.value);box.textContent=vals.length?"Najwyższy zapisany atrybut: "+vals[0].name+" ("+vals[0].value+"). Rekomendacje klasowe wymagają potwierdzonych wag.":"Brak rozpoznanych atrybutów."}
function runOptimizer(){const c=activeCharacter($("#optimizer-character")?.value),slot=$("#optimizer-slot")?.value,priority=$("#optimizer-priority")?.value,out=$("#optimizer-result");if(!c){out.textContent="Zaimportuj postać.";return}const weights=priority==="balanced"?{strength:1,dexterity:1,intelligence:1,constitution:1,luck:1}:{[priority]:1},candidates=items.filter(x=>x.slot===slot).map(item=>({item,score:Object.entries(weights).reduce((s,[k,w])=>s+(num(item.stats?.[k])||0)*w,0)})).sort((a,b)=>b.score-a.score),current=equippedItem(c,slot),cs=current?Object.entries(weights).reduce((s,[k,w])=>s+(num(current.stats?.[k])||0)*w,0):0;out.innerHTML=candidates.length?'<p>Najlepszy wpisany kandydat: <b>'+esc(candidates[0].item.name)+'</b> · wynik '+candidates[0].score+'. Obecny: '+esc(current?.name||"brak")+' · wynik '+cs+'.</p><div class="candidate-list">'+candidates.slice(0,8).map(x=>'<div class="candidate-row"><b>'+esc(x.item.name)+'</b><span>'+x.score+'</span></div>').join("")+'</div><p class="muted">Ranking to suma statystyk z wybranymi wagami, nie model DPS.</p>':'Brak przedmiotów tego slotu w bazie.'}
function loadLedger(){try{return JSON.parse(localStorage.getItem(LEDGER_STORE)||"[]")}catch{return[]}}
function renderEconomy(){const c=activeCharacter(),r=$("#economy-resources"),l=$("#ledger-list");if(r)r.innerHTML=c?dataBox("Zasoby z eksportu",c.resources):"Brak profilu.";if(l){const a=loadLedger();l.innerHTML=a.length?a.map((x,i)=>'<div class="candidate-row"><b>'+esc(x.name)+'</b><span>'+fmt(x.value)+'</span><button class="text-button" data-ledger-delete="'+i+'">Usuń</button></div>').join(""):"Brak zapisów."}}
function calculateEconomy(){const cost=num($("#eco-cost")?.value)||0,value=num($("#eco-value")?.value)||0,days=Math.max(1,num($("#eco-days")?.value)||1),profit=value-cost,roi=cost?profit/cost*100:null;$("#economy-result").innerHTML='<div class="mini-stats"><span>Koszt <b>'+cost+'</b></span><span>Wartość <b>'+value+'</b></span><span>Wynik <b>'+profit+'</b></span><span>ROI <b>'+(roi===null?"—":roi.toFixed(2)+"%")+'</b></span></div><p>Zmiana na dzień: '+(profit/days).toFixed(2)+'. Wyliczenie dotyczy tylko wpisanych wartości.</p>'}
let assistantMessages=[],assistantBusy=false,assistantAutoAnalyzed=new Set();
function assistantSafeData(value,depth=0){
 if(depth>2)return undefined;if(value==null)return value;
 if(Array.isArray(value))return value.slice(0,18).map(v=>assistantSafeData(v,depth+1));
 if(typeof value==="object"){const out={};for(const [k,v] of Object.entries(value)){if(/token|secret|password|cookie|session|authorization|email|identifier|webshopid|save|raw|history/i.test(k))continue;if(typeof v!=="function")out[k]=assistantSafeData(v,depth+1)}return out}
 if(typeof value==="string")return value.slice(0,180);
 if(typeof value==="number"||typeof value==="boolean")return value;
 return undefined;
}
function assistantCharacterPayload(c){
 if(!c)return {};
 const attributes={};for(const k of ["strength","dexterity","intelligence","constitution","luck"])attributes[k]=num(c.attributes?.[k]);
 const equipment={};for(const [slot] of EQUIPMENT_SLOTS){const item=equippedItem(c,slot);equipment[slot]=item?{name:item.name,rarity:item.rarity,stats:assistantSafeData(item.stats||{})}:null}
 return {name:String(c.name||"Nieznana postać").slice(0,80),world:String(c.world||"").slice(0,60),className:String(c.className||"").slice(0,60),level:num(c.level),honor:num(c.honor),rank:num(c.rank),armor:num(c.armor),attributes,equipment,inventory:(Array.isArray(c.inventoryItems)?c.inventoryItems:[]).slice(0,30).map(x=>({name:x.name,position:x.position,rarity:x.rarity,itemLevel:num(x.itemLevel),stats:assistantSafeData(x.stats||{})})),dungeons:assistantSafeData(c.dungeons||{}),pets:assistantSafeData(c.pets||{}),fortress:assistantSafeData(c.fortress||{}),resources:assistantSafeData(c.resources||{}),potions:assistantSafeData(c.potions||{}),runes:assistantSafeData(c.runes||{}),guild:{name:String(c.guild||"").slice(0,80),data:assistantSafeData(c.guildData||{})}};
}
function assistantKnowledge(question){
 const q=String(question||"").toLocaleLowerCase("pl"),rows=[];
 for(const [key,section] of Object.entries(GAME_REFERENCE||{})){for(const [topic,fact] of section.rows||[]){const searchable=(key+" "+section.title+" "+topic+" "+fact).toLocaleLowerCase("pl");if(!q||q.split(/\s+/).some(word=>word.length>3&&searchable.includes(word)))rows.push({section:section.title,topic,fact})}}
 return rows.slice(0,24);
}
function renderAssistantChat(){
 const root=$("#assistant-chat-messages");if(!root)return;root.replaceChildren();
 if(!assistantMessages.length){const welcome=document.createElement("div");welcome.className="assistant-welcome";welcome.innerHTML='<span class="assistant-orb">✦</span><b>Witaj w centrum strategii</b><p>Zapytaj o rozwój bohatera, ekwipunek, lochy lub priorytety. Asystent wykorzysta bezpieczne podsumowanie wybranej postaci i dostępne wpisy bazy wiedzy.</p>';root.appendChild(welcome)}
 for(const item of assistantMessages){const row=document.createElement("article");row.className="assistant-message "+(item.role==="user"?"user":"bot");const label=document.createElement("small");label.textContent=item.role==="user"?"TY":"S&F AI";const body=document.createElement("p");body.textContent=item.content;row.append(label,body);root.appendChild(row)}
 if(assistantBusy){const row=document.createElement("article");row.className="assistant-message bot pending";row.textContent="Analizuję dane i przygotowuję odpowiedź…";root.appendChild(row)}
 root.scrollTop=root.scrollHeight;const send=$("#assistant-send");if(send)send.disabled=assistantBusy;const input=$("#assistant-question");if(input)input.disabled=assistantBusy;
}
async function askAssistant(question){
 const textValue=String(question||"").trim();if(!textValue||assistantBusy)return;
 const c=activeCharacter($("#assistant-character")?.value||selectedId);assistantMessages.push({role:"user",content:textValue});assistantBusy=true;renderAssistantChat();
 const status=$("#assistant-status");if(status)status.textContent=c?"Kontekst: "+c.name+" · wysyłane jest tylko oczyszczone podsumowanie.":"Brak postaci — odpowiedź na podstawie dostępnej bazy wiedzy.";
 const input=$("#assistant-question");if(input)input.value="";
 try{const response=await fetch("./api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:textValue,character:assistantCharacterPayload(c),knowledge:assistantKnowledge(textValue)})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"Asystent chwilowo nie odpowiada.");assistantMessages.push({role:"assistant",content:String(data.answer||"Model nie zwrócił odpowiedzi.")})}
 catch(error){assistantMessages.push({role:"assistant",content:"Nie udało się uzyskać odpowiedzi: "+(error instanceof Error?error.message:String(error))})}
 finally{assistantBusy=false;renderAssistantChat()}
}
function renderAssistant(){
 const root=$("#assistant-insights");if(root){const c=activeCharacter(),a=[];if(!c)a.push(["Dodaj postać","Zaimportuj JSON z SFTools, aby otrzymać analizę konkretnego bohatera."]);else{if(c.level==null)a.push(["Brak poziomu","Wykonaj nowy eksport postaci."]);if(c.honor==null)a.push(["Brak honoru","Odśwież eksport, jeśli chcesz uwzględnić ranking i honor."]);if(!Object.values(c.attributes||{}).some(v=>num(v)!==null))a.push(["Brak atrybutów","Sprawdź, czy eksport zawiera dane saveVersion 2."]);const empty=EQUIPMENT_SLOTS.filter(([s])=>!equippedItem(c,s));if(empty.length)a.push(["Niepełny ekwipunek","Brak danych: "+empty.map(x=>x[1]).join(", ")]);if(!c.guildData)a.push(["Brak danych gildii","Analiza gildii będzie ograniczona do danych dostępnych w profilu."]);if(!a.length)a.push(["Profil wygląda kompletnie","Można przejść do rekomendacji rozwoju."])}root.innerHTML=a.map((x,i)=>'<article class="insight-card"><b>0'+(i+1)+' · '+esc(x[0])+'</b><p>'+esc(x[1])+'</p></article>').join("")}
 const select=$("#assistant-character");if(select){const old=select.value;select.innerHTML=characters.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' · '+esc(c.world)+'</option>').join("")||'<option value="">Brak zapisanej postaci</option>';if(characters.some(c=>c.id===old))select.value=old;else if(characters.some(c=>c.id===selectedId))select.value=selectedId}
 renderAssistantChat();const c=activeCharacter(select?.value||selectedId),autoKey=c?c.id+":"+(c.updatedAt||"import"):"";
 if(c&&autoKey&&!assistantAutoAnalyzed.has(autoKey)&&!assistantBusy){assistantAutoAnalyzed.add(autoKey);askAssistant("Przeanalizuj moją postać i wskaż 3 najważniejsze, konkretne priorytety dalszego rozwoju. Oddziel potwierdzone fakty od rekomendacji i nie zgaduj mechanik gry.")}
}
function renderAdvanced(n){if(n==="dungeons")renderDungeons();if(n==="optimizer")renderOptimizer();if(n==="economy")renderEconomy();if(n==="assistant")renderAssistant();if(n==="world")renderWorld()}


function renderEngineBridge(){
 const select=$("#engine-character"),button=$("#send-engine-simulator"),status=$("#engine-bridge-status");
 if(!select||!button)return;
 const eligible=characters.filter(c=>c.sftoolsRaw&&Array.isArray(c.sftoolsRaw.save)&&c.sftoolsRaw.prefix);
 const current=eligible.find(c=>c.id===selectedId)||eligible[0];
 select.innerHTML=eligible.length?eligible.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' · '+esc(c.world)+'</option>').join(""):'<option value="">Brak profilu z surowym eksportem SFTools</option>';
 if(current)select.value=current.id;
 button.disabled=!eligible.length;
 const teamA=$("#engine-guild-a"),teamB=$("#engine-guild-b");
 const options=eligible.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' · '+esc(c.guild||c.world)+'</option>').join("");
 if(teamA&&teamB){teamA.innerHTML=options;teamB.innerHTML=options;
  const guilds=[...new Set(eligible.map(c=>c.guild).filter(Boolean))];
  if(guilds.length>=2){for(const c of eligible){if(c.guild===guilds[0])teamA.options[[...teamA.options].findIndex(o=>o.value===c.id)].selected=true;if(c.guild===guilds[1])teamB.options[[...teamB.options].findIndex(o=>o.value===c.id)].selected=true}}
  else if(eligible.length>=2){teamA.options[0].selected=true;teamB.options[1].selected=true}
 }
 if(status)status.textContent=eligible.length?"Możesz przekazać bezpiecznie oczyszczony eksport do symulatorów.":"Zaimportuj plik Export JSON z SFTools, aby uruchomić most danych.";
}
function sendSelectedToSftoolsSimulator(){
 const select=$("#engine-character"),status=$("#engine-bridge-status");
 const character=characters.find(c=>c.id===select?.value);
 const raw=character?.sftoolsRaw;
 if(!raw||!Array.isArray(raw.save)||!raw.prefix){if(status)status.textContent="Wybrany profil nie zawiera kompletnego surowego eksportu SFTools.";return}
 const payload=sanitizeSftools(raw);
 const token=uid();
 const targetUrl=new URL("./sftools/simulator.html",location.href);
 targetUrl.searchParams.set("broadcast",token);
 const target=window.open(targetUrl.href,"_blank");
 if(!target){if(status)status.textContent="Przeglądarka zablokowała nowe okno. Zezwól na wyskakujące okna i spróbuj ponownie.";return}
 let finished=false,timer;
 const cleanup=()=>{window.removeEventListener("message",onMessage);if(timer)clearTimeout(timer)};
 const onMessage=event=>{
  if(event.origin!==location.origin||event.source!==target||event.data?.event!=="sftools-ready"||event.data.token!==token)return;
  target.postMessage({event:"sftools-data",token,data:payload},location.origin);
  finished=true;cleanup();
  if(status)status.textContent="Dane postaci "+character.name+" przekazano do symulatora SFTools.";
 };
 window.addEventListener("message",onMessage);
 timer=setTimeout(()=>{cleanup();if(!finished&&status)status.textContent="Symulator nie odpowiedział w ciągu 20 sekund. Spróbuj ponownie."},20000);
 if(status)status.textContent="Oczekiwanie na uruchomienie symulatora…";
}

function sendSelectedToSftoolsGuilds(){
 const teamA=$("#engine-guild-a"),teamB=$("#engine-guild-b"),status=$("#engine-guild-status");
 const readTeam=select=>[...(select?.selectedOptions||[])].map(option=>characters.find(c=>c.id===option.value)).filter(c=>c?.sftoolsRaw&&Array.isArray(c.sftoolsRaw.save)&&c.sftoolsRaw.prefix).map(c=>sanitizeSftools(c.sftoolsRaw));
 const a=readTeam(teamA),b=readTeam(teamB);
 if(!a.length||!b.length){if(status)status.textContent="Wybierz co najmniej jedną postać w obu drużynach.";return}
 const token=uid(),url=new URL("./sftools/guilds.html",location.href);url.searchParams.set("broadcast",token);
 const target=window.open(url.href,"_blank");
 if(!target){if(status)status.textContent="Przeglądarka zablokowała nowe okno. Zezwól na wyskakujące okna.";return}
 let finished=false,timer;
 const cleanup=()=>{window.removeEventListener("message",onMessage);if(timer)clearTimeout(timer)};
 const onMessage=event=>{
  if(event.origin!==location.origin||event.source!==target||event.data?.event!=="sftools-ready"||event.data.token!==token)return;
  target.postMessage({event:"sftools-data",token,data:[a,b]},location.origin);finished=true;cleanup();
  if(status)status.textContent="Przekazano "+a.length+" postaci do drużyny A i "+b.length+" do drużyny B.";
 };
 window.addEventListener("message",onMessage);
 timer=setTimeout(()=>{cleanup();if(!finished&&status)status.textContent="Symulator gildii nie odpowiedział. Spróbuj ponownie."},20000);
 if(status)status.textContent="Oczekiwanie na symulator gildii…";
}
async function sendSelectedToSftoolsDungeons(){
 const select=$("#engine-character"),status=$("#engine-dungeon-status"),fallback=$("#dungeon-transfer-fallback");
 const character=characters.find(c=>c.id===select?.value),raw=character?.sftoolsRaw;
 if(!raw||!Array.isArray(raw.save)||!raw.prefix){if(status)status.textContent="Wybrany profil nie zawiera surowego eksportu SFTools.";return}
 const payload=JSON.stringify(sanitizeSftools(raw));
 const target=window.open("./sftools/dungeons.html","_blank");
 if(!target){if(status)status.textContent="Przeglądarka zablokowała nowe okno. Zezwól na wyskakujące okna.";return}
 try{
  if(!navigator.clipboard?.writeText)throw new Error("Clipboard API unavailable");
  await navigator.clipboard.writeText(payload);
  if(fallback){fallback.hidden=true;fallback.value=""}
  if(status)status.textContent="Skopiowano dane "+character.name+". W zakładce Lochy wklej je do pola importu (Ctrl+V lub Wklej).";
 }catch{
  if(fallback){fallback.hidden=false;fallback.value=payload;fallback.focus();fallback.select()}
  if(status)status.textContent="Nie udało się skopiować automatycznie. Skopiuj zaznaczony tekst poniżej i wklej go w zakładce Lochy.";
 }
}

document.addEventListener("change",e=>{if(e.target.id==="equipment-character"){const c=characters.find(x=>x.id===e.target.value);if(c)selectedId=c.id;renderItems()}if(e.target.id==="compare-item-a"||e.target.id==="compare-item-b"){} });
document.addEventListener("input",e=>{if(e.target.id==="item-search"){itemSearch=e.target.value;renderItems();const f=$("#item-search");if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}if(e.target.id==="character-search"){characterSearch=e.target.value;render();const field=$("#character-search");if(field){field.focus();field.setSelectionRange(field.value.length,field.value.length)}}if(e.target.id==="sftools-payload")previewSftoolsPayload();if(e.target.id==="guild-search"){guildSearch=e.target.value;const pos=e.target.selectionStart;renderGuild();const f=$("#guild-search");if(f){f.focus();f.setSelectionRange(pos,pos)}}});
document.addEventListener("click",e=>{const nativeTest=e.target.closest("#analyze-engine-player,#test-pasted-player");if(nativeTest){e.preventDefault();const pasted=nativeTest.id==="test-pasted-player";const status=$("#engine-model-result");if(status)status.textContent=pasted?"Przygotowuję test wklejonego eksportu…":"Przygotowuję test zapisanego profilu…";try{analyzeSelectedWithNativePlayerModel(pasted)}catch(error){if(status)status.textContent="BŁĄD URUCHOMIENIA TESTU: "+(error instanceof Error?error.message:String(error))}return}const nav=e.target.closest("[data-view]");if(nav)pickView(nav.dataset.view);const go=e.target.closest("[data-goto]");if(go)pickView(go.dataset.goto);if(e.target.closest("#import-top,#hero-import,#empty-import,#characters-import"))openImport();const rem=e.target.closest("[data-remove]");if(rem){characters=characters.filter(c=>c.id!==rem.dataset.remove);if(selectedId===rem.dataset.remove)selectedId=characters[0]?.id||null;save()}const sel=e.target.closest("[data-select]");if(sel){selectedId=sel.dataset.select;render()}if(e.target.closest("#delete-selected")){characters=characters.filter(c=>c.id!==selectedId);selectedId=characters[0]?.id||null;save()}if(e.target.closest("#sync-top")){pickView("characters");openImport()}if(e.target.closest("#export-characters"))exportAll();if(e.target.closest("#add-item"))openItemEditor();if(e.target.closest("#close-item-editor"))closeItemEditor();if(e.target.closest("#save-new-item"))saveNewItem();const eq=e.target.closest("[data-equip]");if(eq)equipItem(eq.dataset.equip);const uneq=e.target.closest("[data-unequip]");if(uneq)unequipItem(uneq.dataset.unequip);const delItem=e.target.closest("[data-delete-item]");if(delItem&&confirm("Usunąć ten przedmiot z bazy?")){items=items.filter(x=>x.id!==delItem.dataset.deleteItem);characters.forEach(c=>{if(c.loadout)Object.keys(c.loadout).forEach(k=>{if(c.loadout[k]===delItem.dataset.deleteItem)delete c.loadout[k]})});saveItems();save()}if(e.target.closest("#compare-items"))compareItems();if(e.target.closest("#edit-selected"))openProfileEditor();if(e.target.closest("#close-profile-editor"))closeProfileEditor();if(e.target.closest("#save-profile-editor"))saveProfileEditor();if(e.target.closest("#import-sftools"))openSftoolsImport();if(e.target.closest("#close-sftools-import"))closeSftoolsImport();if(e.target.closest("#confirm-sftools-import")){if(importText($("#sftools-payload").value))closeSftoolsImport();}if(e.target.closest("#import-batch")){$("#json-file").multiple=true;$("#json-file").click()}});
$("#json-file").addEventListener("change",e=>{const files=[...e.target.files];if(files.length>1)importMany(files);else importFile(files[0]);e.target.value=""});
$("#compare").addEventListener("click",()=>{const a=Number($("#item-a-stat").value)+Number($("#item-a-con").value),b=Number($("#item-b-stat").value)+Number($("#item-b-con").value),d=b-a;$("#compare-result").innerHTML='<b>'+esc($("#item-b-name").value||"Przedmiot B")+'</b> ma łączną wpisaną wartość '+b+'. Różnica względem przedmiotu A: <strong style="color:'+(d>=0?"#73c7a0":"#e58b82")+'">'+(d>=0?"+":"")+d+'</strong>.<br><small>To proste porównanie pól liczbowych, a nie pełny model skuteczności przedmiotu.</small>'});
addEnhancements();render();renderItems();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

document.addEventListener("submit",e=>{if(e.target.id==="assistant-form"){e.preventDefault();askAssistant($("#assistant-question")?.value||"")}});document.addEventListener("change",e=>{if(e.target.id==="assistant-character"){selectedId=e.target.value;assistantMessages=[];renderAssistant()}if(e.target.id==="world-character")renderWorld();if(e.target.id==="dungeon-character")renderDungeons();if(e.target.id==="optimizer-character")renderOptimizer()});
document.addEventListener("click",e=>{if(e.target.closest("#send-engine-simulator"))sendSelectedToSftoolsSimulator();if(e.target.closest("#send-engine-guilds"))sendSelectedToSftoolsGuilds();if(e.target.closest("#send-engine-dungeons"))sendSelectedToSftoolsDungeons();const w=e.target.closest("[data-world]");if(w){activeWorldTab=w.dataset.world;renderWorld()}if(e.target.closest("#compare-encounter"))runEncounter();if(e.target.closest("#run-optimizer"))runOptimizer();if(e.target.closest("#calculate-economy"))calculateEconomy();if(e.target.closest("#refresh-insights")){const c=activeCharacter($("#assistant-character")?.value||selectedId);if(c)assistantAutoAnalyzed.delete(c.id+":"+(c.updatedAt||"import"));renderAssistant()}if(e.target.closest("[data-assistant-prompt]"))askAssistant(e.target.closest("[data-assistant-prompt]").dataset.assistantPrompt);if(e.target.closest("#assistant-clear")){assistantMessages=[];renderAssistantChat()}if(e.target.closest("#save-ledger")){const name=$("#ledger-name")?.value.trim(),value=num($("#ledger-value")?.value);if(!name||value===null){alert("Podaj nazwę i wartość.");return}const a=loadLedger();a.unshift({name,value,at:new Date().toISOString()});localStorage.setItem(LEDGER_STORE,JSON.stringify(a.slice(0,100)));renderEconomy()}const d=e.target.closest("[data-ledger-delete]");if(d){const a=loadLedger();a.splice(Number(d.dataset.ledgerDelete),1);localStorage.setItem(LEDGER_STORE,JSON.stringify(a));renderEconomy()}});


// Native SFTools PlayerModel bridge — runs inside the already loaded same-origin engine iframe.
async function analyzeSelectedWithNativePlayerModel(usePastedExport=false){
 const select=$("#engine-character"),status=$("#engine-model-result"),button=usePastedExport?$("#test-pasted-player"):$("#analyze-engine-player"),frame=$("#sftools-engine-frame");
 let raw=null,expectedName=null;
 if(usePastedExport){
  const parsed=parseImportJson($("#native-player-json")?.value);
  if(!parsed){if(status)status.textContent="Wklej poprawny eksport JSON.";return;}
  const players=extractPlayers(parsed);
  if(!players.length){if(status)status.textContent="Nie znaleziono postaci. Oczekuję eksportu zawierającego players[].";return;}
  const ownPlayers=players.filter(p=>read(p,"own")===1||read(p,"own")===true);
  const candidates=ownPlayers.length?ownPlayers:players;
  if(candidates.length!==1){if(status)status.textContent="Eksport zawiera "+candidates.length+" możliwych postaci. Do tego testu użyj eksportu jednej postaci własnej.";return;}
  raw=candidates[0];expectedName=String(read(raw,"name")||"");
 }else{
  const character=characters.find(c=>c.id===select?.value);
  if(!character?.sftoolsRaw){if(status)status.textContent="Wybrany profil nie zawiera surowego eksportu SFTools.";return}
  raw=character.sftoolsRaw;expectedName=character.name;
 }
 if(!frame){if(status)status.textContent="Nie znaleziono ramki silnika SFTools.";return}
 if(button)button.disabled=true;
 if(status)status.textContent="Uruchamiam natywny model SFTools…";
 try{
  const isEnginePage=()=>{try{const path=frame.contentWindow?.location?.pathname||"";return /\/sftools(?:\/index\.html|\/)?$/.test(path)}catch{return false}};
  if(!isEnginePage()){
   const loaded=new Promise((resolve,reject)=>{
    let settled=false;
    const finish=(error)=>{if(settled)return;settled=true;clearTimeout(timer);frame.removeEventListener("load",onLoad);error?reject(error):resolve()};
    const onLoad=()=>{if(isEnginePage())finish();};
    const timer=setTimeout(()=>{let path="niedostępna";try{path=frame.contentWindow?.location?.pathname||"pusta"}catch{}finish(new Error("Nie udało się otworzyć głównej strony SFTools (ścieżka: "+path+"). Odśwież aplikację i spróbuj ponownie."));},20000);
    frame.addEventListener("load",onLoad);
    frame.src=frame.dataset.src||"./sftools/index.html";
    if(isEnginePage())finish();
   });
   await loaded;
  }
  const bridge=frame.contentWindow?.SFIntelligenceBridge;
  if(!bridge||bridge.version!==1||typeof bridge.createPlayerModel!=="function"||typeof bridge.summarizePlayer!=="function")throw new Error("Most SFIntelligenceBridge nie jest dostępny. Odśwież aplikację i spróbuj ponownie.");
  const safeRaw=sanitizeSftools(raw);
  const model=bridge.createPlayerModel(safeRaw);
  const summary=bridge.summarizePlayer(model);
  if(!summary||summary.name!==expectedName)throw new Error("Model zwrócił niezgodną tożsamość postaci.");
  const host=normalize(raw,"test-player.json","native-model-test");
  const checks=[["Poziom",summary.level,host.level],["Honor",summary.honor,host.honor],["Ranking",summary.rank,host.rank],["Pancerz",summary.armor,host.armor],["Siła",summary.attributes.strength,host.attributes.strength],["Zręczność",summary.attributes.dexterity,host.attributes.dexterity],["Inteligencja",summary.attributes.intelligence,host.attributes.intelligence],["Wytrzymałość",summary.attributes.constitution,host.attributes.constitution],["Szczęście",summary.attributes.luck,host.attributes.luck]];
  const lines=["TEST NATYWNEGO PLAYERMODEL: OK","Postać: "+summary.name+" · "+summary.prefix,"Klasa ID: "+summary.classId+" | Pancerz: "+summary.armor,"","PORÓWNANIE Z DOTYCHCZASOWYM IMPORTEREM:",...checks.map(([label,nativeValue,hostValue])=>label+": SFTools="+nativeValue+" | importer="+(hostValue??"brak")+" | "+(nativeValue===hostValue?"ZGODNE":"RÓŻNICA")),"","Sloty przedmiotów: "+summary.equipmentSlots+" | Plecak: "+summary.backpackItems,"Lochy — światło: "+summary.dungeonProgress.light+", cień: "+summary.dungeonProgress.shadow+", klasa: "+summary.dungeonProgress.class+", wieża: "+summary.dungeonProgress.tower,"","Eksport przetestowano w pamięci. Nie zapisano go w profilu ani repozytorium. Pola poufne zostały pominięte przed przekazaniem do mostu."];
  if(status)status.textContent=lines.join("\n");
 }catch(error){if(status)status.textContent="TEST NIEUDANY: "+(error instanceof Error?error.message:String(error));}
 finally{if(button)button.disabled=false}
}
// Test buttons are handled by the shared delegated click listener above.
