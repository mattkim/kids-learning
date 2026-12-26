/* Original phonics renderer using CMUdict pronunciations; no official DISTAR font. */
(function (root) {
  'use strict';
  const rules = new Map();
  function add(graphemes, phones, type='plain', cost=0, mark='') {
    for(const letters of graphemes.split(' ')) {
      if(!rules.has(letters)) rules.set(letters,[]);
      rules.get(letters).push({letters,phones:phones?phones.split(' '):[],type,cost,mark});
    }
  }
  // Unambiguous, common sound-spelling correspondences.
  for(const [l,p] of Object.entries({b:'B',c:'K',d:'D',f:'F',g:'G',h:'HH',j:'JH',k:'K',l:'L',m:'M',n:'N',p:'P',r:'R',s:'S',t:'T',v:'V',w:'W',y:'Y',z:'Z'})) add(l,p);
  add('a','AE');add('e','EH');add('i','IH');add('o','AA');add('u','AH');
  for(const [l,p] of Object.entries({a:'EY',e:'IY',i:'AY',o:'OW',u:'Y UW',y:'AY'})) add(l,p,'long',1);
  for(const [l,p] of Object.entries({ch:'CH',sh:'SH',th:'TH',ng:'NG',ph:'F',ck:'K',qu:'K W',tch:'CH',dge:'JH',wh:'W'})) add(l,p,'joined');
  add('th','DH','joined',0);add('x','K S','plain');add('x','G Z','cue',2);
  for(const [l,p] of Object.entries({bb:'B',cc:'K',dd:'D',ff:'F',gg:'G',ll:'L',mm:'M',nn:'N',pp:'P',rr:'R',ss:'S',tt:'T',zz:'Z'})) add(l,p,'joined',0);
  add('kn','N','silent-first',0);add('wr','R','silent-first',0);add('gn','N','silent-first',2);add('mb','M','silent-last',1);add('mn','M','silent-last',2);
  add('gh','F','cue',2);add('gh','','silent',2);add('e','','silent',1);
  // Common vowel teams: put a macron on the vowel that has its own long sound.
  add('ai ay','EY','long-first',0);add('ee ea','IY','long-first',0);
  add('oa oe ow','OW','long-first',0);add('ie','AY','long-first',0);
  add('ue ui','Y UW','long-first',0);add('igh','AY','long-first',0);
  add('oo','UW','joined',0);add('oo','UH','cue',0);
  add('ew ue ui','UW','cue',0);add('au aw','AO','joined',0);add('au aw','AA','joined',1);
  add('ou ow','AW','joined',0);add('oi oy','OY','joined',0);
  add('ar','AA R','joined',0);add('or','AO R','joined',0);
  add('er ir ur','ER','joined',0);add('ar or','ER','cue',1);
  add('ear','IH R','joined',0);add('ear','ER','cue',1);add('are air ear','EH R','joined',0);
  add('ore oar our','AO R','joined',0);add('ire','AY R','joined',0);
  add('ure','Y UW R','joined',1);add('ure','UH R','joined',1);
  add('our','AW R','joined',0);add('oor','AO R','joined',0);
  // Useful spelling exceptions. A cue is explicit rather than a misleading macron.
  add('y','IY','cue',0);add('y','IH','cue',1);add('u','UW','cue',1);add('u','UH','cue',1);
  add('a','AA','cue',2);add('a','AO','cue',2);add('a','AH','cue',2);add('e','AH','cue',2);add('i','AH','cue',2);add('o','AH','cue',2);
  add('e','IH','cue',1);add('i','IY','cue',2);add('o','UW','cue',1);add('o','UH','cue',1);add('o','AO','cue',1);add('a','EH','cue',2);
  add('c','S','cue',0);add('g','JH','cue',0);add('s','Z','cue',0);add('s','ZH','cue',2);add('s','SH','cue',2);add('ch','K','cue',1);add('ch','SH','cue',2);
  add('ce','S','cue-silent-last',0);add('ge','JH','cue-silent-last',0);add('ti ci','SH','cue',1);add('si','ZH','cue',1);add('si','SH','cue',1);
  add('tion','SH AH N','cue',0);add('sion','ZH AH N','cue',0);add('sion','SH AH N','cue',0);
  add('ture','CH ER','cue',0);add('sure','ZH ER','cue',0);add('sure','SH ER','cue',0);
  add('ea','EH','cue',0);add('ea','EY','cue',1);add('ei eigh','EY','cue',0);add('ey','EY','cue',0);add('ey ie ei','IY','cue',0);
  add('ou','UW','cue',0);add('ou','AH','cue',0);add('ou','UH','cue',0);add('ou','OW','cue',1);add('ough','OW','cue',0);add('ough','UW','cue',0);add('ough','AO','cue',0);add('ough','AW','cue',0);add('ough','AH F','cue',0);add('ough','AO F','cue',0);
  add('au','AE','cue',1);add('ai','EH','cue',1);add('oa','AO','cue',1);add('oo','AH','cue',1);add('al','AO L','cue',1);add('all','AO L','cue',0);add('all','AA L','cue',1);add('alk','AO K','cue',0);add('alk','AA K','cue',1);
  add('ew','Y UW','cue',0);add('eu','Y UW','cue',1);add('eau','OW','cue',1);
  add('wa','W AA','cue',4);add('qu','K','cue',1);add('wh','HH','silent-first',0);add('rh','R','silent-last',1);
  add('ed','T','cue',0);add('ed','D','cue',0);add('ed','IH D','joined',1);add('ed','AH D','cue',1);
  add('le','AH L','cue',0);add('el','AH L','cue',0);add('en','AH N','cue',0);add('em','AH M','cue',0);
  add('st','S','silent-last',1);add('bt','T','silent-first',1);add('lf','F','silent-first',1);add('lm','M','silent-first',1);
  add('f','V','cue',2);add('t','CH','cue',2);add('d','JH','cue',2);add('n','NG','cue',1);
  add('es','IH Z','cue',1);add('es','AH Z','cue',1);
  add("'","","punct",0);add("-","","punct",0);
  // Some common exceptions cannot be represented faithfully by an isolated letter.
  add('one','W AH N','cue',0);add('once','W AH N S','cue',0);add('wo','UW','silent-first-cue',0);
  add('e','IY','long',1);add('a','EY','long',1);add('oo','AO','cue',2);
  add('oul','UH','cue-silent-last',0);add('ie','EH','silent-first',0);add('eo','IY','long-first',0);add('ough','AA F','cue',0);add('our','AW ER','joined',0);add('h','','silent',1);
  add('al','AE L','joined',1);add('ee','IH','cue',0);add('uy','AY','cue',0);add('eir','EH R','cue',0);add('eye','AY','cue',0);add('u','IH','cue',1);add('sl','L','silent-first',1);add('sw','S','silent-last',1);add('a','IH','cue',2);add('i','EH','cue',2);add('e','UH','cue',2);add('o','IH','cue',2);add('a','IH','cue',2);
  const labels={AA:'ah',AE:'ă',AH:'uh',AO:'aw',AW:'ow',AY:'ī',B:'b',CH:'ch',D:'d',DH:'th (voiced)',EH:'ĕ',ER:'er',EY:'ā',F:'f',G:'g',HH:'h',IH:'ĭ',IY:'ē',JH:'j',K:'k',L:'l',M:'m',N:'n',NG:'ng',OW:'ō',OY:'oy',P:'p',R:'r',S:'s',SH:'sh',T:'t',TH:'th',UH:'oo (book)',UW:'oo (moon)',V:'v',W:'w',Y:'y',Z:'z',ZH:'zh'};
  const example={AA:'hot',AE:'cat',AH:'cup / about',AO:'saw',AW:'cow',AY:'bike',EH:'bed',ER:'bird',EY:'cake',IH:'sit',IY:'see',OW:'go',OY:'boy',UH:'book',UW:'moon',DH:'this',TH:'thin',ZH:'vision'};
  const sound=p=>labels[p.replace(/[012]/g,'')]||p;
  function soundGuide(phones){return phones.map(sound).join(' · ')}
  function align(word,raw) {
    const ps=raw.map(x=>x.replace(/[012]/g,''));
    const memo=new Map();
    function search(i,j) {
      if(i===word.length&&j===ps.length)return {cost:0,parts:[]};
      if(i===word.length)return null;
      const key=i+':'+j;if(memo.has(key))return memo.get(key);
      let best=null;
      for(let end=Math.min(word.length,i+5);end>i;end--) {
        const list=rules.get(word.slice(i,end))||[];
        for(const r of list) {
          if(r.letters==='h'&&r.type==='silent'&&i!==0)continue;
          if(r.letters==='e'&&r.type==='silent'&&end!==word.length&&!['s','d'].includes(word.slice(end,end+1)))continue;
          if(r.type==='silent-first'&&['kn','wr'].includes(r.letters)&&i!==0&&word[i-1]!=='-')continue;
          if(!r.phones.every((p,k)=>ps[j+k]===p))continue;
          const tail=search(end,j+r.phones.length);if(!tail)continue;
          let cost=r.cost+tail.cost+0.025;
          // Avoid confusing spelling cues for unstressed schwa.
          let type=r.type;
          if(r.letters==='u'&&raw[j]==='AH0')type='cue';
          if(!best||cost<best.cost-1e-6)best={cost,parts:[{...r,type,raw:raw.slice(j,j+r.phones.length)},...tail.parts]};
        }
      }
      memo.set(key,best);return best;
    }
    return search(0,0);
  }
  function parseDictionary(data) {
    const map=new Map();
    for(const line of data.split(/\r?\n/)) {
      const fields=line.split(' #')[0].trim().split(/\s+/);if(fields.length<2||!fields[0])continue;
      const word=fields.shift().replace(/\(\d+\)$/,'');
      if(!map.has(word))map.set(word,[]);
      const variants=map.get(word);
      if(!variants.some(v=>v.join(' ').replace(/[012]/g,'')===fields.join(' ').replace(/[012]/g,'')))variants.push(fields);
    }
    return map;
  }
  const prefer={read:'R IY D',lead:'L IY D',live:'L IH V',wind:'W IH N D',tear:'T EH R',bow:'B OW',a:'EY',the:'DH IY',to:'T UW',and:'AE N D',for:'F AO R',of:'AH V',can:'K AE N',some:'S AH M',your:'Y AO R',our:'AW ER'};
  function orderVariants(word,variants) {
    const wanted=prefer[word];if(!wanted)return variants;
    return [...variants].sort((a,b)=>+(b.join(' ').replace(/[012]/g,'')===wanted)-+(a.join(' ').replace(/[012]/g,'')===wanted));
  }
  root.Phonics={align,parseDictionary,soundGuide,sound,example,orderVariants};
  if(typeof module!=='undefined')module.exports=root.Phonics;
})(typeof window==='undefined'?globalThis:window);
