(() => {
  document.addEventListener('selectstart',event=>event.preventDefault());
  document.addEventListener('contextmenu',event=>event.preventDefault());
  const gameStorage=window.PenguinStorage;
  const isNativeApp=!!window.webkit?.messageHandlers?.haptic;
  if(isNativeApp){const hint=document.querySelector('.hint');if(hint)hint.textContent='Tap / hold to jump · tap again to double jump · swipe down and hold to duck';}

  const {drawCoinSymbol,drawPowerupSymbol}=window.PenguinIcons;
  const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),frame=document.querySelector('.frame');
  const overlay=document.querySelector('#overlay'),scoreEl=document.querySelector('#score'),runCoinsEl=document.querySelector('#runCoins'),bestEl=document.querySelector('#best'),bestSpeedEl=document.querySelector('#bestSpeed'),livesEl=document.querySelector('#lives');
  const titleEl=document.querySelector('#title'),msgEl=document.querySelector('#message'),heroEl=document.querySelector('#hero'),startBtn=document.querySelector('#start'),missionListEl=document.querySelector('#missionList'),soundToggleEl=document.querySelector('#soundToggle'),motionToggleEl=document.querySelector('#motionToggle'),hapticToggleEl=document.querySelector('#hapticToggle'),settingsBtn=document.querySelector('#settingsBtn'),settingsOverlay=document.querySelector('#settingsOverlay'),closeSettings=document.querySelector('#closeSettings'),settingsDone=document.querySelector('#settingsDone'),pauseOverlay=document.querySelector('#pauseOverlay'),resumeGame=document.querySelector('#resumeGame'),stylesBtn=document.querySelector('#stylesBtn'),styleOverlay=document.querySelector('#styleOverlay'),styleChoices=document.querySelector('#styleChoices'),styleBalance=document.querySelector('#styleBalance'),closeStyles=document.querySelector('#closeStyles'),achievementsBtn=document.querySelector('#achievementsBtn'),achievementOverlay=document.querySelector('#achievementOverlay'),closeAchievements=document.querySelector('#closeAchievements'),achievementFiltersEl=document.querySelector('#achievementFilters'),achievementScreenSummary=document.querySelector('#achievementScreenSummary'),tutorialOverlay=document.querySelector('#tutorialOverlay'),tutorialReplay=document.querySelector('#tutorialReplay'),tutorialStepEl=document.querySelector('#tutorialStep'),tutorialIconEl=document.querySelector('#tutorialIcon'),tutorialTitleEl=document.querySelector('#tutorialTitle'),tutorialCopyEl=document.querySelector('#tutorialCopy'),tutorialDotsEl=document.querySelector('#tutorialDots'),tutorialNext=document.querySelector('#tutorialNext'),tutorialSkip=document.querySelector('#tutorialSkip');
  const TUTORIAL_STEPS=[
    {icon:'⬆️',title:'Jump over hazards',points:[[isNativeApp?'Tap':'Tap / Space / ↑','Quick jump'],['Hold','Jump higher'],[isNativeApp?'Tap again in midair':'Press again in midair','Double jump']]},
    {icon:'⬇️',title:'Duck under hazards',points:[['Swipe down and hold','Duck'],...(!isNativeApp?[['Keyboard','Hold ↓']]:[]),['Release','Stand back up']]},
    {icon:'🧊',title:'Tunnels',points:[['Underneath','Stay low'],['Mint roof','Jump onto it to ride over'],['Inside','Avoid jumping into spikes']]}
  ];let tutorialIndex=0;
  function drawJumpTutorial(){
    const art=document.createElement('canvas');art.width=640;art.height=320;
    art.setAttribute('role','img');art.setAttribute('aria-label','Penguin jumping over a deep gap between two icy ledges');
    tutorialIconEl.replaceChildren(art);const c=art.getContext('2d');
    const sky=c.createLinearGradient(0,0,0,320);sky.addColorStop(0,'#83ccdf');sky.addColorStop(1,'#d9f4f5');c.fillStyle=sky;c.fillRect(0,0,640,320);
    c.fillStyle='#16445e';c.fillRect(225,228,205,92);
    c.fillStyle='#9edce7';c.fillRect(0,228,225,92);c.fillRect(430,228,210,92);
    c.strokeStyle='#f4ffff';c.lineWidth=10;c.beginPath();c.moveTo(0,228);c.lineTo(225,228);c.moveTo(430,228);c.lineTo(640,228);c.stroke();
    c.strokeStyle='#d9faff';c.lineWidth=4;c.beginPath();c.moveTo(215,230);c.lineTo(215,275);c.moveTo(440,230);c.lineTo(440,285);c.stroke();
    c.save();c.setLineDash([7,10]);c.strokeStyle='#ffffffb3';c.lineWidth=3;c.beginPath();c.moveTo(155,205);c.quadraticCurveTo(320,-25,510,205);c.stroke();c.restore();
    c.save();c.translate(310,125);c.scale(2.1,2.1);c.rotate(-.08);drawJumpingPenguin(c,0);c.restore();
  }
  function renderTutorial(){const step=TUTORIAL_STEPS[tutorialIndex];tutorialStepEl.textContent=`${tutorialIndex+1} / ${TUTORIAL_STEPS.length}`;tutorialIconEl.textContent=step.icon;tutorialIconEl.classList.toggle('tutorial-scene',tutorialIndex===0);if(tutorialIndex===0)drawJumpTutorial();tutorialTitleEl.textContent=step.title;tutorialCopyEl.replaceChildren();for(const [label,copy] of step.points){const item=document.createElement('li'),strong=document.createElement('strong');strong.textContent=label+': ';item.append(strong,document.createTextNode(copy));tutorialCopyEl.append(item);}tutorialDotsEl.innerHTML=TUTORIAL_STEPS.map((_,i)=>`<span class="${i===tutorialIndex?'active':''}">●</span>`).join('');tutorialNext.textContent=tutorialIndex===TUTORIAL_STEPS.length-1?'Got it':'Next';tutorialSkip.textContent=tutorialIndex===TUTORIAL_STEPS.length-1?'Close':'Skip';}
  function closeTutorial(){tutorialOverlay.hidden=true;try{gameStorage.setItem('penguinGlideOnboardingSeen','1');gameStorage.flush();}catch{}if(!running)startBtn.focus();}
  function openTutorial(){tutorialIndex=0;renderTutorial();tutorialOverlay.hidden=false;tutorialNext.focus();}
  tutorialNext.addEventListener('click',()=>{if(tutorialIndex<TUTORIAL_STEPS.length-1){tutorialIndex++;renderTutorial();}else closeTutorial();});tutorialSkip.addEventListener('click',closeTutorial);tutorialReplay.addEventListener('click',openTutorial);tutorialOverlay.addEventListener('click',e=>{if(e.target===tutorialOverlay)closeTutorial();});
  function closeSettingsScreen(){settingsOverlay.hidden=true;settingsBtn.focus();}
  settingsBtn.addEventListener('click',()=>{updateAccessibilityToggles();settingsOverlay.hidden=false;closeSettings.focus();});closeSettings.addEventListener('click',closeSettingsScreen);settingsDone.addEventListener('click',closeSettingsScreen);settingsOverlay.addEventListener('click',e=>{if(e.target===settingsOverlay)closeSettingsScreen();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!settingsOverlay.hidden){closeSettingsScreen();return;}if(e.key==='Escape'&&!tutorialOverlay.hidden){closeTutorial();return;}if(e.key==='Escape'&&!achievementOverlay.hidden){closeAchievementScreen();return;}if(e.key==='Escape'&&!styleOverlay.hidden){styleOverlay.hidden=true;return;}});
  // Let WebKit handle dragging and momentum, just like the character shop.
  let selectedAchievementCategory='all';
  const W=800,PLAYER_X=175,ART_SCALE=1.3,PLAYER_RADIUS=34*1.35,DEBUG_MODE=new URLSearchParams(location.search).get('debug')==='1';let H=520,GROUND=410,canvasSized=false;
  // Numerical safety ceiling: 800 / .03 world units/s = 800 displayed km/h.
  // Keep Endless distance unlimited in practice without exponential speed overflow.
  const MAX_RUN_SPEED=800/.03,MAX_PROGRESS=Number.MAX_SAFE_INTEGER;
  const finiteProgress=value=>Number.isFinite(value)?Math.min(MAX_PROGRESS,Math.max(0,value)):0;
  // Build the finite progression once. Looking up a stage never loops over
  // distance, even after a very long run or an invalid input.
  const SPEED_STAGES=[340];
  while(SPEED_STAGES[SPEED_STAGES.length-1]<MAX_RUN_SPEED){
    const previous=SPEED_STAGES[SPEED_STAGES.length-1],kmh=previous*.3;
    SPEED_STAGES.push(Math.min(MAX_RUN_SPEED,previous*(1+(kmh<300?.05:kmh<500?.025:kmh<700?.01:.0025))));
  }
  function advanceSpeedProgression(){
    speedProgressStage=Math.floor(finiteProgress(score)/200);
    stagedBaseSpeed=SPEED_STAGES[Math.min(speedProgressStage,SPEED_STAGES.length-1)];
  }
  let biomeClock=0,sceneryTravel=0,wipeout=null;
  const WORLD_WRAP=3400*1024;
  let lastValidMotion=null;
  function motionSnapshot(){return {score,scroll,speed,runSpeed,topSpeed,totalDistance,cleanRunMeters,stagedBaseSpeed,jump:p.jump,jv:p.jv};}
  function keepMotionFinite(){
    const motion={...motionSnapshot(),biomeClock,sceneryTravel,playerAnimTime,momentumFX,gustTimer,gustCooldown,magnetTimer,fallTime};
    if(Object.values(motion).every(Number.isFinite)&&score>=0&&scroll>=0&&score<=MAX_PROGRESS&&totalDistance>=0&&totalDistance<=MAX_PROGRESS&&speed>=0&&speed<=MAX_RUN_SPEED&&runSpeed>=0&&runSpeed<=MAX_RUN_SPEED&&p.jump>=0){lastValidMotion=motion;return;}
    const old=lastValidMotion;
    score=old?.score||0;scroll=old?.scroll||0;speed=old?.speed||340;runSpeed=old?.runSpeed||340;topSpeed=old?.topSpeed||340;
    totalDistance=old?.totalDistance||0;cleanRunMeters=old?.cleanRunMeters||0;stagedBaseSpeed=old?.stagedBaseSpeed||340;
    momentumFX=Number.isFinite(momentumFX)?Math.max(0,Math.min(1,momentumFX)):0;gustTimer=Number.isFinite(gustTimer)?Math.max(0,gustTimer):0;gustCooldown=Number.isFinite(gustCooldown)?gustCooldown:12;magnetTimer=Number.isFinite(magnetTimer)?Math.max(0,magnetTimer):0;fallTime=Number.isFinite(fallTime)?Math.max(0,fallTime):0;biomeClock=Number.isFinite(biomeClock)?biomeClock%128:0;sceneryTravel=Number.isFinite(sceneryTravel)?sceneryTravel%10260000:0;playerAnimTime=Number.isFinite(playerAnimTime)?playerAnimTime%3600:0;p.jump=0;p.jv=0;p.jumps=0;tunnelRide=null;obstacles=[];coins=[];powerups=[];
    if(DEBUG_MODE)rewardAudit.rejected++;
  }
  function advanceWorld(travel,dt){
    scroll=(scroll+travel)%WORLD_WRAP;
    // Terrain coordinates wrap at an exact multiple of their period. Screen
    // coordinates of obstacles and collectibles do not change on a wrap.
    sceneryTravel=(sceneryTravel+Math.min(runSpeed,900)*dt)%10260000;
    biomeClock=(biomeClock+dt)%128;
  }
  const COURSES=window.PenguinCourses||[],courseSelect=document.querySelector('#courseSelect'),courseTiles=document.querySelector('#courseTiles'),courseDescription=document.querySelector('#courseDescription');
  let activeCourse=null,courseEvent=0,courseUnder=0,courseRoof=0,courseResult=null,arrival=null,expeditionMarkers=new Set();
  let courseCompletions={};
  try{const saved=JSON.parse(gameStorage.getItem('penguinGlideExpeditions')||'{}');for(const course of COURSES)if(saved?.[course.id]===true)courseCompletions[course.id]=true;}catch{}
  function courseUnlocked(id){const i=COURSES.findIndex(c=>c.id===id);return id==='endless'||i>=0&&(i===0||courseCompletions[COURSES[i-1].id]===true);}
  function updateCourseMenu(){
    const selection=courseUnlocked(courseSelect.value)?courseSelect.value:'endless';courseSelect.value=selection;
    const lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg>';
    const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
    courseTiles.innerHTML=`<button type="button" class="endless-choice ${selection==='endless'?'selected':''}" data-course="endless" aria-pressed="${selection==='endless'}"><span aria-hidden="true">∞</span><span>Endless<small>Chase your best distance</small></span></button><div class="level-tiles">`+COURSES.map((c,i)=>{const locked=!courseUnlocked(c.id),done=courseCompletions[c.id],name=c.name.replace(/^\d+ · /,'');return `<button type="button" class="course-tile ${selection===c.id?'selected':''}" data-course="${c.id}" aria-pressed="${selection===c.id}" ${locked?'disabled':''} aria-label="${name}${locked?'. Locked. Complete level '+i+' first':done?'. Completed':''}"><span class="level-number">${locked?lock:done?tick:i+1}</span><strong>${name}</strong><small>${locked?'Locked':done?('★'.repeat(Math.min(3,loadNumber('penguinGlideStars_'+c.id)))||'Completed'):c.length.toLocaleString()+'m'}</small></button>`;}).join('')+'</div>';
    const selected=COURSES.find(c=>c.id===selection);courseDescription.textContent=selected?selected.description+' '+selected.length.toLocaleString()+'m course.':'Unlimited distance. Your existing Endless records are preserved.';
  }
  courseTiles.addEventListener('click',event=>{const button=event.target.closest('[data-course]');if(!button||!courseUnlocked(button.dataset.course))return;courseSelect.value=button.dataset.course;updateCourseMenu();courseTiles.querySelector(`[data-course="${courseSelect.value}"]`)?.focus();});
  function spawnCourseObjects(){
    while(courseEvent<activeCourse.events.length&&activeCourse.events[courseEvent].at-score<100){
      const event=activeCourse.events[courseEvent++],x=PLAYER_X+(event.at-score)*12,type=event.type;
      const o={type,route:event.route,x,prevX:x,w:type==='tunnel'?900:type==='snowball'?84:46,h:type==='tunnel'?54:type==='snowball'?84:36,count:1,pieceW:type==='tunnel'?34:46,hangOffset:150};
      o.y=groundAt(x)-(type==='snowball'?42:22);obstacles.push(o);
      if(type==='tunnel'){
        const trail={collected:0,total:10};
        for(let i=0;i<10;i++){const cx=x-250+i*50,top=event.route==='top';coins.push({x:cx,y:top?groundAt(cx)-tunnelRoofLift(cx,o)-34:groundAt(cx)-22,trail,anchorTunnel:o,tunnelCoinMode:top?'top':'under'});}
      }
    }
  }
  function completeCourse(){
    if(arrival||courseResult)return;
    const goalMet=courseUnder>=activeCourse.under&&courseRoof>=activeCourse.roof;
    const markerGoal=activeCourse.markers?.length||0,stars=1+Number(goalMet)+Number(markerGoal>0?expeditionMarkers.size===markerGoal:cleanRunMeters>=score-1);
    courseResult={completed:true,goalMet,stars,name:activeCourse.name};
    courseCompletions[activeCourse.id]=true;gameStorage.setItem('penguinGlideExpeditions',JSON.stringify(courseCompletions));
    const key='penguinGlideStars_'+activeCourse.id;saveNumber(key,Math.max(loadNumber(key),stars));
    arrival={time:0,travel:0};shield=false;duckHeld=false;spaceHeld=false;releaseTouchJump();
    playSound('victory');triggerHaptic([30,35,60]);gameStorage.flush();
    if(reducedMotion)finishRun();
  }
  let paused=false;
  let audioCtx=null,windSource=null,windGain=null,windFilter=null,windAudioTick=0,momentumFX=0,soundEnabled=loadSoundSetting(),reducedMotion=loadMotionSetting(),hapticsEnabled=loadHapticsSetting();
  let obstacles=[],coins=[],powerups=[],tunnelRide=null,stompChain=0,stompChainTimer=0,sealsStomped=0,hitFlash=0,hitFlashColor='#ff5365',falling=false,fallTime=0,fallTargetX=PLAYER_X,coinCount=0,lives=3,spaceHeld=false,duckHeld=false,pointerStartY=null,pointerType='',lifePop=0,hitCooldown=0,toastText="",toastTime=0,toastCoin=false,shield=false,magnetTimer=0,powerSpawnIn=10,lifeSpawnIn=22,gustTimer=0,gustCooldown=12,gustStrength=0,cleanRunMeters=0,coinMultiplier=1,multiplierMetersLeft=0,cleanObstacleStreak=0,lastObstacleType=null,obstacleStreak=0,announcedTier=0,totalCoins=loadNumber('penguinGlideTotalCoins'),bestDistance=loadNumber('penguinGlideBestDistance'),bestTopSpeed=loadNumber('penguinGlideBestTopSpeed'),walletCoins=0,unlockedStyles=['classic','none'],activeCharacter='classic',activeCosmetic='none',score=0,speed=340,runSpeed=340,topSpeed=340,spawnIn=1.35,coinSpawnIn=.9,running=false,last=0,raf=0,scroll=0,playerAnimTime=0,speedProgressStage=0,stagedBaseSpeed=340,unlockedAchievements=loadAchievementProgress(),claimedAchievements=loadClaimedAchievements(),totalSeals=Math.max(loadNumber('penguinGlideTotalSeals'),unlockedAchievements.has('seals3')?3:0),totalDistance=Math.max(loadNumber('penguinGlideTotalDistance'),loadNumber('penguinGlideBestDistance')),distanceSaveTimer=0,totalGapsCleared=loadNumber('penguinGlideTotalGaps'),totalTunnelRides=loadNumber('penguinGlideTotalTunnelRides'),totalCoinTrails=loadNumber('penguinGlideTotalCoinTrails'),bestCleanRunMeters=loadNumber('penguinGlideBestCleanRun');
  const ACHIEVEMENT_CATEGORIES=[{id:'coins',name:'Coin collector',badge:'🪙',unit:'coins',get:()=>totalCoins,milestones:[500,1000,2500,5000,10000,25000,50000,100000]},{id:'seals',name:'Seal stomper',badge:'🦭',unit:'seals',get:()=>totalSeals,milestones:[10,25,50,100,250,500,1000]},{id:'distance',name:'Glacier glider',badge:'🏔️',unit:'m traveled',get:()=>Math.floor(totalDistance),milestones:[1000,5000,10000,25000,50000,100000,250000]},{id:'gaps',name:'Gap jumper',badge:'🕳️',unit:'gaps cleared',get:()=>totalGapsCleared,milestones:[10,50,100,500,1000,5000]},{id:'tunnels',name:'Tunnel rider',badge:'⛏️',unit:'roof rides',get:()=>totalTunnelRides,milestones:[10,50,100,250,500,1000]},{id:'clean',name:'Clean runner',badge:'✨',unit:'m in one clean run',get:()=>Math.floor(bestCleanRunMeters),milestones:[500,1000,2500,5000,10000,25000]},{id:'trails',name:'Coin trail finder',badge:'🌟',unit:'trails cleared',get:()=>totalCoinTrails,milestones:[25,100,500,1000,5000,10000]},{id:'speed',name:'Speed demon',badge:'💨',unit:'km/h top speed',get:()=>bestTopSpeed,milestones:[20,30,45,60,80,100,125,150]}];
  const STYLE_DEFS=[{id:'classic',type:'character',name:'Classic Tux',cost:0,emoji:'🐧'},{id:'fox',type:'character',name:'Arctic Fox',cost:5000,emoji:'🦊'},{id:'bear',type:'character',name:'Polar Bear Cub',cost:8000,emoji:'🐻‍❄️'},{id:'owl',type:'character',name:'Snowy Owl',cost:10000,emoji:'🦉'},{id:'seal',type:'character',name:'Baby Seal',cost:15000,emoji:'🦭'},{id:'harborSeal',type:'character',name:'Harbor Seal',cost:19000,emoji:'🦭'},{id:'shark',type:'character',name:'Snow Shark',cost:26000,emoji:'🦈'},{id:'none',type:'item',name:'No accessory',cost:0,emoji:'—'},{id:'scarf',type:'item',name:'Red Scarf',cost:1200,emoji:'🧣'},{id:'explorer',type:'item',name:'Explorer Cap',cost:3500,emoji:'🧢'},{id:'goggles',type:'item',name:'Ice Goggles',cost:5000,emoji:'🥽'},{id:'cape',type:'item',name:'Aurora Cape',cost:6500,emoji:'🌌'},{id:'medal',type:'item',name:'Snowflake Medal',cost:4000,emoji:'❄️'},{id:'crown',type:'item',name:'Golden Crown',cost:12000,emoji:'👑'},{id:'sled',type:'item',name:'Downhill Sled',cost:18000,emoji:'🛷'}];
  const p={x:PLAYER_X,jump:0,jv:0,jumps:0,springJump:false,jumpHoldMax:1100,jumpHoldBoost:0};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function resizeGameCanvas(){if(running&&canvasSized)return;const width=frame.clientWidth,height=frame.clientHeight;if(!width||!height)return;const nextHeight=Math.ceil(W*height/width);if(canvas.width!==W||canvas.height!==nextHeight){canvas.width=W;canvas.height=nextHeight;}H=nextHeight;GROUND=Math.max(H*.57,Math.min(H-150,610));canvasSized=true;}
  new ResizeObserver(resizeGameCanvas).observe(frame);
  resizeGameCanvas();
  function terrainOffset(worldX){const phase=((worldX%3400)+3400)%3400,ease=t=>(1-Math.cos(Math.PI*t))/2;if(phase<260)return -45*ease(phase/260);if(phase<500)return -45;if(phase<1800)return -45+160*ease((phase-500)/1300);if(phase<2070)return 115;if(phase<2410)return 115+25*ease((phase-2070)/340);if(phase<2900)return 140-140*ease((phase-2410)/490);return 0;}
  function groundAt(screenX){return GROUND+terrainOffset(scroll+screenX);}
  function coinOverlapsObstacle(x,y,ignoreObstacle=null){return obstacles.some(o=>{if(o===ignoreObstacle)return false;if(x+20<o.x-o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2||x-20>o.x+o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2)return false;let top,bottom;if(o.type==='block'){const floor=groundAt(o.x);top=floor-72*ART_SCALE;bottom=floor+8*ART_SCALE;}else if(o.type==='snowball'){const floor=groundAt(o.x);top=floor-84*ART_SCALE;bottom=floor;}else if(o.type==='enemy'){const floor=enemySurfaceY(o);top=floor-70*ART_SCALE;bottom=floor+5*ART_SCALE;}else if(o.type==='tunnel'){top=groundAt(x)-tunnelRoofLift(x,o)-14;bottom=Math.max(top+25,groundAt(x)-66);}else if(o.type==='ceiling'){const center=o.y+o.h/2;top=center-o.h*ART_SCALE/2;bottom=center+o.h*ART_SCALE/2;}else{const floor=groundAt(o.x);top=floor+(o.y-floor)*ART_SCALE;bottom=floor+(o.y+o.h-floor)*ART_SCALE;}return y+25>top&&y-25<bottom;});}
  function powerupOverlapsObstacle(x,y){return obstacles.some(o=>{const halfW=o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2+34;if(x+30<o.x-halfW||x-30>o.x+halfW)return false;const floor=groundAt(o.x);let top,bottom;if(o.type==='tunnel'){top=floor-235;bottom=floor;}else if(o.type==='crevasse'||o.type==='water'){top=floor-15;bottom=H;}else if(o.type==='icicle'){top=0;bottom=floor;}else if(o.type==='ceiling'){top=floor-o.hangOffset-20;bottom=floor-o.hangOffset+65;}else if(o.type==='block'){top=floor-110;bottom=floor;}else if(o.type==='snowball'){top=floor-100;bottom=floor;}else if(o.type==='enemy'){const surface=enemySurfaceY(o);top=surface-70*ART_SCALE;bottom=surface+5*ART_SCALE;}else{top=floor-60;bottom=floor;}return y+32>top&&y-32<bottom;});}
  function coinOverlapsCoin(x,y,existing=coins){return existing.some(coin=>Math.hypot(x-coin.x,y-coin.y)<40);}
  function coinTrailOverlaps(left,right,existing=coins,ignoreObstacle=null){const spans=new Map();for(const coin of existing){if(coin.magnetized)continue;const key=coin.trail||coin,span=spans.get(key)||[coin.x,coin.x];span[0]=Math.min(span[0],coin.x);span[1]=Math.max(span[1],coin.x);spans.set(key,span);}for(const [start,end] of spans.values())if(left<=end+60&&right>=start-60)return true;return obstacles.some(o=>o!==ignoreObstacle&&o.type==='tunnel'&&left<=o.x+o.w/2+60&&right>=o.x-o.w/2-60);}
  function collectibleRadius(type){return type==='coin'?20:type==='heart'?26:type==='shield'?34:27;}
  function collectibleOverlaps(x,y,type){const radius=collectibleRadius(type);if(powerups.some(item=>Math.hypot(x-item.x,y-item.y)<radius+collectibleRadius(item.type)+8))return true;if(type!=='coin'&&coins.some(coin=>Math.hypot(x-coin.x,y-coin.y)<radius+collectibleRadius('coin')+8))return true;return false;}
  // Keep the drawn penguin tied to the actual arc. A capped visual lift made
  // the penguin appear to hover while the physics kept carrying it upward.
  function tunnelRoofLift(x,o=tunnelRide){if(!o)return 0;const left=o.x-o.w/2,right=o.x+o.w/2,edge=Math.min((x-left)/140,(right-x)/140);return 55+138*clamp(edge,0,1);}
  function enemySurfaceY(o){if(!o.supportObstacle)return groundAt(o.x);const support=o.supportObstacle;if(support.type==='tunnel')return groundAt(o.x)-tunnelRoofLift(o.x,support)-12;const anchor=support.y+support.h/2;return anchor+(support.y-anchor)*ART_SCALE;}
  function addTunnelCoinLine(o){const existingCoins=coins.slice(),mode=Math.random()<.5?'top':'under',left=o.x-o.w/2+(mode==='under'?185:32),right=o.x+o.w/2-(mode==='under'?185:32),spacing=46,count=Math.max(4,Math.floor((right-left)/spacing)+1),trail={collected:0,total:0};if(coinTrailOverlaps(left,right,existingCoins,o))return;for(let i=0;i<count;i++){const x=left+(right-left)*(count===1?.5:i/(count-1)),y=mode==='top'?groundAt(x)-tunnelRoofLift(x,o)-34:groundAt(x)-22;if(!coinOverlapsObstacle(x,y,o)&&!collectibleOverlaps(x,y,'coin')&&!coinOverlapsCoin(x,y,existingCoins)){trail.total++;coins.push({x,y,trail,anchorTunnel:o,tunnelCoinMode:mode});}}}
  function addObstacleCoinLine(o){const existingCoins=coins.slice(),left=o.x-o.w/2+12,right=o.x+o.w/2-12,spacing=38,count=Math.max(2,Math.floor((right-left)/spacing)+1),trail={collected:0,total:0},rise=o.type==='snowball'?142:o.type==='enemy'?118:o.type==='ceiling'?o.hangOffset+34:104;if(coinTrailOverlaps(left,right,existingCoins))return;for(let i=0;i<count;i++){const x=left+(right-left)*(count===1?.5:i/(count-1));const y=groundAt(x)-rise;if(!coinOverlapsObstacle(x,y)&&!collectibleOverlaps(x,y,'coin')&&!coinOverlapsCoin(x,y,existingCoins)){trail.total++;coins.push({x,rise,y,trail});}}}
  function roofSurfaceY(o,x=PLAYER_X){return o.type==='tunnel'?groundAt(x)-tunnelRoofLift(x,o)-12:o.y+o.h/2-o.h*ART_SCALE/2;}
  function jumpLift(){if(tunnelRide)return Math.max(0,groundAt(PLAYER_X)+5-roofSurfaceY(tunnelRide));return Math.max(0,p.jump)*(p.springJump?.5:.7);}
  function crossedLandingSurface(previousFeet,feet,previousSurface,surface){return Number.isFinite(previousSurface)&&previousFeet<=previousSurface+.5&&feet>=surface-.5;}
  function enemyStompY(o){return enemySurfaceY(o)-66*ART_SCALE;}
  function sealStompContact(o,previousFeet,feet){
    if(o.stomped||p.jv>=0||!Number.isFinite(o.previousLandingY))return false;
    const top=enemyStompY(o),oldX=o.prevX??o.x;
    // The whole damage footprint is also a valid landing footprint. A small
    // crown band covers the rounded head/back without requiring a centered hit.
    const grace=18*ART_SCALE,before=previousFeet-o.previousLandingY,after=feet-top;
    if(before>grace||after<-.5||after>grace+Math.max(0,feet-previousFeet))return false;
    const fraction=clamp(-before/Math.max(.0001,after-before),0,1),contactX=oldX+(o.x-oldX)*fraction;
    return Math.abs(contactX-PLAYER_X)<=obstacleHalfWidth(o)+PLAYER_RADIUS||(after<=grace&&Math.abs(o.x-PLAYER_X)<=obstacleHalfWidth(o)+PLAYER_RADIUS);
  }
  function playerCollisionBounds(){const floor=groundAt(PLAYER_X),lift=jumpLift();return {left:PLAYER_X-PLAYER_RADIUS,right:PLAYER_X+PLAYER_RADIUS,top:floor-(duckHeld?50:72)-lift,bottom:floor+(duckHeld?-5:5)-lift};}
  function polygonHitsPlayer(points){
    const b=playerCollisionBounds(),box=[{x:b.left,y:b.top},{x:b.right,y:b.top},{x:b.right,y:b.bottom},{x:b.left,y:b.bottom}],axes=[{x:1,y:0},{x:0,y:1}];
    for(let i=0;i<points.length;i++){const a=points[i],z=points[(i+1)%points.length];axes.push({x:-(z.y-a.y),y:z.x-a.x});}
    for(const axis of axes){const a=points.map(v=>v.x*axis.x+v.y*axis.y),z=box.map(v=>v.x*axis.x+v.y*axis.y);if(Math.max(...a)<=Math.min(...z)+.001||Math.max(...z)<=Math.min(...a)+.001)return false;}
    return true;
  }
  function hitsSnowball(o){const b=playerCollisionBounds(),cx=o.x,cy=groundAt(o.x)-42*ART_SCALE,radius=42*ART_SCALE;return Math.hypot(cx-clamp(cx,b.left,b.right),cy-clamp(cy,b.top,b.bottom))<radius-2;}
  function hitsIcicle(o){const floor=groundAt(o.x),top=floor+(o.y-floor)*ART_SCALE,tip=floor+(o.y+o.h-floor)*ART_SCALE;return polygonHitsPlayer([{x:o.x-13*ART_SCALE,y:top},{x:o.x,y:tip},{x:o.x+13*ART_SCALE,y:top}]);}
  function overheadRoofContact(o,previousFeet,feet){const previousSurface=o.previousLandingY,surface=roofSurfaceY(o);if(!crossedLandingSurface(previousFeet,feet,previousSurface,surface))return false;const before=previousFeet-previousSurface,after=feet-surface,fraction=clamp(-before/Math.max(.0001,after-before),0,1),contactX=(o.prevX??o.x)+(o.x-(o.prevX??o.x))*fraction,half=obstacleHalfWidth(o),footHalf=PLAYER_RADIUS;return contactX+half>=PLAYER_X-footHalf&&contactX-half<=PLAYER_X+footHalf;}
  function unsupportedOverGap(o){if(jumpLift()>1)return false;const footHalf=PLAYER_RADIUS*.55,left=o.x-o.w/2,right=o.x+o.w/2;return PLAYER_X-footHalf>left&&PLAYER_X+footHalf<right;}
  function tunnelSpikes(o){const spikes=[],left=o.x-o.w/2,right=o.x+o.w/2;for(let x=left+150;x<right-130;x+=o.pieceW+8){const lift=tunnelRoofLift(x,o);if(lift<108)continue;const roof=groundAt(x)-lift;let safeGround=groundAt(x);for(let dx=-PLAYER_RADIUS-24;dx<=PLAYER_RADIUS+24;dx+=8)safeGround=Math.min(safeGround,groundAt(x+dx));if(roof+22>safeGround-66)continue;spikes.push({x,roof,tipY:safeGround-66});}return spikes;}
  function hitsTunnelSpikes(o){const lift=jumpLift(),top=groundAt(PLAYER_X)-(duckHeld?50:72)-lift,bottom=groundAt(PLAYER_X)+(duckHeld?-5:5)-lift;for(const spike of tunnelSpikes(o)){const nearest=clamp(spike.x,PLAYER_X-PLAYER_RADIUS,PLAYER_X+PLAYER_RADIUS),dx=Math.abs(nearest-spike.x);if(dx>=12)continue;const base=spike.roof+9,tip=base+(spike.tipY-base)*(1-dx/12);if(top<tip-1&&bottom>base+1)return true;}return false;}
  function advanceJump(dt){window.PenguinPhysics.advanceJump(p,dt,spaceHeld,duckHeld);}
  function obstacleHalfWidth(o){return o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2;}
  function obstacleApproachSpeed(o){return runSpeed*(o.type==='snowball'?1.3:1);}
  const jumpClearanceWindow=window.PenguinPhysics.jumpClearanceWindow;
  const heldClearanceWindow=jumpClearanceWindow(100),doubleClearanceWindow=jumpClearanceWindow(100,true);
  function safeSpikeCount(pieceW,requested){const window=score>=400?doubleClearanceWindow:heldClearanceWindow,travelSpeed=Math.max(260,Math.min(runSpeed,stagedBaseSpeed*.85)),safeWidth=Math.max(pieceW*ART_SCALE,travelSpeed*window*.85-PLAYER_RADIUS*2-30),count=Math.floor((safeWidth/ART_SCALE+5)/(pieceW+5));return Math.max(1,Math.min(requested,count));}
  function ceilingSafeY(o){const half=obstacleHalfWidth(o)+PLAYER_RADIUS,left=o.x-half,right=o.x+half;let highestGround=Math.min(groundAt(left),groundAt(right));for(let x=left;x<right;x+=12)highestGround=Math.min(highestGround,groundAt(x));const bottomOffset=o.h/2+o.h*ART_SCALE/2;return highestGround-66-bottomOffset;}
  function placeObstacleFairly(o){const velocity=obstacleApproachSpeed(o),half=obstacleHalfWidth(o);let x=Math.max(o.x,W+half+40,PLAYER_X+half+PLAYER_RADIUS+velocity*1.7);for(const previous of obstacles){if(previous.supportObstacle||previous.stomped)continue;const previousExit=(previous.x+obstacleHalfWidth(previous)+PLAYER_RADIUS-PLAYER_X)/obstacleApproachSpeed(previous);if(previousExit<=0)continue;const recovery=['tunnel','water','crevasse'].includes(previous.type)?1.2:.85;x=Math.max(x,PLAYER_X+half+PLAYER_RADIUS+velocity*(previousExit+recovery));}o.x=x;o.y=groundAt(x)-(o.type==='ceiling'||o.type==='tunnel'?o.hangOffset:o.type==='snowball'?42:o.type==='enemy'?35:22);if(o.type==='icicle')o.y=48;if(o.type==='ceiling')o.y=Math.min(o.y,ceilingSafeY(o));return o;}
  function gradeAt(worldX){return (terrainOffset(worldX+8)-terrainOffset(worldX-8))/16;}
  function biomeAt(){return Math.floor(biomeClock/32)%4;}
  function loadNumber(key){
    try{
      const raw=gameStorage.getItem(key);if(raw===null)return 0;
      const parsed=typeof raw==='string'&&raw.trim()!==''?Number(raw):NaN;
      const normalize=value=>key==='penguinGlideBestTopSpeed'?finiteProgress(value):Math.floor(finiteProgress(value));
      if(Number.isFinite(parsed)&&parsed>=0){const value=normalize(parsed);if(value!==parsed)gameStorage.setItem(key,String(value));return value;}
      const legacyRaw=localStorage.getItem(key),legacy=legacyRaw!==null&&legacyRaw.trim()!==''?Number(legacyRaw):NaN;
      // Legacy speed keys predate the displayed-speed /10 migration; snapshot
      // numeric values have already migrated, but raw legacy keys have not.
      const recovered=Number.isFinite(legacy)&&legacy>=0?normalize(key==='penguinGlideBestTopSpeed'?legacy/10:legacy):0;
      gameStorage.setItem(key,String(recovered));return recovered;
    }catch{return 0;}
  }

  function loadAchievementProgress(){try{const value=JSON.parse(gameStorage.getItem('penguinGlideAchievements')||'[]'),ids=new Set(Array.isArray(value)?value:[]);if(ids.has('seal3'))ids.add('seals3');return ids;}catch{return new Set();}}
  function saveAchievementProgress(){try{gameStorage.setItem('penguinGlideAchievements',JSON.stringify([...unlockedAchievements]));}catch{}}
  function loadClaimedAchievements(){try{const value=JSON.parse(gameStorage.getItem('penguinGlideClaimedAchievements')||'[]');return new Set(Array.isArray(value)?value:[]);}catch{return new Set();}}
  function saveClaimedAchievements(){try{gameStorage.setItem('penguinGlideClaimedAchievements',JSON.stringify([...claimedAchievements]));}catch{}}
  function milestoneId(category,goal){return `${category.id}${goal}`;}
  function achievementReward(category,goal){const tier=category.milestones.indexOf(goal);return 250*Math.pow(2,tier);}
  function achievementIcon(category){
    if(['coins','trails','seals'].includes(category.id))return `<canvas class="badge-art" width="96" height="80" data-badge-art="${category.id}" aria-hidden="true"></canvas>`;
    const paths={distance:'M2 20 9 5 14 14 18 8 24 20Z M6 11 9 5 12 12',gaps:'M2 20H9 M16 20H24 M6 15Q13 0 21 15 M17 13 21 15 22 10',tunnels:'M2 20V7H24V20 M3 7 7 12 11 7 15 12 19 7 23 12',clean:'M13 2 16 10 24 13 16 16 13 24 10 16 2 13 10 10Z',speed:'M15 2 6 14H13L10 24 22 10H15Z'};
    return `<svg class="badge-art" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${paths[category.id]||paths.clean}"/></svg>`;
  }
  function drawAchievementIcons(){for(const art of document.querySelectorAll('[data-badge-art]')){const c=art.getContext('2d');c.clearRect(0,0,art.width,art.height);c.save();c.translate(48,42);if(art.dataset.badgeArt==='seals'){c.scale(.64,.64);drawSealCharacter(c,0,false,false);}else drawCoinSymbol(c,1.6);c.restore();}}
  function updateMissionList(){
    let earnedCount=0,claimableCoins=0;
    const allItems=ACHIEVEMENT_CATEGORIES.flatMap(category=>category.milestones.map((goal,index)=>{
      const id=milestoneId(category,goal),earned=unlockedAchievements.has(id),claimed=claimedAchievements.has(id),reward=achievementReward(category,goal);if(earned)earnedCount++;if(earned&&!claimed)claimableCoins+=reward;
      const progress=earned?`${goal.toLocaleString()} ${category.unit}`:`${Math.min(category.get(),goal).toLocaleString()} / ${goal.toLocaleString()} ${category.unit}`;
      const button=earned?(claimed?'<button class="achievement-claim claimed" disabled>Claimed ✓</button>':`<button class="achievement-claim ready" data-claim-achievement="${id}" aria-label="Claim ${reward} coins for ${category.name}, tier ${index+1}">Claim +${reward.toLocaleString()}</button>`):'<button class="achievement-claim" disabled>Locked</button>';
      return {categoryId:category.id,pending:earned&&!claimed,html:`<div class="achievement-item${earned?' earned':''}"><span class="achievement-badge" aria-label="${earned?'Earned':'Locked'} badge">${achievementIcon(category)}</span><span class="achievement-copy">${category.name}<small><span class="achievement-tier">Tier ${index+1}</span> · ${progress}</small></span>${button}</div>`};
    }));
    const total=allItems.length;achievementScreenSummary.textContent=`${earnedCount}/${total} badges earned · ${claimableCoins.toLocaleString()} coins to claim · wallet ${walletCoins.toLocaleString()}`;
    achievementFiltersEl.innerHTML=`<button class="achievement-filter" type="button" data-achievement-filter="all" aria-pressed="${selectedAchievementCategory==='all'}">All</button>`+ACHIEVEMENT_CATEGORIES.map(category=>`<button class="achievement-filter" type="button" data-achievement-filter="${category.id}" aria-pressed="${selectedAchievementCategory===category.id}">${achievementIcon(category)} ${category.name}</button>`).join('');
    const scrollTop=missionListEl.scrollTop,items=allItems.filter(item=>selectedAchievementCategory==='all'||item.categoryId===selectedAchievementCategory).sort((a,b)=>Number(b.pending)-Number(a.pending));
    missionListEl.innerHTML=items.map(item=>item.html).join('');missionListEl.scrollTop=scrollTop;drawAchievementIcons();
  }
  function claimAchievement(id){const found=ACHIEVEMENT_CATEGORIES.flatMap(category=>category.milestones.map(goal=>({category,goal,id:milestoneId(category,goal)}))).find(item=>item.id===id);if(!found||!unlockedAchievements.has(id)||claimedAchievements.has(id))return;const reward=achievementReward(found.category,found.goal);claimedAchievements.add(id);walletCoins=Math.min(MAX_PROGRESS,walletCoins+reward);saveClaimedAchievements();saveCosmetics();gameStorage.flush();updateMissionList();updateStyleShop();playSound('combo');}
  missionListEl.addEventListener('click',e=>{const button=e.target.closest('[data-claim-achievement]');if(button)claimAchievement(button.dataset.claimAchievement);});
  function closeAchievementScreen(){achievementOverlay.hidden=true;achievementsBtn.focus();}
  achievementsBtn.addEventListener('click',()=>{selectedAchievementCategory='all';updateMissionList();achievementOverlay.hidden=false;closeAchievements.focus();});
  closeAchievements.addEventListener('click',closeAchievementScreen);achievementOverlay.addEventListener('click',e=>{if(e.target===achievementOverlay||e.target.closest('[data-close-achievements]'))closeAchievementScreen();});
  achievementFiltersEl.addEventListener('click',e=>{const button=e.target.closest('[data-achievement-filter]');if(!button)return;selectedAchievementCategory=button.dataset.achievementFilter;updateMissionList();missionListEl.scrollTop=0;});
  function checkAchievements(notify=true){let changed=false;for(const category of ACHIEVEMENT_CATEGORIES){for(const goal of category.milestones){const id=milestoneId(category,goal);if(category.get()>=goal&&!unlockedAchievements.has(id)){unlockedAchievements.add(id);changed=true;}}}if(changed)saveAchievementProgress();if(changed)updateMissionList();}
  function loadSoundSetting(){try{return gameStorage.getItem('penguinGlideSound')!=='off';}catch{return true;}}
  function loadMotionSetting(){try{const saved=gameStorage.getItem('penguinGlideReducedMotion');if(saved!==null)return saved==='on';}catch{}return typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function loadHapticsSetting(){try{const saved=gameStorage.getItem('penguinGlideHaptics');if(saved!==null)return saved==='on';}catch{}return typeof navigator.vibrate==='function';}
  function updateSettingSwitch(button,on){button.textContent=on?'ON':'OFF';button.setAttribute('aria-checked',String(on));}
  function updateSoundToggle(){if(soundToggleEl)updateSettingSwitch(soundToggleEl,soundEnabled);}
  function updateAccessibilityToggles(){updateSettingSwitch(motionToggleEl,reducedMotion);hapticToggleEl.disabled=!hapticsAvailable();hapticToggleEl.title=hapticToggleEl.disabled?'Haptics are unavailable in this browser':'';updateSettingSwitch(hapticToggleEl,!hapticToggleEl.disabled&&hapticsEnabled);}
  function hapticsAvailable(){return !!window.webkit?.messageHandlers?.haptic||typeof navigator.vibrate==='function';}
  function triggerHaptic(pattern){if(!hapticsEnabled||!hapticsAvailable())return;try{if(window.webkit?.messageHandlers?.haptic)window.webkit.messageHandlers.haptic.postMessage(Array.isArray(pattern)?pattern:[pattern]);else navigator.vibrate(pattern);}catch{}}
  motionToggleEl.addEventListener('click',()=>{reducedMotion=!reducedMotion;try{gameStorage.setItem('penguinGlideReducedMotion',reducedMotion?'on':'off');gameStorage.flush();}catch{}updateAccessibilityToggles();});
  hapticToggleEl.addEventListener('click',()=>{if(!hapticsAvailable())return;hapticsEnabled=!hapticsEnabled;try{gameStorage.setItem('penguinGlideHaptics',hapticsEnabled?'on':'off');gameStorage.flush();}catch{}updateAccessibilityToggles();if(hapticsEnabled)triggerHaptic(18);});
  soundToggleEl.addEventListener('click',()=>{soundEnabled=!soundEnabled;try{gameStorage.setItem('penguinGlideSound',soundEnabled?'on':'off');gameStorage.flush();}catch{}updateSoundToggle();if(soundEnabled)playSound('power');});
  function saveNumber(key,value){if(!Number.isFinite(value)||value<0)return;try{gameStorage.setItem(key,String(Math.min(MAX_PROGRESS,value)));}catch{}}
  function loadCosmetics(){try{walletCoins=gameStorage.getItem('penguinGlideWallet')===null?totalCoins:loadNumber('penguinGlideWallet');const characterAliases={glacier:'fox',emperor:'bear',puffin:'owl'},saved=JSON.parse(gameStorage.getItem('penguinGlideStyles')||'["classic"]');unlockedStyles=Array.isArray(saved)?[...new Set(saved.map(id=>characterAliases[id]||id).filter(id=>STYLE_DEFS.some(style=>style.id===id)))]:['classic'];for(const freeId of ['classic','none'])if(!unlockedStyles.includes(freeId))unlockedStyles.push(freeId);const legacy=gameStorage.getItem('penguinGlideStyle')||'classic';activeCharacter=characterAliases[gameStorage.getItem('penguinGlideCharacter')]||gameStorage.getItem('penguinGlideCharacter')||'classic';activeCosmetic=gameStorage.getItem('penguinGlideCosmetic')||(STYLE_DEFS.some(style=>style.id===legacy&&style.type==='item')?legacy:'none');if(!unlockedStyles.includes(activeCharacter)||!STYLE_DEFS.some(style=>style.id===activeCharacter&&style.type==='character'))activeCharacter='classic';if(!unlockedStyles.includes(activeCosmetic)||!STYLE_DEFS.some(style=>style.id===activeCosmetic&&style.type==='item'))activeCosmetic='none';}catch{walletCoins=totalCoins;unlockedStyles=['classic','none'];activeCharacter='classic';activeCosmetic='none';}}
  function saveCosmetics(){try{gameStorage.setItem('penguinGlideWallet',String(walletCoins));gameStorage.setItem('penguinGlideStyles',JSON.stringify(unlockedStyles));gameStorage.setItem('penguinGlideCharacter',activeCharacter);gameStorage.setItem('penguinGlideCosmetic',activeCosmetic);gameStorage.setItem('penguinGlideStyle',activeCosmetic);}catch{}}
  let shopTab='character';
  document.querySelectorAll('[data-shop-tab]').forEach(button=>button.addEventListener('click',()=>{shopTab=button.dataset.shopTab;styleChoices.scrollTop=0;updateStyleShop();}));
  function updateStyleShop(){document.querySelectorAll('[data-shop-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shopTab===shopTab)));styleBalance.textContent=`Wallet: ${walletCoins.toLocaleString()} coins`;const renderGroup=(title,type)=>`<div class="style-group-title">${title}</div>`+STYLE_DEFS.filter(style=>style.type===type).map(style=>{const unlocked=unlockedStyles.includes(style.id),affordable=walletCoins>=style.cost,selected=type==='character'?activeCharacter===style.id:activeCosmetic===style.id,label=selected?(type==='character'?'Playing':'Equipped'):unlocked?(type==='character'?'Choose':'Equip'):`Unlock · ${style.cost.toLocaleString()} coins`;return `<button class="style-choice${selected?' selected':''}${!unlocked&&!affordable?' unaffordable':''}" type="button" ${!unlocked&&!affordable?'disabled':''} data-style="${style.id}" aria-label="${style.name}, ${label}"><canvas class="style-preview" width=128 height=112 data-style-preview="${style.id}" aria-hidden="true"></canvas><span class="style-name">${style.name}</span><span class="style-cost">${label}</span></button>`;}).join('');styleChoices.innerHTML=renderGroup(shopTab==='character'?'Characters':'Accessories',shopTab);drawStylePreviews();drawMenuCharacter();}
  function drawMenuCharacter(disappointed=!running&&titleEl.textContent==='Wipeout!'){const portrait=document.querySelector('#menuCharacter'),c=portrait.getContext('2d'),character=STYLE_DEFS.find(style=>style.id===activeCharacter),gear=STYLE_DEFS.find(style=>style.id===activeCosmetic);portrait.setAttribute('aria-label',`${character?.name||'Character'}${activeCosmetic!=='none'?' with '+(gear?.name||'gear'):''}`);c.clearRect(0,0,portrait.width,portrait.height);c.save();c.fillStyle='#d9ecf0';c.beginPath();c.ellipse(160,151,67,9,0,0,Math.PI*2);c.fill();c.translate(160,112);c.scale(1.4,1.4);if(activeCosmetic==='sled')drawSled(c);drawPlayerCharacter(c,0,false,false);if(disappointed)drawDisappointedExpression(c);drawCosmetic(c);c.restore();drawBrandPenguin();}
  function drawBrandPenguin(){const art=document.querySelector('#brandPenguin'),c=art.getContext('2d');c.clearRect(0,0,art.width,art.height);c.save();c.translate(75,75);c.scale(1.35,1.35);drawPenguin(c,0);c.restore();}
  function drawStylePreviews(){for(const canvas of styleChoices.querySelectorAll('[data-style-preview]')){const style=STYLE_DEFS.find(item=>item.id===canvas.dataset.stylePreview),preview=canvas.getContext('2d');if(!style||!preview)continue;preview.clearRect(0,0,canvas.width,canvas.height);preview.save();preview.translate(canvas.width/2,canvas.height*.63);preview.scale(.72,.72);const previousCharacter=activeCharacter,previousCosmetic=activeCosmetic;if(style.type==='character')activeCharacter=style.id;else activeCosmetic=style.id;if(activeCosmetic==='sled')drawSled(preview);drawPlayerCharacter(preview,0,false,false);drawCosmetic(preview);activeCharacter=previousCharacter;activeCosmetic=previousCosmetic;preview.restore();}}
  loadCosmetics();
  stylesBtn.addEventListener('click',()=>{shopTab='character';styleChoices.scrollTop=0;updateStyleShop();styleOverlay.hidden=false;});
  closeStyles.addEventListener('click',()=>{styleOverlay.hidden=true;});
  styleOverlay.addEventListener('click',e=>{if(e.target===styleOverlay||e.target.closest('[data-close-styles]'))styleOverlay.hidden=true;});
  styleChoices.addEventListener('click',e=>{const button=e.target.closest('[data-style]');if(!button)return;const id=button.dataset.style,style=STYLE_DEFS.find(item=>item.id===id);if(!unlockedStyles.includes(id)){if(walletCoins<style.cost)return;walletCoins-=style.cost;unlockedStyles.push(id);}if(style.type==='character')activeCharacter=id;else activeCosmetic=id;saveCosmetics();gameStorage.flush();updateStyleShop();});
  function updateBest(){if(activeCourse)return;if(Math.floor(score)>bestDistance){bestDistance=Math.floor(score);bestEl.textContent=bestDistance.toLocaleString('en-US',{minimumIntegerDigits:4});saveNumber('penguinGlideBestDistance',bestDistance);}}
  function displaySpeed(worldSpeed){return Math.round(worldSpeed*.3)/10;}
  function updateBestTopSpeed(){if(activeCourse)return;const value=displaySpeed(runSpeed);if(value>bestTopSpeed){bestTopSpeed=value;bestSpeedEl.textContent=`${bestTopSpeed} km/h`;saveNumber('penguinGlideBestTopSpeed',bestTopSpeed);checkAchievements();}}
  function ensureAudio(){if(!audioCtx){const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(AudioContextClass)audioCtx=new AudioContextClass();}if(audioCtx&&!windSource){const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;windSource=audioCtx.createBufferSource();windSource.buffer=buffer;windSource.loop=true;windFilter=audioCtx.createBiquadFilter();windFilter.type='lowpass';windFilter.frequency.value=650;windGain=audioCtx.createGain();windGain.gain.value=0;windSource.connect(windFilter);windFilter.connect(windGain);windGain.connect(audioCtx.destination);windSource.start();}if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{});}function updateWindAudio(dt){if(!audioCtx||!windGain)return;windAudioTick-=dt;if(windAudioTick>0)return;windAudioTick=.12;const now=audioCtx.currentTime;windGain.gain.setTargetAtTime(soundEnabled?momentumFX*.028:0,now,.18);windFilter.frequency.setTargetAtTime(520+momentumFX*1500,now,.18);}
  function playSound(kind){if(!soundEnabled)return;ensureAudio();if(!audioCtx)return;const presets={jump:{notes:[440,620],wave:'triangle',length:.12,volume:.045},double:{notes:[520,780,980],wave:'sine',length:.17,volume:.05},stomp:{notes:[300,520,760],wave:'triangle',length:.16,volume:.07},power:{notes:[520,760,1040],wave:'sine',length:.2,volume:.07},combo:{notes:[660,880,1175],wave:'triangle',length:.16,volume:.07},shield:{notes:[330,660,990],wave:'triangle',length:.2,volume:.08},coin:{notes:[880,1180],wave:'sine',length:.09,volume:.035},life:{notes:[660,990,1320],wave:'sine',length:.26,volume:.13},hit:{notes:[190,115],wave:'sawtooth',length:.2,volume:.055},victory:{notes:[523,659,784,1047],wave:'triangle',length:.25,volume:.065},over:{notes:[440,330,220],wave:'triangle',length:.32,volume:.05}};const sound=presets[kind],now=audioCtx.currentTime;sound.notes.forEach((freq,i)=>{const at=now+i*sound.length*.58,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=sound.wave;osc.frequency.setValueAtTime(freq,at);if(kind==='hit')osc.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.55),at+sound.length);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(sound.volume,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+sound.length);osc.connect(gain);gain.connect(audioCtx.destination);osc.start(at);osc.stop(at+sound.length+.02);});}
  let runStartAchievements=new Set();
  function reset(){document.querySelector('#replayCourse').hidden=true;courseEvent=0;courseUnder=0;courseRoof=0;courseResult=null;arrival=null;expeditionMarkers=new Set();biomeClock=0;sceneryTravel=0;wipeout=null;lastValidMotion=null;rewardAudit.coins=Object.create(null);rewardAudit.lives=Object.create(null);rewardAudit.rejected=0;runStartAchievements=new Set(unlockedAchievements);pickupNotice=null;releaseTouchJump();obstacles=[];coins=[];powerups=[];tunnelRide=null;stompChain=0;stompChainTimer=0;sealsStomped=0;hitFlash=0;hitFlashColor='#ff5365';falling=false;fallTime=0;fallTargetX=PLAYER_X;coinCount=0;runCoinsEl.textContent='0';lives=3;spaceHeld=false;duckHeld=false;pointerStartY=null;pointerType='';lifePop=0;hitCooldown=0;toastText='';toastTime=0;shield=false;magnetTimer=0;powerSpawnIn=9;lifeSpawnIn=18+Math.random()*10;gustTimer=0;gustCooldown=12;gustStrength=0;cleanRunMeters=0;coinMultiplier=1;multiplierMetersLeft=0;cleanObstacleStreak=0;lastObstacleType=null;obstacleStreak=0;announcedTier=0;updateLives();score=0;speed=340;runSpeed=340;topSpeed=340;spawnIn=1.35;coinSpawnIn=.9;scroll=0;playerAnimTime=0;speedProgressStage=0;stagedBaseSpeed=340;p.jump=0;p.jv=0;p.jumps=0;p.springJump=false;p.jumpHoldMax=1100;p.jumpHoldBoost=0;scoreEl.textContent='0000';bestEl.textContent=bestDistance.toLocaleString('en-US',{minimumIntegerDigits:4});}
  function updateLives(){livesEl.textContent=lives>3?`♥ × ${lives}`:'♥'.repeat(lives)+'♡'.repeat(Math.max(0,3-lives));}
  let pickupNotice=null;
  function showPickupEffect(type){pickupNotice={type,time:.65};}
  function showToast(text,coinIcon=false){toastText=text;toastCoin=coinIcon;toastTime=1.35;}
  const rewardAudit={coins:Object.create(null),lives:Object.create(null),rejected:0};
  function recordReward(kind,reason,amount){if(DEBUG_MODE)rewardAudit[kind][reason]=(rewardAudit[kind][reason]||0)+amount;}
  if(DEBUG_MODE)window.PenguinRewardAudit=()=>JSON.parse(JSON.stringify(rewardAudit));
  function awardLife(reason){if(!Number.isSafeInteger(lives)||lives<0||lives>=MAX_PROGRESS)return;lives++;recordReward('lives',reason,1);lifePop=1.45;updateLives();triggerHaptic([35,25,55]);setTimeout(()=>playSound('life'),120);}
  function addCoins(amount,reason='unspecified'){
    // Reward amounts are small gameplay integers; malformed rewards must never
    // lock the frame or contaminate wallet/record totals.
    if(!Number.isSafeInteger(amount)||amount<=0||amount>10000||![coinCount,totalCoins,walletCoins].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=MAX_PROGRESS-amount)){if(DEBUG_MODE)rewardAudit.rejected++;return;}
    recordReward('coins',reason,amount);
    for(let i=0;i<amount;i++){coinCount++;totalCoins++;walletCoins++;if(coinCount%100===0)awardLife('coin-milestone');}
    runCoinsEl.textContent=String(coinCount);saveNumber('penguinGlideTotalCoins',totalCoins);saveCosmetics();
  }
  function addComboCoins(amount,reason){addCoins(amount,reason);playSound('combo');}

  function advanceCleanRun(distance){const before=cleanRunMeters;cleanRunMeters=finiteProgress(cleanRunMeters+distance);bestCleanRunMeters=Math.max(bestCleanRunMeters,cleanRunMeters);multiplierMetersLeft=Math.max(0,multiplierMetersLeft-distance);if(multiplierMetersLeft===0)coinMultiplier=1;for(const milestone of [{at:100,multiplier:2},{at:250,multiplier:3}]){if(before<milestone.at&&cleanRunMeters>=milestone.at){coinMultiplier=milestone.multiplier;multiplierMetersLeft=120;playSound('power');}}}
  let jumpResourcesPrepared=false;
  function prepareJumpResources(){
    if(soundEnabled&&audioCtx&&!jumpResourcesPrepared){
      const silent=audioCtx.createGain();silent.gain.value=0;silent.connect(audioCtx.destination);
      let remaining=3;for(const type of ['triangle','sine','sawtooth']){const oscillator=audioCtx.createOscillator();oscillator.type=type;oscillator.connect(silent);oscillator.onended=()=>{oscillator.disconnect();if(--remaining===0)silent.disconnect();};oscillator.start();oscillator.stop(audioCtx.currentTime+.02);}jumpResourcesPrepared=true;
    }
    const scratch=document.createElement('canvas');scratch.width=256;scratch.height=192;const c=scratch.getContext('2d');c.translate(128,100);
    drawPlayerCharacter(c,0,false,true);drawCharacterJumpEffect(c,0);if(activeCharacter==='owl')drawOwlJumpEffect(c,0);
    if(hapticsEnabled)window.webkit?.messageHandlers?.haptic?.postMessage('prepare');
  }
  function start(){activeCourse=COURSES.find(c=>c.id===courseSelect.value)||null;document.body.classList.add('playing');resizeGameCanvas();paused=false;pauseOverlay.hidden=true;if(soundEnabled)ensureAudio();prepareJumpResources();styleOverlay.hidden=true;cancelAnimationFrame(raf);reset();if(activeCourse){speed=runSpeed=topSpeed=stagedBaseSpeed=activeCourse.speed;}updateMissionList();momentumFX=0;running=true;overlay.classList.add('hidden');last=performance.now();raf=requestAnimationFrame(loop);}
  function finishRun(){if(!running)return;wipeout=null;document.body.classList.remove('playing');overlay.classList.remove('intro-menu');running=false;paused=false;pauseOverlay.hidden=true;bestCleanRunMeters=Math.max(bestCleanRunMeters,cleanRunMeters);saveNumber('penguinGlideBestCleanRun',Math.floor(bestCleanRunMeters));saveNumber('penguinGlideTotalDistance',Math.floor(totalDistance));checkAchievements();if(audioCtx&&windGain)windGain.gain.setTargetAtTime(0,audioCtx.currentTime,.12);if(!courseResult)playSound('over');updateBest();updateMissionList();overlay.classList.remove('hidden');titleEl.textContent=courseResult?'Expedition complete!':'Wipeout!';drawMenuCharacter(!courseResult);updateCourseMenu();msgEl.className='run-summary';msgEl.innerHTML=`<div class="run-summary-row"><strong>Distance (m)</strong><span>${Math.floor(score).toLocaleString()} · <b>Best</b> ${bestDistance.toLocaleString()}</span></div><div class="run-summary-row"><strong>Coins</strong><span>${coinCount.toLocaleString()}</span></div><div class="run-summary-row"><strong>Seals stomped</strong><span>${sealsStomped.toLocaleString()}</span></div><div class="run-summary-row"><strong>Top speed (km/h)</strong><span>${displaySpeed(topSpeed)} · <b>Best</b> ${bestTopSpeed}</span></div>${[...unlockedAchievements].filter(id=>!runStartAchievements.has(id)).length?`<div class="run-summary-row"><strong>Achievements completed</strong><span>${[...unlockedAchievements].filter(id=>!runStartAchievements.has(id)).length}</span></div>`:''}`;if(activeCourse)msgEl.innerHTML=`<div class="run-summary-row"><strong>Under tunnels</strong><span>${courseUnder} / ${activeCourse.under}</span></div><div class="run-summary-row"><strong>Roof rides</strong><span>${courseRoof} / ${activeCourse.roof}</span></div><div class="run-summary-row"><strong>Coins collected</strong><span>${coinCount}</span></div>`;if(courseResult)msgEl.innerHTML=`<div class="expedition-stars" aria-label="${courseResult.stars} stars">${'★'.repeat(courseResult.stars)}${'☆'.repeat(3-courseResult.stars)}</div><p>${activeCourse.destination||'Destination'} reached!</p><div class="run-summary-row"><strong>Route goal</strong><span>${courseResult.goalMet?'Complete':'Replay for another star'}</span></div>${activeCourse.markers?`<div class="run-summary-row"><strong>Crystals found</strong><span>${expeditionMarkers.size} / ${activeCourse.markers.length}</span></div>`:`<div class="run-summary-row"><strong>No-hit run</strong><span>${cleanRunMeters>=score-1?'Complete':'Replay for another star'}</span></div>`}`;document.querySelector('#replayCourse').hidden=!courseResult;const next=courseResult&&COURSES[COURSES.indexOf(activeCourse)+1];startBtn.textContent=next?'Next level':courseResult?'Play again':'Try again';gameStorage.flush();}
  function end(){
    if(!running||wipeout)return;
    if(falling||reducedMotion){finishRun();return;}
    wipeout={time:0,lift:jumpLift()};shield=false;duckHeld=false;spaceHeld=false;releaseTouchJump();
    if(windGain&&audioCtx)windGain.gain.setTargetAtTime(0,audioCtx.currentTime,.06);
    gameStorage.flush();
  }
  document.querySelector('#replayCourse').addEventListener('click',()=>{courseSelect.value=activeCourse.id;courseResult=null;start();});
  startBtn.addEventListener('click',()=>{if(courseResult&&courseSelect.value===activeCourse?.id){const next=COURSES[COURSES.indexOf(activeCourse)+1];if(next){courseSelect.value=next.id;updateCourseMenu();}}start();});
  function pauseActiveRun(){if(!running||paused)return;paused=true;cancelAnimationFrame(raf);releaseTouchJump();spaceHeld=false;duckHeld=false;pauseOverlay.hidden=false;resumeGame.focus();if(audioCtx){try{if(windGain)windGain.gain.setTargetAtTime(0,audioCtx.currentTime,.03);if(audioCtx.state==='running')audioCtx.suspend().catch(()=>{});}catch{}}}
  function resumeActiveRun(){if(!running||!paused)return;paused=false;pauseOverlay.hidden=true;last=performance.now();if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{});raf=requestAnimationFrame(loop);}
  resumeGame.addEventListener('click',resumeActiveRun);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseActiveRun();else if(running&&paused){pauseOverlay.hidden=false;resumeGame.focus();}});
  window.addEventListener('penguin-native-pause',()=>{pauseActiveRun();gameStorage.flush();});
  window.addEventListener('pagehide',pauseActiveRun);
  window.addEventListener('pageshow',()=>{if(running&&paused){pauseOverlay.hidden=false;resumeGame.focus();}});
  function countTunnelRide(){if(activeCourse){courseRoof++;if(tunnelRide)tunnelRide.roofCounted=true;}totalTunnelRides=Math.min(MAX_PROGRESS,totalTunnelRides+1);saveNumber('penguinGlideTotalTunnelRides',totalTunnelRides);checkAchievements();}
  function jump(){if(!running||paused||wipeout||arrival||(duckHeld&&p.jump<=0))return;if(tunnelRide){playSound('jump');triggerHaptic(12);const launchLift=jumpLift();tunnelRide=null;p.springJump=false;p.jumpHoldMax=1100;p.jumpHoldBoost=240;p.jump=launchLift/.7+1;p.jv=930;p.jumps=1;}else if(p.jump<=0){playSound('jump');triggerHaptic(12);p.springJump=false;p.jumpHoldMax=1100;p.jumpHoldBoost=240;p.jump=1;p.jv=930;p.jumps=1;}else if(p.jumps===1){playSound('double');triggerHaptic([12,28,18]);p.jv=1120;p.jump+=36;p.jumpHoldMax=1350;p.jumpHoldBoost=0;p.jumps=2;}}
  let touchDecisionTimer=0,pendingTouchJump=false,activePointerId=null;
  function releaseTouchJump(){clearTimeout(touchDecisionTimer);pendingTouchJump=false;activePointerId=null;spaceHeld=false;if(pointerType==='touch')duckHeld=false;pointerStartY=null;pointerType='';}
  function commitTouchJump(){if(!pendingTouchJump||!running||paused)return;pendingTouchJump=false;spaceHeld=true;jump();}
  canvas.addEventListener('pointerdown',e=>{if(!running||paused||wipeout||arrival||falling||activePointerId!==null)return;e.preventDefault();activePointerId=e.pointerId;pointerStartY=e.clientY;pointerType=e.pointerType;if(e.pointerType==='touch'){pendingTouchJump=true;touchDecisionTimer=setTimeout(commitTouchJump,110);}else{spaceHeld=true;jump();}if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==activePointerId)return;if(pointerType==='touch'&&pointerStartY!==null&&e.clientY-pointerStartY>20){clearTimeout(touchDecisionTimer);pendingTouchJump=false;duckHeld=true;spaceHeld=false;if(p.jump>0)p.jv=Math.min(p.jv,-150);}});
  function finishTouchJump(e){if(e.pointerId!==activePointerId)return;if(e.type==='pointerup'&&pendingTouchJump)commitTouchJump();releaseTouchJump();}
  canvas.addEventListener('pointerup',finishTouchJump);canvas.addEventListener('pointercancel',finishTouchJump);canvas.addEventListener('lostpointercapture',finishTouchJump);window.addEventListener('pointerup',finishTouchJump);
  window.addEventListener('keydown',e=>{if(wipeout||arrival||falling){if([' ','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();return;}if(!tutorialOverlay.hidden){if(e.key==='Escape'){closeTutorial();return;}if(e.key==='Enter'||e.key===' '){e.preventDefault();if(tutorialIndex<TUTORIAL_STEPS.length-1){tutorialIndex++;renderTutorial();}else closeTutorial();}return;}if(paused){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();resumeActiveRun();}return;}if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if((e.key===' '||e.key==='ArrowUp')&&running&&!e.repeat){spaceHeld=true;jump();}else if(e.key==='ArrowDown'&&running){duckHeld=true;if(p.jump>0)p.jv=Math.min(p.jv,-150);}if(e.key.toLowerCase()==='r')start();if(!running&&e.key==='Enter')start();});
  window.addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp')spaceHeld=false;if(e.key==='ArrowDown')duckHeld=false;});
  window.addEventListener('blur',()=>{releaseTouchJump();spaceHeld=false;duckHeld=false;});
  const penguinPaths=new Map();
  function drawFluffyPenguin(c,t=0,pose='slide'){
    const duck=pose==='duck',jump=pose==='jump',wave=Math.sin(t*.075),headY=duck?-7:-22,headHeight=duck?36:42;
    const body='#708697',flipper='#465d70',belly='#fffaf0',orange='#f3aa4a';
    const fillPath=(data,color)=>{let path=penguinPaths.get(data);if(!path){path=new Path2D(data);penguinPaths.set(data,path);}c.fillStyle=color;c.fill(path);};
    c.save();c.scale(.55,.55);
    // Keep the same body size in all poses; spread the flippers during jumps.
    if(jump){c.save();c.translate(-36,-11);c.rotate(wave*.075);c.translate(36,11);fillPath('M-36 -11 Q-88 -80 -94 -48 Q-84 -15 -42 10',flipper);c.restore();}
    fillPath('M-45 8 Q-85 -5 -76 8 L-84 24 Q-63 20 -43 30',flipper);
    c.fillStyle=orange;
    for(let foot=0;foot<2;foot++){c.save();c.translate(-52+foot*8,duck?27:31);c.rotate(-.25+(jump?.1:wave*(foot?-.13:.13)));c.beginPath();c.ellipse(0,foot*4,18-foot*3,7-foot,0,0,Math.PI*2);c.fill();c.restore();}
    c.fillStyle=body;c.beginPath();c.ellipse(0,0,58,duck?36:45,0,0,Math.PI*2);c.fill();
    fillPath(duck?'M-45 -34 l-8 -5 17 2 -1 -6 12 5':'M-45 -43 l-8 -7 17 3 -1 -9 12 7',body);
    c.fillStyle=belly;c.beginPath();c.ellipse(10,duck?8:9,46,duck?25:31,0,0,Math.PI*2);c.fill();
    c.fillStyle=body;c.beginPath();c.ellipse(56,headY,41,headHeight,0,0,Math.PI*2);c.fill();
    c.fillStyle=belly;c.beginPath();c.ellipse(57,headY+9,26,headHeight-8,0,0,Math.PI*2);c.fill();
    if(!duck)fillPath('M35 -54 Q36 -72 44 -64 Q48 -77 53 -66 Q62 -70 66 -60',body);
    const blink=Math.sin(t*.015)>.995;
    c.fillStyle=flipper;c.beginPath();c.ellipse(65,headY-8,7,blink?1.4:8,0,0,Math.PI*2);c.fill();
    if(!blink){c.fillStyle='#fff';c.beginPath();c.arc(68,headY-11,3.2,0,Math.PI*2);c.fill();}
    c.fillStyle='#f2b19b';c.beginPath();c.ellipse(77,headY+9,7,4,0,0,Math.PI*2);c.fill();
    fillPath(`M87 ${headY+1} Q101 ${headY+3} 103 ${headY+9} Q95 ${headY+13} 86 ${headY+10} Z`,orange);
    c.strokeStyle='#c57625';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(89,headY+8);c.lineTo(99,headY+9);c.stroke();
    if(jump){c.save();c.translate(-4,9);c.rotate(-wave*.065);c.translate(4,-9);fillPath('M-4 9 Q18 56 51 56 Q67 51 45 35 L19 12 Q8 4 -4 9',flipper);c.restore();}
    else if(duck){fillPath('M25 8 Q-11 33 -52 27 Q-57 19 -35 16 L4 3',flipper);c.strokeStyle=body;c.lineWidth=8;c.beginPath();c.moveTo(40,-7);c.quadraticCurveTo(30,-15,23,-6);c.stroke();}
    else{c.save();c.translate(10,6);c.rotate(wave*.06);c.translate(-10,-6);fillPath('M24 6 Q-5 45 -46 36 Q-52 25 -26 20 L0 -1',flipper);c.strokeStyle=body;c.lineWidth=3;c.beginPath();c.moveTo(-16,25);c.quadraticCurveTo(-30,30,-37,29);c.stroke();c.restore();}
    c.restore();
  }
  function drawPenguin(c,t=0){drawFluffyPenguin(c,t,'slide');}
  function drawDuckingPenguin(c,t=0){drawFluffyPenguin(c,t,'duck');}
  function drawJumpingPenguin(c,t=0){drawFluffyPenguin(c,t,'jump');}
  function penguinBodyColor(){return '#708697';}
  function penguinFlipperColor(){return '#465d70';}
  function penguinBellyColor(){return '#fffaf0';}
  function penguinBeakColor(){return '#f3aa4a';}
  function drawSealCharacter(c,t=0,jumping=false,adult=false){const kick=Math.sin(t*.11),body=adult?'#687d87':'#6e8593',flipper=adult?'#526973':'#526c7c';c.save();c.rotate(-.025+Math.sin(t*.03)*.012);c.fillStyle=body;c.beginPath();c.ellipse(-3,5,adult?46:43,20,-.03,0,Math.PI*2);c.fill();c.fillStyle='#dce9eb';c.beginPath();c.ellipse(1,10,adult?31:29,13,-.02,0,Math.PI*2);c.fill();c.fillStyle=adult?'#5e737d':'#657d8c';c.beginPath();c.ellipse(-37+kick*2,8,14,7,-.3+kick*.32,0,Math.PI*2);c.ellipse(-29-kick*2,20+Math.max(0,kick)*2,12,5,.15+kick*.22,0,Math.PI*2);c.fill();c.save();c.translate(-2,8);c.rotate(jumping?-.8-kick*.18:.25+kick*.38);c.fillStyle=flipper;c.beginPath();c.ellipse(0,-13,7,18,0,0,Math.PI*2);c.fill();c.restore();if(adult){c.fillStyle='#91a2a7';for(const spot of [[-24,1],[-14,10],[-3,-5],[8,12],[-30,14]]){c.beginPath();c.ellipse(spot[0],spot[1],3,2,0,0,Math.PI*2);c.fill();}}c.save();c.translate(22,-10);c.fillStyle=adult?'#738891':'#718998';c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fill();c.fillStyle='#e1ecec';c.beginPath();c.ellipse(9,7,13,9,.12,0,Math.PI*2);c.fill();c.fillStyle='#1b2930';c.beginPath();c.ellipse(15,5,4,3,0,0,Math.PI*2);c.fill();c.beginPath();c.arc(7,-3,2.4,0,Math.PI*2);c.fill();c.strokeStyle='#273b45';c.lineWidth=1.5;c.beginPath();c.moveTo(10,8);c.lineTo(25,6+kick);c.moveTo(9,10);c.lineTo(23,13);c.stroke();c.restore();c.restore();}
  function drawSharkCharacter(c,t=0,jumping=false){const flap=Math.sin(t*.11);c.save();c.rotate(-.025+flap*.035);c.save();c.translate(-38,5);c.rotate(flap*.42);c.fillStyle='#486a7a';c.beginPath();c.moveTo(0,-7);c.lineTo(-19,-20);c.lineTo(-14,-2);c.lineTo(-20,12);c.lineTo(3,7);c.closePath();c.fill();c.restore();c.beginPath();c.ellipse(-2,5,42,19,-.02,0,Math.PI*2);c.fill();c.fillStyle='#d9e8e8';c.beginPath();c.ellipse(8,12,29,10,-.03,0,Math.PI*2);c.fill();c.fillStyle='#3d5f70';c.beginPath();c.moveTo(-11,-10);c.lineTo(1,-34);c.lineTo(13,-9);c.closePath();c.fill();c.beginPath();c.moveTo(-8,8);c.lineTo(-24,22+flap*7);c.lineTo(8,13);c.closePath();c.fill();c.beginPath();c.moveTo(10,9);c.lineTo(26,22-flap*7);c.lineTo(20,5);c.closePath();c.fill();c.save();c.translate(22,-9);c.fillStyle='#527384';c.beginPath();c.ellipse(0,0,21,15,-.06,0,Math.PI*2);c.fill();c.fillStyle='#172a34';c.beginPath();c.arc(10,-5,2.5,0,Math.PI*2);c.fill();c.strokeStyle='#314f5d';c.lineWidth=2;c.beginPath();for(let i=0;i<3;i++){c.moveTo(-1+i*5,3);c.lineTo(-3+i*5,11);}c.stroke();c.fillStyle='#f4f7ef';c.beginPath();c.moveTo(23,6);c.lineTo(41,9);c.lineTo(25,13);c.closePath();c.fill();c.beginPath();c.moveTo(27,7);c.lineTo(30,10);c.lineTo(33,8);c.closePath();c.fillStyle='#e95858';c.fill();c.restore();c.restore();}
  function drawArcticFox(c,t=0,jumping=false,ducking=false){const stride=Math.sin(t*.11);c.save();c.rotate(ducking?.025:-.035);c.fillStyle='#f2eee5';c.beginPath();c.ellipse(-31,7,23,13,-.1,0,Math.PI*2);c.fill();c.fillStyle='#d67939';c.beginPath();c.ellipse(0,4,37,20,-.04,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(13,-9);c.lineTo(5,-31);c.lineTo(23,-17);c.closePath();c.fill();c.beginPath();c.moveTo(29,-9);c.lineTo(38,-30);c.lineTo(41,-9);c.closePath();c.fill();c.fillStyle='#fff1dc';c.beginPath();c.ellipse(18,10,22,12,-.04,0,Math.PI*2);c.fill();c.save();c.translate(26,-9);c.fillStyle='#dc8240';c.beginPath();c.ellipse(0,0,19,15,0,0,Math.PI*2);c.fill();c.fillStyle='#fff0d9';c.beginPath();c.ellipse(10,6,12,8,.08,0,Math.PI*2);c.fill();c.fillStyle='#1d2930';c.beginPath();c.arc(11,-4,2.1,0,Math.PI*2);c.arc(21,7,2.7,0,Math.PI*2);c.fill();c.restore();c.fillStyle='#f8f5ee';for(let i=0;i<4;i++){c.save();const phase=Math.sin(t*.11+(i%2?Math.PI:0));c.translate([-25,-9,12,28][i],19+Math.max(0,phase)*3);c.rotate(jumping?-.85+phase*.15:phase*.62);c.beginPath();c.ellipse(0,0,5.5,10,0,0,Math.PI*2);c.fill();c.restore();}c.restore();}
  function drawPolarBear(c,t=0,jumping=false,ducking=false){
    const stride=Math.sin(t*.105),fur='#bdcccd';c.save();c.rotate(ducking?.025:-.025);
    // Small tail and four paddling paws sit behind the rounded body.
    c.fillStyle='#aebfc0';c.beginPath();c.arc(-38,3,6,0,Math.PI*2);c.fill();
    for(let i=0;i<4;i++){
      const phase=Math.sin(t*.105+(i%2?Math.PI:0)),x=[-25,-9,13,28][i],y=19+Math.max(0,phase)*3;
      c.save();c.translate(x,y);c.rotate(jumping?-.78+phase*.12:phase*.58);c.fillStyle=i<2?'#cad6d4':'#b3c3c3';
      c.beginPath();c.ellipse(0,0,7.5,11,0,0,Math.PI*2);c.fill();
      c.fillStyle='#82979b';c.beginPath();c.arc(-2,8,1.1,0,Math.PI*2);c.arc(2,8,1.1,0,Math.PI*2);c.fill();c.restore();
    }
    const body=c.createLinearGradient(-2,-18,5,28);body.addColorStop(0,'#d5dfdc');body.addColorStop(.55,fur);body.addColorStop(1,'#a9bbbc');
    c.fillStyle=body;c.beginPath();c.ellipse(0,4,39,24,-.04,0,Math.PI*2);c.fill();
    c.fillStyle='#e9efea';c.beginPath();c.ellipse(8,11,24,14,-.03,0,Math.PI*2);c.fill();
    // Round cub head, ears, and soft inner-ear detail.
    c.fillStyle=fur;c.beginPath();c.arc(25,-11,20,0,Math.PI*2);c.fill();
    c.beginPath();c.arc(12,-25,7,0,Math.PI*2);c.arc(36,-25,7,0,Math.PI*2);c.fill();
    c.fillStyle='#84999c';c.beginPath();c.arc(12,-25,3.4,0,Math.PI*2);c.arc(36,-25,3.4,0,Math.PI*2);c.fill();
    // Cream muzzle with a broad nose and a small friendly mouth.
    c.fillStyle='#e6ece5';c.beginPath();c.ellipse(39,-4,12,9,.08,0,Math.PI*2);c.fill();
    c.fillStyle='#53676e';c.beginPath();c.ellipse(49,-7,4.2,3.2,-.08,0,Math.PI*2);c.fill();
    c.fillStyle='#263940';c.beginPath();c.arc(31,-14,2.3,0,Math.PI*2);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(31.7,-14.8,.8,0,Math.PI*2);c.fill();
    c.strokeStyle='#53676e';c.lineWidth=1.5;c.beginPath();c.moveTo(44,-1);c.quadraticCurveTo(41,3,37,1);c.stroke();
    // A few cool gray fur flecks add texture without outlining the bear.
    c.fillStyle='#91a5a8';for(const pt of [[-19,-3],[-8,-11],[2,-14],[12,15],[-16,11]]){c.beginPath();c.ellipse(pt[0],pt[1],2.2,1.1,-.3,0,Math.PI*2);c.fill();}
    c.restore();
  }
  function drawSnowyOwl(c,t=0,jumping=false,ducking=false){const flap=Math.sin(t*.11),wing=jumping?.9+flap*.28:.3+flap*.48;c.save();c.rotate(-.025+flap*.012);c.fillStyle='#9aafb0';c.beginPath();c.ellipse(0,4,37,23,-.03,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-23,-12);c.lineTo(-32,-31);c.lineTo(-8,-17);c.moveTo(13,-17);c.lineTo(34,-32);c.lineTo(25,-10);c.fill();c.fillStyle='#81989d';c.beginPath();c.ellipse(-25,5,16,8,-wing,0,Math.PI*2);c.ellipse(24,4,16,8,wing,0,Math.PI*2);c.fill();c.fillStyle='#d5ddd5';c.beginPath();c.arc(0,-10,23,0,Math.PI*2);c.fill();c.fillStyle='#a9bab8';c.beginPath();c.arc(-9,-11,9,0,Math.PI*2);c.arc(9,-11,9,0,Math.PI*2);c.fill();c.fillStyle='#e6a83c';c.beginPath();c.arc(-9,-11,4.2,0,Math.PI*2);c.arc(9,-11,4.2,0,Math.PI*2);c.fill();c.fillStyle='#182b32';c.beginPath();c.arc(-9,-11,1.8,0,Math.PI*2);c.arc(9,-11,1.8,0,Math.PI*2);c.fill();c.fillStyle='#d79532';c.beginPath();c.moveTo(-3,-4);c.lineTo(3,-4);c.lineTo(0,2);c.closePath();c.fill();c.fillStyle='#e0a43a';for(let i=0;i<2;i++){const phase=Math.sin(t*.11+i*Math.PI);c.save();c.translate(-6+i*12,19+Math.max(0,phase)*3);c.rotate(phase*.55);c.beginPath();c.ellipse(0,4,6,3,0,0,Math.PI*2);c.fill();c.restore();}c.fillStyle='#879fa5';for(const pt of [[-24,-8],[-21,2],[-15,-2],[16,-4],[22,0],[18,9],[-12,12],[9,13]]){c.beginPath();c.arc(pt[0],pt[1],1.6,0,Math.PI*2);c.fill();}c.restore();}
  function drawOwlJumpEffect(c,t){
    const pulse=Math.sin(t*.04);c.save();c.globalAlpha=.68;c.lineCap='round';
    for(const side of [-1,1]){
      c.strokeStyle='#b9dff0';c.lineWidth=3;
      c.beginPath();c.moveTo(side*21,8);c.quadraticCurveTo(side*(39+pulse*2),-3,side*(52+pulse*2),-20);c.stroke();
      c.strokeStyle='#f4fbff';c.lineWidth=1.5;
      c.beginPath();c.moveTo(side*28,15);c.quadraticCurveTo(side*39,8,side*48,0);c.stroke();
    }
    c.restore();
  }
  function drawCharacterJumpEffect(c,t){
    const phase=t*.055,colors={classic:'#91e8f5',fox:'#ffd16a',bear:'#f5fdff',owl:'#d9c9ff',seal:'#92efff',harborSeal:'#b5e7ed',shark:'#55d8ee'},color=colors[activeCharacter]||colors.classic;
    c.save();c.globalAlpha=.72;c.strokeStyle=color;c.fillStyle=color;c.lineWidth=2.4;
    // A short icy wake beneath the airborne character.
    c.beginPath();c.ellipse(-4,25,31+Math.sin(phase)*3,5,.02,Math.PI+.25,Math.PI*1.92);c.stroke();
    for(let i=0;i<4;i++){
      const a=phase+i*Math.PI/2,x=-31+Math.cos(a)*8+i*17,y=22+Math.sin(a)*8;
      c.save();c.translate(x,y);c.rotate(a*.35);
      if(activeCharacter==='seal'||activeCharacter==='harborSeal'){
        c.beginPath();c.arc(0,0,2.6+(i%2),0,Math.PI*2);c.stroke();
      }else if(activeCharacter==='shark'){
        c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(6,-1,0,5);c.quadraticCurveTo(-6,-1,0,-5);c.fill();
      }else if(activeCharacter==='bear'){
        c.beginPath();c.arc(-2,0,3,0,Math.PI*2);c.arc(2,0,3,0,Math.PI*2);c.arc(0,-2,3,0,Math.PI*2);c.fill();
      }else if(activeCharacter==='owl'){
        c.beginPath();c.ellipse(0,0,2.5,6,a*.2,0,Math.PI*2);c.fill();
      }else if(activeCharacter==='fox'){
        c.beginPath();c.moveTo(-5,0);c.lineTo(0,-2);c.lineTo(5,0);c.lineTo(0,2);c.closePath();c.fill();
      }else{
        c.beginPath();c.moveTo(0,-5);c.lineTo(1.5,-1.5);c.lineTo(5,0);c.lineTo(1.5,1.5);c.lineTo(0,5);c.lineTo(-1.5,1.5);c.lineTo(-5,0);c.lineTo(-1.5,-1.5);c.closePath();c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  function drawAnimalDuck(c,t=0){
    const type=activeCharacter,wave=Math.sin(t*.075);
    const ellipse=(x,y,rx,ry,color,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill();};
    const path=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d));};
    c.save();
    if(type==='bear'||type==='fox'){
      const bear=type==='bear',fur=bear?'#bdcccd':'#d67939',light=bear?'#e6ece5':'#fff0d9';
      if(bear)ellipse(-38,5,6,6,'#aebfc0');else{ellipse(-34,6,22,11,'#d67939',-.12);ellipse(-49,7,10,8,light);}
      // Bend the legs under the chest; paws stay full size rather than squashed.
      for(const x of [-24,-8,13,28])ellipse(x,15,10,bear?6:5,light,-.12);
      ellipse(-1,0,bear?39:37,bear?19:17,fur,-.025);ellipse(8,7,26,11,light);
      ellipse(29,1,bear?20:19,bear?18:15,fur,.08);
      if(bear){ellipse(16,-12,6,6,fur);ellipse(37,-12,6,6,fur);ellipse(16,-12,3,3,'#84999c');ellipse(37,-12,3,3,'#84999c');}
      else{path('M13 -6 L5 -17 L24 -11Z',fur);path('M30 -9 L40 -18 L42 -3Z',fur);}
      ellipse(43,6,12,8,light);ellipse(52,3,bear?4:3,3,'#384e58');ellipse(35,-3,2.5,2.5,'#263940');ellipse(35.7,-3.8,.8,.8,'#fff');
      c.strokeStyle='#53676e';c.lineWidth=1.5;c.beginPath();c.moveTo(49,10);c.quadraticCurveTo(44,13,40,10);c.stroke();
      if(bear)for(const [x,y] of [[-20,-6],[-10,-11],[-27,2],[4,-9]])ellipse(x,y,2.2,1.1,'#91a5a8',-.3);
    }else if(type==='owl'){
      ellipse(0,2,37,20,'#9aafb0');path('M-31 0 Q-45 -1 -42 12 L-18 17Z','#81989d');path('M31 0 Q45 -1 42 12 L18 17Z','#81989d');
      ellipse(0,0,23,19,'#d5ddd5');ellipse(-9,-1,9,8,'#a9bab8');ellipse(9,-1,9,8,'#a9bab8');
      for(const x of [-9,9]){ellipse(x,0,4.2,4.2,'#e6a83c');ellipse(x,0,1.8,2,'#182b32');}
      path('M-3 7 L3 7 L0 13Z','#d79532');ellipse(-9,19,7,3,'#e0a43a');ellipse(9,19,7,3,'#e0a43a');
      for(const [x,y] of [[-27,4],[-23,11],[25,4],[23,11]])ellipse(x,y,2,1,'#657f89');
    }else if(type==='shark'){
      path('M-35 1 L-58 -8 L-50 6 L-58 18 L-34 14Z','#486a7a');ellipse(-1,3,42,18,'#486a7a');ellipse(7,11,30,9,'#d9e8e8');
      path('M-14 -10 Q-3 -22 13 -10Z','#3d5f70');path('M-13 7 L-36 15 L-5 17Z','#3d5f70');ellipse(25,3,22,14,'#527384');ellipse(35,-1,2.5,2.5,'#172a34');
      c.strokeStyle='#314f5d';c.lineWidth=2;c.beginPath();for(let i=0;i<3;i++){c.moveTo(12+i*4,6);c.lineTo(10+i*4,13);}c.stroke();
    }else{
      const adult=type==='harborSeal',body=adult?'#687d87':'#6e8593';ellipse(-4,3,adult?46:43,18,body);ellipse(0,10,30,11,'#dce9eb');
      ellipse(-40,7,14,6,'#526c7c',-.2);ellipse(-12,14,20,6,'#526c7c',.08+wave*.025);
      ellipse(26,1,18,17,'#718998');ellipse(36,8,13,8,'#e1ecec');ellipse(43,5,4,3,'#1b2930');ellipse(33,-2,2.4,2.4,'#1b2930');
      c.strokeStyle='#273b45';c.lineWidth=1.5;c.beginPath();c.moveTo(37,10);c.lineTo(54,8);c.moveTo(36,12);c.lineTo(51,16);c.stroke();
      if(adult)for(const [x,y] of [[-24,-4],[-13,5],[-2,-7],[8,12]])ellipse(x,y,3,2,'#91a2a7');
    }
    c.restore();
  }
  function drawPlayerCharacter(c,t,ducking,jumping){if(ducking&&activeCharacter!=='classic'){drawAnimalDuck(c,t);return;}if(activeCharacter==='seal'||activeCharacter==='harborSeal'){drawSealCharacter(c,t,jumping,activeCharacter==='harborSeal');return;}if(activeCharacter==='shark'){drawSharkCharacter(c,t,jumping);return;}if(activeCharacter==='fox'){drawArcticFox(c,t,jumping,ducking);return;}if(activeCharacter==='bear'){drawPolarBear(c,t,jumping,ducking);return;}if(activeCharacter==='owl'){drawSnowyOwl(c,t,jumping,ducking);return;}if(ducking)drawDuckingPenguin(c,t);else if(jumping)drawJumpingPenguin(c,t);else drawPenguin(c,t);}
  function hitsGroundSpikes(o){
    const left=o.x-o.w/2,gap=5,toothW=o.pieceW/2;
    for(let n=0;n<o.count;n++)for(let tooth=0;tooth<2;tooth++){
      const baseX=left+n*(o.pieceW+gap)+tooth*toothW+toothW/2,floor=groundAt(baseX),angle=Math.atan(gradeAt(scroll+baseX)),height=48+((n+tooth)%3)*9;
      const points=[[-toothW/2,2],[-toothW*.33,-5],[0,-height],[toothW*.32,-6],[toothW/2,2]].map(([x,y])=>{const rx=baseX+x*Math.cos(angle)-y*Math.sin(angle),ry=floor+x*Math.sin(angle)+y*Math.cos(angle);return {x:o.x+(rx-o.x)*ART_SCALE,y:groundAt(o.x)+(ry-groundAt(o.x))*ART_SCALE};});
      if(polygonHitsPlayer(points))return true;
    }return false;
  }
  function drawCrevasse(c,o){
    const left=o.x-o.w/2,right=o.x+o.w/2,ly=groundAt(left),ry=groundAt(right),bottom=H+40,wet=o.type==='water';
    c.save();
    // Clip walls and depth shading to the existing gameplay opening.
    c.beginPath();c.moveTo(left,ly-3);for(let x=left+12;x<right;x+=12)c.lineTo(x,groundAt(x)-3);c.lineTo(right,ry-3);c.lineTo(right,bottom);c.lineTo(left,bottom);c.closePath();c.clip();
    const depth=c.createLinearGradient(0,Math.min(ly,ry),0,Math.max(ly,ry)+330);depth.addColorStop(0,wet?'#1689a8':'#28627d');depth.addColorStop(.4,wet?'#10506b':'#123b59');depth.addColorStop(1,'#071b32');c.fillStyle=depth;c.fillRect(left,Math.min(ly,ry)-5,o.w,bottom);
    for(const [edge,y,direction] of [[left,ly,1],[right,ry,-1]]){
      const wall=c.createLinearGradient(edge,y,edge+direction*48,y+200);wall.addColorStop(0,'#a0e6ec');wall.addColorStop(.24,'#5fabc2');wall.addColorStop(1,'#1a496a');c.fillStyle=wall;
      c.beginPath();c.moveTo(edge,y-3);c.lineTo(edge+direction*27,y+5);c.lineTo(edge+direction*17,y+31);c.lineTo(edge+direction*35,y+66);c.lineTo(edge+direction*22,y+108);c.lineTo(edge+direction*42,y+159);c.lineTo(edge+direction*24,y+215);c.lineTo(edge+direction*32,bottom);c.lineTo(edge,bottom);c.closePath();c.fill();
      c.strokeStyle='#c3f6f18c';c.lineWidth=2;c.beginPath();c.moveTo(edge+direction*12,y+16);c.lineTo(edge+direction*7,y+42);c.lineTo(edge+direction*21,y+70);c.moveTo(edge+direction*13,y+91);c.lineTo(edge+direction*9,y+123);c.lineTo(edge+direction*25,y+151);c.stroke();
    }
    if(wet){c.strokeStyle='#a2eef2aa';c.lineWidth=2;for(let row=0;row<3;row++){const x=left+48+((playerAnimTime*61.2+row*37)%Math.max(1,o.w-135)),y=groundAt(x)+35+row*22;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-5,x+24,y);c.quadraticCurveTo(x+36,y+5,x+48,y);c.stroke();}}
    const fade=c.createLinearGradient(0,Math.max(ly,ry)+90,0,bottom);fade.addColorStop(0,'#071b3200');fade.addColorStop(1,'#071b32');c.fillStyle=fade;c.fillRect(left,Math.min(ly,ry),o.w,bottom);
    c.restore();
    // Broken snow shelves and short cracks sit on solid ice, outside the gap.
    for(const [edge,y,direction] of [[left,ly,-1],[right,ry,1]]){
      c.fillStyle='#eaffff';c.beginPath();c.moveTo(edge+direction*29,groundAt(edge+direction*29)-2);c.lineTo(edge,y-4);c.lineTo(edge-direction*17,y+5);c.lineTo(edge-direction*8,y+13);c.lineTo(edge+direction*11,y+5);c.closePath();c.fill();
      c.strokeStyle='#559bb5';c.lineWidth=2;c.lineJoin='round';c.beginPath();c.moveTo(edge+direction*6,y+4);c.lineTo(edge+direction*20,y+11);c.lineTo(edge+direction*30,y+7);c.lineTo(edge+direction*43,y+14);c.moveTo(edge+direction*20,y+11);c.lineTo(edge+direction*23,y+21);c.stroke();
    }
  }
  function drawSled(c){c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#244d65';c.lineWidth=5;c.beginPath();c.moveTo(-39,27);c.quadraticCurveTo(-35,39,-22,39);c.lineTo(27,39);c.quadraticCurveTo(43,39,46,29);c.stroke();c.strokeStyle='#8bd4e5';c.lineWidth=3;c.beginPath();c.moveTo(-37,25);c.quadraticCurveTo(-33,35,-21,35);c.lineTo(25,35);c.quadraticCurveTo(39,35,43,27);c.stroke();c.fillStyle='#bd553b';c.strokeStyle='#783d35';c.lineWidth=2;c.beginPath();c.moveTo(-31,23);c.lineTo(33,23);c.lineTo(28,31);c.lineTo(-25,31);c.closePath();c.fill();c.stroke();c.fillStyle='#e58a55';for(let x=-20;x<=20;x+=13){c.fillRect(x,24,3,6);}c.strokeStyle='#d7f6ff';c.lineWidth=2;c.beginPath();c.moveTo(-25,42);c.lineTo(28,42);c.stroke();c.restore();}
  function drawCosmetic(c,ducking=false){
    c.save();if(activeCharacter==='classic'){const offsets={explorer:[8,ducking?5:-8],crown:[8,ducking?5:-7],goggles:[1,ducking?10:2],cape:[4,ducking?5:-2],medal:[4,2]};const offset=offsets[activeCosmetic];if(offset)c.translate(...offset);}
    if(ducking&&activeCharacter!=='classic'){const headGear=['explorer','crown','goggles'].includes(activeCosmetic);c.translate(activeCharacter==='owl'?0:4,headGear?14:7);}
    const owl=activeCharacter==='owl';
    if(activeCosmetic==='scarf'){
      c.fillStyle='#d84a59';
      if(activeCharacter==='classic'){
        // Follow the neck seam behind the cheek, rather than crossing the face.
        c.translate(0,ducking?7:0);
        c.fillStyle='#b83248';c.beginPath();c.moveTo(14,-3);c.quadraticCurveTo(0,-1,-17,-7);c.lineTo(-14,1);c.quadraticCurveTo(0,8,17,4);c.closePath();c.fill();
        c.fillStyle='#d84a59';c.beginPath();c.moveTo(13,-14);c.quadraticCurveTo(16,-2,30,6);c.lineTo(26,12);c.quadraticCurveTo(10,5,8,-11);c.closePath();c.fill();
        c.fillStyle='#ed6974';c.beginPath();c.moveTo(13,-11);c.quadraticCurveTo(17,0,27,6);c.lineTo(25,8);c.quadraticCurveTo(14,2,11,-10);c.closePath();c.fill();
      }else if(owl){c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(0,8,14,0);c.lineTo(13,7);c.quadraticCurveTo(0,15,-13,7);c.closePath();c.fill();c.beginPath();c.moveTo(11,4);c.lineTo(17,7);c.lineTo(14,12);c.lineTo(9,8);c.closePath();c.fill();c.beginPath();c.moveTo(13,9);c.lineTo(20,20);c.lineTo(13,17);c.lineTo(10,10);c.closePath();c.fill();}
      else{c.beginPath();c.moveTo(2,-6);c.quadraticCurveTo(14,1,26,-7);c.lineTo(24,0);c.quadraticCurveTo(12,7,0,1);c.closePath();c.fill();c.beginPath();c.moveTo(2,0);c.lineTo(-7,13);c.lineTo(2,11);c.lineTo(8,3);c.closePath();c.fill();}
    }else if(activeCosmetic==='explorer'){
      c.fillStyle='#9b6434';c.beginPath();c.ellipse(owl?0:22,owl?-30:-27,owl?25:22,5,0,0,Math.PI*2);c.fill();c.fillStyle='#c58b4e';c.beginPath();
      if(owl){c.moveTo(-17,-30);c.lineTo(-14,-43);c.quadraticCurveTo(0,-51,14,-43);c.lineTo(17,-30);}
      else{c.moveTo(7,-28);c.lineTo(11,-42);c.quadraticCurveTo(22,-48,33,-41);c.lineTo(37,-28);}
      c.closePath();c.fill();c.strokeStyle='#f2c66d';c.lineWidth=3;c.beginPath();c.moveTo(owl?-15:10,owl?-35:-33);c.lineTo(owl?15:35,owl?-35:-33);c.stroke();
    }else if(activeCosmetic==='crown'){
      c.fillStyle='#f5c342';c.strokeStyle='#9c6819';c.lineWidth=2;c.beginPath();
      if(owl){c.moveTo(-17,-29);c.lineTo(-18,-42);c.lineTo(-8,-36);c.lineTo(0,-49);c.lineTo(8,-36);c.lineTo(18,-42);c.lineTo(17,-29);}
      else{c.moveTo(8,-29);c.lineTo(7,-43);c.lineTo(17,-36);c.lineTo(23,-47);c.lineTo(29,-36);c.lineTo(39,-43);c.lineTo(36,-29);}
      c.closePath();c.fill();c.stroke();c.fillStyle='#e85d68';c.beginPath();c.arc(owl?0:23,owl?-34:-33,2.5,0,Math.PI*2);c.fill();
    }else if(activeCosmetic==='goggles'){
      c.fillStyle='#29b9d5';c.strokeStyle='#174c66';c.lineWidth=3;c.beginPath();
      if(owl){c.roundRect(-21,-18,18,14,5);c.fill();c.stroke();c.beginPath();c.roundRect(3,-18,18,14,5);c.fill();c.stroke();c.beginPath();c.moveTo(-3,-11);c.lineTo(3,-11);c.stroke();}
      else{c.roundRect(25,-24,20,11,5);c.fill();c.stroke();c.beginPath();c.roundRect(46,-24,13,11,5);c.fill();c.stroke();c.beginPath();c.moveTo(45,-19);c.lineTo(47,-19);c.stroke();}
    }else if(activeCosmetic==='cape'){
      c.fillStyle='#6950a3';c.beginPath();
      if(owl){c.moveTo(-16,-2);c.quadraticCurveTo(-33,1,-39,20);c.lineTo(-13,18);c.lineTo(-4,4);}
      else{c.moveTo(-14,-7);c.quadraticCurveTo(-34,1,-39,18);c.lineTo(-11,13);c.lineTo(4,0);}
      c.closePath();c.fill();c.strokeStyle='#9af4df';c.lineWidth=2;c.beginPath();c.moveTo(owl?-29:-25,owl?10:6);c.lineTo(-18,owl?11:7);c.stroke();
    }else if(activeCosmetic==='medal'){
      c.fillStyle='#45b6cb';c.beginPath();c.moveTo(1,-2);c.lineTo(7,2);c.lineTo(5,9);c.lineTo(-2,9);c.lineTo(-4,2);c.closePath();c.fill();c.fillStyle='#e8fbff';c.beginPath();c.arc(1,3,2,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  function solidGroundSpans(){const holes=obstacles.filter(o=>o.type==='crevasse'||o.type==='water').map(o=>[Math.max(0,o.x-o.w/2),Math.min(W,o.x+o.w/2)]).filter(([left,right])=>right>left).sort((a,b)=>a[0]-b[0]),spans=[];let start=0;for(const [left,right] of holes){if(left>start)spans.push([start,left]);start=Math.max(start,right);}if(start<W)spans.push([start,W]);return spans;}
  function drawSafeRoof(o){const half=obstacleHalfWidth(o),left=o.x-half,right=o.x+half;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let x=left;x<right;x+=12){const y=roofSurfaceY(o,x);if(x===left)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.lineTo(right,roofSurfaceY(o,right));ctx.strokeStyle='#205966';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#a7f3df';ctx.lineWidth=4;ctx.stroke();ctx.restore();}
  function shieldGeometry(x,floor,lift,ducking,jumping){
    // Owl artwork faces forward around x=0; the other animals face right.
    const owl=activeCharacter==='owl',centers={classic:8,fox:-4,bear:7,owl:0,seal:0,harborSeal:0,shark:3},widths={classic:78,fox:88,bear:82,owl:68,seal:85,harborSeal:88,shark:94},cx=centers[activeCharacter]??0,cy=owl?(ducking?0:-3):(ducking?-1:-12);
    return {x:x+cx,y:floor-(ducking?25:22)-lift+cy,rx:owl&&jumping?76:widths[activeCharacter]||82,ry:ducking?42:66};
  }
  function drawDisappointedExpression(c){
    const faces={classic:{eyes:[[35.75,-16.5]],mouth:[40,4],fur:'#fffaf0',r:5},owl:{eyes:[[-9,-11],[9,-11]],mouth:null,fur:'#a9bab8',r:6},bear:{eyes:[[31,-14]],mouth:[40,1],fur:'#bdcccd',r:4},fox:{eyes:[[37,-13]],mouth:[40,0],fur:'#dc8240',r:3.5},seal:{eyes:[[29,-13]],mouth:[37,1],fur:'#718998',r:3.5},harborSeal:{eyes:[[29,-13]],mouth:[37,1],fur:'#738891',r:3.5},shark:{eyes:[[32,-14]],mouth:null,fur:'#527384',r:3.5}};
    const face=faces[activeCharacter]||faces.classic;c.save();c.strokeStyle='#384e58';c.lineWidth=2;c.lineCap='round';
    for(const [x,y] of face.eyes){c.fillStyle=face.fur;c.beginPath();c.ellipse(x,y,face.r+1,face.r+2,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(x-face.r,y+1);c.quadraticCurveTo(x,y-3,x+face.r,y);c.stroke();}
    if(face.mouth){const [x,y]=face.mouth;c.beginPath();c.moveTo(x-4,y+2);c.quadraticCurveTo(x,y-3,x+4,y+2);c.stroke();}
    c.restore();
  }
  function draw(){
    const biome=biomeAt(),biomePhase=biomeClock%32,nextBiome=(biome+1)%4;
    const blendT=clamp((biomePhase-28)/4,0,1),blend=blendT*blendT*(3-2*blendT);
    const snowAlpha=biome===3?1-blend:nextBiome===3?blend:0;
    function paintSky(which,alpha){const colors=which===2?['#102d45','#31677c']:which===3?['#31566e','#d3e6e3']:which===1?['#4c9bb4','#d5eef0']:['#82c9df','#e7f9f8'];ctx.save();ctx.globalAlpha=alpha;const sky=ctx.createLinearGradient(0,0,0,GROUND);sky.addColorStop(0,colors[0]);sky.addColorStop(1,colors[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);ctx.restore();}
    function paintScenery(which,alpha){ctx.save();ctx.globalAlpha=alpha;
      if(which===0){const drift=(sceneryTravel*.12)%100,worldOffset=(Math.floor(sceneryTravel*.12/100)%12)*100;ctx.fillStyle='#a8d4dc';ctx.beginPath();ctx.moveTo(0,GROUND-210);for(let x=0;x<=W+100;x+=100){const worldX=x+worldOffset,px=x-drift;ctx.lineTo(px,GROUND-320+Math.sin(((Math.floor(worldX/100)%12+12)%12)*Math.PI/6)*38);ctx.lineTo(px+50,GROUND-245+Math.sin(((Math.floor(worldX/100)%12+12)%12)*Math.PI/6)*26);}ctx.lineTo(W,GROUND);ctx.lineTo(0,GROUND);ctx.fill();}
      if(which===3){const drift=(sceneryTravel*.1)%180,worldOffset=(Math.floor(sceneryTravel*.1/180)%12)*180;for(let x=-180;x<W+180;x+=180){const worldX=x+worldOffset,px=x-drift,base=GROUND-42+Math.sin(((Math.floor(worldX/180)%12+12)%12)*Math.PI/6)*15,h=68+((Math.floor(worldX/180)%3+3)%3)*27;ctx.fillStyle='#6f9ba5';ctx.beginPath();ctx.moveTo(px-76,base);ctx.lineTo(px-37,base-h*.55);ctx.lineTo(px-15,base-h*.45);ctx.lineTo(px+8,base-h);ctx.lineTo(px+37,base-h*.61);ctx.lineTo(px+77,base);ctx.closePath();ctx.fill();ctx.fillStyle='#cde4df';ctx.beginPath();ctx.moveTo(px+8,base-h);ctx.lineTo(px+1,base-h*.58);ctx.lineTo(px+21,base-h*.69);ctx.lineTo(px+38,base-h*.57);ctx.closePath();ctx.fill();}}
      if(which===1){const drift=(sceneryTravel*.34)%150,worldOffset=(Math.floor(sceneryTravel*.34/150)%12)*150;for(let x=-150;x<W+150;x+=150){const worldX=x+worldOffset,tx=x-drift,base=GROUND-58+Math.sin(((Math.floor(worldX/150)%12+12)%12)*Math.PI/6)*24,h=120+((Math.floor(worldX/150)%3+3)%3)*22;ctx.fillStyle='#1a596d';ctx.beginPath();ctx.moveTo(tx,base-h);ctx.lineTo(tx-44,base-20);ctx.lineTo(tx-19,base-27);ctx.lineTo(tx-51,base+8);ctx.lineTo(tx+51,base+8);ctx.lineTo(tx+20,base-27);ctx.lineTo(tx+44,base-20);ctx.closePath();ctx.fill();ctx.fillStyle='#d7f0ed';ctx.beginPath();ctx.moveTo(tx,base-h);ctx.lineTo(tx-13,base-55);ctx.lineTo(tx-1,base-61);ctx.lineTo(tx+15,base-48);ctx.closePath();ctx.fill();}}
      if(which===2){ctx.fillStyle='#173b51';ctx.fillRect(0,0,W,102);ctx.fillStyle='#568296';for(let x=-30-((sceneryTravel*.22)%95);x<W+70;x+=95){const column=Math.round((x+30+(sceneryTravel*.22)%95)/95)+(Math.floor(sceneryTravel*.22/95)%12),h=26+(Math.sin(column*Math.PI/6)+1)*20;ctx.beginPath();ctx.moveTo(x,99);ctx.lineTo(x+16,99+h);ctx.lineTo(x+31,99);ctx.closePath();ctx.fill();}ctx.fillStyle='#8dd5df';ctx.globalAlpha=alpha*.12;ctx.fillRect(0,100,W,3);}
      ctx.restore();}
    paintSky(biome,1);if(blend>0)paintSky(nextBiome,blend);
    paintScenery(biome,1-blend);if(blend>0)paintScenery(nextBiome,blend);
    // Wind streaks intensify with momentum but stay behind the gameplay layer.
    const wind=clamp(momentumFX+(gustTimer>0?.4:0),0,1);if(!reducedMotion&&wind>.04){ctx.save();ctx.globalAlpha=.12+wind*.35;ctx.strokeStyle=biome===2?'#bdefff':'#ffffff';ctx.lineWidth=1+wind*1.4;for(let i=0;i<Math.round(8+wind*30);i++){const x=((i*151-playerAnimTime*340*(.8+wind*3.2))%1050+1050)%1050-70,y=(i*83+Math.sin(i*2.3)*19)%Math.max(1,GROUND-70),len=12+wind*38;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len,y+len*.16);ctx.stroke();}ctx.restore();}
    if(activeCourse?.destination){const progress=clamp((score-(activeCourse.length-350))/350,0,1);ctx.save();ctx.globalAlpha=progress*.8;ctx.fillStyle='#16465d';ctx.beginPath();ctx.moveTo(0,GROUND-160);for(let x=0;x<=W;x+=80){ctx.lineTo(x,GROUND-220-(x%160===0?120:20));}ctx.lineTo(W,GROUND+160);ctx.lineTo(0,GROUND+160);ctx.closePath();ctx.fill();ctx.fillStyle='#80e5ed';for(let i=0;i<7;i++){const x=70+i*110,y=GROUND-110-(i%3)*35;ctx.beginPath();ctx.moveTo(x,y-55);ctx.lineTo(x+18,y);ctx.lineTo(x,y+18);ctx.lineTo(x-15,y);ctx.closePath();ctx.fill();}ctx.restore();}
    // Snow bank and ice track follow the changing mountain profile.
    ctx.fillStyle='#f3fcfc';ctx.beginPath();ctx.moveTo(0,350);for(let x=0;x<=W;x+=12)ctx.lineTo(x,groundAt(x));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
    ctx.fillStyle='#a8e0eb';ctx.beginPath();for(let x=0;x<=W;x+=10){const y=groundAt(x);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';for(let i=0;i<14;i++){const x=((i*94-playerAnimTime*476)%1040+1040)%1040-70,y=groundAt(x);ctx.globalAlpha=.72;ctx.fillRect(x,y+35+(i%3)*12,34+(i%4)*7,4);}ctx.globalAlpha=1;
    ctx.strokeStyle='#fff';ctx.lineWidth=7;for(const [left,right] of solidGroundSpans()){ctx.beginPath();ctx.moveTo(left,groundAt(left)-3);for(let x=left+10;x<right;x+=10)ctx.lineTo(x,groundAt(x)-3);ctx.lineTo(right,groundAt(right)-3);ctx.stroke();}
    if(activeCourse){
      const finishX=PLAYER_X+(activeCourse.length-score)*12-(arrival?.travel||0);
      if(finishX<W+100){const floor=groundAt(finishX);ctx.save();ctx.strokeStyle='#b6f3f0';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(finishX-50,floor);ctx.lineTo(finishX-50,floor-170);ctx.quadraticCurveTo(finishX,floor-220,finishX+50,floor-170);ctx.lineTo(finishX+50,floor);ctx.stroke();ctx.fillStyle='#16465d';ctx.fillRect(finishX-100,floor-225,200,38);ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText(activeCourse.destination||'FINISH',finishX,floor-200);ctx.restore();}
      for(const [index,marker] of (activeCourse.markers||[]).entries()){if(expeditionMarkers.has(index))continue;const x=PLAYER_X+(marker.at-score)*12,y=groundAt(x)-marker.rise;if(x< -40||x>W+40)continue;ctx.save();ctx.translate(x,y);ctx.fillStyle='#b1f8ff';ctx.strokeStyle='#168db3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(14,0);ctx.lineTo(0,24);ctx.lineTo(-14,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      if(arrival){ctx.save();ctx.fillStyle='#fff5bb';for(let i=0;i<12;i++){const angle=i*Math.PI/6,x=PLAYER_X+Math.cos(angle)*(30+arrival.time*70),y=GROUND-100+Math.sin(angle)*(30+arrival.time*50);ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();}ctx.restore();}
    }
    for(const coin of coins){const pulse=reducedMotion?1:1+Math.sin(playerAnimTime*6.8+coin.x)*.1;ctx.save();ctx.translate(coin.x,coin.y);ctx.scale(ART_SCALE*1.35*pulse,ART_SCALE*1.35);drawCoinSymbol(ctx,coin.tunnelCoinMode==='under'?.8:1);ctx.restore();}
    for(const item of powerups){ctx.save();ctx.translate(item.x,item.y);ctx.scale(ART_SCALE,ART_SCALE);if(item.type==='heart'){const pulse=reducedMotion?1:1+Math.sin(playerAnimTime*11.9+item.x)*.1;ctx.scale(pulse,pulse);ctx.fillStyle='#ff7897';ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(0,0,29,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#ed4e72';ctx.strokeStyle='#fff5f7';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,19);ctx.bezierCurveTo(-5,14,-19,4,-19,-5);ctx.bezierCurveTo(-19,-17,-4,-19,0,-9);ctx.bezierCurveTo(5,-19,19,-17,19,-5);ctx.bezierCurveTo(19,4,5,15,0,19);ctx.closePath();ctx.fill();ctx.stroke();}else if(item.type==='shield'){const powerPulse=reducedMotion?0:Math.sin(playerAnimTime*11.9+item.x)*1.8;ctx.fillStyle='#43a6d4';ctx.beginPath();ctx.arc(0,0,25+powerPulse,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke();drawPowerupSymbol(ctx,'shield');}else{const pulse=reducedMotion?1:1+Math.sin(playerAnimTime*11.9+item.x)*.06;ctx.scale(pulse,pulse);drawPowerupSymbol(ctx,'magnet',1.4);}ctx.restore();}
    for(const o of obstacles){const shake=!reducedMotion&&o.impactTime>0?Math.sin(o.impactTime*90)*8*clamp(o.impactTime/.42,0,1):0;if(o.type==='crevasse'||o.type==='water'){drawCrevasse(ctx,o);continue;}if(o.type==='tunnel'){const left=o.x-o.w/2,right=o.x+o.w/2;ctx.save();if(o.impactTime>0)ctx.globalAlpha=reducedMotion?.8:.65+.35*Math.abs(Math.sin(o.impactTime*50));ctx.lineJoin='round';ctx.beginPath();let first=true;for(let x=left;x<=right+1;x+=16){const px=Math.min(x,right),roof=groundAt(px)-tunnelRoofLift(px,o)-12;if(first){ctx.moveTo(px+shake,roof);first=false;}else ctx.lineTo(px+shake,roof);}ctx.lineTo(right+shake,groundAt(right)-tunnelRoofLift(right,o)+11);for(let x=right;x>=left-1;x-=16){const px=Math.max(x,left);ctx.lineTo(px+shake,groundAt(px)-tunnelRoofLift(px,o)+11);}ctx.closePath();ctx.fillStyle='#679aa8';ctx.fill();ctx.strokeStyle='#315f70';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.moveTo(left+5+shake,groundAt(left+5)-tunnelRoofLift(left+5,o)-8);for(let x=left+21;x<right;x+=16)ctx.lineTo(x+shake,groundAt(x)-tunnelRoofLift(x,o)-8);ctx.lineTo(right-5+shake,groundAt(right-5)-tunnelRoofLift(right-5,o)-8);ctx.strokeStyle='#dffaff';ctx.lineWidth=5;ctx.stroke();for(const {x,roof,tipY} of tunnelSpikes(o)){ctx.beginPath();ctx.moveTo(x-12+shake,roof+9);ctx.lineTo(x+shake,tipY);ctx.lineTo(x+12+shake,roof+9);ctx.closePath();ctx.fillStyle='#244354';ctx.fill();ctx.strokeStyle='#18384a';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(x-5+shake,roof+14);ctx.lineTo(x+shake,tipY-5);ctx.strokeStyle='#8fc9d1';ctx.lineWidth=3;ctx.stroke();}ctx.restore();continue;}const baseY=o.type==='ceiling'?o.y+o.h/2:o.type==='enemy'&&o.supportObstacle?enemySurfaceY(o):groundAt(o.x);ctx.save();ctx.translate(o.x+shake,baseY);if(o.impactTime>0){ctx.globalAlpha=.65+.35*Math.abs(Math.sin(o.impactTime*50));}ctx.scale(ART_SCALE,ART_SCALE);ctx.translate(-o.x,-baseY);if(o.type==='block'){const gap=5,left=o.x-o.w/2;for(let n=0;n<o.count;n++){const bx=left+n*(o.pieceW+gap),bw=o.pieceW;for(let tooth=0;tooth<2;tooth++){const sx=bx+tooth*bw/2,sw=bw/2,tipH=48+((n+tooth)%3)*9,baseX=sx+sw/2,floor=groundAt(baseX),spikeAngle=Math.atan(gradeAt(scroll+baseX));ctx.save();ctx.translate(baseX,floor);ctx.rotate(spikeAngle);ctx.fillStyle=tooth%2?'#4c859a':'#5d9caf';ctx.beginPath();ctx.moveTo(-sw/2,2);ctx.lineTo(-sw*.33,-5);ctx.lineTo(0,-tipH);ctx.lineTo(sw*.32,-6);ctx.lineTo(sw/2,2);ctx.closePath();ctx.fill();ctx.strokeStyle='#254e61';ctx.lineWidth=1.4;ctx.stroke();ctx.fillStyle='#16809a';ctx.beginPath();ctx.moveTo(-sw*.21,-12);ctx.lineTo(0,-tipH);ctx.lineTo(sw*.16,-11);ctx.closePath();ctx.fill();ctx.restore();}}}else if(o.type==='enemy'){const floor=enemySurfaceY(o),cy=floor-32+Math.sin(scroll*.055+o.x*.03)*2,flatten=o.stomped?Math.max(.12,Math.min(1,o.stompTime/.28)):1;ctx.save();if(o.stomped){ctx.globalAlpha=Math.min(1,o.stompTime/.07);ctx.translate(o.x,floor);ctx.scale(1+(1-flatten)*.35,flatten);ctx.translate(-o.x,-floor);}ctx.translate(o.x,0);ctx.scale(-1,1);ctx.translate(-o.x,0);const body=ctx.createLinearGradient(o.x-36,cy-26,o.x+34,cy+18);body.addColorStop(0,'#aebfbd');body.addColorStop(.52,'#71888e');body.addColorStop(1,'#3f5e69');ctx.fillStyle=body;ctx.strokeStyle='#526f76';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(o.x-4,cy+2,34,23,-.08,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#c4d0c7';ctx.beginPath();ctx.ellipse(o.x-1,cy+11,23,12,-.05,0,Math.PI*2);ctx.fill();ctx.fillStyle='#617b81';ctx.beginPath();ctx.moveTo(o.x-31,cy+9);ctx.quadraticCurveTo(o.x-47,cy+14,o.x-48,cy+25);ctx.quadraticCurveTo(o.x-30,cy+24,o.x-20,cy+16);ctx.closePath();ctx.fill();ctx.beginPath();ctx.ellipse(o.x+1,cy+19,20,6,.28,0,Math.PI*2);ctx.fill();ctx.fillStyle='#83999d';ctx.beginPath();ctx.arc(o.x+19,cy-13,19,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#344f5a';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#c4cfca';ctx.beginPath();ctx.ellipse(o.x+30,cy-5,13,9,.18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#172b35';ctx.beginPath();ctx.ellipse(o.x+39,cy-13,5,3,.15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0f1e7';ctx.beginPath();ctx.ellipse(o.x+23,cy-17,5,3.2,-.18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#142932';ctx.beginPath();ctx.arc(o.x+24,cy-17,2.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#263e49';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(o.x+16,cy-25);ctx.lineTo(o.x+31,cy-21);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x+30,cy+1);ctx.quadraticCurveTo(o.x+37,cy+6,o.x+43,cy+2);ctx.stroke();ctx.strokeStyle='#344f5a';ctx.lineWidth=1.5;for(let whisker=0;whisker<3;whisker++){const wy=cy-3+whisker*4;ctx.beginPath();ctx.moveTo(o.x+31,wy);ctx.lineTo(o.x+48,wy-4+whisker*3);ctx.stroke();}ctx.fillStyle='#344f5a';ctx.beginPath();ctx.ellipse(o.x+8,floor-7,18,7,-.22,0,Math.PI*2);ctx.fill();ctx.restore();}else if(o.type==='snowball'){const cy=groundAt(o.x)-42;ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle='#ffffff';ctx.lineWidth=4;for(let i=0;i<3;i++){const puff=o.x+48+i*16,py=cy+24+(i%2)*9;ctx.beginPath();ctx.moveTo(puff,py);ctx.lineTo(puff+13,py-4);ctx.stroke();}ctx.restore();ctx.save();ctx.translate(o.x,cy);ctx.rotate(-(o.rollDistance||0)/42);const ball=ctx.createRadialGradient(-14,-17,4,0,0,43);ball.addColorStop(0,'#ffffff');ball.addColorStop(.65,'#e8f8fc');ball.addColorStop(1,'#9acbd8');ctx.fillStyle=ball;ctx.strokeStyle='#4f8798';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,42,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#74adbd';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-34,-11);ctx.quadraticCurveTo(-14,-28,3,-10);ctx.quadraticCurveTo(24,10,38,-7);ctx.stroke();ctx.beginPath();ctx.moveTo(-22,27);ctx.quadraticCurveTo(-3,9,14,27);ctx.stroke();ctx.restore();}else if(o.type==='icicle'){const floor=groundAt(o.x);if(!o.landed){ctx.fillStyle='#ffd36a';ctx.beginPath();ctx.ellipse(o.x,floor-5,17,5,0,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#6599ad';ctx.strokeStyle='#254e61';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x-13,o.y);ctx.lineTo(o.x,o.y+o.h);ctx.lineTo(o.x+13,o.y);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffa8';ctx.beginPath();ctx.moveTo(o.x-7,o.y+6);ctx.lineTo(o.x-1,o.y+o.h-8);ctx.lineTo(o.x-2,o.y+12);ctx.closePath();ctx.fill();}else{const left=o.x-o.w/2,right=o.x+o.w/2,top=o.y;ctx.fillStyle='#679aa8';ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(right,top+3);ctx.lineTo(right-4,top+38);for(let n=o.count-1;n>=0;n--){const cx=left+n*(o.pieceW+8)+o.pieceW/2;ctx.lineTo(cx+12,top+34);ctx.lineTo(cx+3,top+51);ctx.lineTo(cx-8,top+35);}ctx.lineTo(left+8,top+40);ctx.closePath();ctx.fill();ctx.fillStyle='#244354';for(let n=0;n<o.count;n++){const cx=left+n*(o.pieceW+8)+o.pieceW/2;ctx.beginPath();ctx.moveTo(cx+10,top+35);ctx.lineTo(cx+3,top+51);ctx.lineTo(cx-7,top+35);ctx.closePath();ctx.fill();}ctx.fillStyle='#e9f8f7';ctx.beginPath();ctx.moveTo(left+5,top+5);ctx.lineTo(left+o.pieceW*.42,top+9);ctx.lineTo(left+o.pieceW*.28,top+18);ctx.lineTo(left+4,top+17);ctx.closePath();ctx.fill();}ctx.restore();}
    for(const o of obstacles)if(o.type==='ceiling'||o.type==='tunnel')drawSafeRoof(o);
    for(const o of obstacles){if(o.impactTime>0){const progress=reducedMotion?0:1-o.impactTime/.42,radius=18+progress*45;ctx.save();ctx.globalAlpha=1-progress;ctx.strokeStyle='#ffd166';ctx.lineWidth=5*(1-progress)+1;ctx.beginPath();ctx.arc(o.x,groundAt(o.x)-35,radius,0,Math.PI*2);ctx.stroke();ctx.restore();}}
    const lift=wipeout?wipeout.lift:jumpLift(),fallProgress=falling?clamp(fallTime/1.25,0,1):0,fallDrift=1-Math.pow(1-clamp(fallProgress*2.4,0,1),3),playerX=falling?PLAYER_X+(fallTargetX-PLAYER_X)*fallDrift:PLAYER_X,playerGround=groundAt(playerX),ducking=duckHeld,jumping=p.jump>0&&!duckHeld&&!falling,fallDrop=fallProgress*fallProgress*(H+190);if(shield){ctx.fillStyle='#70d8ff35';ctx.strokeStyle='#7be4ff';ctx.lineWidth=4;ctx.beginPath();const bubble=shieldGeometry(playerX,playerGround,lift,ducking,jumping);ctx.ellipse(bubble.x,bubble.y,bubble.rx,bubble.ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.save();ctx.globalAlpha=falling?Math.max(0,1-fallProgress*3):1;ctx.fillStyle='#194c603d';ctx.beginPath();ctx.ellipse(playerX+5,playerGround-2,Math.max(10,35-lift/16)+(ducking?8:0),Math.max(2,8-lift/40),0,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();if(hitCooldown>0&&!wipeout&&Math.floor(hitCooldown*18)%2===0)ctx.globalAlpha=.35;const rideLean=tunnelRide?0:clamp(gradeAt(scroll+PLAYER_X)*.45+momentumFX*.035,-.12,.18);ctx.translate(playerX+(wipeout?Math.min(1,wipeout.time/.65)*38:0),playerGround-(ducking?25:22)-lift+(reducedMotion?0:Math.sin(playerAnimTime*5)*(lift?0.6:2.2))+fallDrop-(wipeout?Math.sin(Math.min(1,wipeout.time/.65)*Math.PI)*28:0));ctx.rotate(rideLean+(jumping?-.02:-lift*.001)+(reducedMotion?0:Math.sin(playerAnimTime*3)*.035)+fallProgress*fallProgress*5.5+(wipeout?Math.sin(Math.min(1,wipeout.time/.65)*Math.PI)*.9:0));ctx.scale(1.35,1.35);ctx.globalAlpha*=1-Math.max(0,(fallProgress-.7)/.3);if(jumping&&activeCharacter!=='owl'&&!reducedMotion)drawCharacterJumpEffect(ctx,playerAnimTime*100);if(activeCosmetic==='sled')drawSled(ctx);drawPlayerCharacter(ctx,reducedMotion?0:playerAnimTime*100,ducking,jumping||!!arrival);if(jumping&&activeCharacter==='owl'&&!reducedMotion)drawOwlJumpEffect(ctx,playerAnimTime*100);drawCosmetic(ctx,ducking);ctx.restore();
    
    if(toastTime>0){const alpha=reducedMotion?1:Math.min(1,toastTime/.22),y=playerGround-lift-125-(lifePop>0?54:0)-(reducedMotion?0:(1.35-toastTime)*24);ctx.save();ctx.globalAlpha=alpha;ctx.font=toastCoin?'900 32px system-ui':'900 20px system-ui';ctx.lineWidth=toastCoin?7:5;ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.fillStyle='#c05c24';if(toastCoin){const textWidth=ctx.measureText(toastText).width,startX=PLAYER_X-(textWidth+38)/2;ctx.textAlign='left';ctx.strokeText(toastText,startX,y);ctx.fillText(toastText,startX,y);const coinX=startX+textWidth+22;ctx.save();ctx.translate(coinX,y-11);drawCoinSymbol(ctx,1.15);ctx.restore();}else{ctx.textAlign='center';ctx.strokeText(toastText,PLAYER_X,y);ctx.fillStyle='#c05c24';ctx.fillText(toastText,PLAYER_X,y);}ctx.restore();}
    if(pickupNotice){ctx.save();ctx.globalAlpha=reducedMotion?1:Math.min(1,pickupNotice.time/.2);ctx.translate(PLAYER_X+48,playerGround-lift-125-(reducedMotion?0:(.65-pickupNotice.time)*32));drawPowerupSymbol(ctx,pickupNotice.type,1.6);ctx.restore();}
    if(lifePop>0){const alpha=reducedMotion?1:Math.min(1,lifePop/.32),rise=reducedMotion?0:(1.45-lifePop)*38,y=playerGround-112-lift-rise;ctx.save();ctx.globalAlpha=alpha;ctx.font='900 32px system-ui';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='#ffffff';ctx.fillStyle='#e24d70';const textWidth=ctx.measureText('+1').width,startX=PLAYER_X-(textWidth+23)/2;ctx.textAlign='left';ctx.strokeText('+1',startX,y);ctx.fillText('+1',startX,y);ctx.save();ctx.translate(startX+textWidth+12,y-8);ctx.scale(.72,.72);ctx.beginPath();ctx.moveTo(0,19);ctx.bezierCurveTo(-5,14,-19,4,-19,-5);ctx.bezierCurveTo(-19,-17,-4,-19,0,-9);ctx.bezierCurveTo(5,-19,19,-17,19,-5);ctx.bezierCurveTo(19,4,5,15,0,19);ctx.closePath();ctx.fillStyle='#ed4e72';ctx.strokeStyle='#fff5f7';ctx.lineWidth=3;ctx.fill();ctx.stroke();ctx.restore();ctx.restore();}
    if(hitFlash>0){ctx.save();ctx.globalAlpha=clamp(hitFlash/.42,0,1)*.72;ctx.strokeStyle=hitFlashColor;ctx.lineWidth=12;ctx.strokeRect(6,6,W-12,H-12);ctx.restore();}
    if(snowAlpha>0){ctx.save();ctx.globalAlpha=snowAlpha;ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;for(let i=0;i<38;i++){const x=((i*137-playerAnimTime*374)%980+980)%980-40,y=(i*71+playerAnimTime*129.2)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-16,y+9);ctx.stroke();}ctx.restore();}
    if(DEBUG_MODE){ctx.save();ctx.lineWidth=2;ctx.setLineDash([7,5]);for(const o of obstacles){if(o.stomped)continue;let left=o.x-o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2,top,bottom;if(o.type==='enemy'){const floor=enemySurfaceY(o);top=floor-70*ART_SCALE;bottom=floor+5*ART_SCALE;}else if(o.type==='ceiling'){top=o.y+o.h/2-o.h*ART_SCALE/2;bottom=o.y+o.h/2+o.h*ART_SCALE/2;}else if(o.type==='tunnel'){top=groundAt(o.x)-tunnelRoofLift(o.x,o)-12;bottom=groundAt(o.x);}else if(o.type==='crevasse'||o.type==='water'){top=groundAt(o.x);bottom=H;}else if(o.type==='block'){top=groundAt(o.x)-72*ART_SCALE;bottom=groundAt(o.x)+8*ART_SCALE;}else if(o.type==='snowball'){top=groundAt(o.x)-84*ART_SCALE;bottom=groundAt(o.x);}else if(o.type==='icicle'){top=o.landed?groundAt(o.x)-(o.h+3)*ART_SCALE:o.y;bottom=groundAt(o.x);}else{top=groundAt(o.x)-60;bottom=groundAt(o.x);}ctx.strokeStyle=o.type==='enemy'?'#ef3f5b':'#ffbe32';ctx.strokeRect(left,top,o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE),bottom-top);ctx.fillStyle=ctx.strokeStyle;ctx.font='11px system-ui';ctx.fillText(o.supportObstacle?'enemy perched':o.type,left,top-4);}ctx.setLineDash([]);ctx.strokeStyle='#23db78';ctx.strokeRect(playerX-PLAYER_RADIUS,playerGround-57-lift,PLAYER_RADIUS*2,82);for(const coin of coins){ctx.strokeStyle='#ffea00';ctx.beginPath();ctx.arc(coin.x,coin.y,24,0,Math.PI*2);ctx.stroke();}for(const item of powerups){ctx.strokeStyle='#8f5bff';ctx.beginPath();ctx.arc(item.x,item.y,38,0,Math.PI*2);ctx.stroke();}ctx.restore();}
    const uiScale=W/(canvas.clientWidth||W),scale=uiScale,top=13*scale;
    ctx.save();
    // A single compact speed badge replaces the decorative biome/stage labels.
    ctx.fillStyle='#183f50e8';ctx.beginPath();ctx.roundRect(14*scale,top,136*scale,36*scale,12*scale);ctx.fill();
    ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=`900 ${14*scale}px system-ui`;ctx.fillText(`⚡ ${displaySpeed(runSpeed)} km/h`,25*scale,top+18*scale);
    // Active effects use compact symbols; timed effects carry a small duration bar.
    const status=[];
    if(shield)status.push({type:'shield',width:36,color:'#168db3'});
    if(gustTimer>0)status.push({type:'wind',width:36,color:gustStrength>0?'#258a70':'#c87935',progress:gustTimer/3.8});
    if(magnetTimer>0)status.push({type:'magnet',width:36,color:'#8b55a5',progress:magnetTimer/8});
    if(coinMultiplier>1)status.push({type:'coins',width:58,color:'#b87813',progress:multiplierMetersLeft/120});
    let statusRight=W-14*scale;
    for(const item of status.reverse()){
      const x=statusRight-item.width*scale;ctx.fillStyle=item.color;ctx.beginPath();ctx.roundRect(x,top,item.width*scale,36*scale,11*scale);ctx.fill();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
      if(item.type==='shield'){
        ctx.save();ctx.translate(x+18*scale,top+18*scale);drawPowerupSymbol(ctx,'shield',.72*scale);ctx.restore();
      }else if(item.type==='wind'){
        const dir=gustStrength>0?1:-1,cy=top+17*scale;ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=2.5*scale;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+(dir>0?8:28)*scale,cy);ctx.lineTo(x+(dir>0?27:9)*scale,cy);ctx.stroke();ctx.beginPath();if(dir>0){ctx.moveTo(x+22*scale,cy-5*scale);ctx.lineTo(x+29*scale,cy);ctx.lineTo(x+22*scale,cy+5*scale);}else{ctx.moveTo(x+14*scale,cy-5*scale);ctx.lineTo(x+7*scale,cy);ctx.lineTo(x+14*scale,cy+5*scale);}ctx.fill();
      }else if(item.type==='magnet'){
        ctx.save();ctx.translate(x+18*scale,top+18*scale);drawPowerupSymbol(ctx,'magnet',1.15*scale);ctx.restore();
      }else{
        ctx.save();ctx.translate(x+16*scale,top+17*scale);drawCoinSymbol(ctx,.65*scale);ctx.restore();ctx.fillStyle='#754700';ctx.font=`900 ${12*scale}px system-ui`;ctx.fillText(`×${coinMultiplier}`,x+42*scale,top+18*scale);
      }
      if(item.progress!==undefined){const barW=(item.width-12)*scale;ctx.fillStyle='#ffffff70';ctx.beginPath();ctx.roundRect(x+6*scale,top+31*scale,barW,2.5*scale,2*scale);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(x+6*scale,top+31*scale,barW*clamp(item.progress,0,1),2.5*scale,2*scale);ctx.fill();}
      statusRight=x-6*scale;
    }
    ctx.restore();
    if(activeCourse){ctx.save();ctx.fillStyle='#183f50e8';ctx.beginPath();ctx.roundRect(18,H-76,W-36,58,14);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.textAlign='left';ctx.fillText(`${(activeCourse.chapters||[]).filter(c=>score>=c.at).slice(-1)[0]?.name||activeCourse.name} · ${Math.max(0,Math.ceil(activeCourse.length-score))}m to finish`,32,H-51);ctx.font='15px system-ui';ctx.fillText(`Under ${courseUnder}/${activeCourse.under} · Roof ${courseRoof}/${activeCourse.roof}${activeCourse.markers?` · Crystals ${expeditionMarkers.size}/${activeCourse.markers.length}`:''}`,32,H-30);ctx.restore();}
    const onSafeUpperRoute=o=>['tunnel','ceiling'].includes(o.type)&&(tunnelRide===o||o.roofCleared||(jumpLift()>0&&groundAt(PLAYER_X)+5-jumpLift()<=roofSurfaceY(o)+8));
    const timeToObstacle=o=>(o.x-obstacleHalfWidth(o)-PLAYER_RADIUS-PLAYER_X)/obstacleApproachSpeed(o),upcoming=obstacles.filter(o=>!o.cleared&&!(p.jump>0&&o.type!=='tunnel'&&o.type!=='enemy'&&o.x-obstacleHalfWidth(o)<=PLAYER_X+PLAYER_RADIUS)&&!onSafeUpperRoute(o)&&(o.type!=='tunnel'||o.x-obstacleHalfWidth(o)>PLAYER_X+PLAYER_RADIUS)&&o.x+obstacleHalfWidth(o)>PLAYER_X&&timeToObstacle(o)<1.7&&(!o.supportObstacle||tunnelRide===o.supportObstacle)).sort((a,b)=>timeToObstacle(a)-timeToObstacle(b))[0];
    if(upcoming&&!wipeout&&!arrival&&!falling){
      const cues={block:['▲','JUMP'],snowball:['❄','JUMP'],enemy:['🦭','STOMP'],ceiling:['⬇','DUCK'],tunnel:['⌒','TUNNEL'],crevasse:['↗','JUMP'],water:['≈','JUMP'],icicle:['▼','JUMP']},[icon,action]=cues[upcoming.type]||['!','READY'],cueMeters=Math.max(0,Math.round((upcoming.x-obstacleHalfWidth(upcoming)-PLAYER_RADIUS-PLAYER_X)/12)),label=`${icon} ${action} · ${cueMeters}m`,cueW=174*scale,cueY=62*scale;
      ctx.save();ctx.fillStyle='#183f50ed';ctx.beginPath();ctx.roundRect((W-cueW)/2,cueY,cueW,34*scale,13*scale);ctx.fill();ctx.fillStyle='#fff';ctx.font=`900 ${13*scale}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,W/2,cueY+17*scale);ctx.restore();
    }
  }
  function loop(t){
    if(!running||paused)return;
    keepMotionFinite();
    const elapsed=Number.isFinite(t-last)?clamp((t-last)/1000,0,.035):0,from=Number.isFinite(last)?last:t;
    // At 800km/h a normal frame can travel hundreds of pixels. Keep movement
    // below 24px per collision step, including a frame that spawns new objects.
    const interactions=obstacles.length||coins.length||powerups.length||Math.min(spawnIn,coinSpawnIn,powerSpawnIn,lifeSpawnIn)<=elapsed;
    const nextBase=SPEED_STAGES[Math.min(Math.floor(finiteProgress(score)/200),SPEED_STAGES.length-1)],collisionSpeed=Math.min(MAX_RUN_SPEED,Math.max(runSpeed,nextBase+800));
    const steps=interactions&&!wipeout&&!arrival&&!falling?Math.max(1,Math.ceil(collisionSpeed*elapsed/24)):1;
    for(let i=1;i<=steps&&running&&!paused;i++)stepGame(from+elapsed*1000*i/steps);
    last=t;draw();
    if(running&&!paused)raf=requestAnimationFrame(loop);
  }
  function stepGame(t){if(!running||paused)return;keepMotionFinite();const previousPlayerFeet=groundAt(PLAYER_X)+5-jumpLift();for(const o of obstacles){if(o.type==='tunnel'||o.type==='ceiling')o.previousLandingY=roofSurfaceY(o);else if(o.type==='enemy')o.previousLandingY=enemyStompY(o);}const dt=Number.isFinite(t-last)?clamp((t-last)/1000,0,.035):0;last=t;playerAnimTime=(playerAnimTime+dt)%3600;if(arrival){arrival.time+=dt;const travel=Math.max(0,1-arrival.time/1.2)*Math.min(speed,420)*dt;arrival.travel+=travel;advanceWorld(travel,dt);for(const o of obstacles){o.x-=travel;if(o.type!=='icicle')o.y=groundAt(o.x)-(o.type==='ceiling'?o.hangOffset:o.type==='snowball'?42:22);}for(const item of [...coins,...powerups])item.x-=travel;advanceJump(dt);if(arrival.time>=1.6)finishRun();return;}if(wipeout){wipeout.time+=dt;if(wipeout.time>=.65||reducedMotion){finishRun();return;}return;}if(falling){fallTime+=dt;if(fallTime>=1.25||reducedMotion){lives=0;updateLives();finishRun();falling=false;return;}return;}if(pickupNotice){pickupNotice.time-=dt;if(pickupNotice.time<=0)pickupNotice=null;}magnetTimer=Math.max(0,magnetTimer-dt);toastTime=Math.max(0,toastTime-dt);if(activeCourse)stagedBaseSpeed=activeCourse.speed;else advanceSpeedProgression();gustCooldown-=dt;if(!activeCourse&&score>=500&&gustTimer<=0&&gustCooldown<=0){gustTimer=2.4+Math.random()*1.4;gustStrength=Math.random()<.5?-1:1;gustCooldown=12+Math.random()*10;playSound('power');}gustTimer=Math.max(0,gustTimer-dt);const gustEffect=gustTimer>0?gustStrength*75:0,baseSpeed=stagedBaseSpeed,slope=gradeAt(scroll+PLAYER_X),downhillBoost=slope>0?slope*700*clamp((700-speed*.3)/400,.12,1):slope*360,targetSpeed=clamp(baseSpeed+downhillBoost+gustEffect,260,MAX_RUN_SPEED),response=targetSpeed>speed?1.65:2.35;speed+=(targetSpeed-speed)*Math.min(1,response*dt);runSpeed=speed;updateBestTopSpeed();const momentumTarget=clamp((runSpeed-320)/1050,0,1);momentumFX+=(momentumTarget-momentumFX)*Math.min(1,dt*(momentumTarget>momentumFX?2.4:1.5));updateWindAudio(dt);topSpeed=Math.max(topSpeed,speed);const frameDistance=runSpeed*dt/12;advanceWorld(runSpeed*dt,dt);score=finiteProgress(score+frameDistance);totalDistance=finiteProgress(totalDistance+frameDistance);distanceSaveTimer+=dt;if(distanceSaveTimer>=1){saveNumber('penguinGlideTotalDistance',Math.floor(totalDistance));distanceSaveTimer=0;}advanceCleanRun(frameDistance);scoreEl.textContent=String(Math.floor(score)).padStart(4,'0');updateBest();checkAchievements();
lifePop=Math.max(0,lifePop-dt);hitCooldown=Math.max(0,hitCooldown-dt);hitFlash=Math.max(0,hitFlash-dt);stompChainTimer=Math.max(0,stompChainTimer-dt);if(stompChainTimer===0)stompChain=0;advanceJump(dt);const tier=Math.floor(score/400);if(tier>announcedTier)announcedTier=tier;
    if(activeCourse)spawnCourseObjects();spawnIn-=dt;if(!activeCourse&&spawnIn<=0){
      const previousType=lastObstacleType,biome=biomeAt();let type;
      if(score>=1300&&Math.random()<.08)type='water';
      else if(score>=700&&Math.random()<.09)type='crevasse';
      else if(score>=1600&&biome===2&&Math.random()<.18)type='icicle';
      else if(score>=400&&previousType!=='tunnel'&&Math.random()<.22)type='tunnel';
      else if(score>=800&&Math.random()<.2)type='snowball';
      else if(score>=300&&Math.random()<.2)type='enemy';
      else{const blockChance=biome===1?.72:biome===2?.28:.5;type=Math.random()<blockChance?'block':'ceiling';}
      if(['crevasse','water','tunnel'].includes(previousType)&&['crevasse','water','tunnel'].includes(type))type='block';if(obstacleStreak>=2&&(type==='block'||type==='ceiling'))type=lastObstacleType==='block'?'ceiling':'block';
      obstacleStreak=type===lastObstacleType?obstacleStreak+1:1;lastObstacleType=type;
      const extraPieces=Math.min(2,Math.floor(Math.max(0,score-1800)/600)),tunnelMeters=type==='tunnel'?80+Math.random()*30:0;
      const pieceW=type==='block'?46+Math.random()*8:type==='enemy'?68:type==='tunnel'?34:type==='snowball'?60:type==='icicle'?32:40;
      let count=type==='enemy'||type==='snowball'||type==='icicle'?1:type==='tunnel'?Math.ceil((tunnelMeters*12+8)/(pieceW+8)):biome===1&&type==='block'?2+Math.floor(Math.random()*2)+extraPieces:biome===2&&type==='ceiling'?1+Math.floor(Math.random()*2)+extraPieces:1+Math.floor(Math.random()*3)+extraPieces;
      if(type==='block')count=safeSpikeCount(pieceW,count);
      const w=type==='snowball'?84:type==='icicle'?32:type==='enemy'?68:type==='crevasse'?150+Math.random()*45:type==='water'?230+Math.random()*60:count*pieceW+(count-1)*(type==='block'?5:8),hangOffset=type==='tunnel'?150:type==='ceiling'?88+Math.random()*95:116;
      const obstacle={type,count,pieceW,hangOffset,tunnelMeters,x:W+40+runSpeed*(type==='snowball'?1.3:1)*1.5,y:type==='ceiling'||type==='tunnel'?GROUND-hangOffset:type==='icicle'?48:GROUND-(type==='snowball'?42:type==='enemy'?35:22),w,h:type==='ceiling'||type==='tunnel'?54:type==='snowball'?84:type==='icicle'?52:type==='enemy'?70:36};
      placeObstacleFairly(obstacle);if(type==='icicle'){obstacle.dropIn=1.35;obstacle.landed=false;}obstacles.push(obstacle);if((type==='tunnel'&&Math.random()<.48)||(type==='ceiling'&&Math.random()<.3)){const perched={type:'enemy',count:1,pieceW:68,hangOffset:116,x:obstacle.x,y:0,w:68,h:70,supportObstacle:obstacle,supportOffset:0,prevX:obstacle.x};perched.y=enemySurfaceY(perched)-35;obstacles.push(perched);}if(type==='tunnel')addTunnelCoinLine(obstacle);else if(['block','snowball','enemy','ceiling'].includes(type)&&Math.random()<.28)addObstacleCoinLine(obstacle);
      
      const needsLanding=['block','snowball','icicle','enemy','tunnel','crevasse','water'].includes(previousType),hardPrevious=['snowball','icicle','tunnel','crevasse','water'].includes(previousType),gapFloor=hardPrevious?2.75:needsLanding?2.15:1.85,speedPressure=clamp((runSpeed-500)/1800,0,1),speedAwareGap=2+speedPressure*.55,baseGap=Math.max(speedAwareGap,gapFloor+Math.random()*(needsLanding?1:1.35)),tunnelSpacing=type==='tunnel'?w/Math.max(260,runSpeed)+2:0;
      const recoveryGap=hardPrevious?3:previousType==='enemy'?2.4:0,clearanceGap=(obstacle.w+PLAYER_RADIUS*2+60)/Math.max(260,runSpeed);spawnIn=Math.max(1.15,baseGap,tunnelSpacing,recoveryGap,clearanceGap);
    }
    coinSpawnIn-=dt;if(!activeCourse&&coinSpawnIn<=0){const existingCoins=coins.slice(),roll=Math.random(),rise=roll<.3?22+Math.random()*16:roll<.76?88+Math.random()*28:158+Math.random()*28,count=roll>=.76?6:4,spacing=46,trail={collected:0,total:count},candidate=[];for(let i=0;i<count;i++){const x=W+25+i*spacing,coinRise=rise+(i===Math.floor(count/2)-1||i===Math.floor(count/2)?8:0);candidate.push({x,rise:coinRise,y:groundAt(x)-coinRise,trail});}if(!coinTrailOverlaps(candidate[0].x,candidate[candidate.length-1].x,existingCoins)&&!candidate.some(c=>coinOverlapsObstacle(c.x,c.y)||collectibleOverlaps(c.x,c.y,'coin')||coinOverlapsCoin(c.x,c.y,existingCoins)))coins.push(...candidate);coinSpawnIn=1.35+Math.random()*.85;}
    powerSpawnIn-=dt;if(!activeCourse&&powerSpawnIn<=0){const type=Math.random()<.5?'shield':'magnet',x=W+32,rise=58,y=groundAt(x)-rise;if(!powerupOverlapsObstacle(x,y)&&!collectibleOverlaps(x,y,type))powerups.push({type,x,rise,y});powerSpawnIn=11+Math.random()*6;}
    lifeSpawnIn-=dt;if(!activeCourse&&lifeSpawnIn<=0){const x=W+34,rise=78+Math.random()*38,y=groundAt(x)-rise;if(score>=120&&!powerupOverlapsObstacle(x,y)&&!collectibleOverlaps(x,y,'heart'))powerups.push({type:'heart',x,rise,y});lifeSpawnIn=22+Math.random()*18;}
    for(const item of powerups){item.x-=runSpeed*dt;item.y=groundAt(item.x)-item.rise;}powerups=powerups.filter(item=>item.x>-40);
    for(const o of obstacles){if(o.stomped){o.stompTime-=dt;continue;}o.impactTime=Math.max(0,(o.impactTime||0)-dt);o.prevX=o.x;if(o.supportObstacle){o.x=o.supportObstacle.x+o.supportOffset;o.y=enemySurfaceY(o)-35;}else o.x-=runSpeed*dt*(o.type==='snowball'?1.3:1);if(o.type==='snowball')o.rollDistance=(o.rollDistance||0)+(o.prevX-o.x);if(o.type==='icicle'){if(!o.landed){o.dropIn-=dt;if(o.dropIn<=0){o.y+=1150*dt;if(o.y+o.h>=groundAt(o.x)-3){o.y=groundAt(o.x)-o.h-3;o.landed=true;}}}}else o.y=groundAt(o.x)-(o.type==='ceiling'||o.type==='tunnel'?o.hangOffset:o.type==='snowball'?42:o.type==='enemy'?35:22);if(o.type==='ceiling')o.y=Math.min(o.y,ceilingSafeY(o));}for(const o of obstacles){if(o.type==='tunnel'&&!o.cued&&o.x-o.w/2<=PLAYER_X+runSpeed*1.5){o.cued=true;}}if(tunnelRide&&tunnelRide.x+tunnelRide.w*(tunnelRide.type==='ceiling'?ART_SCALE:1)/2<PLAYER_X-PLAYER_RADIUS*.75){const exitLift=jumpLift();tunnelRide.roofCleared=true;tunnelRide=null;p.jump=exitLift/.7;p.jv=0;p.jumps=1;p.springJump=false;}obstacles=obstacles.filter(o=>(o.type==='tunnel'?o.x+o.w/2>-40:o.x>-150)&&(!o.stomped||o.stompTime>0));
    const playerGround=groundAt(PLAYER_X),playerY=playerGround-27-jumpLift();
    for(const item of powerups){if(Math.hypot(item.x-PLAYER_X,item.y-playerY)<(item.type==='shield'?60:item.type==='heart'?48:42)*ART_SCALE){if(item.type==='heart'){awardLife('heart-pickup');}else{if(item.type==='shield')shield=true;else magnetTimer=8;showPickupEffect(item.type);playSound('power');}item.x=-100;}}
    powerups=powerups.filter(item=>item.x>-40);
    for(const coin of coins){if(magnetTimer>0&&coin.x>PLAYER_X&&coin.x-PLAYER_X<340)coin.magnetized=true;if(coin.magnetized){const dx=PLAYER_X-coin.x,dy=playerY-coin.y,d=Math.hypot(dx,dy),step=Math.min(d,600*dt);if(d>0){coin.x+=dx/d*step;coin.y+=dy/d*step;}}else{coin.x-=runSpeed*dt;if(coin.anchorTunnel)coin.y=coin.tunnelCoinMode==='top'?groundAt(coin.x)-tunnelRoofLift(coin.x,coin.anchorTunnel)-34:groundAt(coin.x)-22;else coin.y=groundAt(coin.x)-coin.rise;}}
    for(let i=coins.length-1;i>=0;i--){const c=coins[i];if(Math.hypot(c.x-PLAYER_X,c.y-playerY)<38*ART_SCALE){coins.splice(i,1);playSound('coin');addCoins(coinMultiplier,magnetTimer>0&&c.magnetized?'magnet-pickup':'coin-pickup');c.trail.collected++;if(c.trail.collected===c.trail.total){totalCoinTrails=Math.min(MAX_PROGRESS,totalCoinTrails+1);saveNumber('penguinGlideTotalCoinTrails',totalCoinTrails);checkAchievements();addComboCoins(2,'coin-trail');}}}
    coins=coins.filter(c=>c.x>-30);
    for(const o of obstacles){if(!o.cleared&&o.x+o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2+25<PLAYER_X){if(['crevasse','water'].includes(o.type)){totalGapsCleared=Math.min(MAX_PROGRESS,totalGapsCleared+1);saveNumber('penguinGlideTotalGaps',totalGapsCleared);checkAchievements();}if(activeCourse&&o.type==='tunnel'&&o.playerUnderTunnel&&!o.roofCounted)courseUnder++;o.cleared=true;cleanObstacleStreak++;if(cleanObstacleStreak>=3){cleanObstacleStreak=0;addComboCoins(3,'clean-obstacles');}}}
    for(let i=obstacles.length-1;i>=0;i--){const o=obstacles[i],oldX=o.prevX??o.x,sweptLeft=Math.min(oldX,o.x)-o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2,sweptRight=Math.max(oldX,o.x)+o.w*(['tunnel','crevasse','water'].includes(o.type)?1:ART_SCALE)/2,hitX=sweptRight>=PLAYER_X-PLAYER_RADIUS&&sweptLeft<=PLAYER_X+PLAYER_RADIUS;if(o.type==='enemy'&&o.stomped)continue;if(hitX&&o.type==='tunnel'){if(tunnelRide===o||o.roofCleared)continue;const currentFeet=groundAt(PLAYER_X)+5-jumpLift(),roofY=roofSurfaceY(o);if(!tunnelRide&&p.jump>0&&overheadRoofContact(o,previousPlayerFeet,currentFeet)){p.jv=0;p.springJump=false;p.jumpHoldBoost=0;o.playerUnderTunnel=false;if(!o.roofCounted){o.roofCounted=true;countTunnelRide();}if(o.x+obstacleHalfWidth(o)>=PLAYER_X-PLAYER_RADIUS*.75){tunnelRide=o;p.jump=0;p.jumps=0;}else{o.roofCleared=true;p.jump=Math.max(1,(groundAt(PLAYER_X)+5-roofY)/.7);p.jumps=1;}continue;}if(currentFeet>roofY+24)o.playerUnderTunnel=true;}if(hitX&&o.type==='ceiling'){if(o.roofCleared)continue;const roofY=roofSurfaceY(o),playerFeet=groundAt(PLAYER_X)+5-jumpLift();if(!tunnelRide&&p.jump>0&&p.jv<0&&overheadRoofContact(o,previousPlayerFeet,playerFeet)){o.rideType='ceiling';p.jv=0;p.springJump=false;p.jumpHoldBoost=0;if(o.x+obstacleHalfWidth(o)>=PLAYER_X-PLAYER_RADIUS*.75){tunnelRide=o;p.jump=0;p.jumps=0;}else{o.roofCleared=true;p.jump=Math.max(1,(groundAt(PLAYER_X)+5-roofY)/.7);p.jumps=1;continue;}}if(tunnelRide===o)continue;}if(o.type==='crevasse'||o.type==='water'){if(unsupportedOverGap(o)){falling=true;fallTime=0;fallTargetX=Math.max(PLAYER_X,o.x);tunnelRide=null;p.jump=0;p.jv=0;p.jumps=0;playSound('hit');break;}continue;}if(hitX){const enemyTop=o.type==='enemy'?enemyStompY(o):0,playerFeet=groundAt(PLAYER_X)+3-jumpLift(),landedOnTop=o.type==='enemy'&&sealStompContact(o,previousPlayerFeet-2,playerFeet);if(o.type==='enemy'&&p.jv<0&&landedOnTop){stompChain=stompChainTimer>0?stompChain+1:1;stompChainTimer=3.2;sealsStomped=Math.min(MAX_PROGRESS,sealsStomped+1);totalSeals=Math.min(MAX_PROGRESS,totalSeals+1);saveNumber('penguinGlideTotalSeals',totalSeals);o.stomped=true;o.stompTime=.28;o.cleared=true;p.jump=Math.max(1,(groundAt(PLAYER_X)+3-enemyTop)/.7);p.springJump=false;p.jv=620;p.jumps=1;p.jumpHoldBoost=0;const stompReward=(5+Math.max(0,stompChain-1)*2)*coinMultiplier;addCoins(stompReward,'seal-stomp');showToast(`+${stompReward}`,true);triggerHaptic(45);playSound(stompChain>1?'combo':'stomp');break;}const ceilingTop=o.y+o.h/2-o.h*ART_SCALE/2,ceilingBottom=o.y+o.h/2+o.h*ART_SCALE/2,ducking=duckHeld,penguinTop=groundAt(PLAYER_X)-(ducking?50:72)-jumpLift(),penguinBottom=groundAt(PLAYER_X)-(ducking?5:22)-jumpLift()+(ducking?0:27),hitY=o.type==='tunnel'?!!o.playerUnderTunnel&&hitsTunnelSpikes(o):o.type==='ceiling'?penguinBottom>ceilingTop+5&&penguinTop<ceilingBottom-5:o.type==='block'?hitsGroundSpikes(o):o.type==='snowball'?hitsSnowball(o):o.type==='enemy'?playerFeet>enemyTop+.5&&penguinTop<enemySurfaceY(o)+5*ART_SCALE:o.type==='icicle'?hitsIcicle(o):o.type==='crevasse'||o.type==='water'?jumpLift()<24:jumpLift()<24;if(hitY&&!o.playerHit&&hitCooldown<=0){o.playerHit=true;o.cleared=true;o.impactTime=.42;hitCooldown=1.05;bestCleanRunMeters=Math.max(bestCleanRunMeters,cleanRunMeters);saveNumber('penguinGlideBestCleanRun',Math.floor(bestCleanRunMeters));cleanRunMeters=0;cleanObstacleStreak=0;stompChain=0;stompChainTimer=0;if(shield){shield=false;hitFlash=.18;hitFlashColor='#7be4ff';triggerHaptic(22);playSound('shield');}else{lives--;hitFlash=.42;hitFlashColor='#ff5365';triggerHaptic([70,35,100]);playSound('hit');updateLives();if(lives<=0){end();return;}}break;}}}
    if(activeCourse&&!arrival){for(const [index,marker] of (activeCourse.markers||[]).entries()){const x=PLAYER_X+(marker.at-score)*12,y=groundAt(x)-marker.rise;if(!expeditionMarkers.has(index)&&Math.hypot(x-PLAYER_X,y-(groundAt(PLAYER_X)-27-jumpLift()))<48){expeditionMarkers.add(index);showToast('Crystal found');playSound('power');}}}
    if(activeCourse&&score>=activeCourse.length&&!falling&&!wipeout&&!arrival&&running){score=activeCourse.length;scoreEl.textContent=String(score);completeCourse();}


  }
  updateCourseMenu();bestEl.textContent=bestDistance.toLocaleString('en-US',{minimumIntegerDigits:4});bestSpeedEl.textContent=`${bestTopSpeed} km/h`;updateLives();updateSoundToggle();updateAccessibilityToggles();updateStyleShop();checkAchievements(false);updateMissionList();reset();draw();try{gameStorage.removeItem('penguinGlideBestGhost');}catch{}try{if(!gameStorage.getItem('penguinGlideOnboardingSeen'))openTutorial();}catch{openTutorial();}
})();
