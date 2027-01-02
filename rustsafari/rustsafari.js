(() => {
'use strict';
// Chrome en Edge voor 86 kennen replaceChildren niet.
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent='';this.append(...nodes);};
const modules = {};
modules['session'] = (() => {
const DEFAULTS = Object.freeze({ duration: 600, interval: 60, mode: 'timer', track: 'piano', volume: 30, sensitivity: 35, habitat:'savanna', movement:true,animalMix:'surprise' });

function loadSettings(storage) {
  let saved = {};
  try { saved = JSON.parse(storage?.getItem('rustsafari-settings') || '{}') || {}; } catch { /* Private browser storage may be unavailable. */ }
  const number = (key, min, max) => Number.isInteger(saved[key]) && saved[key] >= min && saved[key] <= max ? saved[key] : DEFAULTS[key];
  return {
    duration: Math.round(number('duration', 60, 7200) / 60) * 60, interval: number('interval', 10, 600),
    volume: number('volume', 0, 100), sensitivity: number('sensitivity', 5, 90),
    mode: ['timer', 'quiet'].includes(saved.mode) ? saved.mode : DEFAULTS.mode,
    track: ['piano', 'ambient', 'forest'].includes(saved.track) ? saved.track : DEFAULTS.track,
    habitat: ['savanna','ocean','dinos','forest','jungle','arctic','space'].includes(saved.habitat)?saved.habitat:'savanna',
    movement: typeof saved.movement==='boolean'?saved.movement:true,
    animalMix:['surprise','special','equal'].includes(saved.animalMix)?saved.animalMix:'surprise',
  };
}

class SafariSession {
  constructor({ duration = 600, interval = 60, mode = 'timer', capacity = 12 } = {}) {
    this.duration = duration;
    this.interval = interval;
    this.mode = mode;
    this.capacity = capacity;
    this.reset();
  }
  reset() { this.status = 'idle'; this.elapsed = 0; this.rewardTime = 0; this.animals = 0; }
  start() { if (this.status !== 'finished') this.status = 'running'; }
  pause() { if (this.status === 'running') this.status = 'paused'; }
  get remaining() { return Math.max(0, this.duration - this.elapsed); }
  get nextAnimalIn() { return Math.max(0, this.interval - this.rewardTime); }
  advance(seconds, quiet = true) {
    if (this.status !== 'running' || !Number.isFinite(seconds) || seconds <= 0) return;
    const active = Math.min(seconds, this.remaining);
    this.elapsed += active;
    if (this.mode === 'timer' || quiet) {
      this.rewardTime += active;
      const arrived = Math.floor((this.rewardTime + 1e-8) / this.interval);
      this.animals = Math.min(this.capacity, this.animals + arrived);
      this.rewardTime = Math.max(0, this.rewardTime - arrived * this.interval);
    }
    if (this.remaining <= 1e-8) { this.elapsed = this.duration; this.status = 'finished'; }
  }
}

class QuietGate {
  constructor(threshold = 35) { this.threshold = threshold; this.quiet = true; this.loudFor = 0; this.calmFor = 0; }
  update(level, seconds) {
    if (level > this.threshold) {
      this.loudFor += seconds; this.calmFor = 0;
      if (this.loudFor >= 2) this.quiet = false;
    } else {
      this.loudFor = 0; this.calmFor += seconds;
      if (this.calmFor >= 1.5) this.quiet = true;
    }
    return this.quiet;
  }
}

return { DEFAULTS, loadSettings, SafariSession, QuietGate };
})();
modules['audio'] = (() => {
class CalmAudio {
  constructor() { this.context = null; this.master = null; this.nodes = new Set(); this.timer = null; this.playing = false; this.volume = .3; this.track = 'piano'; this.operation = 0; }
  async init() {
    if (!this.context || this.context.state === 'closed') {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) throw new Error('Jouw browser ondersteunt deze muziek niet. Gebruik Chrome, Edge, Firefox of Safari.');
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.gain.value = this.volume * .24;
      this.master.connect(this.context.destination);
      const impulse = this.context.createBuffer(2, this.context.sampleRate * 3, this.context.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.8) * .25;
      }
      this.reverb = this.context.createConvolver();
      this.reverb.buffer = impulse;
      this.reverb.connect(this.master);
    }
    await this.context.resume();
  }
  setVolume(value) {
    this.volume = value;
    this.master?.gain.setTargetAtTime(value * .24, this.context.currentTime, .15);
  }
  note(frequency, time, duration = 4, loudness = .35, piano = true) {
    const ctx = this.context;
    for (const [index, amount] of (piano ? [[1, 1], [2, .22], [3, .07]] : [[1, 1], [1.003, .3]])) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency * index;
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(loudness * amount, time + (piano ? .025 : .9));
      envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
      oscillator.connect(envelope); envelope.connect(this.master); envelope.connect(this.reverb);
      oscillator.start(time); oscillator.stop(time + duration + .1);
      this.nodes.add(oscillator);
      oscillator.onended = () => { this.nodes.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
    }
  }
  async play(track = this.track) {
    this.stop();
    const operation = this.operation;
    await this.init();
    if (operation !== this.operation) return;
    this.track = track; this.playing = true; this.step = 0;
    if (track === 'forest') {
      const buffer = this.context.createBuffer(1, this.context.sampleRate * 6, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) { last = (last + .018 * (Math.random() * 2 - 1)) / 1.018; data[i] = last * 4; }
      const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = this.context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600;
      source.connect(filter); filter.connect(this.master); source.start(); this.nodes.add(source);
      source.onended = () => { source.disconnect(); filter.disconnect(); this.nodes.delete(source); };
    }
    this.schedule();
    this.timer = setInterval(() => this.schedule(), track === 'ambient' ? 5500 : 2400);
  }
  schedule() {
    if (!this.playing) return;
    // Een iPad legt het geluid stil bij slaap of een oproep. Wek het, en spaar intussen geen klanken op: die zouden daarna samen klinken.
    if (this.context.state !== 'running') { this.context.resume().catch(() => {}); return; }
    const time = this.context.currentTime + .06;
    const melody = [261.63, 329.63, 392, 329.63, 293.66, 392, 440, 392, 329.63, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63];
    const i = this.step++;
    if (this.track === 'piano') {
      this.note(melody[i % melody.length], time, 4.5, .32);
      if (i % 4 === 0) this.note([130.81, 110, 174.61, 146.83][Math.floor(i / 4) % 4], time, 6, .18);
    } else if (this.track === 'ambient') {
      const chord = [[130.81, 196, 261.63], [110, 164.81, 220], [174.61, 220, 261.63], [146.83, 196, 293.66]][i % 4];
      for (const [j, frequency] of chord.entries()) this.note(frequency, time + j * .12, 9, .13, false);
    } else if (i % 2 === 0) {
      this.note(1300 + (i % 5) * 180, time, .5, .025);
      this.note(1650 + (i % 3) * 150, time + .2, .35, .018);
    }
  }
  stop() {
    this.operation++;
    clearInterval(this.timer); this.timer = null; this.playing = false;
    for (const node of this.nodes) { try { node.stop(); } catch { /* Already ended. */ } }
    this.nodes.clear();
  }
  async dispose() { this.stop(); if (this.context && this.context.state !== 'closed') await this.context.close(); }
}

class RoomMicrophone {
  constructor({timeoutMs=20000}={}) { this.timeoutMs=timeoutMs; this.operation=0; this.state='off'; this.label=''; }
  cancel() {
    this.operation++;
    this.rejectPending?.(Object.assign(new Error('Microfoontest geannuleerd.'),{name:'AbortError'}));
    this.rejectPending=null;
  }
  async start() {
    if(this.available()) return;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microfoon niet beschikbaar. Kies de vrije timer of open deze pagina via https.');
    this.cancel();
    this.stream?.getTracks().forEach(track=>track.stop());
    this.source?.disconnect();
    const previousContext=this.context;
    if(previousContext&&previousContext.state!=='closed')previousContext.close().catch(()=>{});
    this.context=null;this.stream=null;this.analyser=null;
    const operation=this.operation;
    this.state='pending';
    let stream,timer,context=null,rejectCurrent;
    try {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if(!Context) throw new Error('Jouw browser ondersteunt deze geluidsmeter niet. Kies de vrije timer.');
      context=new Context(); this.context=context;
      // Unlock the audio engine during the click, before awaiting permission.
      const resumed=context.resume();
      const media=navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false }, video: false }).then(granted=>{
        if(operation!==this.operation) {
          granted.getTracks().forEach(track=>track.stop());
          throw Object.assign(new Error('Microfoontest geannuleerd.'),{name:'AbortError'});
        }
        stream=granted;
        return granted;
      });
      const cancelled=new Promise((resolve,reject)=>{this.rejectPending=rejectCurrent=reject;});
      const timeout=new Promise((resolve,reject)=>{timer=setTimeout(()=>{
        if(operation===this.operation)this.operation++;
        reject(Object.assign(new Error('Geen microfoontoegang ontvangen. Bevestig toegang in jouw browser of kies de vrije timer.'),{name:'TimeoutError'}));
      },this.timeoutMs);});
      stream=await Promise.race([Promise.all([media,resumed]).then(([granted])=>granted),cancelled,timeout]);
      if(operation!==this.operation) throw Object.assign(new Error('Microfoontest geannuleerd.'),{name:'AbortError'});
      this.stream = stream;
      this.source = context.createMediaStreamSource(stream);
      this.analyser = context.createAnalyser(); this.analyser.fftSize = 1024;
      this.source.connect(this.analyser);
      this.data = new Float32Array(this.analyser.fftSize);
      this.label=stream.getAudioTracks?.()[0]?.label||'Jouw microfoon';
      this.state='live';
    } catch (error) {
      if(operation===this.operation)this.operation++;
      stream?.getTracks().forEach(track => track.stop());
      if(context?.state!=='closed')await context?.close();
      if(this.context===context){this.context=null;this.stream=null;this.analyser=null;this.state='off';}
      if(error.name==='AbortError'||error.name==='TimeoutError')throw error;
      const messages={
        NotAllowedError:'Geen microfoontoegang. Geef toegang in jouw browser of kies de vrije timer.',
        NotFoundError:'Geen microfoon gevonden. Sluit een microfoon aan of kies de vrije timer.',
        NotReadableError:'De microfoon is bezet of niet bereikbaar. Sluit andere apps met microfoontoegang en probeer opnieuw.'
      };
      // Enkel onze eigen fouten tonen: die van de browser zijn in het Engels.
      throw new Error(messages[error.name]||(error.name==='Error'&&error.message)||'De microfoon werkt niet. Controleer jouw microfoon of kies de vrije timer.');
    } finally {
      clearTimeout(timer);
      if(this.rejectPending===rejectCurrent)this.rejectPending=null;
    }
  }
  level() {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.data);
    const rms = Math.sqrt(this.data.reduce((sum, sample) => sum + sample * sample, 0) / this.data.length);
    return Math.max(0, Math.min(100, (20 * Math.log10(Math.max(rms, .00001)) + 70) * 1.65));
  }
  available() { return Boolean(this.stream?.getAudioTracks().some(track => track.readyState === 'live') && this.context?.state === 'running'); }
  async stop() {
    this.cancel();
    this.stream?.getTracks().forEach(track => track.stop());
    this.source?.disconnect(); this.stream = null; this.analyser = null;
    const context=this.context; this.context=null; this.state='off';
    if (context && context.state !== 'closed') await context.close();
  }
}

return { CalmAudio, RoomMicrophone };
})();
modules['animal-catalog'] = (() => {
const C='common',U='uncommon',R='rare';
const BASE_RARITIES={
  savanna:[C,C,C,R,R,C,U,C,C,C,C,C],
  ocean:[C,C,U,C,U,C,U,R],
  dinos:[R,C,C,R,C,C,U,U],
  forest:[C,C,C,C,C,R,C,U],
  jungle:[R,U,R,C,C,C,U,C],
  arctic:[R,C,C,U,C,C,R,U],
  space:[C,C,C,C,U,U,U,R]
};

const EXTRA={
  savanna:[
    ['Nijlpaard','hippo','walk',.45,24,U],['Jachtluipaard','cheetah','walk',1.5,21,U],['Luipaard','leopard','walk',1,21,R],['Hyena','hyena','walk',1,19,U],
    ['Afrikaanse wilde hond','wild-dog','walk',1.15,19,R],['Aardvarken','aardvark','walk',.45,16,U],['Secretarisvogel','secretary-bird','walk',.85,19,U],['Gier','vulture','fly',.85,21,U],
    ['Gnoe','wildebeest','walk',.9,21,C],['Impala','impala','walk',1.25,18,C],['Parelhoen','guinea-fowl','walk',.7,13,C],['Groene meerkat','vervet','walk',.9,16,U]
  ],
  ocean:[
    ['Krab','crab','crawl',.45,13,C],['Kreeft','lobster','crawl',.35,17,C],['Zeester','starfish','crawl',.12,13,C],['Zee-egel','urchin','crawl',.1,11,C],
    ['Garnaal','shrimp','swim',.7,12,C],['Kogelvis','pufferfish','swim',.6,14,C],['Papegaaivis','parrotfish','swim',1,17,C],['Koraalduivel','lionfish','swim',.6,17,C],
    ['Pijlstaartrog','stingray','swim',.7,23,U],['Inktvis','squid','swim',.9,20,U],['Murene','moray','swim',.45,22,U],['Gewone zeehond','harbor-seal','swim',.9,22,U],
    ['Nautilus','nautilus','pulse',.3,16,U],['Hamerhaai','hammerhead','swim',1.2,26,R],['Walvishaai','whale-shark','swim',.75,29,R],['Bultrug','humpback','swim',.6,30,R]
  ],
  dinos:[
    ['Iguanodon','iguanodon','walk',.7,22,C],['Allosaurus','allosaurus','walk',.95,24,U],['Diplodocus','diplodocus','walk',.45,28,C],['Spinosaurus','spinosaurus','walk',.65,26,U],
    ['Corythosaurus','corythosaurus','walk',.8,22,C],['Pachycephalosaurus','pachy','walk',.9,19,U],['Gallimimus','gallimimus','walk',1.3,21,C],['Compsognathus','compy','walk',1.2,13,C],
    ['Kentrosaurus','kentrosaurus','walk',.6,21,C],['Edmontosaurus','edmontosaurus','walk',.65,24,C],['Protoceratops','protoceratops','walk',.65,16,C],['Styracosaurus','styracosaurus','walk',.6,23,U],
    ['Deinonychus','deinonychus','walk',1.25,19,U],['Therizinosaurus','therizinosaurus','walk',.6,24,U],['Carnotaurus','carnotaurus','walk',1.05,24,R],['Quetzalcoatlus','quetzalcoatlus','fly',.9,27,R]
  ],
  forest:[
    ['Roodborst','robin','fly',.85,11,C],['Specht','woodpecker','fly',.9,14,C],['Wild zwijn','boar','walk',.75,20,C],['Bosmuis','wood-mouse','walk',.65,10,C],
    ['Pad','toad','hop',.4,11,C],['Bever','beaver','walk',.45,18,C],['Otter','otter','walk',.8,18,U],['Boommarter','marten','walk',1,16,U],
    ['Wasbeer','raccoon','walk',.7,17,U],['Bunzing','polecat','walk',.75,15,U],['Wasbeerhond','raccoon-dog','walk',.7,18,U],['Vleermuis','bat','fly',1.1,15,U],
    ['Eland','moose','walk',.55,27,R],['Wolf','wolf','walk',1,22,R],['Lynx','lynx','walk',.8,20,R],['Wilde kat','wildcat','walk',.8,16,U]
  ],
  jungle:[
    ['Ara','macaw','fly',1,21,C],['Capibara','capybara','walk',.45,20,C],['Leguaan','iguana','crawl',.35,19,C],['Bladsnijdermier','leafcutter','walk',.5,10,C],
    ['Wandelend blad','leaf-insect','crawl',.2,11,C],['Gekko','gecko','crawl',.5,12,C],['Boomslang','tree-snake','crawl',.4,20,C],['Neushoornvogel','hornbill','fly',.9,21,C],
    ['Reuzenmiereneter','anteater','walk',.55,23,U],['Gordeldier','armadillo','walk',.5,15,U],['Rolstaartbeer','kinkajou','walk',.6,16,U],['Kameleon','chameleon','crawl',.18,14,U],
    ['Ringstaartmaki','lemur','hop',.8,18,U],['Ocelot','ocelot','walk',.85,18,U],['Jaguar','jaguar','walk',.85,24,R],['Orang-oetan','orangutan','walk',.35,23,R]
  ],
  arctic:[
    ['Poolhaas','arctic-hare','hop',.9,16,C],['Lemming','lemming','walk',.55,10,C],['Sneeuwuil','snowy-owl','fly',.85,19,C],['Noordse stern','arctic-tern','fly',1.15,17,C],
    ['Kabeljauw','cod','swim',.8,17,C],['Sneeuwgors','snow-bunting','fly',.85,12,C],['Riddervis','arctic-char','swim',.8,16,C],['Alpensneeuwhoen','ptarmigan','walk',.55,14,C],
    ['Muskusos','musk-ox','walk',.45,25,U],['Baardrob','bearded-seal','crawl',.3,23,U],['Groenlandse heilbot','halibut','swim',.6,18,U],['Eidereend','eider','fly',.85,18,U],
    ['Groenlandse haai','greenland-shark','swim',.45,26,U],['Zeekoet','murre','fly',.9,15,U],['Groenlandse walvis','bowhead','swim',.5,29,R],['Orka','orca','swim',1,28,R]
  ],
  space:[
    ['CubeSat','cubesat','float',.25,13,C],['Ruimtesonde','probe','float',.3,18,C],['Zonnepaneel','solar-array','float',.2,21,C],['Kleine maan','small-moon','float',.12,17,C],
    ['Planetoïde','asteroid','float',.25,17,C],['Meteoor','meteor','float',.8,20,C],['Ruimtetelescoop','telescope','float',.25,22,C],['Spaceshuttle','shuttle','float',.55,23,C],
    ['Mars','mars','float',.12,20,U],['Venus','venus','float',.1,20,U],['Ruimtecapsule','capsule','float',.25,17,U],['Jupiter','jupiter','float',.1,28,U],
    ['Maanlander','lander','float',.2,21,U],['Nevel','nebula','float',.08,28,R],['Zwart gat','black-hole','float',.1,26,R],['Supernova','supernova','float',.08,27,R]
  ]
};

function extraVisitors(id){
  const rows=id==='savanna'?12:8;
  return(EXTRA[id]||[]).map(([name,kind,motion,speed,width,rarity],index)=>{
    const file=id==='savanna'?`${id}-extra.webp`:`${id}-extra-${index<8?'a':'b'}.webp`;
    const visitor={name,kind,motion,speed,width,rarity,sprite:{file:`assets/${file}`,row:index%rows,rows}};
    if(id==='arctic'&&motion==='swim')visitor.route={minX:32,maxX:67,y:41+(index%3),amplitude:1,centered:true};
    if(kind==='quetzalcoatlus')visitor.fact='Quetzalcoatlus was een vliegend reptiel.';
    return visitor;
  });
}

return { BASE_RARITIES, extraVisitors };
})();
modules['sprite-metrics'] = (() => {
const SPRITE_METRICS = {"assets/arctic-extra-a.webp":[[{"centerX":0.5045,"centerY":0.58108,"footY":0.84234,"width":0.61712,"bodyWidth":0.64382},{"centerX":0.5045,"centerY":0.55856,"footY":0.84234,"width":0.62613,"bodyWidth":0.64382},{"centerX":0.5045,"centerY":0.50225,"footY":0.77477,"width":0.70588,"bodyWidth":0.64382},{"centerX":0.5045,"centerY":0.58333,"footY":0.84685,"width":0.62613,"bodyWidth":0.64382}],[{"centerX":0.50564,"centerY":0.53153,"footY":0.71171,"width":0.62162,"bodyWidth":0.61668},{"centerX":0.50564,"centerY":0.53378,"footY":0.71622,"width":0.62162,"bodyWidth":0.61668},{"centerX":0.50564,"centerY":0.52252,"footY":0.70721,"width":0.61086,"bodyWidth":0.61668},{"centerX":0.50564,"centerY":0.53604,"footY":0.71171,"width":0.61261,"bodyWidth":0.61668}],[{"centerX":0.49719,"centerY":0.49095,"footY":0.79638,"width":0.63063,"bodyWidth":0.68776},{"centerX":0.49719,"centerY":0.56109,"footY":0.70136,"width":0.76126,"bodyWidth":0.68776},{"centerX":0.49719,"centerY":0.61765,"footY":0.84163,"width":0.72851,"bodyWidth":0.68776},{"centerX":0.49719,"centerY":0.50226,"footY":0.68778,"width":0.63063,"bodyWidth":0.68776}],[{"centerX":0.50393,"centerY":0.45721,"footY":0.77928,"width":0.67117,"bodyWidth":0.69673},{"centerX":0.50393,"centerY":0.57658,"footY":0.72523,"width":0.73874,"bodyWidth":0.69673},{"centerX":0.50393,"centerY":0.68919,"footY":0.88739,"width":0.69231,"bodyWidth":0.69673},{"centerX":0.50393,"centerY":0.45495,"footY":0.71622,"width":0.68468,"bodyWidth":0.69673}],[{"centerX":0.50958,"centerY":0.46622,"footY":0.61712,"width":0.71622,"bodyWidth":0.72381},{"centerX":0.50958,"centerY":0.46396,"footY":0.61712,"width":0.72523,"bodyWidth":0.72381},{"centerX":0.50958,"centerY":0.47297,"footY":0.62162,"width":0.73756,"bodyWidth":0.72381},{"centerX":0.50958,"centerY":0.46847,"footY":0.62162,"width":0.71622,"bodyWidth":0.72381}],[{"centerX":0.50056,"centerY":0.44118,"footY":0.72851,"width":0.62162,"bodyWidth":0.65843},{"centerX":0.50056,"centerY":0.55882,"footY":0.72851,"width":0.7027,"bodyWidth":0.65843},{"centerX":0.50056,"centerY":0.62443,"footY":0.84615,"width":0.68326,"bodyWidth":0.65843},{"centerX":0.50056,"centerY":0.46154,"footY":0.68778,"width":0.62613,"bodyWidth":0.65843}],[{"centerX":0.51296,"centerY":0.4527,"footY":0.5991,"width":0.71171,"bodyWidth":0.71252},{"centerX":0.51296,"centerY":0.4527,"footY":0.59459,"width":0.71171,"bodyWidth":0.71252},{"centerX":0.51296,"centerY":0.44595,"footY":0.59009,"width":0.72398,"bodyWidth":0.71252},{"centerX":0.51296,"centerY":0.45721,"footY":0.6036,"width":0.7027,"bodyWidth":0.71252}],[{"centerX":0.48703,"centerY":0.49324,"footY":0.76126,"width":0.61261,"bodyWidth":0.62458},{"centerX":0.48703,"centerY":0.48874,"footY":0.75225,"width":0.62162,"bodyWidth":0.62458},{"centerX":0.48703,"centerY":0.48874,"footY":0.75676,"width":0.62896,"bodyWidth":0.62458},{"centerX":0.48703,"centerY":0.5045,"footY":0.76577,"width":0.63514,"bodyWidth":0.62458}]],"assets/arctic-extra-b.webp":[[{"centerX":0.50507,"centerY":0.51802,"footY":0.81081,"width":0.86036,"bodyWidth":0.85907},{"centerX":0.50507,"centerY":0.51802,"footY":0.81081,"width":0.85586,"bodyWidth":0.85907},{"centerX":0.50507,"centerY":0.51577,"footY":0.81081,"width":0.8552,"bodyWidth":0.85907},{"centerX":0.50507,"centerY":0.51802,"footY":0.81081,"width":0.86486,"bodyWidth":0.85907}],[{"centerX":0.50169,"centerY":0.5045,"footY":0.7027,"width":0.86486,"bodyWidth":0.85907},{"centerX":0.50169,"centerY":0.4955,"footY":0.69369,"width":0.86036,"bodyWidth":0.85907},{"centerX":0.50169,"centerY":0.49775,"footY":0.71171,"width":0.8552,"bodyWidth":0.85907},{"centerX":0.50169,"centerY":0.49324,"footY":0.71171,"width":0.85586,"bodyWidth":0.85907}],[{"centerX":0.50056,"centerY":0.49548,"footY":0.71493,"width":0.9009,"bodyWidth":0.89966},{"centerX":0.50056,"centerY":0.49774,"footY":0.71493,"width":0.8964,"bodyWidth":0.89966},{"centerX":0.50056,"centerY":0.49095,"footY":0.71041,"width":0.90045,"bodyWidth":0.89966},{"centerX":0.50056,"centerY":0.49095,"footY":0.71041,"width":0.9009,"bodyWidth":0.89966}],[{"centerX":0.51294,"centerY":0.42342,"footY":0.72523,"width":0.85135,"bodyWidth":0.8636},{"centerX":0.51294,"centerY":0.40315,"footY":0.72523,"width":0.84234,"bodyWidth":0.8636},{"centerX":0.51294,"centerY":0.59234,"footY":0.78378,"width":0.88235,"bodyWidth":0.8636},{"centerX":0.51294,"centerY":0.66441,"footY":0.92342,"width":0.87838,"bodyWidth":0.8636}],[{"centerX":0.50451,"centerY":0.52252,"footY":0.67568,"width":0.90991,"bodyWidth":0.90979},{"centerX":0.50451,"centerY":0.5,"footY":0.67568,"width":0.91441,"bodyWidth":0.90979},{"centerX":0.50451,"centerY":0.57658,"footY":0.78829,"width":0.90045,"bodyWidth":0.90979},{"centerX":0.50451,"centerY":0.52252,"footY":0.67568,"width":0.91441,"bodyWidth":0.90979}],[{"centerX":0.52028,"centerY":0.45023,"footY":0.76471,"width":0.81982,"bodyWidth":0.83091},{"centerX":0.52028,"centerY":0.4095,"footY":0.76923,"width":0.81081,"bodyWidth":0.83091},{"centerX":0.52028,"centerY":0.59729,"footY":0.79186,"width":0.84615,"bodyWidth":0.83091},{"centerX":0.52028,"centerY":0.65158,"footY":0.8914,"width":0.84685,"bodyWidth":0.83091}],[{"centerX":0.50845,"centerY":0.51802,"footY":0.7027,"width":0.91892,"bodyWidth":0.91771},{"centerX":0.50845,"centerY":0.51802,"footY":0.7027,"width":0.91892,"bodyWidth":0.91771},{"centerX":0.50845,"centerY":0.52027,"footY":0.70721,"width":0.9276,"bodyWidth":0.91771},{"centerX":0.50845,"centerY":0.51802,"footY":0.7027,"width":0.90541,"bodyWidth":0.91771}],[{"centerX":0.50508,"centerY":0.46396,"footY":0.71622,"width":0.9009,"bodyWidth":0.90416},{"centerX":0.50508,"centerY":0.46396,"footY":0.71622,"width":0.90991,"bodyWidth":0.90416},{"centerX":0.50508,"centerY":0.48198,"footY":0.75225,"width":0.89593,"bodyWidth":0.90416},{"centerX":0.50508,"centerY":0.46396,"footY":0.71622,"width":0.90991,"bodyWidth":0.90416}]],"assets/arctic-walk.png":[[{"centerX":0.4983,"centerY":0.52928,"footY":0.78829,"width":0.85135,"bodyWidth":0.83879},{"centerX":0.4983,"centerY":0.52252,"footY":0.77928,"width":0.84234,"bodyWidth":0.83879},{"centerX":0.4983,"centerY":0.52703,"footY":0.78829,"width":0.85068,"bodyWidth":0.83879},{"centerX":0.4983,"centerY":0.52703,"footY":0.79279,"width":0.81081,"bodyWidth":0.83879}],[{"centerX":0.4814,"centerY":0.51577,"footY":0.77027,"width":0.88288,"bodyWidth":0.88163},{"centerX":0.4814,"centerY":0.51577,"footY":0.77027,"width":0.87838,"bodyWidth":0.88163},{"centerX":0.4814,"centerY":0.51351,"footY":0.76577,"width":0.88688,"bodyWidth":0.88163},{"centerX":0.4814,"centerY":0.50676,"footY":0.75676,"width":0.87838,"bodyWidth":0.88163}],[{"centerX":0.50506,"centerY":0.47964,"footY":0.87783,"width":0.8018,"bodyWidth":0.78695},{"centerX":0.50506,"centerY":0.4819,"footY":0.88235,"width":0.77027,"bodyWidth":0.78695},{"centerX":0.50506,"centerY":0.47964,"footY":0.87783,"width":0.80995,"bodyWidth":0.78695},{"centerX":0.50506,"centerY":0.47964,"footY":0.87783,"width":0.76577,"bodyWidth":0.78695}],[{"centerX":0.49493,"centerY":0.53378,"footY":0.7973,"width":0.8964,"bodyWidth":0.88614},{"centerX":0.49493,"centerY":0.52928,"footY":0.8018,"width":0.87838,"bodyWidth":0.88614},{"centerX":0.49493,"centerY":0.53604,"footY":0.7973,"width":0.88688,"bodyWidth":0.88614},{"centerX":0.49493,"centerY":0.53153,"footY":0.79279,"width":0.88288,"bodyWidth":0.88614}],[{"centerX":0.49041,"centerY":0.52252,"footY":0.75225,"width":0.86937,"bodyWidth":0.85682},{"centerX":0.49041,"centerY":0.51802,"footY":0.74324,"width":0.85135,"bodyWidth":0.85682},{"centerX":0.49041,"centerY":0.51577,"footY":0.73874,"width":0.8552,"bodyWidth":0.85682},{"centerX":0.49041,"centerY":0.52252,"footY":0.74775,"width":0.85135,"bodyWidth":0.85682}],[{"centerX":0.54171,"centerY":0.41629,"footY":0.76471,"width":0.71622,"bodyWidth":0.72717},{"centerX":0.54171,"centerY":0.55656,"footY":0.76471,"width":0.73423,"bodyWidth":0.72717},{"centerX":0.54171,"centerY":0.59955,"footY":0.85973,"width":0.72851,"bodyWidth":0.72717},{"centerX":0.54171,"centerY":0.47738,"footY":0.74661,"width":0.72973,"bodyWidth":0.72717}],[{"centerX":0.50564,"centerY":0.47523,"footY":0.68018,"width":0.91892,"bodyWidth":0.9098},{"centerX":0.50564,"centerY":0.47748,"footY":0.66667,"width":0.90541,"bodyWidth":0.9098},{"centerX":0.50564,"centerY":0.50225,"footY":0.71622,"width":0.90045,"bodyWidth":0.9098},{"centerX":0.50564,"centerY":0.47973,"footY":0.67117,"width":0.91441,"bodyWidth":0.9098}],[{"centerX":0.49041,"centerY":0.45946,"footY":0.7027,"width":0.8964,"bodyWidth":0.87485},{"centerX":0.49041,"centerY":0.48874,"footY":0.67568,"width":0.85135,"bodyWidth":0.87485},{"centerX":0.49041,"centerY":0.50225,"footY":0.6982,"width":0.86878,"bodyWidth":0.87485},{"centerX":0.49041,"centerY":0.49324,"footY":0.68468,"width":0.88288,"bodyWidth":0.87485}]],"assets/dinos-extra-a.webp":[[{"centerX":0.50056,"centerY":0.54955,"footY":0.81081,"width":0.92793,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.54955,"footY":0.81081,"width":0.92793,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.54955,"footY":0.81081,"width":0.9276,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.54955,"footY":0.81081,"width":0.92342,"bodyWidth":0.92672}],[{"centerX":0.50226,"centerY":0.47973,"footY":0.77477,"width":0.90991,"bodyWidth":0.90982},{"centerX":0.50226,"centerY":0.47748,"footY":0.76577,"width":0.90991,"bodyWidth":0.90982},{"centerX":0.50226,"centerY":0.47973,"footY":0.77477,"width":0.91403,"bodyWidth":0.90982},{"centerX":0.50226,"centerY":0.47523,"footY":0.76577,"width":0.90541,"bodyWidth":0.90982}],[{"centerX":0.5,"centerY":0.49321,"footY":0.79638,"width":0.91892,"bodyWidth":0.92334},{"centerX":0.5,"centerY":0.49321,"footY":0.79638,"width":0.92342,"bodyWidth":0.92334},{"centerX":0.5,"centerY":0.49321,"footY":0.79638,"width":0.9276,"bodyWidth":0.92334},{"centerX":0.5,"centerY":0.49321,"footY":0.79638,"width":0.92342,"bodyWidth":0.92334}],[{"centerX":0.50169,"centerY":0.49775,"footY":0.81532,"width":0.93243,"bodyWidth":0.93574},{"centerX":0.50169,"centerY":0.49324,"footY":0.80631,"width":0.93694,"bodyWidth":0.93574},{"centerX":0.50169,"centerY":0.49775,"footY":0.81532,"width":0.93665,"bodyWidth":0.93574},{"centerX":0.50169,"centerY":0.49775,"footY":0.81532,"width":0.93694,"bodyWidth":0.93574}],[{"centerX":0.49831,"centerY":0.47973,"footY":0.77027,"width":0.92793,"bodyWidth":0.92898},{"centerX":0.49831,"centerY":0.47973,"footY":0.77027,"width":0.92793,"bodyWidth":0.92898},{"centerX":0.49831,"centerY":0.47973,"footY":0.77027,"width":0.93213,"bodyWidth":0.92898},{"centerX":0.49831,"centerY":0.47973,"footY":0.77027,"width":0.92793,"bodyWidth":0.92898}],[{"centerX":0.49267,"centerY":0.47738,"footY":0.84163,"width":0.90541,"bodyWidth":0.90418},{"centerX":0.49267,"centerY":0.47059,"footY":0.82805,"width":0.9009,"bodyWidth":0.90418},{"centerX":0.49267,"centerY":0.47738,"footY":0.8371,"width":0.9095,"bodyWidth":0.90418},{"centerX":0.49267,"centerY":0.47285,"footY":0.83258,"width":0.9009,"bodyWidth":0.90418}],[{"centerX":0.50507,"centerY":0.4955,"footY":0.89189,"width":0.83784,"bodyWidth":0.83428},{"centerX":0.50507,"centerY":0.49324,"footY":0.88739,"width":0.82883,"bodyWidth":0.83428},{"centerX":0.50507,"centerY":0.49324,"footY":0.88739,"width":0.84163,"bodyWidth":0.83428},{"centerX":0.50507,"centerY":0.49099,"footY":0.88288,"width":0.82883,"bodyWidth":0.83428}],[{"centerX":0.50112,"centerY":0.53829,"footY":0.76126,"width":0.87387,"bodyWidth":0.876},{"centerX":0.50112,"centerY":0.53829,"footY":0.76126,"width":0.86937,"bodyWidth":0.876},{"centerX":0.50112,"centerY":0.53829,"footY":0.76126,"width":0.88688,"bodyWidth":0.876},{"centerX":0.50112,"centerY":0.53604,"footY":0.76126,"width":0.87387,"bodyWidth":0.876}]],"assets/dinos-extra-b.webp":[[{"centerX":0.50451,"centerY":0.57432,"footY":0.78829,"width":0.91441,"bodyWidth":0.91658},{"centerX":0.50451,"centerY":0.57658,"footY":0.78829,"width":0.91441,"bodyWidth":0.91658},{"centerX":0.50451,"centerY":0.57432,"footY":0.78829,"width":0.92308,"bodyWidth":0.91658},{"centerX":0.50451,"centerY":0.57432,"footY":0.78829,"width":0.91441,"bodyWidth":0.91658}],[{"centerX":0.50282,"centerY":0.52703,"footY":0.72973,"width":0.92342,"bodyWidth":0.92898},{"centerX":0.50282,"centerY":0.52477,"footY":0.72973,"width":0.92793,"bodyWidth":0.92898},{"centerX":0.50282,"centerY":0.53378,"footY":0.73423,"width":0.93665,"bodyWidth":0.92898},{"centerX":0.50282,"centerY":0.53378,"footY":0.72973,"width":0.92793,"bodyWidth":0.92898}],[{"centerX":0.49944,"centerY":0.49321,"footY":0.77828,"width":0.92793,"bodyWidth":0.92672},{"centerX":0.49944,"centerY":0.49321,"footY":0.77828,"width":0.92342,"bodyWidth":0.92672},{"centerX":0.49944,"centerY":0.49321,"footY":0.77828,"width":0.9276,"bodyWidth":0.92672},{"centerX":0.49944,"centerY":0.49321,"footY":0.77376,"width":0.92793,"bodyWidth":0.92672}],[{"centerX":0.50056,"centerY":0.45721,"footY":0.8018,"width":0.92793,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.4527,"footY":0.7973,"width":0.92793,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.4527,"footY":0.7973,"width":0.9276,"bodyWidth":0.92672},{"centerX":0.50056,"centerY":0.45495,"footY":0.8018,"width":0.92342,"bodyWidth":0.92672}],[{"centerX":0.50056,"centerY":0.4955,"footY":0.76577,"width":0.91892,"bodyWidth":0.92447},{"centerX":0.50056,"centerY":0.49324,"footY":0.76126,"width":0.92793,"bodyWidth":0.92447},{"centerX":0.50056,"centerY":0.49775,"footY":0.76577,"width":0.9276,"bodyWidth":0.92447},{"centerX":0.50056,"centerY":0.49775,"footY":0.76577,"width":0.92342,"bodyWidth":0.92447}],[{"centerX":0.49887,"centerY":0.45701,"footY":0.82805,"width":0.91892,"bodyWidth":0.92334},{"centerX":0.49887,"centerY":0.45023,"footY":0.82353,"width":0.92342,"bodyWidth":0.92334},{"centerX":0.49887,"centerY":0.45023,"footY":0.819,"width":0.92308,"bodyWidth":0.92334},{"centerX":0.49887,"centerY":0.45023,"footY":0.82805,"width":0.92793,"bodyWidth":0.92334}],[{"centerX":0.49888,"centerY":0.47072,"footY":0.76126,"width":0.92342,"bodyWidth":0.92559},{"centerX":0.49888,"centerY":0.46622,"footY":0.76126,"width":0.92342,"bodyWidth":0.92559},{"centerX":0.49888,"centerY":0.46847,"footY":0.76126,"width":0.9276,"bodyWidth":0.92559},{"centerX":0.49888,"centerY":0.46622,"footY":0.75676,"width":0.92793,"bodyWidth":0.92559}],[{"centerX":0.50452,"centerY":0.42568,"footY":0.80631,"width":0.86937,"bodyWidth":0.89852},{"centerX":0.50452,"centerY":0.50901,"footY":0.75676,"width":0.92342,"bodyWidth":0.89852},{"centerX":0.50452,"centerY":0.63964,"footY":0.93694,"width":0.88688,"bodyWidth":0.89852},{"centerX":0.50452,"centerY":0.56757,"footY":0.79279,"width":0.91441,"bodyWidth":0.89852}]],"assets/dinos-walk.png":[[{"centerX":0.50282,"centerY":0.58559,"footY":0.85586,"width":0.8964,"bodyWidth":0.8929},{"centerX":0.50282,"centerY":0.58784,"footY":0.85586,"width":0.89189,"bodyWidth":0.8929},{"centerX":0.50282,"centerY":0.58333,"footY":0.85135,"width":0.89593,"bodyWidth":0.8929},{"centerX":0.50282,"centerY":0.58333,"footY":0.85135,"width":0.88739,"bodyWidth":0.8929}],[{"centerX":0.4938,"centerY":0.5045,"footY":0.76126,"width":0.88288,"bodyWidth":0.88614},{"centerX":0.4938,"centerY":0.5,"footY":0.75225,"width":0.88739,"bodyWidth":0.88614},{"centerX":0.4938,"centerY":0.50225,"footY":0.76126,"width":0.88688,"bodyWidth":0.88614},{"centerX":0.4938,"centerY":0.50225,"footY":0.75676,"width":0.88739,"bodyWidth":0.88614}],[{"centerX":0.50169,"centerY":0.49095,"footY":0.76018,"width":0.8964,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.48869,"footY":0.75566,"width":0.9009,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.48869,"footY":0.75566,"width":0.89593,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.49095,"footY":0.76018,"width":0.8964,"bodyWidth":0.89741}],[{"centerX":0.48704,"centerY":0.46396,"footY":0.86937,"width":0.85586,"bodyWidth":0.85457},{"centerX":0.48704,"centerY":0.46171,"footY":0.86486,"width":0.84685,"bodyWidth":0.85457},{"centerX":0.48704,"centerY":0.45946,"footY":0.86036,"width":0.85973,"bodyWidth":0.85457},{"centerX":0.48704,"centerY":0.45721,"footY":0.85586,"width":0.85586,"bodyWidth":0.85457}],[{"centerX":0.49549,"centerY":0.49099,"footY":0.82883,"width":0.85135,"bodyWidth":0.84217},{"centerX":0.49549,"centerY":0.49099,"footY":0.82883,"width":0.83784,"bodyWidth":0.84217},{"centerX":0.49549,"centerY":0.49099,"footY":0.82883,"width":0.84163,"bodyWidth":0.84217},{"centerX":0.49549,"centerY":0.48649,"footY":0.81982,"width":0.83784,"bodyWidth":0.84217}],[{"centerX":0.49775,"centerY":0.48643,"footY":0.68778,"width":0.90541,"bodyWidth":0.90755},{"centerX":0.49775,"centerY":0.48416,"footY":0.68326,"width":0.90991,"bodyWidth":0.90755},{"centerX":0.49775,"centerY":0.4819,"footY":0.68326,"width":0.90498,"bodyWidth":0.90755},{"centerX":0.49775,"centerY":0.4819,"footY":0.68326,"width":0.90991,"bodyWidth":0.90755}],[{"centerX":0.49437,"centerY":0.45495,"footY":0.73874,"width":0.88288,"bodyWidth":0.88275},{"centerX":0.49437,"centerY":0.4527,"footY":0.73423,"width":0.88288,"bodyWidth":0.88275},{"centerX":0.49437,"centerY":0.4527,"footY":0.73423,"width":0.88235,"bodyWidth":0.88275},{"centerX":0.49437,"centerY":0.4482,"footY":0.72973,"width":0.88288,"bodyWidth":0.88275}],[{"centerX":0.49323,"centerY":0.40991,"footY":0.70721,"width":0.8964,"bodyWidth":0.87144},{"centerX":0.49323,"centerY":0.50676,"footY":0.7027,"width":0.91441,"bodyWidth":0.87144},{"centerX":0.49323,"centerY":0.56757,"footY":0.81532,"width":0.8371,"bodyWidth":0.87144},{"centerX":0.49323,"centerY":0.54505,"footY":0.77477,"width":0.83784,"bodyWidth":0.87144}]],"assets/forest-extra-a.webp":[[{"centerX":0.50958,"centerY":0.6464,"footY":0.94595,"width":0.88739,"bodyWidth":0.87937},{"centerX":0.50958,"centerY":0.64414,"footY":0.94144,"width":0.86486,"bodyWidth":0.87937},{"centerX":0.50958,"centerY":0.6464,"footY":0.94595,"width":0.88235,"bodyWidth":0.87937},{"centerX":0.50958,"centerY":0.64414,"footY":0.94144,"width":0.88288,"bodyWidth":0.87937}],[{"centerX":0.52255,"centerY":0.60586,"footY":0.95045,"width":0.88739,"bodyWidth":0.87599},{"centerX":0.52255,"centerY":0.58784,"footY":0.92342,"width":0.84685,"bodyWidth":0.87599},{"centerX":0.52255,"centerY":0.59009,"footY":0.92342,"width":0.87783,"bodyWidth":0.87599},{"centerX":0.52255,"centerY":0.5991,"footY":0.92342,"width":0.89189,"bodyWidth":0.87599}],[{"centerX":0.51071,"centerY":0.56787,"footY":0.87783,"width":0.92342,"bodyWidth":0.92897},{"centerX":0.51071,"centerY":0.56335,"footY":0.8733,"width":0.93694,"bodyWidth":0.92897},{"centerX":0.51071,"centerY":0.56787,"footY":0.87783,"width":0.9276,"bodyWidth":0.92897},{"centerX":0.51071,"centerY":0.57466,"footY":0.88235,"width":0.92793,"bodyWidth":0.92897}],[{"centerX":0.48422,"centerY":0.59009,"footY":0.83333,"width":0.91892,"bodyWidth":0.92334},{"centerX":0.48422,"centerY":0.57658,"footY":0.82432,"width":0.9009,"bodyWidth":0.92334},{"centerX":0.48422,"centerY":0.58333,"footY":0.83784,"width":0.9276,"bodyWidth":0.92334},{"centerX":0.48422,"centerY":0.57658,"footY":0.82432,"width":0.94595,"bodyWidth":0.92334}],[{"centerX":0.50902,"centerY":0.58784,"footY":0.83333,"width":0.77477,"bodyWidth":0.80385},{"centerX":0.50902,"centerY":0.58108,"footY":0.82883,"width":0.77928,"bodyWidth":0.80385},{"centerX":0.50902,"centerY":0.58108,"footY":0.82883,"width":0.819,"bodyWidth":0.80385},{"centerX":0.50902,"centerY":0.58333,"footY":0.82883,"width":0.84234,"bodyWidth":0.80385}],[{"centerX":0.50394,"centerY":0.58371,"footY":0.84615,"width":0.95045,"bodyWidth":0.94476},{"centerX":0.50394,"centerY":0.57692,"footY":0.84163,"width":0.93694,"bodyWidth":0.94476},{"centerX":0.50394,"centerY":0.58145,"footY":0.84163,"width":0.9457,"bodyWidth":0.94476},{"centerX":0.50394,"centerY":0.5905,"footY":0.84163,"width":0.94595,"bodyWidth":0.94476}],[{"centerX":0.49606,"centerY":0.58108,"footY":0.78829,"width":0.94144,"bodyWidth":0.93798},{"centerX":0.49606,"centerY":0.58559,"footY":0.78829,"width":0.93243,"bodyWidth":0.93798},{"centerX":0.49606,"centerY":0.58559,"footY":0.78829,"width":0.9276,"bodyWidth":0.93798},{"centerX":0.49606,"centerY":0.59234,"footY":0.78829,"width":0.95045,"bodyWidth":0.93798}],[{"centerX":0.50113,"centerY":0.54279,"footY":0.77928,"width":0.94144,"bodyWidth":0.94138},{"centerX":0.50113,"centerY":0.53829,"footY":0.77928,"width":0.93243,"bodyWidth":0.94138},{"centerX":0.50113,"centerY":0.54279,"footY":0.77928,"width":0.94118,"bodyWidth":0.94138},{"centerX":0.50113,"centerY":0.54505,"footY":0.77477,"width":0.95045,"bodyWidth":0.94138}]],"assets/forest-extra-b.webp":[[{"centerX":0.4921,"centerY":0.56081,"footY":0.80631,"width":0.92793,"bodyWidth":0.92558},{"centerX":0.4921,"centerY":0.56532,"footY":0.80631,"width":0.91892,"bodyWidth":0.92558},{"centerX":0.4921,"centerY":0.57207,"footY":0.81532,"width":0.91855,"bodyWidth":0.92558},{"centerX":0.4921,"centerY":0.57432,"footY":0.81532,"width":0.93694,"bodyWidth":0.92558}],[{"centerX":0.49887,"centerY":0.56532,"footY":0.77027,"width":0.93694,"bodyWidth":0.94364},{"centerX":0.49887,"centerY":0.56982,"footY":0.77027,"width":0.94144,"bodyWidth":0.94364},{"centerX":0.49887,"centerY":0.57883,"footY":0.77027,"width":0.95023,"bodyWidth":0.94364},{"centerX":0.49887,"centerY":0.57883,"footY":0.77027,"width":0.94595,"bodyWidth":0.94364}],[{"centerX":0.50168,"centerY":0.52262,"footY":0.80543,"width":0.90991,"bodyWidth":0.91546},{"centerX":0.50168,"centerY":0.52262,"footY":0.80543,"width":0.91892,"bodyWidth":0.91546},{"centerX":0.50168,"centerY":0.52489,"footY":0.80543,"width":0.9276,"bodyWidth":0.91546},{"centerX":0.50168,"centerY":0.52262,"footY":0.80543,"width":0.90541,"bodyWidth":0.91546}],[{"centerX":0.5051,"centerY":0.4527,"footY":0.77928,"width":0.64414,"bodyWidth":0.81622},{"centerX":0.5051,"centerY":0.48423,"footY":0.66216,"width":0.94144,"bodyWidth":0.81622},{"centerX":0.5051,"centerY":0.62613,"footY":0.8964,"width":0.8009,"bodyWidth":0.81622},{"centerX":0.5051,"centerY":0.47973,"footY":0.67568,"width":0.87838,"bodyWidth":0.81622}],[{"centerX":0.49774,"centerY":0.47748,"footY":0.9009,"width":0.88739,"bodyWidth":0.90756},{"centerX":0.49774,"centerY":0.47973,"footY":0.9009,"width":0.88739,"bodyWidth":0.90756},{"centerX":0.49774,"centerY":0.48198,"footY":0.9009,"width":0.91403,"bodyWidth":0.90756},{"centerX":0.49774,"centerY":0.48649,"footY":0.9009,"width":0.94144,"bodyWidth":0.90756}],[{"centerX":0.49155,"centerY":0.54299,"footY":0.83258,"width":0.90991,"bodyWidth":0.93125},{"centerX":0.49155,"centerY":0.54072,"footY":0.82805,"width":0.92342,"bodyWidth":0.93125},{"centerX":0.49155,"centerY":0.54072,"footY":0.82805,"width":0.95475,"bodyWidth":0.93125},{"centerX":0.49155,"centerY":0.54072,"footY":0.82805,"width":0.93694,"bodyWidth":0.93125}],[{"centerX":0.49322,"centerY":0.48649,"footY":0.81532,"width":0.85135,"bodyWidth":0.88502},{"centerX":0.49322,"centerY":0.49099,"footY":0.81081,"width":0.87387,"bodyWidth":0.88502},{"centerX":0.49322,"centerY":0.49775,"footY":0.8018,"width":0.90045,"bodyWidth":0.88502},{"centerX":0.49322,"centerY":0.50676,"footY":0.8018,"width":0.91441,"bodyWidth":0.88502}],[{"centerX":0.48816,"centerY":0.5045,"footY":0.76577,"width":0.90541,"bodyWidth":0.92222},{"centerX":0.48816,"centerY":0.5045,"footY":0.76126,"width":0.92793,"bodyWidth":0.92222},{"centerX":0.48816,"centerY":0.51126,"footY":0.75676,"width":0.9276,"bodyWidth":0.92222},{"centerX":0.48816,"centerY":0.51577,"footY":0.76126,"width":0.92793,"bodyWidth":0.92222}]],"assets/forest-walk.png":[[{"centerX":0.50733,"centerY":0.52027,"footY":0.7973,"width":0.92342,"bodyWidth":0.91996},{"centerX":0.50733,"centerY":0.51802,"footY":0.7973,"width":0.91892,"bodyWidth":0.91996},{"centerX":0.50733,"centerY":0.52252,"footY":0.8018,"width":0.9276,"bodyWidth":0.91996},{"centerX":0.50733,"centerY":0.52027,"footY":0.7973,"width":0.90991,"bodyWidth":0.91996}],[{"centerX":0.54958,"centerY":0.47973,"footY":0.9009,"width":0.85586,"bodyWidth":0.81967},{"centerX":0.54958,"centerY":0.47973,"footY":0.9009,"width":0.77928,"bodyWidth":0.81967},{"centerX":0.54958,"centerY":0.48198,"footY":0.90541,"width":0.86425,"bodyWidth":0.81967},{"centerX":0.54958,"centerY":0.47973,"footY":0.9009,"width":0.77928,"bodyWidth":0.81967}],[{"centerX":0.50393,"centerY":0.51584,"footY":0.90045,"width":0.87838,"bodyWidth":0.82081},{"centerX":0.50393,"centerY":0.50905,"footY":0.88688,"width":0.76577,"bodyWidth":0.82081},{"centerX":0.50393,"centerY":0.5181,"footY":0.90498,"width":0.8733,"bodyWidth":0.82081},{"centerX":0.50393,"centerY":0.51584,"footY":0.90045,"width":0.76577,"bodyWidth":0.82081}],[{"centerX":0.51015,"centerY":0.51577,"footY":0.77928,"width":0.78829,"bodyWidth":0.7858},{"centerX":0.51015,"centerY":0.51802,"footY":0.77928,"width":0.78378,"bodyWidth":0.7858},{"centerX":0.51015,"centerY":0.51351,"footY":0.77477,"width":0.78733,"bodyWidth":0.7858},{"centerX":0.51015,"centerY":0.51802,"footY":0.77928,"width":0.78378,"bodyWidth":0.7858}],[{"centerX":0.48929,"centerY":0.47297,"footY":0.82883,"width":0.85586,"bodyWidth":0.84555},{"centerX":0.48929,"centerY":0.46847,"footY":0.82432,"width":0.84685,"bodyWidth":0.84555},{"centerX":0.48929,"centerY":0.47297,"footY":0.82883,"width":0.85068,"bodyWidth":0.84555},{"centerX":0.48929,"centerY":0.47072,"footY":0.82883,"width":0.82883,"bodyWidth":0.84555}],[{"centerX":0.51465,"centerY":0.49321,"footY":0.79186,"width":0.91892,"bodyWidth":0.89631},{"centerX":0.51465,"centerY":0.49548,"footY":0.79186,"width":0.87838,"bodyWidth":0.89631},{"centerX":0.51465,"centerY":0.5,"footY":0.79638,"width":0.91855,"bodyWidth":0.89631},{"centerX":0.51465,"centerY":0.49774,"footY":0.79186,"width":0.86937,"bodyWidth":0.89631}],[{"centerX":0.50789,"centerY":0.5045,"footY":0.74324,"width":0.91892,"bodyWidth":0.90981},{"centerX":0.50789,"centerY":0.50676,"footY":0.74775,"width":0.90991,"bodyWidth":0.90981},{"centerX":0.50789,"centerY":0.50901,"footY":0.75225,"width":0.9095,"bodyWidth":0.90981},{"centerX":0.50789,"centerY":0.50676,"footY":0.74775,"width":0.9009,"bodyWidth":0.90981}],[{"centerX":0.48706,"centerY":0.40766,"footY":0.78378,"width":0.74775,"bodyWidth":0.74864},{"centerX":0.48706,"centerY":0.48423,"footY":0.72072,"width":0.76577,"bodyWidth":0.74864},{"centerX":0.48706,"centerY":0.63739,"footY":0.90541,"width":0.79186,"bodyWidth":0.74864},{"centerX":0.48706,"centerY":0.4009,"footY":0.64414,"width":0.68919,"bodyWidth":0.74864}]],"assets/jungle-extra-a.webp":[[{"centerX":0.49547,"centerY":0.51351,"footY":0.82432,"width":0.68919,"bodyWidth":0.70688},{"centerX":0.49547,"centerY":0.5518,"footY":0.8018,"width":0.71622,"bodyWidth":0.70688},{"centerX":0.49547,"centerY":0.68243,"footY":0.85135,"width":0.71041,"bodyWidth":0.70688},{"centerX":0.49547,"centerY":0.72072,"footY":0.91892,"width":0.71171,"bodyWidth":0.70688}],[{"centerX":0.49435,"centerY":0.52928,"footY":0.76126,"width":0.73423,"bodyWidth":0.73842},{"centerX":0.49435,"centerY":0.52477,"footY":0.76126,"width":0.75225,"bodyWidth":0.73842},{"centerX":0.49435,"centerY":0.53378,"footY":0.76126,"width":0.71946,"bodyWidth":0.73842},{"centerX":0.49435,"centerY":0.53604,"footY":0.76126,"width":0.74775,"bodyWidth":0.73842}],[{"centerX":0.49717,"centerY":0.48643,"footY":0.68778,"width":0.76577,"bodyWidth":0.76888},{"centerX":0.49717,"centerY":0.48643,"footY":0.68326,"width":0.77477,"bodyWidth":0.76888},{"centerX":0.49717,"centerY":0.49321,"footY":0.69231,"width":0.76471,"bodyWidth":0.76888},{"centerX":0.49717,"centerY":0.49095,"footY":0.69231,"width":0.77027,"bodyWidth":0.76888}],[{"centerX":0.50336,"centerY":0.48874,"footY":0.75676,"width":0.63063,"bodyWidth":0.63249},{"centerX":0.50336,"centerY":0.48874,"footY":0.75225,"width":0.61712,"bodyWidth":0.63249},{"centerX":0.50336,"centerY":0.48423,"footY":0.74324,"width":0.64706,"bodyWidth":0.63249},{"centerX":0.50336,"centerY":0.49775,"footY":0.75676,"width":0.63514,"bodyWidth":0.63249}],[{"centerX":0.49323,"centerY":0.45946,"footY":0.66667,"width":0.72072,"bodyWidth":0.71364},{"centerX":0.49323,"centerY":0.46171,"footY":0.66667,"width":0.72072,"bodyWidth":0.71364},{"centerX":0.49323,"centerY":0.46396,"footY":0.67117,"width":0.71041,"bodyWidth":0.71364},{"centerX":0.49323,"centerY":0.45946,"footY":0.66216,"width":0.7027,"bodyWidth":0.71364}],[{"centerX":0.49041,"centerY":0.40724,"footY":0.53394,"width":0.74775,"bodyWidth":0.75083},{"centerX":0.49041,"centerY":0.40724,"footY":0.53394,"width":0.75225,"bodyWidth":0.75083},{"centerX":0.49041,"centerY":0.41176,"footY":0.54299,"width":0.73756,"bodyWidth":0.75083},{"centerX":0.49041,"centerY":0.40271,"footY":0.52036,"width":0.76577,"bodyWidth":0.75083}],[{"centerX":0.48984,"centerY":0.31757,"footY":0.40991,"width":0.76126,"bodyWidth":0.75197},{"centerX":0.48984,"centerY":0.31532,"footY":0.41892,"width":0.75676,"bodyWidth":0.75197},{"centerX":0.48984,"centerY":0.32432,"footY":0.41441,"width":0.74661,"bodyWidth":0.75197},{"centerX":0.48984,"centerY":0.31532,"footY":0.43243,"width":0.74324,"bodyWidth":0.75197}],[{"centerX":0.50223,"centerY":0.31757,"footY":0.63063,"width":0.72973,"bodyWidth":0.73393},{"centerX":0.50223,"centerY":0.36036,"footY":0.6036,"width":0.72973,"bodyWidth":0.73393},{"centerX":0.50223,"centerY":0.4527,"footY":0.63964,"width":0.73303,"bodyWidth":0.73393},{"centerX":0.50223,"centerY":0.50225,"footY":0.73874,"width":0.74324,"bodyWidth":0.73393}]],"assets/jungle-extra-b.webp":[[{"centerX":0.50451,"centerY":0.60135,"footY":0.7973,"width":0.92793,"bodyWidth":0.93011},{"centerX":0.50451,"centerY":0.59234,"footY":0.78829,"width":0.92342,"bodyWidth":0.93011},{"centerX":0.50451,"centerY":0.5991,"footY":0.78829,"width":0.93665,"bodyWidth":0.93011},{"centerX":0.50451,"centerY":0.6036,"footY":0.78829,"width":0.93243,"bodyWidth":0.93011}],[{"centerX":0.49493,"centerY":0.59009,"footY":0.79279,"width":0.90991,"bodyWidth":0.91545},{"centerX":0.49493,"centerY":0.59685,"footY":0.7973,"width":0.91441,"bodyWidth":0.91545},{"centerX":0.49493,"centerY":0.60135,"footY":0.79279,"width":0.91855,"bodyWidth":0.91545},{"centerX":0.49493,"centerY":0.6036,"footY":0.7973,"width":0.91892,"bodyWidth":0.91545}],[{"centerX":0.5,"centerY":0.52941,"footY":0.78281,"width":0.91892,"bodyWidth":0.90981},{"centerX":0.5,"centerY":0.52941,"footY":0.78281,"width":0.8964,"bodyWidth":0.90981},{"centerX":0.5,"centerY":0.52715,"footY":0.78733,"width":0.9095,"bodyWidth":0.90981},{"centerX":0.5,"centerY":0.53167,"footY":0.79638,"width":0.91441,"bodyWidth":0.90981}],[{"centerX":0.50169,"centerY":0.53153,"footY":0.75676,"width":0.89189,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.53153,"footY":0.75676,"width":0.8964,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.52928,"footY":0.74324,"width":0.90045,"bodyWidth":0.89741},{"centerX":0.50169,"centerY":0.53378,"footY":0.74324,"width":0.9009,"bodyWidth":0.89741}],[{"centerX":0.5124,"centerY":0.50225,"footY":0.93243,"width":0.76577,"bodyWidth":0.82415},{"centerX":0.5124,"centerY":0.49775,"footY":0.92793,"width":0.82432,"bodyWidth":0.82415},{"centerX":0.5124,"centerY":0.50225,"footY":0.92793,"width":0.84615,"bodyWidth":0.82415},{"centerX":0.5124,"centerY":0.50225,"footY":0.92793,"width":0.86036,"bodyWidth":0.82415}],[{"centerX":0.48534,"centerY":0.5543,"footY":0.77828,"width":0.91441,"bodyWidth":0.92334},{"centerX":0.48534,"centerY":0.56109,"footY":0.77376,"width":0.91441,"bodyWidth":0.92334},{"centerX":0.48534,"centerY":0.57014,"footY":0.77828,"width":0.93213,"bodyWidth":0.92334},{"centerX":0.48534,"centerY":0.57014,"footY":0.77376,"width":0.93243,"bodyWidth":0.92334}],[{"centerX":0.49775,"centerY":0.52027,"footY":0.76126,"width":0.95946,"bodyWidth":0.95716},{"centerX":0.49775,"centerY":0.52252,"footY":0.75676,"width":0.95495,"bodyWidth":0.95716},{"centerX":0.49775,"centerY":0.52477,"footY":0.75676,"width":0.95928,"bodyWidth":0.95716},{"centerX":0.49775,"centerY":0.52928,"footY":0.75676,"width":0.95495,"bodyWidth":0.95716}],[{"centerX":0.47801,"centerY":0.48874,"footY":0.81982,"width":0.84685,"bodyWidth":0.86134},{"centerX":0.47801,"centerY":0.49099,"footY":0.81982,"width":0.81982,"bodyWidth":0.86134},{"centerX":0.47801,"centerY":0.48874,"footY":0.81982,"width":0.86878,"bodyWidth":0.86134},{"centerX":0.47801,"centerY":0.49099,"footY":0.81982,"width":0.90991,"bodyWidth":0.86134}]],"assets/jungle-walk.png":[[{"centerX":0.51014,"centerY":0.54279,"footY":0.75676,"width":0.87387,"bodyWidth":0.86922},{"centerX":0.51014,"centerY":0.54279,"footY":0.75676,"width":0.86486,"bodyWidth":0.86922},{"centerX":0.51014,"centerY":0.54279,"footY":0.75676,"width":0.8733,"bodyWidth":0.86922},{"centerX":0.51014,"centerY":0.54279,"footY":0.75676,"width":0.86486,"bodyWidth":0.86922}],[{"centerX":0.50001,"centerY":0.52477,"footY":0.78378,"width":0.84685,"bodyWidth":0.82636},{"centerX":0.50001,"centerY":0.52703,"footY":0.78829,"width":0.80631,"bodyWidth":0.82636},{"centerX":0.50001,"centerY":0.52477,"footY":0.78378,"width":0.80995,"bodyWidth":0.82636},{"centerX":0.50001,"centerY":0.52703,"footY":0.78378,"width":0.84234,"bodyWidth":0.82636}],[{"centerX":0.49604,"centerY":0.49774,"footY":0.84163,"width":0.88288,"bodyWidth":0.82973},{"centerX":0.49604,"centerY":0.49095,"footY":0.8371,"width":0.76126,"bodyWidth":0.82973},{"centerX":0.49604,"centerY":0.49321,"footY":0.84163,"width":0.8009,"bodyWidth":0.82973},{"centerX":0.49604,"centerY":0.49774,"footY":0.84163,"width":0.87387,"bodyWidth":0.82973}],[{"centerX":0.51635,"centerY":0.40541,"footY":0.74324,"width":0.86036,"bodyWidth":0.85005},{"centerX":0.51635,"centerY":0.62387,"footY":0.86937,"width":0.85135,"bodyWidth":0.85005},{"centerX":0.51635,"centerY":0.65315,"footY":0.92793,"width":0.84615,"bodyWidth":0.85005},{"centerX":0.51635,"centerY":0.45495,"footY":0.72973,"width":0.84234,"bodyWidth":0.85005}],[{"centerX":0.50394,"centerY":0.57432,"footY":0.77928,"width":0.6036,"bodyWidth":0.67669},{"centerX":0.50394,"centerY":0.49775,"footY":0.73874,"width":0.62613,"bodyWidth":0.67669},{"centerX":0.50394,"centerY":0.42117,"footY":0.65315,"width":0.90045,"bodyWidth":0.67669},{"centerX":0.50394,"centerY":0.57883,"footY":0.77928,"width":0.57658,"bodyWidth":0.67669}],[{"centerX":0.50733,"centerY":0.47511,"footY":0.8009,"width":0.85586,"bodyWidth":0.80946},{"centerX":0.50733,"centerY":0.47511,"footY":0.8009,"width":0.76577,"bodyWidth":0.80946},{"centerX":0.50733,"centerY":0.47738,"footY":0.8009,"width":0.8009,"bodyWidth":0.80946},{"centerX":0.50733,"centerY":0.47285,"footY":0.8009,"width":0.81532,"bodyWidth":0.80946}],[{"centerX":0.50846,"centerY":0.51577,"footY":0.76577,"width":0.86937,"bodyWidth":0.84779},{"centerX":0.50846,"centerY":0.51802,"footY":0.77027,"width":0.82883,"bodyWidth":0.84779},{"centerX":0.50846,"centerY":0.51802,"footY":0.77027,"width":0.83258,"bodyWidth":0.84779},{"centerX":0.50846,"centerY":0.51577,"footY":0.76577,"width":0.86036,"bodyWidth":0.84779}],[{"centerX":0.50676,"centerY":0.47072,"footY":0.81081,"width":0.70721,"bodyWidth":0.78816},{"centerX":0.50676,"centerY":0.52252,"footY":0.78829,"width":0.79279,"bodyWidth":0.78816},{"centerX":0.50676,"centerY":0.61712,"footY":0.81081,"width":0.88688,"bodyWidth":0.78816},{"centerX":0.50676,"centerY":0.51126,"footY":0.77027,"width":0.76577,"bodyWidth":0.78816}]],"assets/ocean-extra-a.webp":[[{"centerX":0.51238,"centerY":0.56081,"footY":0.81081,"width":0.92793,"bodyWidth":0.9121},{"centerX":0.51238,"centerY":0.54955,"footY":0.78829,"width":0.88739,"bodyWidth":0.9121},{"centerX":0.51238,"centerY":0.56306,"footY":0.81532,"width":0.9457,"bodyWidth":0.9121},{"centerX":0.51238,"centerY":0.54955,"footY":0.79279,"width":0.88739,"bodyWidth":0.9121}],[{"centerX":0.49211,"centerY":0.48198,"footY":0.77027,"width":0.91892,"bodyWidth":0.92108},{"centerX":0.49211,"centerY":0.4527,"footY":0.77477,"width":0.92342,"bodyWidth":0.92108},{"centerX":0.49211,"centerY":0.47748,"footY":0.77027,"width":0.92308,"bodyWidth":0.92108},{"centerX":0.49211,"centerY":0.45946,"footY":0.78378,"width":0.91892,"bodyWidth":0.92108}],[{"centerX":0.50676,"centerY":0.47285,"footY":0.83258,"width":0.81982,"bodyWidth":0.81061},{"centerX":0.50676,"centerY":0.47738,"footY":0.84163,"width":0.81081,"bodyWidth":0.81061},{"centerX":0.50676,"centerY":0.47738,"footY":0.84163,"width":0.819,"bodyWidth":0.81061},{"centerX":0.50676,"centerY":0.4819,"footY":0.84163,"width":0.79279,"bodyWidth":0.81061}],[{"centerX":0.49323,"centerY":0.48198,"footY":0.82432,"width":0.86937,"bodyWidth":0.86922},{"centerX":0.49323,"centerY":0.48649,"footY":0.83333,"width":0.86937,"bodyWidth":0.86922},{"centerX":0.49323,"centerY":0.48423,"footY":0.82883,"width":0.8733,"bodyWidth":0.86922},{"centerX":0.49323,"centerY":0.48649,"footY":0.83333,"width":0.86486,"bodyWidth":0.86922}],[{"centerX":0.50507,"centerY":0.45045,"footY":0.75225,"width":0.9009,"bodyWidth":0.89065},{"centerX":0.50507,"centerY":0.4527,"footY":0.77027,"width":0.8964,"bodyWidth":0.89065},{"centerX":0.50507,"centerY":0.46396,"footY":0.77027,"width":0.90045,"bodyWidth":0.89065},{"centerX":0.50507,"centerY":0.42568,"footY":0.72072,"width":0.86486,"bodyWidth":0.89065}],[{"centerX":0.4938,"centerY":0.4819,"footY":0.76018,"width":0.88739,"bodyWidth":0.88839},{"centerX":0.4938,"centerY":0.47738,"footY":0.75566,"width":0.88739,"bodyWidth":0.88839},{"centerX":0.4938,"centerY":0.47964,"footY":0.76018,"width":0.8914,"bodyWidth":0.88839},{"centerX":0.4938,"centerY":0.47964,"footY":0.76018,"width":0.88739,"bodyWidth":0.88839}],[{"centerX":0.5,"centerY":0.46847,"footY":0.75225,"width":0.90541,"bodyWidth":0.90305},{"centerX":0.5,"centerY":0.46847,"footY":0.75225,"width":0.8964,"bodyWidth":0.90305},{"centerX":0.5,"centerY":0.47072,"footY":0.75676,"width":0.90498,"bodyWidth":0.90305},{"centerX":0.5,"centerY":0.47523,"footY":0.75676,"width":0.90541,"bodyWidth":0.90305}],[{"centerX":0.48703,"centerY":0.45495,"footY":0.83333,"width":0.87387,"bodyWidth":0.87486},{"centerX":0.48703,"centerY":0.45495,"footY":0.83333,"width":0.87838,"bodyWidth":0.87486},{"centerX":0.48703,"centerY":0.46171,"footY":0.84685,"width":0.8733,"bodyWidth":0.87486},{"centerX":0.48703,"centerY":0.44369,"footY":0.81081,"width":0.87387,"bodyWidth":0.87486}]],"assets/ocean-extra-b.webp":[[{"centerX":0.49437,"centerY":0.59685,"footY":0.75225,"width":0.87387,"bodyWidth":0.86921},{"centerX":0.49437,"centerY":0.5,"footY":0.66216,"width":0.87387,"bodyWidth":0.86921},{"centerX":0.49437,"centerY":0.59009,"footY":0.74775,"width":0.86425,"bodyWidth":0.86921},{"centerX":0.49437,"centerY":0.61486,"footY":0.7973,"width":0.86486,"bodyWidth":0.86921}],[{"centerX":0.50732,"centerY":0.53153,"footY":0.75676,"width":0.83333,"bodyWidth":0.84104},{"centerX":0.50732,"centerY":0.51351,"footY":0.72973,"width":0.84685,"bodyWidth":0.84104},{"centerX":0.50732,"centerY":0.53153,"footY":0.75225,"width":0.84615,"bodyWidth":0.84104},{"centerX":0.50732,"centerY":0.4955,"footY":0.68919,"width":0.83784,"bodyWidth":0.84104}],[{"centerX":0.49267,"centerY":0.48643,"footY":0.61538,"width":0.89189,"bodyWidth":0.89065},{"centerX":0.49267,"centerY":0.47738,"footY":0.63801,"width":0.88739,"bodyWidth":0.89065},{"centerX":0.49267,"centerY":0.49548,"footY":0.65158,"width":0.89593,"bodyWidth":0.89065},{"centerX":0.49267,"centerY":0.48643,"footY":0.63801,"width":0.88739,"bodyWidth":0.89065}],[{"centerX":0.50676,"centerY":0.48423,"footY":0.68018,"width":0.88288,"bodyWidth":0.86921},{"centerX":0.50676,"centerY":0.46396,"footY":0.63964,"width":0.86486,"bodyWidth":0.86921},{"centerX":0.50676,"centerY":0.49775,"footY":0.70721,"width":0.86425,"bodyWidth":0.86921},{"centerX":0.50676,"centerY":0.46622,"footY":0.64414,"width":0.86486,"bodyWidth":0.86921}],[{"centerX":0.50677,"centerY":0.4955,"footY":0.77477,"width":0.84234,"bodyWidth":0.84892},{"centerX":0.50677,"centerY":0.47973,"footY":0.74775,"width":0.84685,"bodyWidth":0.84892},{"centerX":0.50677,"centerY":0.5,"footY":0.78378,"width":0.84615,"bodyWidth":0.84892},{"centerX":0.50677,"centerY":0.47973,"footY":0.74775,"width":0.86036,"bodyWidth":0.84892}],[{"centerX":0.49888,"centerY":0.47285,"footY":0.70136,"width":0.8964,"bodyWidth":0.90304},{"centerX":0.49888,"centerY":0.47511,"footY":0.71041,"width":0.90541,"bodyWidth":0.90304},{"centerX":0.49888,"centerY":0.47059,"footY":0.69683,"width":0.90045,"bodyWidth":0.90304},{"centerX":0.49888,"centerY":0.47285,"footY":0.70588,"width":0.90991,"bodyWidth":0.90304}],[{"centerX":0.50281,"centerY":0.48649,"footY":0.6982,"width":0.90991,"bodyWidth":0.90643},{"centerX":0.50281,"centerY":0.4482,"footY":0.7027,"width":0.88739,"bodyWidth":0.90643},{"centerX":0.50281,"centerY":0.48198,"footY":0.68919,"width":0.91403,"bodyWidth":0.90643},{"centerX":0.50281,"centerY":0.48198,"footY":0.68919,"width":0.91441,"bodyWidth":0.90643}],[{"centerX":0.50169,"centerY":0.50901,"footY":0.73874,"width":0.90541,"bodyWidth":0.90416},{"centerX":0.50169,"centerY":0.47748,"footY":0.67568,"width":0.9009,"bodyWidth":0.90416},{"centerX":0.50169,"centerY":0.52928,"footY":0.77928,"width":0.89593,"bodyWidth":0.90416},{"centerX":0.50169,"centerY":0.48874,"footY":0.7027,"width":0.91441,"bodyWidth":0.90416}]],"assets/ocean-walk.png":[[{"centerX":0.50563,"centerY":0.53604,"footY":0.77477,"width":0.83333,"bodyWidth":0.82188},{"centerX":0.50563,"centerY":0.53378,"footY":0.77027,"width":0.81532,"bodyWidth":0.82188},{"centerX":0.50563,"centerY":0.54955,"footY":0.8018,"width":0.82805,"bodyWidth":0.82188},{"centerX":0.50563,"centerY":0.53153,"footY":0.76577,"width":0.81081,"bodyWidth":0.82188}],[{"centerX":0.50507,"centerY":0.50901,"footY":0.77027,"width":0.84234,"bodyWidth":0.83878},{"centerX":0.50507,"centerY":0.50901,"footY":0.77027,"width":0.84685,"bodyWidth":0.83878},{"centerX":0.50507,"centerY":0.50901,"footY":0.77027,"width":0.8371,"bodyWidth":0.83878},{"centerX":0.50507,"centerY":0.50676,"footY":0.76577,"width":0.82883,"bodyWidth":0.83878}],[{"centerX":0.50056,"centerY":0.53846,"footY":0.84163,"width":0.89189,"bodyWidth":0.8929},{"centerX":0.50056,"centerY":0.48416,"footY":0.73756,"width":0.89189,"bodyWidth":0.8929},{"centerX":0.50056,"centerY":0.52489,"footY":0.81448,"width":0.89593,"bodyWidth":0.8929},{"centerX":0.50056,"centerY":0.51131,"footY":0.78733,"width":0.89189,"bodyWidth":0.8929}],[{"centerX":0.50113,"centerY":0.47973,"footY":0.9009,"width":0.47297,"bodyWidth":0.50622},{"centerX":0.50113,"centerY":0.47973,"footY":0.9009,"width":0.51351,"bodyWidth":0.50622},{"centerX":0.50113,"centerY":0.48198,"footY":0.90541,"width":0.52036,"bodyWidth":0.50622},{"centerX":0.50113,"centerY":0.47973,"footY":0.9009,"width":0.51802,"bodyWidth":0.50622}],[{"centerX":0.5141,"centerY":0.51351,"footY":0.85135,"width":0.87838,"bodyWidth":0.87486},{"centerX":0.5141,"centerY":0.49099,"footY":0.82883,"width":0.88739,"bodyWidth":0.87486},{"centerX":0.5141,"centerY":0.5045,"footY":0.83784,"width":0.8733,"bodyWidth":0.87486},{"centerX":0.5141,"centerY":0.5045,"footY":0.83784,"width":0.86036,"bodyWidth":0.87486}],[{"centerX":0.4701,"centerY":0.49321,"footY":0.91403,"width":0.77928,"bodyWidth":0.73949},{"centerX":0.4701,"centerY":0.49321,"footY":0.91403,"width":0.71171,"bodyWidth":0.73949},{"centerX":0.4701,"centerY":0.48869,"footY":0.90498,"width":0.66968,"bodyWidth":0.73949},{"centerX":0.4701,"centerY":0.48869,"footY":0.90498,"width":0.7973,"bodyWidth":0.73949}],[{"centerX":0.49718,"centerY":0.49775,"footY":0.73874,"width":0.8964,"bodyWidth":0.89742},{"centerX":0.49718,"centerY":0.51351,"footY":0.79279,"width":0.89189,"bodyWidth":0.89742},{"centerX":0.49718,"centerY":0.52928,"footY":0.8018,"width":0.90498,"bodyWidth":0.89742},{"centerX":0.49718,"centerY":0.43243,"footY":0.62162,"width":0.8964,"bodyWidth":0.89742}],[{"centerX":0.50621,"centerY":0.4527,"footY":0.65315,"width":0.8964,"bodyWidth":0.89514},{"centerX":0.50621,"centerY":0.39189,"footY":0.65315,"width":0.90541,"bodyWidth":0.89514},{"centerX":0.50621,"centerY":0.5,"footY":0.65315,"width":0.88235,"bodyWidth":0.89514},{"centerX":0.50621,"centerY":0.4482,"footY":0.64865,"width":0.8964,"bodyWidth":0.89514}]],"assets/realistic-arctic-1.webp":[[{"centerX":0.5,"centerY":0.58333,"footY":0.85135,"width":0.77027,"bodyWidth":0.77904},{"centerX":0.5,"centerY":0.57658,"footY":0.84234,"width":0.77928,"bodyWidth":0.77904},{"centerX":0.5,"centerY":0.58784,"footY":0.85586,"width":0.78733,"bodyWidth":0.77904},{"centerX":0.5,"centerY":0.59234,"footY":0.85586,"width":0.77928,"bodyWidth":0.77904}],[{"centerX":0.49605,"centerY":0.53378,"footY":0.7973,"width":0.76126,"bodyWidth":0.7734},{"centerX":0.49605,"centerY":0.52703,"footY":0.78829,"width":0.78829,"bodyWidth":0.7734},{"centerX":0.49605,"centerY":0.54955,"footY":0.8018,"width":0.77828,"bodyWidth":0.7734},{"centerX":0.49605,"centerY":0.54054,"footY":0.7973,"width":0.76577,"bodyWidth":0.7734}],[{"centerX":0.4921,"centerY":0.49548,"footY":0.87783,"width":0.74324,"bodyWidth":0.74745},{"centerX":0.4921,"centerY":0.49774,"footY":0.88235,"width":0.73874,"bodyWidth":0.74745},{"centerX":0.4921,"centerY":0.49321,"footY":0.88235,"width":0.73756,"bodyWidth":0.74745},{"centerX":0.4921,"centerY":0.5,"footY":0.88235,"width":0.77027,"bodyWidth":0.74745}],[{"centerX":0.49267,"centerY":0.53378,"footY":0.77928,"width":0.77477,"bodyWidth":0.78918},{"centerX":0.49267,"centerY":0.5473,"footY":0.7973,"width":0.79279,"bodyWidth":0.78918},{"centerX":0.49267,"centerY":0.54955,"footY":0.8018,"width":0.79638,"bodyWidth":0.78918},{"centerX":0.49267,"centerY":0.55631,"footY":0.81081,"width":0.79279,"bodyWidth":0.78918}],[{"centerX":0.48873,"centerY":0.49099,"footY":0.70721,"width":0.76577,"bodyWidth":0.77903},{"centerX":0.48873,"centerY":0.5,"footY":0.72072,"width":0.77477,"bodyWidth":0.77903},{"centerX":0.48873,"centerY":0.5,"footY":0.71622,"width":0.78281,"bodyWidth":0.77903},{"centerX":0.48873,"centerY":0.49775,"footY":0.71622,"width":0.79279,"bodyWidth":0.77903}],[{"centerX":0.50788,"centerY":0.44796,"footY":0.79186,"width":0.67568,"bodyWidth":0.74291},{"centerX":0.50788,"centerY":0.52489,"footY":0.70588,"width":0.79279,"bodyWidth":0.74291},{"centerX":0.50788,"centerY":0.5543,"footY":0.78733,"width":0.70136,"bodyWidth":0.74291},{"centerX":0.50788,"centerY":0.52036,"footY":0.71041,"width":0.8018,"bodyWidth":0.74291}],[{"centerX":0.49549,"centerY":0.52703,"footY":0.76577,"width":0.74775,"bodyWidth":0.78807},{"centerX":0.49549,"centerY":0.49099,"footY":0.66667,"width":0.81081,"bodyWidth":0.78807},{"centerX":0.49549,"centerY":0.45495,"footY":0.59009,"width":0.80995,"bodyWidth":0.78807},{"centerX":0.49549,"centerY":0.46396,"footY":0.61712,"width":0.78378,"bodyWidth":0.78807}],[{"centerX":0.48478,"centerY":0.51802,"footY":0.73423,"width":0.76577,"bodyWidth":0.77791},{"centerX":0.48478,"centerY":0.48198,"footY":0.65315,"width":0.78829,"bodyWidth":0.77791},{"centerX":0.48478,"centerY":0.48198,"footY":0.66216,"width":0.78281,"bodyWidth":0.77791},{"centerX":0.48478,"centerY":0.47748,"footY":0.66216,"width":0.77477,"bodyWidth":0.77791}]],"assets/realistic-arctic-2.webp":[[{"centerX":0.52591,"centerY":0.54505,"footY":0.8964,"width":0.78378,"bodyWidth":0.8333},{"centerX":0.52591,"centerY":0.51577,"footY":0.89189,"width":0.84234,"bodyWidth":0.8333},{"centerX":0.52591,"centerY":0.41441,"footY":0.78829,"width":0.96833,"bodyWidth":0.8333},{"centerX":0.52591,"centerY":0.55405,"footY":0.91892,"width":0.73874,"bodyWidth":0.8333}],[{"centerX":0.52029,"centerY":0.5518,"footY":0.81081,"width":0.86036,"bodyWidth":0.85571},{"centerX":0.52029,"centerY":0.55405,"footY":0.81982,"width":0.84685,"bodyWidth":0.85571},{"centerX":0.52029,"centerY":0.55405,"footY":0.81532,"width":0.86878,"bodyWidth":0.85571},{"centerX":0.52029,"centerY":0.55631,"footY":0.81532,"width":0.84685,"bodyWidth":0.85571}],[{"centerX":0.50624,"centerY":0.45701,"footY":0.87783,"width":0.83333,"bodyWidth":0.89964},{"centerX":0.50624,"centerY":0.49548,"footY":0.73756,"width":0.95946,"bodyWidth":0.89964},{"centerX":0.50624,"centerY":0.65385,"footY":0.95475,"width":0.88235,"bodyWidth":0.89964},{"centerX":0.50624,"centerY":0.50226,"footY":0.73756,"width":0.92342,"bodyWidth":0.89964}],[{"centerX":0.51353,"centerY":0.44144,"footY":0.83333,"width":0.77477,"bodyWidth":0.83759},{"centerX":0.51353,"centerY":0.53153,"footY":0.77027,"width":0.90991,"bodyWidth":0.83759},{"centerX":0.51353,"centerY":0.72297,"footY":0.95946,"width":0.77828,"bodyWidth":0.83759},{"centerX":0.51353,"centerY":0.56081,"footY":0.71622,"width":0.88739,"bodyWidth":0.83759}],[{"centerX":0.50563,"centerY":0.47973,"footY":0.68468,"width":0.91441,"bodyWidth":0.92561},{"centerX":0.50563,"centerY":0.48198,"footY":0.68468,"width":0.92342,"bodyWidth":0.92561},{"centerX":0.50563,"centerY":0.4955,"footY":0.69369,"width":0.9457,"bodyWidth":0.92561},{"centerX":0.50563,"centerY":0.49099,"footY":0.68018,"width":0.91892,"bodyWidth":0.92561}],[{"centerX":0.50452,"centerY":0.41403,"footY":0.80543,"width":0.81532,"bodyWidth":0.885},{"centerX":0.50452,"centerY":0.54299,"footY":0.74661,"width":0.93243,"bodyWidth":0.885},{"centerX":0.50452,"centerY":0.66063,"footY":0.95928,"width":0.87783,"bodyWidth":0.885},{"centerX":0.50452,"centerY":0.5,"footY":0.65611,"width":0.91441,"bodyWidth":0.885}],[{"centerX":0.5,"centerY":0.48649,"footY":0.65766,"width":0.93694,"bodyWidth":0.94364},{"centerX":0.5,"centerY":0.46622,"footY":0.64865,"width":0.94595,"bodyWidth":0.94364},{"centerX":0.5,"centerY":0.48198,"footY":0.64865,"width":0.95475,"bodyWidth":0.94364},{"centerX":0.5,"centerY":0.48874,"footY":0.66216,"width":0.93694,"bodyWidth":0.94364}],[{"centerX":0.48647,"centerY":0.5045,"footY":0.87838,"width":0.83333,"bodyWidth":0.84218},{"centerX":0.48647,"centerY":0.49775,"footY":0.86937,"width":0.83784,"bodyWidth":0.84218},{"centerX":0.48647,"centerY":0.48649,"footY":0.86036,"width":0.85068,"bodyWidth":0.84218},{"centerX":0.48647,"centerY":0.49775,"footY":0.87838,"width":0.84685,"bodyWidth":0.84218}]],"assets/realistic-arctic-3.webp":[[{"centerX":0.51239,"centerY":0.56306,"footY":0.91892,"width":0.90541,"bodyWidth":0.91207},{"centerX":0.51239,"centerY":0.55856,"footY":0.91441,"width":0.87387,"bodyWidth":0.91207},{"centerX":0.51239,"centerY":0.56982,"footY":0.91441,"width":0.91403,"bodyWidth":0.91207},{"centerX":0.51239,"centerY":0.57432,"footY":0.91441,"width":0.95495,"bodyWidth":0.91207}],[{"centerX":0.48196,"centerY":0.5991,"footY":0.82883,"width":0.93243,"bodyWidth":0.92108},{"centerX":0.48196,"centerY":0.60135,"footY":0.84685,"width":0.91892,"bodyWidth":0.92108},{"centerX":0.48196,"centerY":0.59234,"footY":0.83784,"width":0.92308,"bodyWidth":0.92108},{"centerX":0.48196,"centerY":0.57207,"footY":0.83333,"width":0.90991,"bodyWidth":0.92108}],[{"centerX":0.4983,"centerY":0.46606,"footY":0.69683,"width":0.92342,"bodyWidth":0.92673},{"centerX":0.4983,"centerY":0.46833,"footY":0.70588,"width":0.92793,"bodyWidth":0.92673},{"centerX":0.4983,"centerY":0.47285,"footY":0.70136,"width":0.94118,"bodyWidth":0.92673},{"centerX":0.4983,"centerY":0.46833,"footY":0.69231,"width":0.91441,"bodyWidth":0.92673}],[{"centerX":0.49096,"centerY":0.43243,"footY":0.81982,"width":0.9009,"bodyWidth":0.91207},{"centerX":0.49096,"centerY":0.56081,"footY":0.77027,"width":0.90991,"bodyWidth":0.91207},{"centerX":0.49096,"centerY":0.63514,"footY":0.91441,"width":0.91403,"bodyWidth":0.91207},{"centerX":0.49096,"centerY":0.53378,"footY":0.71622,"width":0.92342,"bodyWidth":0.91207}],[{"centerX":0.5,"centerY":0.50225,"footY":0.66667,"width":0.93243,"bodyWidth":0.93461},{"centerX":0.5,"centerY":0.5518,"footY":0.74324,"width":0.92793,"bodyWidth":0.93461},{"centerX":0.5,"centerY":0.47297,"footY":0.67117,"width":0.93213,"bodyWidth":0.93461},{"centerX":0.5,"centerY":0.51351,"footY":0.67117,"width":0.94595,"bodyWidth":0.93461}],[{"centerX":0.50787,"centerY":0.42308,"footY":0.8009,"width":0.86486,"bodyWidth":0.88503},{"centerX":0.50787,"centerY":0.54977,"footY":0.79186,"width":0.88288,"bodyWidth":0.88503},{"centerX":0.50787,"centerY":0.64706,"footY":0.91403,"width":0.9095,"bodyWidth":0.88503},{"centerX":0.50787,"centerY":0.54525,"footY":0.74208,"width":0.88288,"bodyWidth":0.88503}],[{"centerX":0.49719,"centerY":0.52252,"footY":0.73423,"width":0.94144,"bodyWidth":0.93572},{"centerX":0.49719,"centerY":0.52477,"footY":0.74324,"width":0.93694,"bodyWidth":0.93572},{"centerX":0.49719,"centerY":0.47297,"footY":0.76126,"width":0.91855,"bodyWidth":0.93572},{"centerX":0.49719,"centerY":0.52928,"footY":0.74324,"width":0.94595,"bodyWidth":0.93572}],[{"centerX":0.49493,"centerY":0.4527,"footY":0.74324,"width":0.93694,"bodyWidth":0.94025},{"centerX":0.49493,"centerY":0.47973,"footY":0.7973,"width":0.94144,"bodyWidth":0.94025},{"centerX":0.49493,"centerY":0.45721,"footY":0.74775,"width":0.94118,"bodyWidth":0.94025},{"centerX":0.49493,"centerY":0.4482,"footY":0.73423,"width":0.94144,"bodyWidth":0.94025}]],"assets/realistic-dinos-1.webp":[[{"centerX":0.50225,"centerY":0.56081,"footY":0.83333,"width":0.95045,"bodyWidth":0.94815},{"centerX":0.50225,"centerY":0.56081,"footY":0.83333,"width":0.94595,"bodyWidth":0.94815},{"centerX":0.50225,"centerY":0.56306,"footY":0.83784,"width":0.95023,"bodyWidth":0.94815},{"centerX":0.50225,"centerY":0.55856,"footY":0.82883,"width":0.94595,"bodyWidth":0.94815}],[{"centerX":0.50733,"centerY":0.51126,"footY":0.7973,"width":0.95495,"bodyWidth":0.95378},{"centerX":0.50733,"centerY":0.51126,"footY":0.7973,"width":0.95045,"bodyWidth":0.95378},{"centerX":0.50733,"centerY":0.51126,"footY":0.7973,"width":0.95928,"bodyWidth":0.95378},{"centerX":0.50733,"centerY":0.51126,"footY":0.7973,"width":0.95045,"bodyWidth":0.95378}],[{"centerX":0.50733,"centerY":0.49095,"footY":0.80543,"width":0.94595,"bodyWidth":0.94702},{"centerX":0.50733,"centerY":0.49321,"footY":0.80543,"width":0.94595,"bodyWidth":0.94702},{"centerX":0.50733,"centerY":0.49095,"footY":0.80543,"width":0.95023,"bodyWidth":0.94702},{"centerX":0.50733,"centerY":0.49321,"footY":0.80543,"width":0.94595,"bodyWidth":0.94702}],[{"centerX":0.49324,"centerY":0.47297,"footY":0.91441,"width":0.92793,"bodyWidth":0.93461},{"centerX":0.49324,"centerY":0.47297,"footY":0.91441,"width":0.92793,"bodyWidth":0.93461},{"centerX":0.49324,"centerY":0.47072,"footY":0.90991,"width":0.93665,"bodyWidth":0.93461},{"centerX":0.49324,"centerY":0.47523,"footY":0.91441,"width":0.94595,"bodyWidth":0.93461}],[{"centerX":0.50563,"centerY":0.50901,"footY":0.81532,"width":0.93243,"bodyWidth":0.93913},{"centerX":0.50563,"centerY":0.51126,"footY":0.81532,"width":0.93694,"bodyWidth":0.93913},{"centerX":0.50563,"centerY":0.51351,"footY":0.81532,"width":0.9457,"bodyWidth":0.93913},{"centerX":0.50563,"centerY":0.51351,"footY":0.81532,"width":0.94144,"bodyWidth":0.93913}],[{"centerX":0.5062,"centerY":0.54299,"footY":0.76018,"width":0.94144,"bodyWidth":0.94025},{"centerX":0.5062,"centerY":0.54299,"footY":0.76018,"width":0.93694,"bodyWidth":0.94025},{"centerX":0.5062,"centerY":0.54525,"footY":0.76471,"width":0.94118,"bodyWidth":0.94025},{"centerX":0.5062,"centerY":0.54299,"footY":0.76018,"width":0.94144,"bodyWidth":0.94025}],[{"centerX":0.50056,"centerY":0.49099,"footY":0.78378,"width":0.93694,"bodyWidth":0.938},{"centerX":0.50056,"centerY":0.49099,"footY":0.78378,"width":0.93694,"bodyWidth":0.938},{"centerX":0.50056,"centerY":0.49324,"footY":0.78378,"width":0.94118,"bodyWidth":0.938},{"centerX":0.50056,"centerY":0.48874,"footY":0.77928,"width":0.93694,"bodyWidth":0.938}],[{"centerX":0.49492,"centerY":0.36937,"footY":0.66667,"width":0.91441,"bodyWidth":0.91996},{"centerX":0.49492,"centerY":0.45721,"footY":0.65766,"width":0.90541,"bodyWidth":0.91996},{"centerX":0.49492,"centerY":0.57658,"footY":0.86937,"width":0.9276,"bodyWidth":0.91996},{"centerX":0.49492,"centerY":0.46171,"footY":0.63964,"width":0.93243,"bodyWidth":0.91996}]],"assets/realistic-dinos-2.webp":[[{"centerX":0.50733,"centerY":0.57658,"footY":0.9009,"width":0.96396,"bodyWidth":0.95603},{"centerX":0.50733,"centerY":0.58108,"footY":0.8964,"width":0.95946,"bodyWidth":0.95603},{"centerX":0.50733,"centerY":0.58333,"footY":0.8964,"width":0.95928,"bodyWidth":0.95603},{"centerX":0.50733,"centerY":0.58333,"footY":0.8964,"width":0.94144,"bodyWidth":0.95603}],[{"centerX":0.50451,"centerY":0.58333,"footY":0.9009,"width":0.96847,"bodyWidth":0.96618},{"centerX":0.50451,"centerY":0.58108,"footY":0.8964,"width":0.96847,"bodyWidth":0.96618},{"centerX":0.50451,"centerY":0.58784,"footY":0.90991,"width":0.96833,"bodyWidth":0.96618},{"centerX":0.50451,"centerY":0.58333,"footY":0.8964,"width":0.95946,"bodyWidth":0.96618}],[{"centerX":0.50394,"centerY":0.59276,"footY":0.76018,"width":0.96396,"bodyWidth":0.96506},{"centerX":0.50394,"centerY":0.59276,"footY":0.76018,"width":0.96396,"bodyWidth":0.96506},{"centerX":0.50394,"centerY":0.59276,"footY":0.76018,"width":0.97285,"bodyWidth":0.96506},{"centerX":0.50394,"centerY":0.59502,"footY":0.76018,"width":0.95946,"bodyWidth":0.96506}],[{"centerX":0.50507,"centerY":0.52252,"footY":0.86486,"width":0.95946,"bodyWidth":0.95829},{"centerX":0.50507,"centerY":0.52252,"footY":0.86486,"width":0.95495,"bodyWidth":0.95829},{"centerX":0.50507,"centerY":0.52928,"footY":0.87838,"width":0.9638,"bodyWidth":0.95829},{"centerX":0.50507,"centerY":0.52027,"footY":0.86036,"width":0.95495,"bodyWidth":0.95829}],[{"centerX":0.49718,"centerY":0.54054,"footY":0.9009,"width":0.90991,"bodyWidth":0.90643},{"centerX":0.49718,"centerY":0.53829,"footY":0.8964,"width":0.9009,"bodyWidth":0.90643},{"centerX":0.49718,"centerY":0.54279,"footY":0.90541,"width":0.91403,"bodyWidth":0.90643},{"centerX":0.49718,"centerY":0.54054,"footY":0.9009,"width":0.9009,"bodyWidth":0.90643}],[{"centerX":0.48929,"centerY":0.5724,"footY":0.94118,"width":0.90541,"bodyWidth":0.89968},{"centerX":0.48929,"centerY":0.56787,"footY":0.93213,"width":0.8964,"bodyWidth":0.89968},{"centerX":0.48929,"centerY":0.5724,"footY":0.94118,"width":0.9095,"bodyWidth":0.89968},{"centerX":0.48929,"centerY":0.57014,"footY":0.93213,"width":0.88739,"bodyWidth":0.89968}],[{"centerX":0.49267,"centerY":0.58108,"footY":0.95495,"width":0.90541,"bodyWidth":0.89967},{"centerX":0.49267,"centerY":0.58333,"footY":0.95495,"width":0.9009,"bodyWidth":0.89967},{"centerX":0.49267,"centerY":0.58108,"footY":0.95045,"width":0.90498,"bodyWidth":0.89967},{"centerX":0.49267,"centerY":0.58333,"footY":0.95495,"width":0.88739,"bodyWidth":0.89967}],[{"centerX":0.49549,"centerY":0.57207,"footY":0.78378,"width":0.92342,"bodyWidth":0.91658},{"centerX":0.49549,"centerY":0.57207,"footY":0.78378,"width":0.91441,"bodyWidth":0.91658},{"centerX":0.49549,"centerY":0.57207,"footY":0.78378,"width":0.9276,"bodyWidth":0.91658},{"centerX":0.49549,"centerY":0.57207,"footY":0.78378,"width":0.9009,"bodyWidth":0.91658}]],"assets/realistic-dinos-3.webp":[[{"centerX":0.5124,"centerY":0.58559,"footY":0.85135,"width":0.91892,"bodyWidth":0.90531},{"centerX":0.5124,"centerY":0.58559,"footY":0.85586,"width":0.88739,"bodyWidth":0.90531},{"centerX":0.5124,"centerY":0.58108,"footY":0.85586,"width":0.91403,"bodyWidth":0.90531},{"centerX":0.5124,"centerY":0.58333,"footY":0.85135,"width":0.9009,"bodyWidth":0.90531}],[{"centerX":0.50338,"centerY":0.55405,"footY":0.81081,"width":0.94144,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.55631,"footY":0.81081,"width":0.93694,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.56081,"footY":0.81532,"width":0.9457,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.56532,"footY":0.81982,"width":0.94144,"bodyWidth":0.94138}],[{"centerX":0.49661,"centerY":0.54751,"footY":0.83258,"width":0.90991,"bodyWidth":0.90531},{"centerX":0.49661,"centerY":0.54525,"footY":0.83258,"width":0.89189,"bodyWidth":0.90531},{"centerX":0.49661,"centerY":0.54299,"footY":0.83258,"width":0.91403,"bodyWidth":0.90531},{"centerX":0.49661,"centerY":0.54977,"footY":0.84615,"width":0.90541,"bodyWidth":0.90531}],[{"centerX":0.49774,"centerY":0.45495,"footY":0.84234,"width":0.92342,"bodyWidth":0.92785},{"centerX":0.49774,"centerY":0.46171,"footY":0.84234,"width":0.92342,"bodyWidth":0.92785},{"centerX":0.49774,"centerY":0.45721,"footY":0.83784,"width":0.93665,"bodyWidth":0.92785},{"centerX":0.49774,"centerY":0.47072,"footY":0.84234,"width":0.92793,"bodyWidth":0.92785}],[{"centerX":0.50337,"centerY":0.52252,"footY":0.81532,"width":0.90991,"bodyWidth":0.91432},{"centerX":0.50337,"centerY":0.52027,"footY":0.81081,"width":0.90991,"bodyWidth":0.91432},{"centerX":0.50337,"centerY":0.52252,"footY":0.81532,"width":0.91855,"bodyWidth":0.91432},{"centerX":0.50337,"centerY":0.51802,"footY":0.8018,"width":0.91892,"bodyWidth":0.91432}],[{"centerX":0.49041,"centerY":0.49095,"footY":0.92308,"width":0.87387,"bodyWidth":0.87938},{"centerX":0.49041,"centerY":0.49321,"footY":0.92308,"width":0.86937,"bodyWidth":0.87938},{"centerX":0.49041,"centerY":0.49095,"footY":0.92308,"width":0.8914,"bodyWidth":0.87938},{"centerX":0.49041,"centerY":0.48643,"footY":0.91403,"width":0.88288,"bodyWidth":0.87938}],[{"centerX":0.49549,"centerY":0.54279,"footY":0.87387,"width":0.93243,"bodyWidth":0.93236},{"centerX":0.49549,"centerY":0.53829,"footY":0.86937,"width":0.93243,"bodyWidth":0.93236},{"centerX":0.49549,"centerY":0.53829,"footY":0.86036,"width":0.93665,"bodyWidth":0.93236},{"centerX":0.49549,"centerY":0.53604,"footY":0.86036,"width":0.92793,"bodyWidth":0.93236}],[{"centerX":0.50226,"centerY":0.43919,"footY":0.79279,"width":0.92342,"bodyWidth":0.92785},{"centerX":0.50226,"centerY":0.48649,"footY":0.7027,"width":0.93694,"bodyWidth":0.92785},{"centerX":0.50226,"centerY":0.61486,"footY":0.96847,"width":0.93213,"bodyWidth":0.92785},{"centerX":0.50226,"centerY":0.45946,"footY":0.65766,"width":0.91892,"bodyWidth":0.92785}]],"assets/realistic-forest-1.webp":[[{"centerX":0.5,"centerY":0.57883,"footY":0.82432,"width":0.90541,"bodyWidth":0.90531},{"centerX":0.5,"centerY":0.58108,"footY":0.82432,"width":0.90541,"bodyWidth":0.90531},{"centerX":0.5,"centerY":0.58333,"footY":0.82432,"width":0.91403,"bodyWidth":0.90531},{"centerX":0.5,"centerY":0.58559,"footY":0.82883,"width":0.8964,"bodyWidth":0.90531}],[{"centerX":0.5186,"centerY":0.51802,"footY":0.93694,"width":0.85586,"bodyWidth":0.85458},{"centerX":0.5186,"centerY":0.51577,"footY":0.93243,"width":0.86036,"bodyWidth":0.85458},{"centerX":0.5186,"centerY":0.51802,"footY":0.93694,"width":0.86878,"bodyWidth":0.85458},{"centerX":0.5186,"centerY":0.52477,"footY":0.93694,"width":0.83333,"bodyWidth":0.85458}],[{"centerX":0.50899,"centerY":0.63348,"footY":0.92308,"width":0.71622,"bodyWidth":0.77686},{"centerX":0.50899,"centerY":0.55882,"footY":0.92308,"width":0.8018,"bodyWidth":0.77686},{"centerX":0.50899,"centerY":0.47738,"footY":0.8371,"width":0.85068,"bodyWidth":0.77686},{"centerX":0.50899,"centerY":0.58824,"footY":0.92308,"width":0.73874,"bodyWidth":0.77686}],[{"centerX":0.51298,"centerY":0.60811,"footY":0.84234,"width":0.83333,"bodyWidth":0.82974},{"centerX":0.51298,"centerY":0.59459,"footY":0.83784,"width":0.80631,"bodyWidth":0.82974},{"centerX":0.51298,"centerY":0.58559,"footY":0.83333,"width":0.80995,"bodyWidth":0.82974},{"centerX":0.51298,"centerY":0.59459,"footY":0.83784,"width":0.86937,"bodyWidth":0.82974}],[{"centerX":0.47579,"centerY":0.60586,"footY":0.86486,"width":0.84685,"bodyWidth":0.86815},{"centerX":0.47579,"centerY":0.5473,"footY":0.86937,"width":0.88739,"bodyWidth":0.86815},{"centerX":0.47579,"centerY":0.43243,"footY":0.67117,"width":0.91855,"bodyWidth":0.86815},{"centerX":0.47579,"centerY":0.58559,"footY":0.85586,"width":0.81982,"bodyWidth":0.86815}],[{"centerX":0.51127,"centerY":0.52715,"footY":0.81448,"width":0.90541,"bodyWidth":0.89855},{"centerX":0.51127,"centerY":0.52715,"footY":0.81448,"width":0.89189,"bodyWidth":0.89855},{"centerX":0.51127,"centerY":0.52489,"footY":0.81448,"width":0.9095,"bodyWidth":0.89855},{"centerX":0.51127,"centerY":0.53167,"footY":0.81448,"width":0.88739,"bodyWidth":0.89855}],[{"centerX":0.5062,"centerY":0.54054,"footY":0.76577,"width":0.91892,"bodyWidth":0.90868},{"centerX":0.5062,"centerY":0.52703,"footY":0.75676,"width":0.90991,"bodyWidth":0.90868},{"centerX":0.5062,"centerY":0.54279,"footY":0.76126,"width":0.9095,"bodyWidth":0.90868},{"centerX":0.5062,"centerY":0.52928,"footY":0.75225,"width":0.8964,"bodyWidth":0.90868}],[{"centerX":0.4758,"centerY":0.41892,"footY":0.7973,"width":0.77027,"bodyWidth":0.79832},{"centerX":0.4758,"centerY":0.51126,"footY":0.71171,"width":0.77477,"bodyWidth":0.79832},{"centerX":0.4758,"centerY":0.61486,"footY":0.86036,"width":0.9095,"bodyWidth":0.79832},{"centerX":0.4758,"centerY":0.49099,"footY":0.71171,"width":0.73874,"bodyWidth":0.79832}]],"assets/realistic-forest-2.webp":[[{"centerX":0.51636,"centerY":0.68919,"footY":0.92342,"width":0.71622,"bodyWidth":0.68994},{"centerX":0.51636,"centerY":0.48423,"footY":0.77928,"width":0.67568,"bodyWidth":0.68994},{"centerX":0.51636,"centerY":0.46847,"footY":0.78378,"width":0.66516,"bodyWidth":0.68994},{"centerX":0.51636,"centerY":0.68243,"footY":0.91441,"width":0.7027,"bodyWidth":0.68994}],[{"centerX":0.51918,"centerY":0.71622,"footY":0.95946,"width":0.74775,"bodyWidth":0.72713},{"centerX":0.51918,"centerY":0.45721,"footY":0.78378,"width":0.71171,"bodyWidth":0.72713},{"centerX":0.51918,"centerY":0.43919,"footY":0.77928,"width":0.69683,"bodyWidth":0.72713},{"centerX":0.51918,"centerY":0.6982,"footY":0.92342,"width":0.75225,"bodyWidth":0.72713}],[{"centerX":0.5124,"centerY":0.5543,"footY":0.819,"width":0.85586,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.54751,"footY":0.81448,"width":0.86036,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.55204,"footY":0.819,"width":0.85973,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.5543,"footY":0.819,"width":0.85586,"bodyWidth":0.85795}],[{"centerX":0.48478,"centerY":0.60586,"footY":0.77477,"width":0.8018,"bodyWidth":0.80723},{"centerX":0.48478,"centerY":0.59685,"footY":0.77027,"width":0.8018,"bodyWidth":0.80723},{"centerX":0.48478,"centerY":0.59459,"footY":0.77477,"width":0.819,"bodyWidth":0.80723},{"centerX":0.48478,"centerY":0.59685,"footY":0.77027,"width":0.80631,"bodyWidth":0.80723}],[{"centerX":0.50053,"centerY":0.65991,"footY":0.80631,"width":0.54505,"bodyWidth":0.63151},{"centerX":0.50053,"centerY":0.58559,"footY":0.81081,"width":0.67568,"bodyWidth":0.63151},{"centerX":0.50053,"centerY":0.49099,"footY":0.71622,"width":0.77828,"bodyWidth":0.63151},{"centerX":0.50053,"centerY":0.65541,"footY":0.80631,"width":0.52703,"bodyWidth":0.63151}],[{"centerX":0.49831,"centerY":0.56335,"footY":0.77376,"width":0.86486,"bodyWidth":0.87035},{"centerX":0.49831,"centerY":0.54525,"footY":0.76923,"width":0.86486,"bodyWidth":0.87035},{"centerX":0.49831,"centerY":0.54977,"footY":0.77376,"width":0.8733,"bodyWidth":0.87035},{"centerX":0.49831,"centerY":0.54977,"footY":0.76923,"width":0.87838,"bodyWidth":0.87035}],[{"centerX":0.49436,"centerY":0.61036,"footY":0.77928,"width":0.87838,"bodyWidth":0.88502},{"centerX":0.49436,"centerY":0.5991,"footY":0.77477,"width":0.88739,"bodyWidth":0.88502},{"centerX":0.49436,"centerY":0.5991,"footY":0.77477,"width":0.89593,"bodyWidth":0.88502},{"centerX":0.49436,"centerY":0.6036,"footY":0.77477,"width":0.87838,"bodyWidth":0.88502}],[{"centerX":0.49549,"centerY":0.60586,"footY":0.79279,"width":0.86486,"bodyWidth":0.8805},{"centerX":0.49549,"centerY":0.59234,"footY":0.79279,"width":0.88739,"bodyWidth":0.8805},{"centerX":0.49549,"centerY":0.60586,"footY":0.79279,"width":0.88688,"bodyWidth":0.8805},{"centerX":0.49549,"centerY":0.60135,"footY":0.79279,"width":0.88288,"bodyWidth":0.8805}]],"assets/realistic-forest-3.webp":[[{"centerX":0.51466,"centerY":0.60135,"footY":0.82883,"width":0.84685,"bodyWidth":0.83766},{"centerX":0.51466,"centerY":0.60586,"footY":0.83333,"width":0.83784,"bodyWidth":0.83766},{"centerX":0.51466,"centerY":0.60586,"footY":0.83333,"width":0.84163,"bodyWidth":0.83766},{"centerX":0.51466,"centerY":0.60586,"footY":0.83333,"width":0.82432,"bodyWidth":0.83766}],[{"centerX":0.50958,"centerY":0.60135,"footY":0.77477,"width":0.87387,"bodyWidth":0.87936},{"centerX":0.50958,"centerY":0.58559,"footY":0.76577,"width":0.88288,"bodyWidth":0.87936},{"centerX":0.50958,"centerY":0.5991,"footY":0.77027,"width":0.87783,"bodyWidth":0.87936},{"centerX":0.50958,"centerY":0.59685,"footY":0.77027,"width":0.88288,"bodyWidth":0.87936}],[{"centerX":0.53044,"centerY":0.58145,"footY":0.82353,"width":0.86036,"bodyWidth":0.84443},{"centerX":0.53044,"centerY":0.57466,"footY":0.82353,"width":0.83784,"bodyWidth":0.84443},{"centerX":0.53044,"centerY":0.57919,"footY":0.82353,"width":0.85068,"bodyWidth":0.84443},{"centerX":0.53044,"centerY":0.57919,"footY":0.82353,"width":0.82883,"bodyWidth":0.84443}],[{"centerX":0.48818,"centerY":0.52703,"footY":0.76577,"width":0.8964,"bodyWidth":0.83664},{"centerX":0.48818,"centerY":0.43919,"footY":0.75225,"width":0.66667,"bodyWidth":0.83664},{"centerX":0.48818,"centerY":0.54054,"footY":0.73423,"width":0.93213,"bodyWidth":0.83664},{"centerX":0.48818,"centerY":0.66667,"footY":0.92342,"width":0.85135,"bodyWidth":0.83664}],[{"centerX":0.49606,"centerY":0.48649,"footY":0.85586,"width":0.86036,"bodyWidth":0.86132},{"centerX":0.49606,"centerY":0.48649,"footY":0.85586,"width":0.88288,"bodyWidth":0.86132},{"centerX":0.49606,"centerY":0.48874,"footY":0.85586,"width":0.8552,"bodyWidth":0.86132},{"centerX":0.49606,"centerY":0.48649,"footY":0.85586,"width":0.84685,"bodyWidth":0.86132}],[{"centerX":0.51071,"centerY":0.56787,"footY":0.82353,"width":0.87838,"bodyWidth":0.87712},{"centerX":0.51071,"centerY":0.55656,"footY":0.819,"width":0.88288,"bodyWidth":0.87712},{"centerX":0.51071,"centerY":0.56787,"footY":0.82353,"width":0.88235,"bodyWidth":0.87712},{"centerX":0.51071,"centerY":0.56561,"footY":0.82353,"width":0.86486,"bodyWidth":0.87712}],[{"centerX":0.51748,"centerY":0.5518,"footY":0.82883,"width":0.83333,"bodyWidth":0.82977},{"centerX":0.51748,"centerY":0.53829,"footY":0.81532,"width":0.85586,"bodyWidth":0.82977},{"centerX":0.51748,"centerY":0.55405,"footY":0.82883,"width":0.8371,"bodyWidth":0.82977},{"centerX":0.51748,"centerY":0.5518,"footY":0.82883,"width":0.79279,"bodyWidth":0.82977}],[{"centerX":0.50676,"centerY":0.55631,"footY":0.78378,"width":0.86486,"bodyWidth":0.86246},{"centerX":0.50676,"centerY":0.55405,"footY":0.78378,"width":0.86486,"bodyWidth":0.86246},{"centerX":0.50676,"centerY":0.55631,"footY":0.78378,"width":0.86878,"bodyWidth":0.86246},{"centerX":0.50676,"centerY":0.55856,"footY":0.78378,"width":0.85135,"bodyWidth":0.86246}]],"assets/realistic-jungle-1.webp":[[{"centerX":0.48705,"centerY":0.56532,"footY":0.83333,"width":0.7973,"bodyWidth":0.80497},{"centerX":0.48705,"centerY":0.56081,"footY":0.82883,"width":0.8018,"bodyWidth":0.80497},{"centerX":0.48705,"centerY":0.56982,"footY":0.82883,"width":0.819,"bodyWidth":0.80497},{"centerX":0.48705,"centerY":0.57207,"footY":0.83784,"width":0.8018,"bodyWidth":0.80497}],[{"centerX":0.48874,"centerY":0.53829,"footY":0.78829,"width":0.74775,"bodyWidth":0.78135},{"centerX":0.48874,"centerY":0.53829,"footY":0.78378,"width":0.78829,"bodyWidth":0.78135},{"centerX":0.48874,"centerY":0.53378,"footY":0.77027,"width":0.8371,"bodyWidth":0.78135},{"centerX":0.48874,"centerY":0.53604,"footY":0.77928,"width":0.75225,"bodyWidth":0.78135}],[{"centerX":0.49945,"centerY":0.49321,"footY":0.8371,"width":0.74324,"bodyWidth":0.75313},{"centerX":0.49945,"centerY":0.49321,"footY":0.8371,"width":0.76126,"bodyWidth":0.75313},{"centerX":0.49945,"centerY":0.50226,"footY":0.8371,"width":0.78281,"bodyWidth":0.75313},{"centerX":0.49945,"centerY":0.5,"footY":0.8371,"width":0.72523,"bodyWidth":0.75313}],[{"centerX":0.50733,"centerY":0.47748,"footY":0.82883,"width":0.68018,"bodyWidth":0.73513},{"centerX":0.50733,"centerY":0.5518,"footY":0.79279,"width":0.72973,"bodyWidth":0.73513},{"centerX":0.50733,"centerY":0.57658,"footY":0.77027,"width":0.79186,"bodyWidth":0.73513},{"centerX":0.50733,"centerY":0.61261,"footY":0.84234,"width":0.73874,"bodyWidth":0.73513}],[{"centerX":0.48984,"centerY":0.56306,"footY":0.74324,"width":0.58559,"bodyWidth":0.69801},{"centerX":0.48984,"centerY":0.48874,"footY":0.73874,"width":0.73423,"bodyWidth":0.69801},{"centerX":0.48984,"centerY":0.43018,"footY":0.66216,"width":0.83258,"bodyWidth":0.69801},{"centerX":0.48984,"centerY":0.58333,"footY":0.75225,"width":0.63964,"bodyWidth":0.69801}],[{"centerX":0.50229,"centerY":0.48416,"footY":0.77376,"width":0.72072,"bodyWidth":0.78361},{"centerX":0.50229,"centerY":0.47964,"footY":0.76471,"width":0.77477,"bodyWidth":0.78361},{"centerX":0.50229,"centerY":0.4819,"footY":0.76923,"width":0.84615,"bodyWidth":0.78361},{"centerX":0.50229,"centerY":0.48643,"footY":0.77376,"width":0.79279,"bodyWidth":0.78361}],[{"centerX":0.50732,"centerY":0.52477,"footY":0.79279,"width":0.76126,"bodyWidth":0.77114},{"centerX":0.50732,"centerY":0.52928,"footY":0.79279,"width":0.77928,"bodyWidth":0.77114},{"centerX":0.50732,"centerY":0.52928,"footY":0.79279,"width":0.77376,"bodyWidth":0.77114},{"centerX":0.50732,"centerY":0.52928,"footY":0.7973,"width":0.77027,"bodyWidth":0.77114}],[{"centerX":0.49716,"centerY":0.56081,"footY":0.77928,"width":0.74775,"bodyWidth":0.65152},{"centerX":0.49716,"centerY":0.48423,"footY":0.76126,"width":0.59459,"bodyWidth":0.65152},{"centerX":0.49716,"centerY":0.46396,"footY":0.78378,"width":0.54751,"bodyWidth":0.65152},{"centerX":0.49716,"centerY":0.59459,"footY":0.79279,"width":0.71622,"bodyWidth":0.65152}]],"assets/realistic-jungle-2.webp":[[{"centerX":0.4938,"centerY":0.59009,"footY":0.94595,"width":0.66216,"bodyWidth":0.68549},{"centerX":0.4938,"centerY":0.71171,"footY":0.94144,"width":0.68468,"bodyWidth":0.68549},{"centerX":0.4938,"centerY":0.68243,"footY":0.84234,"width":0.71493,"bodyWidth":0.68549},{"centerX":0.4938,"centerY":0.7545,"footY":0.99099,"width":0.68018,"bodyWidth":0.68549}],[{"centerX":0.4983,"centerY":0.7027,"footY":0.92342,"width":0.72523,"bodyWidth":0.73507},{"centerX":0.4983,"centerY":0.70045,"footY":0.92342,"width":0.72973,"bodyWidth":0.73507},{"centerX":0.4983,"centerY":0.71171,"footY":0.93243,"width":0.74208,"bodyWidth":0.73507},{"centerX":0.4983,"centerY":0.70946,"footY":0.93243,"width":0.74324,"bodyWidth":0.73507}],[{"centerX":0.49943,"centerY":0.69231,"footY":0.8552,"width":0.73874,"bodyWidth":0.73732},{"centerX":0.49943,"centerY":0.68778,"footY":0.84615,"width":0.73423,"bodyWidth":0.73732},{"centerX":0.49943,"centerY":0.69231,"footY":0.8552,"width":0.73756,"bodyWidth":0.73732},{"centerX":0.49943,"centerY":0.69231,"footY":0.85068,"width":0.73874,"bodyWidth":0.73732}],[{"centerX":0.50507,"centerY":0.60586,"footY":0.80631,"width":0.56306,"bodyWidth":0.56597},{"centerX":0.50507,"centerY":0.60811,"footY":0.80631,"width":0.54505,"bodyWidth":0.56597},{"centerX":0.50507,"centerY":0.61261,"footY":0.81982,"width":0.58371,"bodyWidth":0.56597},{"centerX":0.50507,"centerY":0.61937,"footY":0.82432,"width":0.57207,"bodyWidth":0.56597}],[{"centerX":0.49886,"centerY":0.52703,"footY":0.7027,"width":0.68468,"bodyWidth":0.66854},{"centerX":0.49886,"centerY":0.51802,"footY":0.7027,"width":0.63964,"bodyWidth":0.66854},{"centerX":0.49886,"centerY":0.51802,"footY":0.7027,"width":0.66968,"bodyWidth":0.66854},{"centerX":0.49886,"centerY":0.52252,"footY":0.7027,"width":0.68018,"bodyWidth":0.66854}],[{"centerX":0.49718,"centerY":0.46154,"footY":0.57919,"width":0.71622,"bodyWidth":0.71928},{"centerX":0.49718,"centerY":0.46154,"footY":0.58371,"width":0.71171,"bodyWidth":0.71928},{"centerX":0.49718,"centerY":0.45928,"footY":0.57919,"width":0.72398,"bodyWidth":0.71928},{"centerX":0.49718,"centerY":0.46154,"footY":0.57919,"width":0.72523,"bodyWidth":0.71928}],[{"centerX":0.49099,"centerY":0.39189,"footY":0.50901,"width":0.6982,"bodyWidth":0.70915},{"centerX":0.49099,"centerY":0.39414,"footY":0.50901,"width":0.6982,"bodyWidth":0.70915},{"centerX":0.49099,"centerY":0.40315,"footY":0.5045,"width":0.71946,"bodyWidth":0.70915},{"centerX":0.49099,"centerY":0.42117,"footY":0.5,"width":0.72072,"bodyWidth":0.70915}],[{"centerX":0.50056,"centerY":0.44369,"footY":0.76577,"width":0.68468,"bodyWidth":0.68546},{"centerX":0.50056,"centerY":0.56081,"footY":0.77027,"width":0.67568,"bodyWidth":0.68546},{"centerX":0.50056,"centerY":0.52703,"footY":0.7027,"width":0.69231,"bodyWidth":0.68546},{"centerX":0.50056,"centerY":0.58784,"footY":0.82432,"width":0.68919,"bodyWidth":0.68546}]],"assets/realistic-jungle-3.webp":[[{"centerX":0.50733,"centerY":0.58784,"footY":0.81982,"width":0.93243,"bodyWidth":0.93348},{"centerX":0.50733,"centerY":0.58559,"footY":0.81532,"width":0.93243,"bodyWidth":0.93348},{"centerX":0.50733,"centerY":0.59009,"footY":0.82432,"width":0.93213,"bodyWidth":0.93348},{"centerX":0.50733,"centerY":0.59234,"footY":0.82883,"width":0.93694,"bodyWidth":0.93348}],[{"centerX":0.48253,"centerY":0.56532,"footY":0.81081,"width":0.90541,"bodyWidth":0.91771},{"centerX":0.48253,"centerY":0.56532,"footY":0.81081,"width":0.91441,"bodyWidth":0.91771},{"centerX":0.48253,"centerY":0.56306,"footY":0.80631,"width":0.92308,"bodyWidth":0.91771},{"centerX":0.48253,"centerY":0.56306,"footY":0.81081,"width":0.92793,"bodyWidth":0.91771}],[{"centerX":0.50001,"centerY":0.5543,"footY":0.8552,"width":0.90541,"bodyWidth":0.90755},{"centerX":0.50001,"centerY":0.5543,"footY":0.8552,"width":0.8964,"bodyWidth":0.90755},{"centerX":0.50001,"centerY":0.5543,"footY":0.84615,"width":0.90045,"bodyWidth":0.90755},{"centerX":0.50001,"centerY":0.5543,"footY":0.85973,"width":0.92793,"bodyWidth":0.90755}],[{"centerX":0.5045,"centerY":0.5518,"footY":0.7973,"width":0.8964,"bodyWidth":0.89856},{"centerX":0.5045,"centerY":0.54955,"footY":0.7973,"width":0.9009,"bodyWidth":0.89856},{"centerX":0.5045,"centerY":0.5473,"footY":0.79279,"width":0.91855,"bodyWidth":0.89856},{"centerX":0.5045,"centerY":0.55631,"footY":0.79279,"width":0.87838,"bodyWidth":0.89856}],[{"centerX":0.49493,"centerY":0.53153,"footY":0.92342,"width":0.85135,"bodyWidth":0.87035},{"centerX":0.49493,"centerY":0.51126,"footY":0.91892,"width":0.86937,"bodyWidth":0.87035},{"centerX":0.49493,"centerY":0.38964,"footY":0.72973,"width":0.8733,"bodyWidth":0.87035},{"centerX":0.49493,"centerY":0.53153,"footY":0.92342,"width":0.88739,"bodyWidth":0.87035}],[{"centerX":0.48985,"centerY":0.55882,"footY":0.79638,"width":0.91441,"bodyWidth":0.92785},{"centerX":0.48985,"centerY":0.55882,"footY":0.79638,"width":0.92342,"bodyWidth":0.92785},{"centerX":0.48985,"centerY":0.55204,"footY":0.78281,"width":0.93213,"bodyWidth":0.92785},{"centerX":0.48985,"centerY":0.55656,"footY":0.79638,"width":0.94144,"bodyWidth":0.92785}],[{"centerX":0.5045,"centerY":0.55405,"footY":0.81982,"width":0.94144,"bodyWidth":0.94138},{"centerX":0.5045,"centerY":0.5518,"footY":0.81982,"width":0.93694,"bodyWidth":0.94138},{"centerX":0.5045,"centerY":0.5518,"footY":0.81982,"width":0.94118,"bodyWidth":0.94138},{"centerX":0.5045,"centerY":0.55405,"footY":0.81982,"width":0.94595,"bodyWidth":0.94138}],[{"centerX":0.50058,"centerY":0.49324,"footY":0.85586,"width":0.88288,"bodyWidth":0.88621},{"centerX":0.50058,"centerY":0.4955,"footY":0.85135,"width":0.85135,"bodyWidth":0.88621},{"centerX":0.50058,"centerY":0.50676,"footY":0.85135,"width":0.95928,"bodyWidth":0.88621},{"centerX":0.50058,"centerY":0.50901,"footY":0.85586,"width":0.85135,"bodyWidth":0.88621}]],"assets/realistic-ocean-1.webp":[[{"centerX":0.50507,"centerY":0.57883,"footY":0.75676,"width":0.7027,"bodyWidth":0.69897},{"centerX":0.50507,"centerY":0.56982,"footY":0.74775,"width":0.7027,"bodyWidth":0.69897},{"centerX":0.50507,"centerY":0.56757,"footY":0.74775,"width":0.68778,"bodyWidth":0.69897},{"centerX":0.50507,"centerY":0.56081,"footY":0.74324,"width":0.7027,"bodyWidth":0.69897}],[{"centerX":0.51071,"centerY":0.52027,"footY":0.71171,"width":0.68919,"bodyWidth":0.69672},{"centerX":0.51071,"centerY":0.52027,"footY":0.71171,"width":0.6982,"bodyWidth":0.69672},{"centerX":0.51071,"centerY":0.51351,"footY":0.71171,"width":0.68778,"bodyWidth":0.69672},{"centerX":0.51071,"centerY":0.51802,"footY":0.71171,"width":0.71171,"bodyWidth":0.69672}],[{"centerX":0.51127,"centerY":0.53394,"footY":0.75113,"width":0.6982,"bodyWidth":0.70463},{"centerX":0.51127,"centerY":0.55204,"footY":0.80543,"width":0.7027,"bodyWidth":0.70463},{"centerX":0.51127,"centerY":0.43891,"footY":0.61991,"width":0.71493,"bodyWidth":0.70463},{"centerX":0.51127,"centerY":0.52715,"footY":0.74661,"width":0.7027,"bodyWidth":0.70463}],[{"centerX":0.54058,"centerY":0.45946,"footY":0.78378,"width":0.35586,"bodyWidth":0.3574},{"centerX":0.54058,"centerY":0.45946,"footY":0.77928,"width":0.35586,"bodyWidth":0.3574},{"centerX":0.54058,"centerY":0.4527,"footY":0.76577,"width":0.37104,"bodyWidth":0.3574},{"centerX":0.54058,"centerY":0.46396,"footY":0.79279,"width":0.34685,"bodyWidth":0.3574}],[{"centerX":0.51016,"centerY":0.47973,"footY":0.73423,"width":0.74324,"bodyWidth":0.74744},{"centerX":0.51016,"centerY":0.49324,"footY":0.77027,"width":0.76577,"bodyWidth":0.74744},{"centerX":0.51016,"centerY":0.45495,"footY":0.72523,"width":0.72851,"bodyWidth":0.74744},{"centerX":0.51016,"centerY":0.47748,"footY":0.72973,"width":0.75225,"bodyWidth":0.74744}],[{"centerX":0.49997,"centerY":0.4819,"footY":0.83258,"width":0.57207,"bodyWidth":0.56936},{"centerX":0.49997,"centerY":0.47511,"footY":0.73756,"width":0.46847,"bodyWidth":0.56936},{"centerX":0.49997,"centerY":0.47511,"footY":0.79186,"width":0.59276,"bodyWidth":0.56936},{"centerX":0.49997,"centerY":0.45475,"footY":0.819,"width":0.64414,"bodyWidth":0.56936}],[{"centerX":0.49999,"centerY":0.47748,"footY":0.7027,"width":0.73874,"bodyWidth":0.74973},{"centerX":0.49999,"centerY":0.41892,"footY":0.58559,"width":0.74775,"bodyWidth":0.74973},{"centerX":0.49999,"centerY":0.43919,"footY":0.61261,"width":0.76018,"bodyWidth":0.74973},{"centerX":0.49999,"centerY":0.4527,"footY":0.64865,"width":0.75225,"bodyWidth":0.74973}],[{"centerX":0.50055,"centerY":0.47523,"footY":0.61261,"width":0.74775,"bodyWidth":0.71927},{"centerX":0.50055,"centerY":0.42568,"footY":0.61712,"width":0.6982,"bodyWidth":0.71927},{"centerX":0.50055,"centerY":0.46396,"footY":0.63063,"width":0.70588,"bodyWidth":0.71927},{"centerX":0.50055,"centerY":0.5518,"footY":0.72523,"width":0.72523,"bodyWidth":0.71927}]],"assets/realistic-ocean-2.webp":[[{"centerX":0.51803,"centerY":0.55405,"footY":0.75676,"width":0.81532,"bodyWidth":0.79257},{"centerX":0.51803,"centerY":0.53604,"footY":0.73874,"width":0.77027,"bodyWidth":0.79257},{"centerX":0.51803,"centerY":0.54505,"footY":0.75676,"width":0.8009,"bodyWidth":0.79257},{"centerX":0.51803,"centerY":0.54279,"footY":0.75225,"width":0.78378,"bodyWidth":0.79257}],[{"centerX":0.49718,"centerY":0.48423,"footY":0.72523,"width":0.85586,"bodyWidth":0.85908},{"centerX":0.49718,"centerY":0.44595,"footY":0.71171,"width":0.84685,"bodyWidth":0.85908},{"centerX":0.49718,"centerY":0.51351,"footY":0.72072,"width":0.85973,"bodyWidth":0.85908},{"centerX":0.49718,"centerY":0.50901,"footY":0.72973,"width":0.87387,"bodyWidth":0.85908}],[{"centerX":0.51241,"centerY":0.50452,"footY":0.88688,"width":0.86036,"bodyWidth":0.83988},{"centerX":0.51241,"centerY":0.50226,"footY":0.88688,"width":0.81982,"bodyWidth":0.83988},{"centerX":0.51241,"centerY":0.52715,"footY":0.88235,"width":0.819,"bodyWidth":0.83988},{"centerX":0.51241,"centerY":0.50452,"footY":0.83258,"width":0.86036,"bodyWidth":0.83988}],[{"centerX":0.50451,"centerY":0.51126,"footY":0.85135,"width":0.84685,"bodyWidth":0.81736},{"centerX":0.50451,"centerY":0.51351,"footY":0.84234,"width":0.81081,"bodyWidth":0.81736},{"centerX":0.50451,"centerY":0.51351,"footY":0.83333,"width":0.81448,"bodyWidth":0.81736},{"centerX":0.50451,"centerY":0.51577,"footY":0.83784,"width":0.7973,"bodyWidth":0.81736}],[{"centerX":0.51068,"centerY":0.47523,"footY":0.76126,"width":0.8964,"bodyWidth":0.83428},{"centerX":0.51068,"centerY":0.4527,"footY":0.72973,"width":0.8018,"bodyWidth":0.83428},{"centerX":0.51068,"centerY":0.52928,"footY":0.78378,"width":0.84163,"bodyWidth":0.83428},{"centerX":0.51068,"centerY":0.52928,"footY":0.87838,"width":0.7973,"bodyWidth":0.83428}],[{"centerX":0.48873,"centerY":0.43439,"footY":0.67421,"width":0.85135,"bodyWidth":0.83763},{"centerX":0.48873,"centerY":0.42308,"footY":0.65611,"width":0.84234,"bodyWidth":0.83763},{"centerX":0.48873,"centerY":0.42534,"footY":0.67421,"width":0.819,"bodyWidth":0.83763},{"centerX":0.48873,"centerY":0.44118,"footY":0.68778,"width":0.83784,"bodyWidth":0.83763}],[{"centerX":0.49774,"centerY":0.45946,"footY":0.6982,"width":0.88739,"bodyWidth":0.88952},{"centerX":0.49774,"centerY":0.45946,"footY":0.6982,"width":0.89189,"bodyWidth":0.88952},{"centerX":0.49774,"centerY":0.45946,"footY":0.6982,"width":0.8914,"bodyWidth":0.88952},{"centerX":0.49774,"centerY":0.46171,"footY":0.6982,"width":0.88739,"bodyWidth":0.88952}],[{"centerX":0.49944,"centerY":0.46171,"footY":0.85135,"width":0.88739,"bodyWidth":0.88388},{"centerX":0.49944,"centerY":0.45495,"footY":0.84234,"width":0.87838,"bodyWidth":0.88388},{"centerX":0.49944,"centerY":0.44369,"footY":0.81982,"width":0.88688,"bodyWidth":0.88388},{"centerX":0.49944,"centerY":0.45721,"footY":0.84685,"width":0.88288,"bodyWidth":0.88388}]],"assets/realistic-ocean-3.webp":[[{"centerX":0.50225,"centerY":0.61261,"footY":0.74324,"width":0.8964,"bodyWidth":0.88728},{"centerX":0.50225,"centerY":0.53378,"footY":0.73423,"width":0.87387,"bodyWidth":0.88728},{"centerX":0.50225,"centerY":0.60811,"footY":0.76126,"width":0.9095,"bodyWidth":0.88728},{"centerX":0.50225,"centerY":0.6464,"footY":0.84685,"width":0.86937,"bodyWidth":0.88728}],[{"centerX":0.49493,"centerY":0.56081,"footY":0.78378,"width":0.88739,"bodyWidth":0.87262},{"centerX":0.49493,"centerY":0.5518,"footY":0.81532,"width":0.85586,"bodyWidth":0.87262},{"centerX":0.49493,"centerY":0.55405,"footY":0.77477,"width":0.88688,"bodyWidth":0.87262},{"centerX":0.49493,"centerY":0.53153,"footY":0.78829,"width":0.86036,"bodyWidth":0.87262}],[{"centerX":0.49943,"centerY":0.5,"footY":0.66063,"width":0.9009,"bodyWidth":0.90643},{"centerX":0.49943,"centerY":0.45701,"footY":0.65158,"width":0.90991,"bodyWidth":0.90643},{"centerX":0.49943,"centerY":0.50452,"footY":0.65158,"width":0.91403,"bodyWidth":0.90643},{"centerX":0.49943,"centerY":0.5181,"footY":0.70588,"width":0.9009,"bodyWidth":0.90643}],[{"centerX":0.50789,"centerY":0.49324,"footY":0.67568,"width":0.90541,"bodyWidth":0.90531},{"centerX":0.50789,"centerY":0.49099,"footY":0.67568,"width":0.8964,"bodyWidth":0.90531},{"centerX":0.50789,"centerY":0.52027,"footY":0.73423,"width":0.91855,"bodyWidth":0.90531},{"centerX":0.50789,"centerY":0.45721,"footY":0.62162,"width":0.9009,"bodyWidth":0.90531}],[{"centerX":0.50901,"centerY":0.4955,"footY":0.78829,"width":0.85586,"bodyWidth":0.84892},{"centerX":0.50901,"centerY":0.52477,"footY":0.85135,"width":0.84685,"bodyWidth":0.84892},{"centerX":0.50901,"centerY":0.49099,"footY":0.77928,"width":0.84163,"bodyWidth":0.84892},{"centerX":0.50901,"centerY":0.51802,"footY":0.83784,"width":0.85135,"bodyWidth":0.84892}],[{"centerX":0.51465,"centerY":0.44118,"footY":0.68778,"width":0.93243,"bodyWidth":0.93012},{"centerX":0.51465,"centerY":0.45023,"footY":0.70588,"width":0.92342,"bodyWidth":0.93012},{"centerX":0.51465,"centerY":0.43439,"footY":0.68326,"width":0.9457,"bodyWidth":0.93012},{"centerX":0.51465,"centerY":0.45928,"footY":0.71041,"width":0.91892,"bodyWidth":0.93012}],[{"centerX":0.51296,"centerY":0.51126,"footY":0.73874,"width":0.93243,"bodyWidth":0.92222},{"centerX":0.51296,"centerY":0.48423,"footY":0.68919,"width":0.92342,"bodyWidth":0.92222},{"centerX":0.51296,"centerY":0.50676,"footY":0.72973,"width":0.93213,"bodyWidth":0.92222},{"centerX":0.51296,"centerY":0.4955,"footY":0.71171,"width":0.9009,"bodyWidth":0.92222}],[{"centerX":0.50056,"centerY":0.52703,"footY":0.77928,"width":0.93243,"bodyWidth":0.93575},{"centerX":0.50056,"centerY":0.48649,"footY":0.72973,"width":0.93694,"bodyWidth":0.93575},{"centerX":0.50056,"centerY":0.46171,"footY":0.66667,"width":0.94118,"bodyWidth":0.93575},{"centerX":0.50056,"centerY":0.53378,"footY":0.81532,"width":0.93243,"bodyWidth":0.93575}]],"assets/realistic-savanna-1.webp":[[{"centerX":0.50452,"centerY":0.63964,"footY":0.83333,"width":0.75225,"bodyWidth":0.75425},{"centerX":0.50452,"centerY":0.63739,"footY":0.83333,"width":0.75676,"bodyWidth":0.75425},{"centerX":0.50452,"centerY":0.63514,"footY":0.83333,"width":0.77376,"bodyWidth":0.75425},{"centerX":0.50452,"centerY":0.63739,"footY":0.83333,"width":0.73423,"bodyWidth":0.75425}],[{"centerX":0.50733,"centerY":0.52252,"footY":0.7973,"width":0.76577,"bodyWidth":0.75762},{"centerX":0.50733,"centerY":0.52477,"footY":0.8018,"width":0.75676,"bodyWidth":0.75762},{"centerX":0.50733,"centerY":0.52027,"footY":0.8018,"width":0.76923,"bodyWidth":0.75762},{"centerX":0.50733,"centerY":0.52477,"footY":0.8018,"width":0.73874,"bodyWidth":0.75762}],[{"centerX":0.51465,"centerY":0.54525,"footY":0.93665,"width":0.66667,"bodyWidth":0.6866},{"centerX":0.51465,"centerY":0.54072,"footY":0.93665,"width":0.68919,"bodyWidth":0.6866},{"centerX":0.51465,"centerY":0.54072,"footY":0.93665,"width":0.70588,"bodyWidth":0.6866},{"centerX":0.51465,"centerY":0.54299,"footY":0.93665,"width":0.68468,"bodyWidth":0.6866}],[{"centerX":0.52141,"centerY":0.55405,"footY":0.82432,"width":0.77027,"bodyWidth":0.761},{"centerX":0.52141,"centerY":0.55631,"footY":0.82883,"width":0.76126,"bodyWidth":0.761},{"centerX":0.52141,"centerY":0.55856,"footY":0.82883,"width":0.76471,"bodyWidth":0.761},{"centerX":0.52141,"centerY":0.56081,"footY":0.82883,"width":0.74775,"bodyWidth":0.761}],[{"centerX":0.49042,"centerY":0.51351,"footY":0.76126,"width":0.77477,"bodyWidth":0.77114},{"centerX":0.49042,"centerY":0.51802,"footY":0.76126,"width":0.77027,"bodyWidth":0.77114},{"centerX":0.49042,"centerY":0.52027,"footY":0.76126,"width":0.77376,"bodyWidth":0.77114},{"centerX":0.49042,"centerY":0.52252,"footY":0.76126,"width":0.76577,"bodyWidth":0.77114}],[{"centerX":0.50901,"centerY":0.44344,"footY":0.77376,"width":0.71171,"bodyWidth":0.7114},{"centerX":0.50901,"centerY":0.44344,"footY":0.77376,"width":0.71171,"bodyWidth":0.7114},{"centerX":0.50901,"centerY":0.4457,"footY":0.77828,"width":0.72851,"bodyWidth":0.7114},{"centerX":0.50901,"centerY":0.44344,"footY":0.77828,"width":0.69369,"bodyWidth":0.7114}],[{"centerX":0.50113,"centerY":0.45721,"footY":0.68018,"width":0.78829,"bodyWidth":0.79031},{"centerX":0.50113,"centerY":0.45721,"footY":0.68018,"width":0.80631,"bodyWidth":0.79031},{"centerX":0.50113,"centerY":0.45721,"footY":0.68018,"width":0.79638,"bodyWidth":0.79031},{"centerX":0.50113,"centerY":0.45495,"footY":0.68018,"width":0.77027,"bodyWidth":0.79031}],[{"centerX":0.49155,"centerY":0.47072,"footY":0.83333,"width":0.59009,"bodyWidth":0.59302},{"centerX":0.49155,"centerY":0.47297,"footY":0.83333,"width":0.58559,"bodyWidth":0.59302},{"centerX":0.49155,"centerY":0.47072,"footY":0.83333,"width":0.59729,"bodyWidth":0.59302},{"centerX":0.49155,"centerY":0.47297,"footY":0.83333,"width":0.5991,"bodyWidth":0.59302}]],"assets/realistic-savanna-2.webp":[[{"centerX":0.50619,"centerY":0.52703,"footY":0.7973,"width":0.88288,"bodyWidth":0.87713},{"centerX":0.50619,"centerY":0.52477,"footY":0.79279,"width":0.89189,"bodyWidth":0.87713},{"centerX":0.50619,"centerY":0.52477,"footY":0.79279,"width":0.89593,"bodyWidth":0.87713},{"centerX":0.50619,"centerY":0.52703,"footY":0.7973,"width":0.83784,"bodyWidth":0.87713}],[{"centerX":0.50168,"centerY":0.47297,"footY":0.81081,"width":0.88739,"bodyWidth":0.88616},{"centerX":0.50168,"centerY":0.48198,"footY":0.8018,"width":0.88288,"bodyWidth":0.88616},{"centerX":0.50168,"centerY":0.51126,"footY":0.81081,"width":0.9095,"bodyWidth":0.88616},{"centerX":0.50168,"centerY":0.49324,"footY":0.80631,"width":0.86486,"bodyWidth":0.88616}],[{"centerX":0.50902,"centerY":0.50905,"footY":0.83258,"width":0.95495,"bodyWidth":0.95716},{"centerX":0.50902,"centerY":0.50452,"footY":0.82805,"width":0.95946,"bodyWidth":0.95716},{"centerX":0.50902,"centerY":0.50679,"footY":0.83258,"width":0.95928,"bodyWidth":0.95716},{"centerX":0.50902,"centerY":0.50905,"footY":0.83258,"width":0.95495,"bodyWidth":0.95716}],[{"centerX":0.48027,"centerY":0.48423,"footY":0.90991,"width":0.67568,"bodyWidth":0.68995},{"centerX":0.48027,"centerY":0.48423,"footY":0.90991,"width":0.73874,"bodyWidth":0.68995},{"centerX":0.48027,"centerY":0.48423,"footY":0.90991,"width":0.67421,"bodyWidth":0.68995},{"centerX":0.48027,"centerY":0.48423,"footY":0.90991,"width":0.67117,"bodyWidth":0.68995}],[{"centerX":0.50902,"centerY":0.54955,"footY":0.81532,"width":0.93694,"bodyWidth":0.93461},{"centerX":0.50902,"centerY":0.54955,"footY":0.81532,"width":0.94144,"bodyWidth":0.93461},{"centerX":0.50902,"centerY":0.54955,"footY":0.81532,"width":0.93213,"bodyWidth":0.93461},{"centerX":0.50902,"centerY":0.54955,"footY":0.81532,"width":0.92793,"bodyWidth":0.93461}],[{"centerX":0.49775,"centerY":0.5181,"footY":0.76018,"width":0.92793,"bodyWidth":0.93237},{"centerX":0.49775,"centerY":0.49548,"footY":0.74208,"width":0.92793,"bodyWidth":0.93237},{"centerX":0.49775,"centerY":0.50905,"footY":0.76018,"width":0.94118,"bodyWidth":0.93237},{"centerX":0.49775,"centerY":0.50905,"footY":0.76018,"width":0.93243,"bodyWidth":0.93237}],[{"centerX":0.50338,"centerY":0.50901,"footY":0.76577,"width":0.94144,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.50901,"footY":0.76577,"width":0.93694,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.50901,"footY":0.76577,"width":0.9457,"bodyWidth":0.94138},{"centerX":0.50338,"centerY":0.50901,"footY":0.76577,"width":0.94144,"bodyWidth":0.94138}],[{"centerX":0.52086,"centerY":0.51802,"footY":0.81081,"width":0.94595,"bodyWidth":0.93122},{"centerX":0.52086,"centerY":0.51577,"footY":0.81081,"width":0.95045,"bodyWidth":0.93122},{"centerX":0.52086,"centerY":0.51577,"footY":0.81081,"width":0.92308,"bodyWidth":0.93122},{"centerX":0.52086,"centerY":0.51126,"footY":0.80631,"width":0.90541,"bodyWidth":0.93122}]],"assets/realistic-savanna-3.webp":[[{"centerX":0.50338,"centerY":0.59234,"footY":0.84234,"width":0.66667,"bodyWidth":0.67531},{"centerX":0.50338,"centerY":0.59234,"footY":0.84234,"width":0.68018,"bodyWidth":0.67531},{"centerX":0.50338,"centerY":0.59459,"footY":0.84685,"width":0.67873,"bodyWidth":0.67531},{"centerX":0.50338,"centerY":0.59234,"footY":0.84234,"width":0.67568,"bodyWidth":0.67531}],[{"centerX":0.5,"centerY":0.55631,"footY":0.78829,"width":0.70721,"bodyWidth":0.71816},{"centerX":0.5,"centerY":0.55631,"footY":0.78829,"width":0.72072,"bodyWidth":0.71816},{"centerX":0.5,"centerY":0.56306,"footY":0.79279,"width":0.72851,"bodyWidth":0.71816},{"centerX":0.5,"centerY":0.55631,"footY":0.78829,"width":0.71622,"bodyWidth":0.71816}],[{"centerX":0.50057,"centerY":0.5181,"footY":0.8371,"width":0.62162,"bodyWidth":0.61784},{"centerX":0.50057,"centerY":0.5181,"footY":0.8371,"width":0.6036,"bodyWidth":0.61784},{"centerX":0.50057,"centerY":0.51357,"footY":0.83258,"width":0.63801,"bodyWidth":0.61784},{"centerX":0.50057,"centerY":0.5181,"footY":0.84163,"width":0.60811,"bodyWidth":0.61784}],[{"centerX":0.5124,"centerY":0.5,"footY":0.7027,"width":0.72072,"bodyWidth":0.67078},{"centerX":0.5124,"centerY":0.46847,"footY":0.72523,"width":0.60811,"bodyWidth":0.67078},{"centerX":0.5124,"centerY":0.45946,"footY":0.71171,"width":0.65611,"bodyWidth":0.67078},{"centerX":0.5124,"centerY":0.58559,"footY":0.80631,"width":0.6982,"bodyWidth":0.67078}],[{"centerX":0.49267,"centerY":0.49775,"footY":0.76126,"width":0.65766,"bodyWidth":0.67646},{"centerX":0.49267,"centerY":0.5,"footY":0.77027,"width":0.67117,"bodyWidth":0.67646},{"centerX":0.49267,"centerY":0.5045,"footY":0.77027,"width":0.69231,"bodyWidth":0.67646},{"centerX":0.49267,"centerY":0.5,"footY":0.77027,"width":0.68468,"bodyWidth":0.67646}],[{"centerX":0.51238,"centerY":0.43213,"footY":0.75113,"width":0.63063,"bodyWidth":0.63476},{"centerX":0.51238,"centerY":0.43213,"footY":0.75566,"width":0.64865,"bodyWidth":0.63476},{"centerX":0.51238,"centerY":0.42986,"footY":0.75566,"width":0.66968,"bodyWidth":0.63476},{"centerX":0.51238,"centerY":0.42986,"footY":0.75566,"width":0.59009,"bodyWidth":0.63476}],[{"centerX":0.49267,"centerY":0.47297,"footY":0.74324,"width":0.61712,"bodyWidth":0.6133},{"centerX":0.49267,"centerY":0.47297,"footY":0.74324,"width":0.60811,"bodyWidth":0.6133},{"centerX":0.49267,"centerY":0.47297,"footY":0.74324,"width":0.61538,"bodyWidth":0.6133},{"centerX":0.49267,"centerY":0.47297,"footY":0.74324,"width":0.61261,"bodyWidth":0.6133}],[{"centerX":0.48874,"centerY":0.49099,"footY":0.7027,"width":0.67568,"bodyWidth":0.68885},{"centerX":0.48874,"centerY":0.49099,"footY":0.7027,"width":0.6982,"bodyWidth":0.68885},{"centerX":0.48874,"centerY":0.4955,"footY":0.70721,"width":0.70136,"bodyWidth":0.68885},{"centerX":0.48874,"centerY":0.48874,"footY":0.6982,"width":0.68018,"bodyWidth":0.68885}]],"assets/savanna-extra.webp":[[{"centerX":0.50621,"centerY":0.58564,"footY":0.85635,"width":0.9337,"bodyWidth":0.92403},{"centerX":0.50621,"centerY":0.58011,"footY":0.85635,"width":0.91713,"bodyWidth":0.92403},{"centerX":0.50621,"centerY":0.5884,"footY":0.85635,"width":0.92818,"bodyWidth":0.92403},{"centerX":0.50621,"centerY":0.59392,"footY":0.85635,"width":0.91713,"bodyWidth":0.92403}],[{"centerX":0.49102,"centerY":0.53867,"footY":0.79006,"width":0.90608,"bodyWidth":0.90746},{"centerX":0.49102,"centerY":0.53867,"footY":0.78453,"width":0.89503,"bodyWidth":0.90746},{"centerX":0.49102,"centerY":0.5442,"footY":0.79558,"width":0.9116,"bodyWidth":0.90746},{"centerX":0.49102,"centerY":0.54144,"footY":0.79558,"width":0.91713,"bodyWidth":0.90746}],[{"centerX":0.49172,"centerY":0.54972,"footY":0.79558,"width":0.9116,"bodyWidth":0.90884},{"centerX":0.49172,"centerY":0.54696,"footY":0.79006,"width":0.89503,"bodyWidth":0.90884},{"centerX":0.49172,"centerY":0.55249,"footY":0.8011,"width":0.9116,"bodyWidth":0.90884},{"centerX":0.49172,"centerY":0.55249,"footY":0.8011,"width":0.91713,"bodyWidth":0.90884}],[{"centerX":0.52624,"centerY":0.53867,"footY":0.8232,"width":0.85635,"bodyWidth":0.85083},{"centerX":0.52624,"centerY":0.53591,"footY":0.8232,"width":0.85083,"bodyWidth":0.85083},{"centerX":0.52624,"centerY":0.54144,"footY":0.8232,"width":0.85635,"bodyWidth":0.85083},{"centerX":0.52624,"centerY":0.53867,"footY":0.82873,"width":0.83978,"bodyWidth":0.85083}],[{"centerX":0.50276,"centerY":0.51657,"footY":0.81768,"width":0.89503,"bodyWidth":0.8895},{"centerX":0.50276,"centerY":0.51657,"footY":0.81768,"width":0.88398,"bodyWidth":0.8895},{"centerX":0.50276,"centerY":0.51657,"footY":0.81768,"width":0.89503,"bodyWidth":0.8895},{"centerX":0.50276,"centerY":0.51657,"footY":0.81768,"width":0.88398,"bodyWidth":0.8895}],[{"centerX":0.49379,"centerY":0.52486,"footY":0.8232,"width":0.9337,"bodyWidth":0.92956},{"centerX":0.49379,"centerY":0.51934,"footY":0.81768,"width":0.92265,"bodyWidth":0.92956},{"centerX":0.49379,"centerY":0.5221,"footY":0.81768,"width":0.92818,"bodyWidth":0.92956},{"centerX":0.49379,"centerY":0.51657,"footY":0.81215,"width":0.9337,"bodyWidth":0.92956}],[{"centerX":0.49033,"centerY":0.5,"footY":0.92265,"width":0.75691,"bodyWidth":0.75691},{"centerX":0.49033,"centerY":0.49724,"footY":0.92265,"width":0.76243,"bodyWidth":0.75691},{"centerX":0.49033,"centerY":0.49724,"footY":0.92265,"width":0.74033,"bodyWidth":0.75691},{"centerX":0.49033,"centerY":0.49724,"footY":0.92818,"width":0.76796,"bodyWidth":0.75691}],[{"centerX":0.52348,"centerY":0.41436,"footY":0.78453,"width":0.8011,"bodyWidth":0.83425},{"centerX":0.52348,"centerY":0.48895,"footY":0.74033,"width":0.81215,"bodyWidth":0.83425},{"centerX":0.52348,"centerY":0.64917,"footY":0.92265,"width":0.8674,"bodyWidth":0.83425},{"centerX":0.52348,"centerY":0.58011,"footY":0.79006,"width":0.85635,"bodyWidth":0.83425}],[{"centerX":0.49724,"centerY":0.51381,"footY":0.85635,"width":0.89503,"bodyWidth":0.89779},{"centerX":0.49724,"centerY":0.51105,"footY":0.85083,"width":0.90608,"bodyWidth":0.89779},{"centerX":0.49724,"centerY":0.51657,"footY":0.85635,"width":0.89503,"bodyWidth":0.89779},{"centerX":0.49724,"centerY":0.51105,"footY":0.85083,"width":0.89503,"bodyWidth":0.89779}],[{"centerX":0.50621,"centerY":0.49171,"footY":0.90608,"width":0.83978,"bodyWidth":0.84116},{"centerX":0.50621,"centerY":0.48895,"footY":0.90608,"width":0.83425,"bodyWidth":0.84116},{"centerX":0.50621,"centerY":0.49171,"footY":0.90608,"width":0.8674,"bodyWidth":0.84116},{"centerX":0.50621,"centerY":0.48895,"footY":0.90608,"width":0.8232,"bodyWidth":0.84116}],[{"centerX":0.49586,"centerY":0.54144,"footY":0.9116,"width":0.79006,"bodyWidth":0.79006},{"centerX":0.49586,"centerY":0.53315,"footY":0.90608,"width":0.79006,"bodyWidth":0.79006},{"centerX":0.49586,"centerY":0.54144,"footY":0.9116,"width":0.79006,"bodyWidth":0.79006},{"centerX":0.49586,"centerY":0.53039,"footY":0.89503,"width":0.79006,"bodyWidth":0.79006}],[{"centerX":0.48619,"centerY":0.5663,"footY":0.8232,"width":0.87293,"bodyWidth":0.86188},{"centerX":0.48619,"centerY":0.56906,"footY":0.82873,"width":0.87293,"bodyWidth":0.86188},{"centerX":0.48619,"centerY":0.5663,"footY":0.8232,"width":0.8232,"bodyWidth":0.86188},{"centerX":0.48619,"centerY":0.56906,"footY":0.82873,"width":0.87845,"bodyWidth":0.86188}]],"assets/savanna-walk.png":[[{"centerX":0.51105,"centerY":0.48895,"footY":0.89503,"width":0.60221,"bodyWidth":0.56354},{"centerX":0.51105,"centerY":0.48895,"footY":0.89503,"width":0.54144,"bodyWidth":0.56354},{"centerX":0.51105,"centerY":0.48895,"footY":0.89503,"width":0.57459,"bodyWidth":0.56354},{"centerX":0.51105,"centerY":0.48895,"footY":0.89503,"width":0.53591,"bodyWidth":0.56354}],[{"centerX":0.52555,"centerY":0.50276,"footY":0.88398,"width":0.87845,"bodyWidth":0.85773},{"centerX":0.52555,"centerY":0.50276,"footY":0.88398,"width":0.83425,"bodyWidth":0.85773},{"centerX":0.52555,"centerY":0.50276,"footY":0.88398,"width":0.8674,"bodyWidth":0.85773},{"centerX":0.52555,"centerY":0.5,"footY":0.87845,"width":0.85083,"bodyWidth":0.85773}],[{"centerX":0.53798,"centerY":0.48619,"footY":0.92818,"width":0.66298,"bodyWidth":0.59807},{"centerX":0.53798,"centerY":0.48343,"footY":0.92265,"width":0.53591,"bodyWidth":0.59807},{"centerX":0.53798,"centerY":0.48619,"footY":0.92818,"width":0.65193,"bodyWidth":0.59807},{"centerX":0.53798,"centerY":0.48343,"footY":0.92265,"width":0.54144,"bodyWidth":0.59807}],[{"centerX":0.51657,"centerY":0.49724,"footY":0.85083,"width":0.9116,"bodyWidth":0.90331},{"centerX":0.51657,"centerY":0.5,"footY":0.85083,"width":0.8895,"bodyWidth":0.90331},{"centerX":0.51657,"centerY":0.5,"footY":0.85083,"width":0.91713,"bodyWidth":0.90331},{"centerX":0.51657,"centerY":0.49724,"footY":0.85083,"width":0.89503,"bodyWidth":0.90331}],[{"centerX":0.49585,"centerY":0.49724,"footY":0.85635,"width":0.88398,"bodyWidth":0.85635},{"centerX":0.49585,"centerY":0.49448,"footY":0.85635,"width":0.83978,"bodyWidth":0.85635},{"centerX":0.49585,"centerY":0.5,"footY":0.85635,"width":0.86188,"bodyWidth":0.85635},{"centerX":0.49585,"centerY":0.49724,"footY":0.85635,"width":0.83978,"bodyWidth":0.85635}],[{"centerX":0.49379,"centerY":0.48343,"footY":0.8895,"width":0.66851,"bodyWidth":0.65055},{"centerX":0.49379,"centerY":0.4779,"footY":0.8895,"width":0.63536,"bodyWidth":0.65055},{"centerX":0.49379,"centerY":0.48895,"footY":0.89503,"width":0.66298,"bodyWidth":0.65055},{"centerX":0.49379,"centerY":0.48066,"footY":0.89503,"width":0.63536,"bodyWidth":0.65055}],[{"centerX":0.51519,"centerY":0.56077,"footY":0.8674,"width":0.92818,"bodyWidth":0.90884},{"centerX":0.51519,"centerY":0.56077,"footY":0.8674,"width":0.88398,"bodyWidth":0.90884},{"centerX":0.51519,"centerY":0.56077,"footY":0.8674,"width":0.9337,"bodyWidth":0.90884},{"centerX":0.51519,"centerY":0.56354,"footY":0.8674,"width":0.8895,"bodyWidth":0.90884}],[{"centerX":0.49447,"centerY":0.56077,"footY":0.99448,"width":0.59669,"bodyWidth":0.5884},{"centerX":0.49447,"centerY":0.56077,"footY":0.99448,"width":0.58011,"bodyWidth":0.5884},{"centerX":0.49447,"centerY":0.56077,"footY":0.99448,"width":0.59669,"bodyWidth":0.5884},{"centerX":0.49447,"centerY":0.56077,"footY":0.99448,"width":0.58011,"bodyWidth":0.5884}],[{"centerX":0.53314,"centerY":0.60497,"footY":0.87845,"width":0.90055,"bodyWidth":0.86464},{"centerX":0.53314,"centerY":0.60773,"footY":0.8674,"width":0.85635,"bodyWidth":0.86464},{"centerX":0.53314,"centerY":0.60773,"footY":0.8674,"width":0.85635,"bodyWidth":0.86464},{"centerX":0.53314,"centerY":0.60773,"footY":0.86188,"width":0.8453,"bodyWidth":0.86464}],[{"centerX":0.51588,"centerY":0.51934,"footY":0.8453,"width":0.8674,"bodyWidth":0.85773},{"centerX":0.51588,"centerY":0.51934,"footY":0.8453,"width":0.85083,"bodyWidth":0.85773},{"centerX":0.51588,"centerY":0.51657,"footY":0.8453,"width":0.85635,"bodyWidth":0.85773},{"centerX":0.51588,"centerY":0.51934,"footY":0.8453,"width":0.85635,"bodyWidth":0.85773}],[{"centerX":0.5076,"centerY":0.51381,"footY":0.85083,"width":0.91713,"bodyWidth":0.89641},{"centerX":0.5076,"centerY":0.51105,"footY":0.8453,"width":0.87845,"bodyWidth":0.89641},{"centerX":0.5076,"centerY":0.51381,"footY":0.85083,"width":0.90608,"bodyWidth":0.89641},{"centerX":0.5076,"centerY":0.51105,"footY":0.8453,"width":0.88398,"bodyWidth":0.89641}],[{"centerX":0.50967,"centerY":0.48619,"footY":0.92265,"width":0.67956,"bodyWidth":0.66575},{"centerX":0.50967,"centerY":0.48343,"footY":0.92265,"width":0.65193,"bodyWidth":0.66575},{"centerX":0.50967,"centerY":0.48343,"footY":0.92265,"width":0.66851,"bodyWidth":0.66575},{"centerX":0.50967,"centerY":0.48619,"footY":0.92265,"width":0.66298,"bodyWidth":0.66575}]],"assets/space-extra-a.webp":[[{"centerX":0.5124,"centerY":0.54505,"footY":0.77477,"width":0.79279,"bodyWidth":0.7858},{"centerX":0.5124,"centerY":0.53829,"footY":0.77477,"width":0.8018,"bodyWidth":0.7858},{"centerX":0.5124,"centerY":0.51577,"footY":0.75225,"width":0.79186,"bodyWidth":0.7858},{"centerX":0.5124,"centerY":0.53829,"footY":0.8018,"width":0.75676,"bodyWidth":0.7858}],[{"centerX":0.49606,"centerY":0.50901,"footY":0.81982,"width":0.78829,"bodyWidth":0.78692},{"centerX":0.49606,"centerY":0.52027,"footY":0.81982,"width":0.79279,"bodyWidth":0.78692},{"centerX":0.49606,"centerY":0.50901,"footY":0.80631,"width":0.78733,"bodyWidth":0.78692},{"centerX":0.49606,"centerY":0.50225,"footY":0.78829,"width":0.77928,"bodyWidth":0.78692}],[{"centerX":0.52029,"centerY":0.54072,"footY":0.73756,"width":0.86486,"bodyWidth":0.85118},{"centerX":0.52029,"centerY":0.52715,"footY":0.73303,"width":0.86036,"bodyWidth":0.85118},{"centerX":0.52029,"centerY":0.49548,"footY":0.72398,"width":0.85068,"bodyWidth":0.85118},{"centerX":0.52029,"centerY":0.47964,"footY":0.71946,"width":0.82883,"bodyWidth":0.85118}],[{"centerX":0.50226,"centerY":0.50676,"footY":0.86036,"width":0.71171,"bodyWidth":0.70913},{"centerX":0.50226,"centerY":0.50676,"footY":0.86036,"width":0.7027,"bodyWidth":0.70913},{"centerX":0.50226,"centerY":0.50676,"footY":0.86486,"width":0.70588,"bodyWidth":0.70913},{"centerX":0.50226,"centerY":0.50901,"footY":0.86486,"width":0.71622,"bodyWidth":0.70913}],[{"centerX":0.50056,"centerY":0.51577,"footY":0.80631,"width":0.77027,"bodyWidth":0.75762},{"centerX":0.50056,"centerY":0.50901,"footY":0.80631,"width":0.76126,"bodyWidth":0.75762},{"centerX":0.50056,"centerY":0.51126,"footY":0.82432,"width":0.76471,"bodyWidth":0.75762},{"centerX":0.50056,"centerY":0.51126,"footY":0.82432,"width":0.73423,"bodyWidth":0.75762}],[{"centerX":0.50112,"centerY":0.50905,"footY":0.66063,"width":0.76577,"bodyWidth":0.79258},{"centerX":0.50112,"centerY":0.49548,"footY":0.66063,"width":0.78378,"bodyWidth":0.79258},{"centerX":0.50112,"centerY":0.48643,"footY":0.66516,"width":0.80995,"bodyWidth":0.79258},{"centerX":0.50112,"centerY":0.50679,"footY":0.66516,"width":0.81081,"bodyWidth":0.79258}],[{"centerX":0.5124,"centerY":0.47973,"footY":0.76126,"width":0.7973,"bodyWidth":0.76324},{"centerX":0.5124,"centerY":0.48423,"footY":0.78378,"width":0.77928,"bodyWidth":0.76324},{"centerX":0.5124,"centerY":0.48423,"footY":0.7973,"width":0.75566,"bodyWidth":0.76324},{"centerX":0.5124,"centerY":0.48198,"footY":0.81532,"width":0.72072,"bodyWidth":0.76324}],[{"centerX":0.49773,"centerY":0.47748,"footY":0.69369,"width":0.87838,"bodyWidth":0.89857},{"centerX":0.49773,"centerY":0.47748,"footY":0.69369,"width":0.9009,"bodyWidth":0.89857},{"centerX":0.49773,"centerY":0.47523,"footY":0.69369,"width":0.9276,"bodyWidth":0.89857},{"centerX":0.49773,"centerY":0.47523,"footY":0.69369,"width":0.88739,"bodyWidth":0.89857}]],"assets/space-extra-b.webp":[[{"centerX":0.50056,"centerY":0.55405,"footY":0.92793,"width":0.73874,"bodyWidth":0.74183},{"centerX":0.50056,"centerY":0.55405,"footY":0.92793,"width":0.73874,"bodyWidth":0.74183},{"centerX":0.50056,"centerY":0.55405,"footY":0.92793,"width":0.74661,"bodyWidth":0.74183},{"centerX":0.50056,"centerY":0.55405,"footY":0.92793,"width":0.74324,"bodyWidth":0.74183}],[{"centerX":0.4983,"centerY":0.55405,"footY":0.95495,"width":0.79279,"bodyWidth":0.78917},{"centerX":0.4983,"centerY":0.5518,"footY":0.95045,"width":0.78829,"bodyWidth":0.78917},{"centerX":0.4983,"centerY":0.55405,"footY":0.95495,"width":0.78733,"bodyWidth":0.78917},{"centerX":0.4983,"centerY":0.55405,"footY":0.95495,"width":0.78829,"bodyWidth":0.78917}],[{"centerX":0.52592,"centerY":0.48869,"footY":0.75566,"width":0.76577,"bodyWidth":0.81062},{"centerX":0.52592,"centerY":0.48643,"footY":0.75113,"width":0.8018,"bodyWidth":0.81062},{"centerX":0.52592,"centerY":0.48643,"footY":0.75113,"width":0.83258,"bodyWidth":0.81062},{"centerX":0.52592,"centerY":0.48869,"footY":0.75113,"width":0.84234,"bodyWidth":0.81062}],[{"centerX":0.50394,"centerY":0.5045,"footY":0.93243,"width":0.85586,"bodyWidth":0.85457},{"centerX":0.50394,"centerY":0.5045,"footY":0.93243,"width":0.85135,"bodyWidth":0.85457},{"centerX":0.50394,"centerY":0.5045,"footY":0.93243,"width":0.8552,"bodyWidth":0.85457},{"centerX":0.50394,"centerY":0.5045,"footY":0.93243,"width":0.85586,"bodyWidth":0.85457}],[{"centerX":0.50621,"centerY":0.43468,"footY":0.79279,"width":0.83784,"bodyWidth":0.83653},{"centerX":0.50621,"centerY":0.43694,"footY":0.79279,"width":0.83333,"bodyWidth":0.83653},{"centerX":0.50621,"centerY":0.44595,"footY":0.81081,"width":0.84163,"bodyWidth":0.83653},{"centerX":0.50621,"centerY":0.47297,"footY":0.86486,"width":0.83333,"bodyWidth":0.83653}],[{"centerX":0.50225,"centerY":0.48869,"footY":0.8552,"width":0.85586,"bodyWidth":0.84668},{"centerX":0.50225,"centerY":0.4638,"footY":0.82805,"width":0.83333,"bodyWidth":0.84668},{"centerX":0.50225,"centerY":0.46833,"footY":0.8371,"width":0.8552,"bodyWidth":0.84668},{"centerX":0.50225,"centerY":0.45023,"footY":0.82353,"width":0.84234,"bodyWidth":0.84668}],[{"centerX":0.5045,"centerY":0.47973,"footY":0.75225,"width":0.87838,"bodyWidth":0.88727},{"centerX":0.5045,"centerY":0.47973,"footY":0.74775,"width":0.8964,"bodyWidth":0.88727},{"centerX":0.5045,"centerY":0.48198,"footY":0.75676,"width":0.89593,"bodyWidth":0.88727},{"centerX":0.5045,"centerY":0.48874,"footY":0.77027,"width":0.87838,"bodyWidth":0.88727}],[{"centerX":0.49548,"centerY":0.48423,"footY":0.78829,"width":0.65766,"bodyWidth":0.78811},{"centerX":0.49548,"centerY":0.47297,"footY":0.83333,"width":0.74775,"bodyWidth":0.78811},{"centerX":0.49548,"centerY":0.46622,"footY":0.85586,"width":0.84163,"bodyWidth":0.78811},{"centerX":0.49548,"centerY":0.48423,"footY":0.91441,"width":0.90541,"bodyWidth":0.78811}]],"assets/space-walk.png":[[{"centerX":0.5124,"centerY":0.51126,"footY":0.74324,"width":0.85586,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.51126,"footY":0.74324,"width":0.86937,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.51126,"footY":0.74324,"width":0.85973,"bodyWidth":0.85795},{"centerX":0.5124,"centerY":0.51126,"footY":0.74324,"width":0.84685,"bodyWidth":0.85795}],[{"centerX":0.5265,"centerY":0.48649,"footY":0.91892,"width":0.76126,"bodyWidth":0.75758},{"centerX":0.5265,"centerY":0.47523,"footY":0.9009,"width":0.78829,"bodyWidth":0.75758},{"centerX":0.5265,"centerY":0.48649,"footY":0.91892,"width":0.72851,"bodyWidth":0.75758},{"centerX":0.5265,"centerY":0.49324,"footY":0.93243,"width":0.75225,"bodyWidth":0.75758}],[{"centerX":0.49999,"centerY":0.4638,"footY":0.73303,"width":0.80631,"bodyWidth":0.80835},{"centerX":0.49999,"centerY":0.4638,"footY":0.73303,"width":0.80631,"bodyWidth":0.80835},{"centerX":0.49999,"centerY":0.46154,"footY":0.72851,"width":0.81448,"bodyWidth":0.80835},{"centerX":0.49999,"centerY":0.46154,"footY":0.72851,"width":0.80631,"bodyWidth":0.80835}],[{"centerX":0.4938,"centerY":0.4955,"footY":0.85135,"width":0.8018,"bodyWidth":0.80046},{"centerX":0.4938,"centerY":0.4955,"footY":0.85135,"width":0.7973,"bodyWidth":0.80046},{"centerX":0.4938,"centerY":0.4955,"footY":0.85135,"width":0.80543,"bodyWidth":0.80046},{"centerX":0.4938,"centerY":0.4955,"footY":0.85135,"width":0.7973,"bodyWidth":0.80046}],[{"centerX":0.50282,"centerY":0.51577,"footY":0.8018,"width":0.86937,"bodyWidth":0.85906},{"centerX":0.50282,"centerY":0.51351,"footY":0.7973,"width":0.85586,"bodyWidth":0.85906},{"centerX":0.50282,"centerY":0.51351,"footY":0.7973,"width":0.84615,"bodyWidth":0.85906},{"centerX":0.50282,"centerY":0.51577,"footY":0.8018,"width":0.86486,"bodyWidth":0.85906}],[{"centerX":0.48816,"centerY":0.49774,"footY":0.68778,"width":0.83333,"bodyWidth":0.8433},{"centerX":0.48816,"centerY":0.47511,"footY":0.67873,"width":0.84685,"bodyWidth":0.8433},{"centerX":0.48816,"centerY":0.46154,"footY":0.62896,"width":0.85068,"bodyWidth":0.8433},{"centerX":0.48816,"centerY":0.45475,"footY":0.63348,"width":0.84234,"bodyWidth":0.8433}],[{"centerX":0.49606,"centerY":0.46396,"footY":0.73874,"width":0.8018,"bodyWidth":0.81175},{"centerX":0.49606,"centerY":0.45946,"footY":0.73423,"width":0.8018,"bodyWidth":0.81175},{"centerX":0.49606,"centerY":0.45495,"footY":0.74775,"width":0.8371,"bodyWidth":0.81175},{"centerX":0.49606,"centerY":0.46396,"footY":0.73874,"width":0.80631,"bodyWidth":0.81175}],[{"centerX":0.50226,"centerY":0.5,"footY":0.83333,"width":0.82432,"bodyWidth":0.80608},{"centerX":0.50226,"centerY":0.49324,"footY":0.83784,"width":0.78829,"bodyWidth":0.80608},{"centerX":0.50226,"centerY":0.4955,"footY":0.86036,"width":0.79638,"bodyWidth":0.80608},{"centerX":0.50226,"centerY":0.49324,"footY":0.83784,"width":0.81532,"bodyWidth":0.80608}]]};

return { SPRITE_METRICS };
})();
modules['habitats'] = (() => {
const {BASE_RARITIES,extraVisitors} = modules['animal-catalog'];
const { SPRITE_METRICS } = modules['sprite-metrics'];
const homes = [[36,76],[53,85],[68,76],[30,90],[73,91],[46,93],[27,78],[75,82],[58,91],[70,88],[29,92],[52,74]];
const item = (name,kind,motion,speed,width=18,fact='') => ({name,kind,motion,speed,width,fact});
const gaitPeriods = { walk: 1.02, crawl: 1.65, wade: 1.25, hop: .9, fly: .92, swim: 1.3, pulse: 1.8, float: 3.6 };
const continuousGaits = new Set(['swim', 'pulse', 'fly', 'float']);
const bodyWidths = {
  meerkat: 9.5, zebra: 16, giraffe: 23, elephant: 28, lion: 19, gazelle: 14, rhino: 24,
  tortoise: 8, warthog: 13, buffalo: 22, ostrich: 16, hippo: 25, impala: 14, 'guinea-fowl': 7,
  fox: 12, deer: 20, hare: 9, hedgehog: 6, squirrel: 6, bear: 25, badger: 11,
  robin: 6, woodpecker: 7, boar: 17, 'wood-mouse': 5, toad: 6, beaver: 12, otter: 13,
  marten: 10, raccoon: 11, polecat: 10, 'raccoon-dog': 12, bat: 9, moose: 28, wildcat: 11,
  frog: 6, butterfly: 6, monkey: 12, macaw: 13, capybara: 15, iguana: 12, leafcutter: 3.5,
  'leaf-insect': 5, gecko: 6, 'tree-snake': 13, hornbill: 14, armadillo: 10, chameleon: 7, lemur: 12,
  'arctic-fox': 12, 'arctic-hare': 9, lemming: 5, 'snowy-owl': 11, 'arctic-tern': 10,
  'snow-bunting': 6, ptarmigan: 8, cod: 10, 'arctic-char': 9, 'polar-bear': 27,
  clownfish: 9, tang: 10, seahorse: 7, crab: 8, lobster: 10, starfish: 6, urchin: 5, shrimp: 5,
  pufferfish: 9, lionfish: 12, 'whale-shark': 32, humpback: 34, bowhead: 34,
  brachiosaurus: 31, diplodocus: 33, protoceratops: 12, compy: 7, gallimimus: 17, pachy: 15,
};

function stridePeriod(animal) {
  const weight = 1 + (animal.width - 16) * .022;
  return gaitPeriods[animal.motion] * weight / Math.sqrt(Math.max(.35, animal.speed));
}

function habitat(id,label,icon,visitors,unit='dier',plural='dieren') {
  const baseRows=visitors.length,atlas=`assets/${id}-walk.png`;
  return {id,label,icon,background:`assets/${id==='savanna'?'savanna':id+'-background'}.webp`,atlas,rows:baseRows,unit,plural,visitors:[...visitors,...extraVisitors(id)].map((source,index)=>{
    const animal = { ...source, width: bodyWidths[source.kind] ?? source.width };
    const [homeX,homeY]=homes[index%homes.length];
    const x=Math.max(10,Math.min(90,homeX+(index>=12?(index%2?-6:6):0))),groundY=homeY-(index>=12?6:0);
    const airborne=['fly','float'].includes(animal.motion);
    const aquatic=['swim','pulse'].includes(animal.motion);
    const y=animal.route?.y??(airborne?34+(index%4)*9:aquatic?43+(index%4)*10:groundY);
    const sprite = id === 'space'
      ? animal.sprite || { file: atlas, row: index, rows: baseRows }
      : { file: `assets/realistic-${id}-${Math.floor(index / 8) + 1}.webp`, row: index % 8, rows: 8 };
    return {...animal,x,y,rarity:animal.rarity||BASE_RARITIES[id][index],sprite,step:stridePeriod(animal),fact:animal.fact||`${motionDescription(animal.motion)}.`};
  })};
}
const motionDescription=motion=>({walk:'loopt en houdt af en toe even halt',crawl:'kruipt op een rustig tempo',wade:'stapt met lange passen',hop:'maakt kleine sprongen',fly:'vliegt met rustige vleugelslagen',swim:'zwemt op een eigen tempo',pulse:'beweegt met zachte pulsen',float:'zweeft rustig door het heelal'}[motion]);

const HABITATS={
  savanna:habitat('savanna','Savanne','sun',[
    item('Stokstaartje','meerkat','walk',.8,13,'Stokstaartjes leven in groepen. Er staat vaak eentje op de uitkijk.'),
    item('Zebra','zebra','walk',1.3,19,'Elke zebra heeft een eigen strepenpatroon.'),
    item('Giraffe','giraffe','walk',.75,21,'Een giraffe plukt met zijn lange tong bladeren van bomen.'),
    item('Olifant','elephant','walk',.65,24,'Een olifant gebruikt zijn slurf om te ruiken, drinken en grijpen.'),
    item('Leeuw','lion','walk',.9,19,'Leeuwen leven vaak samen in een groep.'),
    item('Gazelle','gazelle','walk',1.5,18), item('Neushoorn','rhino','walk',.6,23),item('Flamingo','flamingo','wade',.7,16),
    item('Schildpad','tortoise','crawl',.16,12),item('Wrattenzwijn','warthog','walk',1,17),item('Buffel','buffalo','walk',.7,21),item('Struisvogel','ostrich','walk',1.2,19)
  ]),
  ocean:habitat('ocean','Onderwater','wave',[
    item('Clownvis','clownfish','swim',1.4,15),item('Doktersvis','tang','swim',1.3,16),item('Zeeschildpad','turtle','swim',.55,21),item('Zeepaardje','seahorse','swim',.28,13),
    item('Octopus','octopus','swim',.4,20),item('Kwal','jellyfish','pulse',.22,16),item('Dolfijn','dolphin','swim',1.65,24),item('Mantarog','manta','swim',.85,25)
  ]),
  dinos:habitat('dinos',"Dino’s",'dino',[
    item('Tyrannosaurus','trex','walk',.7,22),item('Triceratops','triceratops','walk',.65,23),item('Stegosaurus','stegosaurus','walk',.55,23),item('Brachiosaurus','brachiosaurus','walk',.45,25),
    item('Parasaurolophus','parasaurolophus','walk',.9,22),item('Ankylosaurus','ankylosaurus','walk',.45,22),item('Velociraptor','raptor','walk',1.3,18),item('Pteranodon','pteranodon','fly',1.3,21,'Pteranodon was een vliegend reptiel. Het was geen dinosaurus.')
  ]),
  forest:habitat('forest','Bos','tree',[
    item('Vos','fox','walk',1,18),item('Hert','deer','walk',.8,22),item('Haas','hare','hop',1.3,15),item('Egel','hedgehog','crawl',.3,12),
    item('Eekhoorn','squirrel','hop',.95,13),item('Bruine beer','bear','walk',.55,23),item('Das','badger','walk',.65,16),item('Uil','owl','fly',1.05,18)
  ]),
  jungle:habitat('jungle','Jungle','vine',[
    item('Tijger','tiger','walk',.95,23),item('Luiaard','sloth','crawl',.13,16),item('Gorilla','gorilla','walk',.55,23),item('Toekan','toucan','fly',1.25,17),
    item('Boomkikker','frog','hop',.8,12),item('Aap','monkey','walk',1,17),item('Tapir','tapir','walk',.65,22),item('Vlinder','butterfly','fly',.6,13)
  ]),
  arctic:habitat('arctic','Poolgebied','snow',[
    item('IJsbeer','polar-bear','walk',.65,24),item('Poolvos','arctic-fox','walk',1,17),item('Rendier','reindeer','walk',.85,23),item('Walrus','walrus','crawl',.25,23),
    item('Zeehond','seal','crawl',.4,20),item('Papegaaiduiker','puffin','fly',1.1,15),
    {...item('Narwal','narwhal','swim',.8,25),route:{minX:35,maxX:64,y:43,amplitude:1,centered:true}},
    {...item('Beloega','beluga','swim',.7,23),route:{minX:35,maxX:64,y:43,amplitude:1,centered:true}}
  ]),
  space:habitat('space','Heelal','space',[
    item('Raket','rocket','float',.55,19),item('Astronaut','astronaut','float',.35,16),item('Satelliet','satellite','float',.3,20),item('Maanwagen','rover','walk',.45,18,'Een maanwagen rijdt op wielen.'),
    item('Ringplaneet','planet','float',.12,25),item('Komeet','comet','float',.75,22),item('Ruimtestation','station','float',.2,24),item('Sterrenstelsel','galaxy','float',.1,25)
  ],'bezoeker','bezoekers')
};
const getHabitat=id=>HABITATS[id]||HABITATS.savanna;
function visitorSprite(habitat,index,frame=0){
  const sprite=habitat.visitors[index].sprite;
  const anchor = SPRITE_METRICS[sprite.file]?.[sprite.row]?.[frame] ?? { centerX: .5, centerY: .5, footY: .9, width: .8 };
  return {file:sprite.file,size:`400% ${sprite.rows*100}%`,position:`${frame/3*100}% ${sprite.row/(sprite.rows-1)*100}%`,anchor};
}
const habitatImages=habitat=>[habitat.background,...new Set(habitat.visitors.map(animal=>animal.sprite.file))];

function sampleGait(animal, seconds, moving = true) {
  if (!moving) return { frame: 0, lift: 0, rotation: 0 };
  const phase = (seconds / animal.step) % 1;
  const wings = animal.motion === 'fly' && animal.kind !== 'butterfly';
  const frame = wings && phase >= .62 ? 1 : Math.floor(phase * 4);
  const wave = Math.sin(phase * Math.PI * 2);
  if (animal.motion === 'hop') {
    return { frame, lift: 3.4 * (animal.sceneScale ?? 1) * Math.sin(phase * Math.PI) ** 2, rotation: wave * 2 };
  }
  if (continuousGaits.has(animal.motion)) {
    const tilt = animal.motion === 'float' ? 3 : 1.6;
    return { frame, lift: 0, rotation: wave * tilt };
  }
  return { frame, lift: 0, rotation: 0 };
}

function strideLength(animal) {
  const proportion = animal.motion === 'crawl' ? .1
    : ['brachiosaurus', 'diplodocus'].includes(animal.kind) ? .14
    : ['elephant', 'rhino', 'hippo', 'ankylosaurus'].includes(animal.kind) ? .19
    : animal.motion === 'hop' ? .3 : .24;
  return animal.width * (animal.sceneScale ?? 1) * proportion;
}

function sampleGroundMotion(animal, index, seconds) {
  const margin = Math.max(24, animal.width / 2 + 10);
  const low = animal.route?.minX ?? margin, high = animal.route?.maxX ?? 100 - margin;
  const start = Math.max(low, Math.min(high, animal.x));
  const stride = strideLength(animal), pace = stride / animal.step;
  const restFor = 4 + index % 4;
  const limit = animal.sceneScale ? Infinity : 8;
  const firstLength = high - start, span = high - low;
  const firstDuration = Math.max(.001, Math.min(limit, firstLength / pace));
  const duration = Math.max(.001, Math.min(limit, span / pace));
  let time = Math.max(0, seconds) - index % 5 * .31;
  let from = start, to = high, traveled = 0, moveFor = firstDuration;
  if (time < 0) return { x: start, y: animal.y, groundY: animal.y, distance: 0, frame: 0, facing: 1, rotation: 0, walking: false };
  if (time >= firstDuration + restFor) {
    time -= firstDuration + restFor;
    const leg = Math.floor(time / (duration + restFor));
    time %= duration + restFor;
    const rightward = leg % 2 === 1;
    from = rightward ? low : high; to = rightward ? high : low;
    traveled = firstLength + leg * span; moveFor = duration;
  }
  const walking = time < moveFor;
  const progress = Math.min(1, time / moveFor);
  const eased = (1 - Math.cos(Math.PI * progress)) / 2;
  const distance = traveled + Math.abs(to - from) * eased;
  const gait = sampleGait(animal, distance / stride * animal.step, walking);
  // Ease a hopping animal onto its feet at the two ends of a short route.
  const lift = gait.lift * Math.sin(Math.PI * progress);
  return { x: from + (to - from) * eased, y: animal.y - lift, groundY: animal.y,
    distance, frame: gait.frame, facing: to >= from ? 1 : -1, rotation: gait.rotation, walking };
}

function sampleMotion(animal, index, seconds) {
  if (['walk', 'crawl', 'wade', 'hop'].includes(animal.motion)) return sampleGroundMotion(animal, index, seconds);
  const time = Math.max(0, seconds);
  const continuous = continuousGaits.has(animal.motion);
  const moveFor = 6 + index % 3;
  const cycle = moveFor + 5 + index % 4;
  const phase = time % cycle;
  const walking = continuous || phase < moveFor;
  const easedTravel = (1 - Math.cos(Math.PI * Math.min(1, phase / moveFor))) * moveFor / 2;
  const movingTime = continuous ? time : Math.floor(time / cycle) * moveFor + easedTravel;
  const margin = continuous ? Math.max(10, animal.width / 2 + 3) : Math.max(24, animal.width / 2 + 10);
  const low = animal.route?.minX ?? margin;
  const high = animal.route?.maxX ?? 100 - margin;
  const span = high - low;
  const start = Math.max(low, Math.min(high, animal.x));
  const startAngle = Math.acos(1 - 2 * (start - low) / span);
  const unwrappedAngle = startAngle + Math.PI * movingTime * animal.speed * (animal.sceneScale ?? 1) / span;
  const angle = unwrappedAngle % (Math.PI * 2);
  const x = low + span * (1 - Math.cos(angle)) / 2;
  const segment = Math.floor(unwrappedAngle / Math.PI);
  const segmentProgress = (1 - Math.cos(unwrappedAngle % Math.PI)) / 2;
  const distance = Math.max(0, (segment + segmentProgress) * span - (start - low));
  const gaitTime = continuous ? movingTime : distance / strideLength(animal) * animal.step;
  const gait = sampleGait(animal, gaitTime, walking);
  const drift = continuous ? Math.sin(time * .42 + index) * (animal.route?.amplitude ?? 2.2) : 0;
  const groundY = Math.max(16, Math.min(95, animal.y + drift));
  const y = groundY - gait.lift;
  return { x, y, groundY, distance, frame: gait.frame, facing: angle < Math.PI ? 1 : -1, rotation: gait.rotation, walking };
}

function loadDiscoveries(storage,id,capacity) {
  try {
    const all=JSON.parse(storage?.getItem('rustsafari-collections')||'{}');
    const saved=all?.[id]??(id==='savanna'?JSON.parse(storage?.getItem('rustsafari-discovered')||'[]'):[]);
    return new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<capacity):[]);
  } catch {return new Set();}
}
function saveDiscoveries(storage,id,collection) {
  try {
    let all=JSON.parse(storage?.getItem('rustsafari-collections')||'{}');
    if(!all||typeof all!=='object'||Array.isArray(all))all={};
    all[id]=[...collection]; storage?.setItem('rustsafari-collections',JSON.stringify(all));
  } catch { /* The timer also works without local storage. */ }
}

return { HABITATS, getHabitat, visitorSprite, habitatImages, sampleGait, strideLength, sampleMotion, loadDiscoveries, saveDiscoveries };
})();
modules['encounters'] = (() => {
const RARITIES=Object.freeze({common:{label:'Vaak'},uncommon:{label:'Soms'},rare:{label:'Zeldzaam'}});
const ENCOUNTER_MIXES=Object.freeze({
  surprise:{common:75,uncommon:22,rare:3},
  special:{common:45,uncommon:30,rare:25}
});

function buildEncounterOrder(visitors,{mix='surprise',rng=Math.random}={}){
  const pools={common:[],uncommon:[],rare:[]};
  visitors.forEach((animal,index)=>(pools[animal.rarity]||pools.common).push(index));
  const order=[],unit=()=>Math.min(1-Number.EPSILON,Math.max(0,Number(rng())||0));
  const weights=ENCOUNTER_MIXES[mix]||ENCOUNTER_MIXES.surprise;
  while(order.length<visitors.length){
    const active=Object.keys(pools).filter(key=>pools[key].length);
    const weighted=active.map(key=>[key,mix==='equal'?pools[key].length:weights[key]]);
    const total=weighted.reduce((sum,[,weight])=>sum+weight,0);
    let draw=unit()*total,selected=weighted[weighted.length-1][0];
    for(const [key,weight] of weighted){if(draw<weight){selected=key;break;}draw-=weight;}
    const pool=pools[selected],position=Math.floor(unit()*pool.length);
    order.push(pool.splice(position,1)[0]);
  }
  return order;
}

return { RARITIES, ENCOUNTER_MIXES, buildEncounterOrder };
})();
modules['scene'] = (() => {
const { sampleGait, strideLength } = modules['habitats'];

const SHELTER_IMAGE = 'assets/shelters.webp';

const layouts = {
  savanna: { column: 0, row: 0, base: 85, positions: [[7, 89, 13], [94, 95, 16]] },
  ocean: { column: 1, row: 0, base: 84, positions: [[7, 88, 14], [94, 96, 17]] },
  dinos: { column: 2, row: 0, base: 84, positions: [[7, 88, 14], [94, 95, 16]] },
  forest: { column: 3, row: 0, base: 84, positions: [[7, 89, 14], [94, 95, 16]] },
  jungle: { column: 0, row: 1, base: 76, positions: [[7, 89, 13], [94, 95, 16]] },
  arctic: { column: 1, row: 1, base: 76, positions: [[38, 47, 14], [94, 92, 16]] },
  space: { column: 2, row: 1, base: 75, positions: [[7, 88, 13], [94, 95, 16]] },
};

function shelterBounds(habitat, aspect) {
  const { base, positions } = layouts[habitat];
  return positions.map(([x, y, width]) => {
    const height = width * 4 / 3 * aspect;
    return { left: x - width / 2, right: x + width / 2, top: y - height * base / 100, bottom: y + height * (1 - base / 100) };
  });
}

function placeShelters(layer, habitat) {
  const { column, row, base, positions } = layouts[habitat];
  const shelters = positions.map(([x, y, width]) => {
    const element = layer.ownerDocument.createElement('span');
    element.className = 'shelter';
    element.style.left = `${x}%`;
    element.style.top = `${y}%`;
    element.style.width = `${width}%`;
    element.style.zIndex = y;
    element.style.setProperty('--shelter-base', `${base}%`);
    element.style.setProperty('--shelter-sprite', `${column / 3 * 100}% ${row * 100}%`);
    if (['savanna', 'forest', 'jungle', 'dinos'].includes(habitat)) {
      element.classList.add('has-foliage');
      const canopy = layer.ownerDocument.createElement('span');
      canopy.className = 'shelter-canopy';
      element.append(canopy);
    }
    return { x, y, width, element };
  });
  layer.replaceChildren(...shelters.map(shelter => shelter.element));
  return shelters;
}

// The screen-space ground line represents distance from the camera.
function depthScale(y) {
  return 1 / (1 + (72 - y) / 175);
}

function projectVisitor(sample, size, width, height, anchor, centered = false) {
  const groundY = sample.groundY ?? sample.y;
  return {
    left: sample.x * width / 100 - size * anchor.centerX,
    top: groundY * height / 100 - size * (centered ? anchor.centerY : anchor.footY),
    bodyLift: (sample.y - groundY) * height / 100,
  };
}

function closestShelter(shelters, origin, aspectRatio, route) {
  const waterShelters = route?.centered
    ? shelters.filter(shelter => shelter.x >= (route.coverMinX ?? route.minX) && shelter.x <= (route.coverMaxX ?? route.maxX))
    : shelters;
  const distance = shelter => Math.hypot((shelter.x - origin.x) * aspectRatio, shelter.y - origin.y);
  const candidates = waterShelters.length ? waterShelters : shelters;
  return candidates.reduce((nearest, shelter) => distance(shelter) < distance(nearest) ? shelter : nearest);
}

function shelterSample(origin, shelter, progress, seeking, animal, seconds) {
  const delay = (animal.sprite.row % 4) * .045;
  const phase = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
  const eased = phase * phase * (3 - 2 * phase);
  const targetY = animal.route?.centered ? animal.route.y : shelter.y - 4;
  const x = origin.x + (shelter.x - origin.x) * eased;
  const originGroundY = origin.groundY ?? origin.y;
  const pathLength = Math.hypot(shelter.x - origin.x, targetY - originGroundY);
  const distance = pathLength * (seeking ? eased : 1 - eased);
  const grounded = ['walk', 'crawl', 'wade', 'hop'].includes(animal.motion);
  const gaitTime = grounded ? distance / strideLength(animal) * animal.step : seconds;
  const gait = sampleGait(animal, gaitTime, progress < 1);
  const groundY = originGroundY + (targetY - originGroundY) * eased;
  const originalLift = originGroundY - origin.y;
  const y = groundY - originalLift * (1 - eased) - gait.lift * Math.sin(Math.PI * progress);
  const behindCover = Math.abs(x - shelter.x) < shelter.width * 0.32 && phase > 0.42;
  const fade = Math.max(0, Math.min(1, (eased - .72) / .28));
  return {
    ...origin,
    x,
    y,
    groundY,
    facing: (seeking ? shelter.x >= origin.x : shelter.x < origin.x) ? 1 : -1,
    frame: gait.frame,
    rotation: gait.rotation,
    layer: behindCover ? Math.min(Math.round(y), shelter.y - 1) : Math.round(y),
    scale: 1 - 0.18 * eased,
    opacity: 1 - fade * fade * (3 - 2 * fade),
  };
}

return { SHELTER_IMAGE, shelterBounds, placeShelters, depthScale, projectVisitor, closestShelter, shelterSample };
})();
modules['spacing'] = (() => {
const { SPRITE_METRICS } = modules['sprite-metrics'];
const { depthScale, shelterBounds } = modules['scene'];

const shapes = new WeakMap();
// Percent of the stage width: the smallest visitors stay recognisable from the back of a classroom.
const MIN_WIDTH = 4;
// A crowded zone first lets neighbours overlap a little; only then do its visitors shrink below the floor.
const SCALE_FLOOR = .42, MAX_SLACK = .15;
const continuous = new Set(['swim', 'pulse', 'fly', 'float']);

function silhouette(animal) {
  if (shapes.has(animal)) return shapes.get(animal);
  const frames = SPRITE_METRICS[animal.sprite.file][animal.sprite.row];
  // Include all four poses, off-centre tails and the small airborne rotation.
  const bodyWidth = frames[0].bodyWidth;
  const shape = {
    halfWidth: Math.max(...frames.map(frame => frame.width / 2 + .045)) / bodyWidth,
    height: Math.max(...frames.map(frame => (frame.footY - frame.centerY) * 2 + .06)) / bodyWidth,
  };
  shapes.set(animal, shape);
  return shape;
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function visitorBounds(animal, sample, scale, aspect) {
  const shape = silhouette(animal);
  const size = animal.width * scale * depthScale(sample.groundY ?? sample.y);
  const halfWidth = size * shape.halfWidth;
  const height = size * shape.height * aspect;
  const centered = animal.route?.centered;
  return {
    left: sample.x - halfWidth, right: sample.x + halfWidth,
    top: sample.y - height * (centered ? .5 : 1),
    bottom: sample.y + (centered ? height * .5 : size * aspect * .035),
  };
}

function region(habitat, animal) {
  if (habitat.id === 'arctic' && ['swim', 'pulse'].includes(animal.motion)) return [27, 73, 30, 49];
  if (animal.motion === 'fly') return [9, 91, 25, 58];
  if (animal.motion === 'float') return [10, 90, 24, 82];
  if (['swim', 'pulse'].includes(animal.motion)) return [9, 91, 28, 82];
  return [10, 90, habitat.id === 'arctic' ? 64 : 54, 94];
}

function halton(index, base) {
  let value = 0, fraction = 1;
  while (index > 0) { fraction /= base; value += fraction * (index % base); index = Math.floor(index / base); }
  return value;
}

function atHome(animal, index, x, y, scale, radius) {
  return {
    ...animal, x, y, width: Math.max(animal.width, MIN_WIDTH / scale), sceneScale: scale, sceneIndex: index,
    route: { minX: x - radius, maxX: x + radius, y, amplitude: continuous.has(animal.motion) ? .45 : 0,
      centered: continuous.has(animal.motion), coverMinX: animal.route?.minX ?? 0, coverMaxX: animal.route?.maxX ?? 100 },
  };
}

function envelope(animal, scale, aspect, radius) {
  const drift = animal.route.amplitude;
  const hop = animal.motion === 'hop' ? 3.4 * scale : 0;
  const upper = visitorBounds(animal, { x: animal.x, y: animal.y - drift, groundY: animal.y + drift }, scale, aspect);
  const lower = visitorBounds(animal, { x: animal.x, y: animal.y + drift }, scale, aspect);
  return { left: upper.left - radius - .65, right: upper.right + radius + .65,
    top: upper.top - hop - .65, bottom: lower.bottom + .65 };
}

function inset(box, slack) {
  const dx = (box.right - box.left) * slack, dy = (box.bottom - box.top) * slack;
  return { left: box.left + dx, right: box.right - dx, top: box.top + dy, bottom: box.bottom - dy };
}

const zoneOf = (habitat, animal) => region(habitat, animal).join();
const SPOTS = Array.from({ length: 640 }, (_, i) => [halton(i + 1, 2), halton(i + 1, 3)]);

function attempt(habitat, indices, aspect, fit, previous, force = false) {
  const animals = new Map(), envelopes = new Map(), cores = [];
  const covers = shelterBounds(habitat.id, aspect);
  const radius = Math.max(1.1, 4.6 - indices.length * .15);
  const sorted = [...indices].sort((a, b) => {
    const area = index => { const animal = habitat.visitors[index], shape = silhouette(animal); return animal.width ** 2 * shape.halfWidth * shape.height; };
    return Number(previous?.animals.has(b) ?? false) - Number(previous?.animals.has(a) ?? false) || area(b) - area(a) || a - b;
  });
  for (const index of sorted) {
    const source = habitat.visitors[index];
    const [minX, maxX, minY, maxY] = region(habitat, source);
    const zone = zoneOf(habitat, source), { scale, slack } = fit.get(zone);
    const old = previous?.animals.get(index);
    let best, bestScore = -Infinity;
    for (let position = old ? -1 : 0; position < SPOTS.length; position++) {
      const x = position < 0 ? old.x : minX + SPOTS[position][0] * (maxX - minX);
      const y = position < 0 ? old.y : minY + SPOTS[position][1] * (maxY - minY);
      if (x < minX || x > maxX || y < minY || y > maxY) continue;
      const animal = atHome(source, index, x, y, scale, radius);
      const box = envelope(animal, scale, aspect, radius);
      const core = inset(box, slack);
      if (!force) {
        if (box.left < 2 || box.right > 98 || box.top < 6 || box.bottom > 96) continue;
        // Roaming visitors stay clear of every shelter, including the ice in open water.
        if (covers.some(cover => overlaps(box, cover))) continue;
        if (habitat.id === 'arctic' && continuous.has(source.motion) && source.motion !== 'fly' && (box.left < 23 || box.right > 77 || box.top < 19 || box.bottom > 55)) continue;
        if (cores.some(other => overlaps(core, other))) continue;
      }
      const separation = animals.size ? Math.min(...[...animals.values()].map(other => Math.hypot((other.x - x) * aspect, other.y - y))) : 0;
      const score = separation - Math.hypot((x - 50) * aspect, y - 73) * .12;
      if (score > bestScore) { best = { animal, box, core }; bestScore = score; }
      if (position < 0) break;
    }
    if (!best) return { failed: zone };
    animals.set(index, best.animal); envelopes.set(index, best.box); cores.push(best.core);
  }
  return { fit, animals, envelopes };
}

// Each zone (ground, water, air) keeps its own scale, so a full water hole does not shrink the land animals.
function planScene(habitat, indices, aspect, previous) {
  const start = Math.min(.68, 2.1 / Math.sqrt(Math.max(1, indices.length)));
  const growing = previous && indices.length >= previous.animals.size;
  const fit = new Map();
  for (const index of indices) {
    const zone = zoneOf(habitat, habitat.visitors[index]), before = growing ? previous.fit.get(zone) : null;
    fit.set(zone, before ? { scale: Math.min(start, before.scale), slack: before.slack } : { scale: start, slack: 0 });
  }
  for (let tries = 0; tries < 120; tries++) {
    const plan = attempt(habitat, indices, aspect, fit, previous);
    if (plan.animals) return plan;
    const tight = fit.get(plan.failed);
    if (tight.scale > SCALE_FLOOR || tight.slack >= MAX_SLACK) tight.scale *= .92; else tight.slack += .05;
    if (tight.scale < .1) break; // Kleiner helpt niet meer: MIN_WIDTH houdt elk dier herkenbaar.
  }
  // Op een heel breed, laag beeld (liggende gsm) past niet alles naast elkaar: liever wat overlap dan een app die stilvalt.
  for (const zone of fit.values()) zone.scale = SCALE_FLOOR;
  return attempt(habitat, indices, aspect, fit, previous, true);
}

return { overlaps, visitorBounds, planScene };
})();
modules['landscape-wind'] = (() => {
// Theme-specific mesh animation. Canvas2D also works without WebGL.
function landscapeCrop(iw, ih, width, height) {
 const ratio=(width/height)/(iw/ih);return ratio>1?[1,1/ratio]:[ratio,1];
}
function backgroundMotion(id,x,y,time) {
 const wave=Math.sin(time*.85+x*5), slow=Math.sin(time*.32+x*7);
 if(id==='ocean') {const root=Math.max(0,1-y/.50);return [Math.sin(time*.7+y*9)*5*root,Math.sin(time*.5+x*8)*1.8*root];}
 if(id==='arctic') {const sky=Math.max(0,1-y/.29);return [slow*12*sky,Math.sin(time*.3+x*4)*2*sky];}
 if(id==='space') {const sky=Math.max(0,1-y/.50);return [slow*5*sky,Math.cos(time*.25+x*5)*3*sky];}
 const root=Math.max(0,1-y/.50)**1.5;
 const edges=id==='jungle'||id==='forest'? .75+.25*Math.cos(x*6):Math.max(Math.exp(-(((x-.13)/.3)**2)),Math.exp(-(((x-.95)/.18)**2)));
 return [wave*17*root*edges,Math.sin(time*.65+x*4)*2.2*root*edges];
}
function createLandscapeWind(canvas) {
 const inactive={setHabitat(){},render(){}};let ctx;
 try{ctx=canvas?.getContext('2d');}catch{return inactive;}
 if(!ctx)return inactive;
 let image=null,habitatId='',token=0,last=-1,oldW=0,oldH=0;
 const render=(time,width,height)=>{
  if(!image||!width||!height)return;
  if(width===oldW&&height===oldH&&time>=last&&time-last<1/20)return;
  const started=canvas.dataset.measure==='true'?performance.now():0;
  const w=Math.round(width),h=Math.round(height);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
  const [cx,cy]=landscapeCrop(image.naturalWidth,image.naturalHeight,w,h);
  const sx=(1-cx)*image.naturalWidth/2,sy=(1-cy)*image.naturalHeight/2,sw=image.naturalWidth*cx,sh=image.naturalHeight*cy;
  ctx.drawImage(image,sx,sy,sw,sh,0,0,w,h);
  const columns=12,rows=10,points=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
   const u=i/columns,v=j/rows,[dx,dy]=backgroundMotion(habitatId,u,v,time);
   points.push({x:u*w+dx*Math.min(1,w/800),y:v*h+dy*Math.min(1,h/520),sx:sx+u*sw,sy:sy+v*sh});
  }
  const triangle=(a,b,c)=>{
   const det=a.sx*(b.sy-c.sy)+b.sx*(c.sy-a.sy)+c.sx*(a.sy-b.sy);
   const ax=(a.x*(b.sy-c.sy)+b.x*(c.sy-a.sy)+c.x*(a.sy-b.sy))/det;
   const bx=(a.x*(c.sx-b.sx)+b.x*(a.sx-c.sx)+c.x*(b.sx-a.sx))/det;
   const tx=a.x-ax*a.sx-bx*a.sy;
   const ay=(a.y*(b.sy-c.sy)+b.y*(c.sy-a.sy)+c.y*(a.sy-b.sy))/det;
   const by=(a.y*(c.sx-b.sx)+b.y*(a.sx-c.sx)+c.y*(b.sx-a.sx))/det;
   const ty=a.y-ay*a.sx-by*a.sy;
   ctx.save();ctx.beginPath();
   const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;
   for(const [n,p]of[a,b,c].entries()){const dx=p.x-mx,dy=p.y-my,len=Math.hypot(dx,dy)||1;const px=p.x+dx/len*.7,py=p.y+dy/len*.7;n?ctx.lineTo(px,py):ctx.moveTo(px,py);}
   ctx.closePath();ctx.clip();ctx.setTransform(ax,ay,bx,by,tx,ty);ctx.drawImage(image,0,0);ctx.restore();
  };
  for(let j=0;j<rows/2;j++)for(let i=0;i<columns;i++){
   const a=points[j*(columns+1)+i],b=points[j*(columns+1)+i+1],c=points[(j+1)*(columns+1)+i],d=points[(j+1)*(columns+1)+i+1];triangle(a,b,c);triangle(b,d,c);
  }
  if(started)canvas.dataset.maxRenderMs=String(Math.max(Number(canvas.dataset.maxRenderMs)||0,performance.now()-started));
  canvas.dataset.active='true';last=time;oldW=width;oldH=height;
 };
 return {render,setHabitat(habitat){
  const request=++token;image=null;habitatId=habitat.id;last=-1;canvas.dataset.active='false';
  const next=new window.Image();next.onload=()=>{if(request!==token)return;image=next;render(0,canvas.clientWidth,canvas.clientHeight);};
  next.onerror=()=>{if(request===token)canvas.dataset.active='false';};
  next.src=`./${habitat.background}`;
 }};
}

return { landscapeCrop, backgroundMotion, createLandscapeWind };
})();
modules['app'] = (() => {
const { SafariSession, QuietGate, loadSettings } = modules['session'];
const { CalmAudio, RoomMicrophone } = modules['audio'];
const { getHabitat, sampleMotion, loadDiscoveries, saveDiscoveries, visitorSprite, habitatImages } = modules['habitats'];
const {RARITIES,buildEncounterOrder} = modules['encounters'];
const { SHELTER_IMAGE, placeShelters, depthScale, projectVisitor, closestShelter, shelterSample } = modules['scene'];
const { planScene } = modules['spacing'];
const { createLandscapeWind } = modules['landscape-wind'];
const $=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch{}
const settings=loadSettings(storage),audio=new CalmAudio(),microphone=new RoomMicrophone();
let habitat=getHabitat(settings.habitat),visitors=habitat.visitors;
let encounterOrder=[],rarityFilter='all';
const makeSession=()=>{encounterOrder=buildEncounterOrder(visitors,{mix:settings.animalMix});return new SafariSession({...settings,capacity:visitors.length});};
let session=makeSession(),gate=new QuietGate(settings.sensitivity),discovered=loadDiscoveries(storage,habitat.id,visitors.length);
let lastTick=Date.now(),renderedSignature='',busy=false,musicWanted=false,breathStarted=null,musicChange=0;
let smoothLevel=0,startupToken=0,micTesting=false,micError='',micStarted=0,habitatLoading=false,habitatRequest=0;
let motionClock=0,motionPrevious=null,stageVisible=true;
const actors=new Map(),reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const landscapeWind = createLandscapeWind($('landscapeWind'));
let shelters = [];
let effectHeight = 0;
let scenePlan = null, scenePlanKey = '';
let shelterActive = false;
let shelterProgress = 0;
let shelterClock = 0;
const motionAllowed = () => stageVisible && !document.hidden && settings.movement && !reducedMotion?.matches;
let lastInteraction = performance.now();
let keyboardNavigation = false;

function revealControls() {
  lastInteraction = performance.now();
  $('safariColumn').classList.remove('controls-idle');
}

function updateIdleControls(now) {
  const focusedControl = keyboardNavigation && $('safariColumn').contains(document.activeElement);
  const hide = session.status === 'running' && !busy && !focusedControl && now - lastInteraction >= 6000;
  $('safariColumn').classList.toggle('controls-idle', hide);
}

function syncCameraMotion() {
  $('stage').classList.toggle('camera-paused', !motionAllowed() || ['paused', 'finished'].includes(session.status));
}
// Keep the classroom screen awake during a rest moment. The browser drops the lock when the tab is hidden; the next tick asks again.
let wakeLock = null;
function syncWakeLock() {
  const wanted = session.status === 'running' && !document.hidden;
  if (wanted && !wakeLock) {
    const request = navigator.wakeLock?.request('screen').then(lock => {
      lock.addEventListener('release', () => { if (wakeLock === request) wakeLock = null; });
      return lock;
    }).catch(() => null);
    wakeLock = request ?? null;
  } else if (!wanted && wakeLock) {
    wakeLock.then(lock => lock?.release());
    wakeLock = null;
  }
}
function saveSettings(){try{storage?.setItem('rustsafari-settings',JSON.stringify(settings));}catch{}}
function announce(message){$('announcement').textContent=message;}
let noticeTimer;
function notice(message,seconds){clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').hidden=!message;if(seconds)noticeTimer=setTimeout(notice,seconds*1000,'');}
function clock(seconds){const n=Math.max(0,Math.ceil(seconds));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
function intervalText(seconds){return seconds===60?'1 minuut':seconds%60===0?`${seconds/60} minuten`:`${seconds} seconden`;}
function spritePosition(index,frame=0){return visitorSprite(habitat,index,frame).position;}
function styleSprite(element,index){const sprite=visitorSprite(habitat,index);element.style.backgroundImage=`url('./${sprite.file}')`;element.style.backgroundSize=sprite.size;element.style.backgroundPosition=sprite.position;}

function populateCollection(){
  const focus=$('collection').contains(document.activeElement)?document.activeElement.dataset.animalIndex:null;
  $('collection').replaceChildren(...visitors.map((animal,index)=>{
    if(rarityFilter!=='all'&&animal.rarity!==rarityFilter)return null;
    const button=document.createElement('button');button.type='button';button.className=`collection-item${discovered.has(index)?' discovered':''}`;button.dataset.animalIndex=index;
    button.dataset.rarity=animal.rarity;
    const sprite=document.createElement('span');sprite.className='collection-sprite';sprite.setAttribute('aria-hidden','true');styleSprite(sprite,index);
    const name=document.createElement('span');name.className='animal-name';name.textContent=animal.name;button.append(sprite,name);
    const badge=document.createElement('span');badge.className=`rarity-badge ${animal.rarity}`;badge.textContent=RARITIES[animal.rarity].label;
    const status=document.createElement('span');status.className='sr-only';status.textContent=`${discovered.has(index)?'ontdekt':'nog te ontdekken'}. Toon een weetje.`;button.append(badge,status);
    if(discovered.has(index)){const mark=document.createElement('span');mark.className='discovered-mark';mark.setAttribute('aria-hidden','true');mark.innerHTML='<svg><use href="#i-check"/></svg>';button.append(mark);}
    button.addEventListener('click',()=>notice(`${animal.name}: ${animal.fact}`,15));return button;
  }).filter(Boolean));
  $('collectionCount').textContent=`${discovered.size} / ${visitors.length} ontdekt`;
  $('collectionDescription').textContent=`${visitors.length} ${habitat.plural} om samen te ontdekken in dit landschap.`;
  $('rarityFilters').querySelectorAll('button').forEach(button=>{
    const key=button.dataset.rarity,count=key==='all'?visitors.length:visitors.filter(a=>a.rarity===key).length;
    button.textContent=`${key==='all'?'Alles':RARITIES[key].label} (${count})`;
    button.setAttribute('aria-pressed',String(key===rarityFilter));button.classList.toggle('selected',key===rarityFilter);
  });
  const shown=visitors.map((animal,index)=>({animal,index})).filter(({animal})=>rarityFilter==='all'||animal.rarity===rarityFilter);
  $('collectionFilterSummary').textContent=`${shown.length} soorten, ${shown.filter(({index})=>discovered.has(index)).length} ontdekt`;
  if(focus!==null)$('collection').querySelector(`[data-animal-index="${focus}"]`)?.focus({preventScroll:true});
}
function paintActors() {
  const width = $('stage').clientWidth || 800;
  const height = $('stage').clientHeight || 520;
  if (height !== effectHeight) { effectHeight = height; $('stage').style.setProperty('--effect-height', `${height}px`); }
  landscapeWind.render(motionClock, width, height);
  const planKey = `${habitat.id}:${[...actors.keys()].join(',')}:${width}:${height}`;
  if (planKey !== scenePlanKey) {
    scenePlan = planScene(habitat, [...actors.keys()], width / height, scenePlan);
    scenePlanKey = planKey;
  }
  for (const [index, actor] of actors) actor.motionAnimal = scenePlan.animals.get(index);
  for (const [index, actor] of actors) {
    const animal = actor.motionAnimal;
    const roaming = sampleMotion(animal, index, motionClock - actor.born);
    if (shelterActive && !actor.shelter) {
      actor.shelter = { origin: roaming, cover: closestShelter(shelters, roaming, width / height, animal.route) };
    }
    if (!shelterActive && shelterProgress === 0) actor.shelter = null;
    const sheltered = actor.shelter && shelterProgress > 0;
    const sample = sheltered
      ? shelterSample(actor.shelter.origin, actor.shelter.cover, shelterProgress, shelterActive, animal, shelterClock)
      : roaming;
    const scale = animal.sceneScale * depthScale(sample.groundY ?? sample.y) * (sample.scale ?? 1);
    const sprite = visitorSprite(habitat, index, sample.frame);
    const anchor = sprite.anchor;
    const size = width * animal.width / 100 * scale / (anchor.bodyWidth ?? 1);
    const placement = projectVisitor(sample, size, width, height, anchor, animal.route?.centered);
    actor.element.style.width = `${size / width * 100}%`;
    actor.element.style.transform = `translate3d(${placement.left}px,${placement.top}px,0)`;
    actor.element.style.setProperty('--foot-y', `${anchor.footY * 100}%`);
    actor.element.style.setProperty('--shadow-left', `${(anchor.centerX - anchor.width * .31) * 100}%`);
    actor.element.style.setProperty('--shadow-width', `${anchor.width * .62 * 100}%`);
    actor.element.style.zIndex = sample.layer ?? Math.round(sample.y);
    actor.element.style.opacity = sample.opacity ?? 1;
    actor.art.style.transformOrigin = `${anchor.centerX * 100}% ${anchor.footY * 100}%`;
    actor.art.style.transform = `translateY(${placement.bodyLift}px) scaleX(${sample.facing}) rotate(${sample.rotation}deg)`;
    actor.art.style.backgroundPosition = spritePosition(index, sample.frame);
    actor.element.dataset.frame = sample.frame;
    actor.element.dataset.pose = actor.shelter
      ? (shelterActive ? (shelterProgress === 1 ? 'hidden' : 'seeking') : 'returning')
      : 'roaming';
  }
}

function syncSheltering() {
  if (session.status === 'paused') return;
  const seeking = session.status === 'running' && settings.mode === 'quiet' && !gate.quiet && session.animals > 0;
  const changed = seeking !== shelterActive;
  shelterActive = seeking;
  if (!motionAllowed() || session.status !== 'running') shelterProgress = Number(seeking);
  if (shelterProgress === 0 && changed) shelterClock = 0;
  if (changed && session.status === 'running') {
    announce(seeking ? 'De bezoekers zoeken beschutting.' : 'De bezoekers komen weer tevoorschijn.');
  }
  if (changed || !motionAllowed() || session.status !== 'running') paintActors();
}
function renderAnimals(count,preview=false){
  const signature=`${habitat.id}:${preview?'preview':count}`;if(signature===renderedSignature)return;
  const previewIndices=visitors.map((animal,index)=>animal.rarity==='common'?index:-1).filter(index=>index>=0).slice(0,3);
  const previous=Number($('animals').dataset.count)||0,indices=preview?previewIndices:encounterOrder.slice(0,count),desired=new Set(indices);
  for(const [index,actor] of actors)if(!desired.has(index)||actor.preview!==preview){actor.element.remove();actors.delete(index);}
  for(const index of indices)if(!actors.has(index)){
    const animal=visitors[index],element=document.createElement('div'),art=document.createElement('span');
    const grounded = ['walk', 'crawl', 'hop', 'wade'].includes(animal.motion);
    element.className=`animal actor ${animal.kind}`;element.dataset.animalIndex=index;element.style.width=`${animal.width}%`;element.setAttribute('aria-hidden','true');
    element.classList.toggle('grounded', grounded);
    art.className=`animal-art${preview?'':' visitor-arrival'}`;styleSprite(art,index);element.append(art);$('animals').append(element);actors.set(index,{element,art,born:motionClock,preview,motionAnimal:animal});
  }
  renderedSignature=signature;$('animals').dataset.count=preview?0:count;
  $('animals').setAttribute('aria-label',preview?`${habitat.label} met drie voorbeeldbezoekers`:`${habitat.label}, ${count} ${count===1?habitat.unit:habitat.plural}${count?': '+indices.map(i=>visitors[i].name).join(', '):'. Het eerste dier komt na jouw gekozen interval.'}`);
  if(!preview&&count>previous){for(const index of indices)discovered.add(index);saveDiscoveries(storage,habitat.id,discovered);populateCollection();const latest=visitors[indices[indices.length-1]];announce(`${latest.name} is erbij. ${RARITIES[latest.rarity].label}. ${count} ${count===1?habitat.unit:habitat.plural} in jouw landschap.`);}
  paintActors();
}
function applyHabitat(){
  $('stage').dataset.habitat=habitat.id;$('stage').style.backgroundImage=`url('./${habitat.background}')`;$('habitatName').textContent=habitat.label;$('habitatIcon').setAttribute('href',`#i-${habitat.icon}`);
  shelters = placeShelters($('shelters'), habitat.id);
  landscapeWind.setHabitat(habitat);
  $('habitatOptions').querySelectorAll('button').forEach(button=>{const selected=button.dataset.habitat===habitat.id;button.setAttribute('aria-pressed',String(selected));button.classList.toggle('selected',selected);});
  $('collection').replaceChildren();$('animals').replaceChildren();$('animals').dataset.count=0;actors.clear();scenePlan=null;scenePlanKey='';renderedSignature='';motionClock=0;populateCollection();
}
function loadImage(url){return new Promise((resolve,reject)=>{const image=new window.Image(),timer=setTimeout(()=>reject(Error('Het landschap laadt niet. Controleer jouw verbinding en probeer opnieuw.')),15000);image.onload=()=>{clearTimeout(timer);resolve();};image.onerror=()=>{clearTimeout(timer);reject(Error('De afbeeldingen laden niet. Probeer het landschap opnieuw.'));};image.src=`./${url}`;});}
async function changeHabitat(id){
  if(busy||habitatLoading||['running','paused'].includes(session.status)||id===habitat.id)return;
  const request=++habitatRequest;habitatLoading=true;$('habitatLoading').hidden=false;render();
  try{const next=getHabitat(id);await Promise.all([...habitatImages(next), SHELTER_IMAGE].map(loadImage));if(request!==habitatRequest)return;habitat=next;visitors=next.visitors;settings.habitat=id;session=makeSession();discovered=loadDiscoveries(storage,id,visitors.length);applyHabitat();saveSettings();notice('');announce(`${habitat.label} staat klaar.`);}
  catch(error){notice(error.message);}finally{if(request===habitatRequest){habitatLoading=false;$('habitatLoading').hidden=true;render();}}
}
function renderMicrophone(){
  const live=microphone.available(),pending=microphone.state==='pending',status=pending?'Wacht op toegang':live?'Microfoon actief':micError?'Microfoon niet actief':'Microfoon uit';
  if($('micStatus').textContent!==status)$('micStatus').textContent=status;
  $('microphonePanel').dataset.state=pending?'pending':live?'live':'off';$('microphoneTest').disabled=busy||session.status==='running';
  $('microphoneTest').textContent=pending?'Toegang afwachten...':live&&micTesting?'Stop microfoontest':live?'Microfoon actief':'Microfoon testen';
  $('microphoneCancel').hidden=!pending;$('useFreeTimer').hidden=!pending&&!micError;$('calibrateMicrophone').disabled=!live||busy;
  $('soundMeterFill').style.width=`${live?smoothLevel:0}%`;$('soundThreshold').style.left=`${settings.sensitivity}%`;
  $('soundMeter').setAttribute('aria-valuenow',String(live?Math.round(smoothLevel):0));$('micLevel').textContent=`${live?Math.round(smoothLevel):0} / 100`;
  $('micDevice').textContent=live?microphone.label:'Geen opname. Meting op jouw toestel.';$('micError').textContent=micError;$('micError').hidden=!micError;
  $('micHint').textContent=pending?'Bevestig microfoontoegang in jouw browser. Annuleren blijft beschikbaar.':live?(smoothLevel<1&&performance.now()-micStarted>5000?'Nog geen signaal. Spreek even en controleer jouw gekozen microfoon.':micTesting?'De test loopt. Spreek even. De balk volgt jouw geluid.':gate.quiet?'Rustige tijd telt mee voor het volgende dier.':'Het volgende dier wacht op rust.'):'Test jouw microfoon vóór je start, of kies de vrije timer.';
  $('soundMeter').dataset.noisy=String(live&&smoothLevel>settings.sensitivity);
}
function render(){
  const {status}=session,running=status==='running',locked=busy||habitatLoading||running||status==='paused';
  const waiting = running && settings.mode === 'quiet' && !gate.quiet;
  $('timeRemaining').textContent=clock(session.remaining);$('timeLabel').textContent=status==='paused'?'even pauze':status==='finished'?'fijn rustmoment':running?'nog even rust':'jouw rustmoment';
  const labels={idle:'Start rustmoment',running:'Even pauze',paused:'Ga rustig verder',finished:'Nog een rustmoment'};
  $('startButton').querySelector('span').textContent=busy&&microphone.state==='pending'?'Microfoon verbinden...':labels[status];$('startButton').querySelector('use').setAttribute('href',running?'#i-pause':'#i-play');$('startButton').disabled=busy||habitatLoading;
  $('timerSettings').disabled=locked;document.querySelectorAll('[name=mode]').forEach(input=>{input.disabled=locked;});$('habitatOptions').querySelectorAll('button').forEach(button=>{button.disabled=locked;});
  const shelterStatus = session.animals ? `De ${habitat.plural} schuilen.` : 'We wachten rustig even.';
  $('sceneStatus').textContent=status==='idle'?'Voorbeeld':status==='paused'?'Even pauze':status==='finished'?'Fijn gedaan, samen.':waiting?shelterStatus:'Neem jouw tijd.';
  $('sceneMessage').hidden=status!=='paused'&&status!=='finished';
  if(status==='paused'){$('sceneMessageTitle').textContent='Even op adem komen.';$('sceneMessageText').textContent='Jouw bezoekers wachten rustig mee.';}
  if(status==='finished'){$('sceneMessageTitle').textContent='Fijn gedaan, samen.';$('sceneMessageText').textContent=`${session.animals} ${session.animals===1?habitat.unit+' kwam':habitat.plural+' kwamen'} langs tijdens jullie rustmoment.`;}
  $('animalCount').textContent=`${session.animals} van ${visitors.length} ${habitat.plural}`;
  $('lastVisitor').hidden=status==='idle'||!session.animals;
  if(session.animals&&status!=='idle'){const latest=visitors[encounterOrder[session.animals-1]];$('lastVisitor').textContent=`Laatste bezoek: ${latest.name}. ${RARITIES[latest.rarity].label}.`;$('lastVisitor').dataset.rarity=latest.rarity;}
  const all=session.animals>=visitors.length,progress=status==='idle'?0:all?100:Math.min(100,session.rewardTime/session.interval*100);
  $('animalProgressFill').style.width=`${progress}%`;$('animalProgress').setAttribute('aria-valuenow',String(Math.round(progress)));
  $('nextLabel').textContent=status==='idle'?`Eerste ${habitat.unit} na ${intervalText(settings.interval)}`:status==='finished'?'Jullie rustmoment is rond.':all?'Alle bezoekers zijn erbij.':`${habitat.unit==='dier'?'Volgend dier':'Volgende bezoeker'} over ${clock(session.nextAnimalIn)}${settings.mode==='quiet'?' rustige tijd':''}`;
  const waitingNote = session.animals ? 'Bij rust komen ze terug.' : 'Het eerste bezoek wacht op rust.';
  const note=status==='idle'?`${habitat.unit==='dier'?'Elk dier':'Elke bezoeker'} begint met een rustig moment.`:status==='finished'?'Dank je voor dit rustige moment.':status==='paused'?'Alles wacht even mee.':waiting?waitingNote:'Lees, teken of droom rustig verder.';
  if($('arrivalText').textContent!==note)$('arrivalText').textContent=note;
  $('motionButton').setAttribute('aria-pressed',String(settings.movement));$('motionButton').textContent=settings.movement?'Beweging aan':'Beweging uit';$('motionHint').hidden=!reducedMotion?.matches;
  $('stage').classList.toggle('motion-paused',!settings.movement||['paused','finished'].includes(status));
  syncCameraMotion();
  syncWakeLock();
  updateIdleControls(performance.now());
  syncSheltering();
  renderAnimals(status==='idle'?0:session.animals,status==='idle');renderMicrophone();
}
function syncSettingsControls(){
  $('duration').value=['300','600','900','1200','1800'].includes(String(settings.duration))?String(settings.duration):'custom';$('customDurationWrap').hidden=$('duration').value!=='custom';$('customDuration').value=settings.duration/60;
  const fixed=[30,60,120].includes(settings.interval);$('intervalOptions').querySelectorAll('button').forEach(button=>{const selected=fixed?Number(button.dataset.interval)===settings.interval:button.dataset.interval==='custom';button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});
  $('customIntervalWrap').hidden=fixed;$('customInterval').value=settings.interval;document.querySelectorAll('[name=mode]').forEach(input=>{input.checked=input.value===settings.mode;});
  $('sensitivity').value=settings.sensitivity;$('sensitivityValue').textContent=settings.sensitivity;$('musicTrack').value=settings.track;$('volume').value=settings.volume;$('volumeValue').textContent=`${settings.volume}%`;audio.setVolume(settings.volume/100);
  $('animalMix').value=settings.animalMix;
}
function configure(){if(busy||habitatLoading||['running','paused'].includes(session.status))return;session=makeSession();gate=new QuietGate(settings.sensitivity);renderedSignature='';saveSettings();syncSettingsControls();render();}
async function updateMusic(){
  const change=++musicChange,shouldPlay=musicWanted&&!['paused','finished'].includes(session.status);$('musicToggle').setAttribute('aria-checked',String(musicWanted));
  if(!shouldPlay){audio.stop();$('musicState').textContent=musicWanted?'De muziek rust even mee.':'Zet aan en luister even mee.';return;}
  try{$('musicState').textContent='De muziek start...';await audio.play(settings.track);if(change!==musicChange){if(!musicWanted||['paused','finished'].includes(session.status))audio.stop();return;}$('musicState').textContent=`${$('musicTrack').selectedOptions[0].textContent} ${settings.track==='piano'?'speelt':'spelen'} rustig mee.`;}
  catch(error){if(change!==musicChange)return;musicWanted=false;$('musicToggle').setAttribute('aria-checked','false');$('musicState').textContent='De muziek startte niet.';notice(error.message);}
}
async function testMicrophone(){
  if(busy||session.status==='running')return;if(microphone.available()){micTesting=false;await microphone.stop();smoothLevel=0;render();return;}
  const attempt=++startupToken;busy=true;micError='';const started=microphone.start();render();
  try{await started;if(attempt!==startupToken)return;micTesting=true;micStarted=performance.now();smoothLevel=0;announce('Microfoontest actief. Spreek even.');}
  catch(error){if(attempt===startupToken&&error.name!=='AbortError'){micError=error.message;notice(error.message);}}
  finally{if(attempt===startupToken){busy=false;render();}}
}
async function cancelMicrophone(useFree=false){startupToken++;busy=false;micTesting=false;await microphone.stop();smoothLevel=0;micError='';if(useFree){settings.mode='timer';configure();}render();announce('Microfoon gestopt.');}
function commitTimerInputs(){
  if(!['idle','finished'].includes(session.status))return true;
  for(const [wrapper,id,key,multiplier] of [['customDurationWrap','customDuration','duration',60],['customIntervalWrap','customInterval','interval',1]]){
    if($(wrapper).hidden)continue;
    const input=$(id);
    if(!input.value||!input.checkValidity()){input.reportValidity();return false;}
    settings[key]=Number(input.value)*multiplier;
  }
  session=makeSession();saveSettings();return true;
}
async function startOrPause(){
  revealControls();
  if(busy||habitatLoading||!commitTimerInputs())return;notice('');micError='';
  if(session.status==='running'){session.pause();await microphone.stop();micTesting=false;smoothLevel=0;stopBreathing();await updateMusic();render();announce('Het rustmoment staat op pauze.');return;}
  if(session.status==='finished'){session=makeSession();renderedSignature='';}
  const attempt=++startupToken,requestedSession=session,requestedMode=settings.mode;busy=true;render();
  try{
    if(musicWanted)try{await audio.init();}catch(error){if(attempt!==startupToken)return;musicWanted=false;notice(error.message);}
    if(attempt!==startupToken||requestedSession!==session||requestedMode!==settings.mode)return;
    if(settings.mode==='quiet'){const started=microphone.start();render();await started;}else if(microphone.available())await microphone.stop();
    if(attempt!==startupToken||requestedSession!==session||requestedMode!==settings.mode)return;
    const stayedSheltered = session.status === 'paused' && !gate.quiet;
    micTesting=false;micStarted=performance.now();smoothLevel=0;gate=new QuietGate(settings.sensitivity);
    gate.quiet = !stayedSheltered;
    session.start();lastTick=Date.now();renderedSignature='';await updateMusic();announce('Jouw rustmoment is gestart.');
  }catch(error){if(attempt===startupToken&&error.name!=='AbortError'){micError=error.message;notice(error.message);}}
  finally{if(attempt===startupToken){busy=false;render();}}
}
async function reset(){
  revealControls();
  const attempt=++startupToken;busy=true;session.reset();micTesting=false;micError='';
  try{await microphone.stop();musicWanted=false;await updateMusic();stopBreathing();smoothLevel=0;renderedSignature='';motionClock=0;notice('');announce('Jouw landschap staat klaar voor een nieuw rustmoment.');}
  finally{if(attempt===startupToken){busy=false;render();}}
}
function stopBreathing(){breathStarted=null;$('breathing').hidden=true;$('breathButton').setAttribute('aria-pressed','false');}
function startBreathing(){if(breathStarted!==null){stopBreathing();return;}breathStarted=performance.now();$('breathText').textContent='Adem in';$('breathing').hidden=false;$('breathButton').setAttribute('aria-pressed','true');announce('Adem rustig mee. Vier tellen in, vier tellen uit.');}
async function presentation(){const opening=!document.body.classList.contains('presenting');document.body.classList.toggle('presenting',opening);$('fullscreenButton').setAttribute('aria-pressed',String(opening));if(opening)try{await document.documentElement.requestFullscreen?.();}catch{}else if(document.fullscreenElement)try{await document.exitFullscreen();}catch{}paintActors();}
function tick(now){
  // Date.now loopt door als het toestel slaapt, performance.now op iPad en Chromebook niet.
  const wall=Date.now(),seconds=Math.max(0,(wall-lastTick)/1000);lastTick=wall;
  if(microphone.available()){smoothLevel+=(microphone.level()-smoothLevel)*(1-Math.exp(-Math.min(seconds,1)*6));if(session.status==='running'&&settings.mode==='quiet')gate.update(smoothLevel,Math.min(seconds,.5));}
  if(session.status==='running'){
    let quiet=settings.mode!=='quiet'||gate.quiet;
    if(settings.mode==='quiet'&&!microphone.available()){session.pause();microphone.stop();updateMusic();stopBreathing();micError='De microfoon is onderbroken. Controleer jouw microfoon en hervat het rustmoment.';notice(micError);quiet=false;}
    if(settings.mode==='quiet'&&seconds>2)quiet=false;session.advance(seconds,quiet);
    if(session.status==='finished'){microphone.stop();updateMusic();stopBreathing();announce('Jullie rustmoment is rond. Fijn gedaan, samen.');}render();
  }else renderMicrophone();
  if(breathStarted!==null){const elapsed=(now-breathStarted)/1000;if(elapsed>=64)stopBreathing();else{const phase=elapsed%8<4?'Adem in':'Adem uit';if($('breathText').textContent!==phase)$('breathText').textContent=phase;}}
}
function animate(now) {
  const delta = motionPrevious === null ? 0 : Math.min(.12, Math.max(0, (now - motionPrevious) / 1000));
  motionPrevious = now;
  if (motionAllowed() && ['idle', 'running'].includes(session.status)) {
    const target = Number(shelterActive);
    if (shelterProgress !== target) {
      shelterClock += delta;
      shelterProgress = shelterActive
        ? Math.min(1, shelterProgress + delta / 1.35)
        : Math.max(0, shelterProgress - delta / 1.8);
      paintActors();
    } else if (!shelterActive) {
      motionClock += delta;
      paintActors();
    }
  }
  window.requestAnimationFrame(animate);
}
// Dubbeltikken op het bord telt als één tik: anders staat het rustmoment meteen weer op pauze.
let lastPress=-Infinity;
$('startButton').addEventListener('click',()=>{const now=performance.now(),again=now-lastPress<500;lastPress=now;if(!again)startOrPause();});
$('resetButton').addEventListener('click',reset);$('fullscreenButton').addEventListener('click',presentation);$('breathButton').addEventListener('click',startBreathing);$('closeBreath').addEventListener('click',stopBreathing);
// Een dubbele tik op het kruisje mag niets kiezen op de pagina die eronder verschijnt, zoals de link 'Zo werkt het'.
let exitTap = null;
$('exitPresentation').addEventListener('click', event => { exitTap = { time: performance.now(), x: event.clientX, y: event.clientY }; presentation(); });
document.addEventListener('click', event => {
  if (exitTap && performance.now() - exitTap.time < 500 && Math.hypot(event.clientX - exitTap.x, event.clientY - exitTap.y) < 40) { event.preventDefault(); event.stopPropagation(); }
}, true);
let shownBy = null;
document.addEventListener('pointermove', event => { if ($('safariColumn').classList.contains('controls-idle')) shownBy = event; keyboardNavigation = false; revealControls(); });
// Een tik terwijl de knoppen verborgen zijn, toont ze enkel: de knop onder de vinger gaat niet meteen mee af.
// Geeft het bord de vinger als muis door, dan verschijnt die muis net voor de tik op dezelfde plek en staan de knoppen er al even.
let wakingTap = false;
document.addEventListener('pointerdown', event => { wakingTap = $('safariColumn').classList.contains('controls-idle') || (shownBy !== null && event.timeStamp - shownBy.timeStamp < 300 && Math.hypot(event.clientX - shownBy.clientX, event.clientY - shownBy.clientY) < 10); keyboardNavigation = false; revealControls(); });
// Enter ingedrukt houden telt als één keer: anders springt bijvoorbeeld het volledig scherm tientallen keren aan en uit.
document.addEventListener('keydown', event => { if (event.repeat && event.key === 'Enter' && event.target.closest('button')) event.preventDefault(); wakingTap = false; keyboardNavigation = true; revealControls(); });
$('safariColumn').addEventListener('click', event => { if (wakingTap && !event.target.closest('#breathing')) event.stopPropagation(); }, true);
$('notice').addEventListener('click', () => notice(''));
// Lang drukken op een aanraakbord opent anders het menu van de browser boven het landschap.
document.addEventListener('contextmenu', event => { if (!event.target.closest('a, input')) event.preventDefault(); });
// Verschuift de muis tijdens het klikken op een link, dan versleepte de browser die link en gebeurde er niets.
document.addEventListener('dragstart', event => event.preventDefault());
$('safariColumn').addEventListener('focusin', revealControls);
$('habitatOptions').querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>changeHabitat(button.dataset.habitat)));
$('rarityFilters').querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{rarityFilter=button.dataset.rarity;populateCollection();}));
$('animalMix').addEventListener('change',()=>{if(busy||habitatLoading||['running','paused'].includes(session.status)){$('animalMix').value=settings.animalMix;return;}settings.animalMix=$('animalMix').value;configure();});
$('motionButton').addEventListener('click',()=>{settings.movement=!settings.movement;saveSettings();render();paintActors();});
$('microphoneTest').addEventListener('click',testMicrophone);$('microphoneCancel').addEventListener('click',()=>cancelMicrophone());$('useFreeTimer').addEventListener('click',()=>cancelMicrophone(true));
$('calibrateMicrophone').addEventListener('click',()=>{if(!microphone.available())return;settings.sensitivity=Math.max(10,Math.min(90,Math.ceil(smoothLevel+10)));gate.threshold=settings.sensitivity;gate.loudFor=0;gate.calmFor=0;syncSettingsControls();saveSettings();renderMicrophone();announce('De geluidsgrens is aangepast aan het huidige volume.');});
$('duration').addEventListener('change',()=>{if(busy||['running','paused'].includes(session.status))return;if($('duration').value==='custom'){$('customDurationWrap').hidden=false;$('customDuration').focus();return;}settings.duration=Number($('duration').value);configure();});
function customNumber(input,min,max,key,multiplier=1){if(busy||['running','paused'].includes(session.status))return;if(!input.checkValidity()||!input.value||!Number.isFinite(Number(input.value))){input.reportValidity();return;}settings[key]=Math.max(min,Math.min(max,Number(input.value)))*multiplier;configure();}
$('customDuration').addEventListener('change',()=>customNumber($('customDuration'),1,120,'duration',60));$('customInterval').addEventListener('change',()=>customNumber($('customInterval'),10,600,'interval'));
for(const [id,key,multiplier] of [['customDuration','duration',60],['customInterval','interval',1]])$(id).addEventListener('input',()=>{
  const input=$(id);if(busy||!['idle','finished'].includes(session.status)||!input.value||!input.checkValidity())return;
  settings[key]=Number(input.value)*multiplier;session=makeSession();saveSettings();render();
});
$('intervalOptions').querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{if(busy||['running','paused'].includes(session.status))return;if(button.dataset.interval==='custom'){$('customIntervalWrap').hidden=false;$('intervalOptions').querySelectorAll('button').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});$('customInterval').focus();return;}settings.interval=Number(button.dataset.interval);configure();}));
document.querySelectorAll('[name=mode]').forEach(input=>input.addEventListener('change',()=>{if(busy||['running','paused'].includes(session.status)){syncSettingsControls();return;}settings.mode=input.value;configure();if(settings.mode==='timer'&&microphone.available())cancelMicrophone();}));
$('sensitivity').addEventListener('input',()=>{settings.sensitivity=Number($('sensitivity').value);gate.threshold=settings.sensitivity;$('sensitivityValue').textContent=settings.sensitivity;saveSettings();renderMicrophone();});
$('musicToggle').addEventListener('click',()=>{musicWanted=!musicWanted;updateMusic();});$('musicTrack').addEventListener('change',()=>{settings.track=$('musicTrack').value;saveSettings();if(musicWanted)updateMusic();});$('volume').addEventListener('input',()=>{settings.volume=Number($('volume').value);$('volumeValue').textContent=`${settings.volume}%`;audio.setVolume(settings.volume/100);saveSettings();});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.classList.remove('presenting');$('fullscreenButton').setAttribute('aria-pressed','false');}paintActors();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){notice('');stopBreathing();if(microphone.state==='pending')cancelMicrophone();if(document.body.classList.contains('presenting'))presentation();}if(event.code==='Space'&&event.target===document.body){event.preventDefault();if(!event.repeat)startOrPause();}});
window.addEventListener('pagehide',()=>{startupToken++;busy=false;musicChange++;musicWanted=false;micTesting=false;microphone.stop();audio.dispose();});window.addEventListener('pageshow',event=>{if(event.persisted){session.pause();lastTick=Date.now();updateMusic();render();}});
window.addEventListener('resize',paintActors);reducedMotion?.addEventListener?.('change',()=>{render();paintActors();});
if(window.IntersectionObserver)new window.IntersectionObserver(entries=>{
  stageVisible=entries[0]?.isIntersecting??true;
  syncCameraMotion();
}).observe($('stage'));
document.addEventListener('visibilitychange', syncCameraMotion);
syncSettingsControls();applyHabitat();render();setInterval(()=>tick(performance.now()),200);if(window.requestAnimationFrame)window.requestAnimationFrame(animate);

return {  };
})();
})();
