// THE SOUND OF SHAPES — interactive studio
// The composition is a list of editable vector-like shapes drawn on Canvas.
"use strict";
const $ = id => document.getElementById(id);
const moodButtons = [...document.querySelectorAll(".mood")];
const canvas = $("artwork"), ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height, TAU = Math.PI * 2;
const palettes = {
    ENERGY: ["#e74732","#2450a8","#e7bb30","#171717"],
    CALM: ["#2450a8","#91aecb","#b9ccd8","#d9bd72","#394c5c"],
    CHAOS: ["#e74732","#2450a8","#e7bb30","#171717","#b45c38"],
    warm: ["#b83c28","#a85b32","#e6a14a","#482a24","#d17b45"],
    cool: ["#2450a8","#739bb5","#a9c7d5","#253e50","#54758b"],
    mono: ["#171717","#777777","#aaaaaa","#333333","#555555"]
};
let selectedMood = null, compositionNumber = 0, seed = 0, randomState = 0;
let shapes = [], selectedId = null, deleted = [], drag = null;
let density = 5, shapeSize = 1, lineWeight = 1, rotation = 0, background = "#f3ebdd", palette = "original";
let bands = [0,0,0], lastFrame = 0;

function random(a=0,b=1) {
    randomState = (Math.imul(1664525, randomState) + 1013904223) >>> 0;
    return a + (randomState/4294967296)*(b-a);
}
function pick(a) { return a[Math.floor(random(0,a.length))]; }
function add(type,x,y,geo,colour,opts={}) {
    const s = {id:shapes.length+1,type,x,y,geo,colour,weight:opts.weight||3,
        outline:!!opts.outline,angle:opts.angle||0,threshold:opts.threshold||0,
        dx:0,dy:0,scale:1,turn:0,customColor:null,removed:false};
    const p = new Path2D();
    if(type==="Circle") p.arc(0,0,geo[0],0,TAU);
    if(type==="Rectangle") p.rect(-geo[0]/2,-geo[1]/2,geo[0],geo[1]);
    if(type==="Triangle") {const a=geo[0]; p.moveTo(0,-a);p.lineTo(a*.8,a*.7);p.lineTo(-a*.8,a*.7);p.closePath();}
    if(type==="Arc") p.arc(0,0,geo[0],geo[1],geo[2]);
    if(type==="Line") {p.moveTo(-geo[0]/2,-geo[1]/2);p.lineTo(geo[0]/2,geo[1]/2);}
    s.path=p; shapes.push(s);
}
function circle(x,y,r,c,outline=false,weight=3,threshold=0) {add("Circle",x,y,[r],c,{outline,weight,threshold});}
function line(x1,y1,x2,y2,c,weight,threshold=0) {add("Line",(x1+x2)/2,(y1+y2)/2,[x2-x1,y2-y1],c,{outline:true,weight,threshold});}
function rect(x,y,w,h,ang,c,threshold=0) {add("Rectangle",x,y,[w,h],c,{angle:ang,threshold});}
function tri(x,y,r,ang,c,outline=false,threshold=0) {add("Triangle",x,y,[r],c,{angle:ang,outline,threshold});}
function arc(x,y,r,a,b,c,weight=3,threshold=0) {add("Arc",x,y,[r,a,b],c,{outline:true,weight,threshold});}
const ink = "ink";

// Distinct visual grammars. Each seed changes layout, hierarchy and angles.
function drawEnergy() {
    const cx=random(620,1010),cy=random(400,675), d=pick([-1,1]), a=random(-.55,.55);
    circle(cx,cy,random(180,265),0);
    circle(cx+d*random(180,300),cy+random(130,225),random(90,165),1);
    circle(cx-d*random(230,320),cy+random(30,180),random(70,120),2);
    circle(cx,cy,random(290,350),ink,true,3);
    tri(cx,cy+35,random(275,375),a,ink,true);
    const x1=d===1?150:1450, x2=d===1?1450:150;
    const y1=random(930,1070),y2=random(95,285), count=pick([3,4,5]);
    for(let i=0;i<count;i++) line(x1+i*14,y1+i*21,x2+i*14,y2+i*21,ink,i===0?17:2);
    rect(cx-d*random(150,250),cy-220,random(30,75),random(170,300),d*a-.45,1);
    arc(cx,cy+170,random(180,270),.1,2.7,ink,6);
    for(let i=0;i<24;i++) {
        const x=random(140,1460), y=random(125,1075), r=random(7,38), c=pick([0,1,2,ink]);
        if(i%7===0) tri(x,y,r*1.6,random(-1,1),c,false,(i+1)/24);
        else circle(x,y,r,c,false,3,(i+1)/24);
    }
}
function drawCalm() {
    const cx=random(600,820),cy=random(380,620),d=pick([-1,1]);
    circle(cx,cy,random(205,280),2);
    circle(cx+d*random(180,260),cy+random(110,200),random(140,210),1);
    circle(cx,cy,random(145,185),0,true,4);
    circle(cx,cy,random(45,76),0);
    const rx=cx+d*random(120,205), ry=cy+random(65,125), rings=pick([3,4,5]);
    for(let i=0;i<rings;i++) circle(rx,ry,125+i*47,4,true,2);
    arc(cx,cy+100,random(180,280),.1,2.8,4,3);
    line(240,random(980,1020),1360,1000,4,2);
    for(let i=0;i<8;i++) {
        arc(random(420,1180),random(340,840),random(95,230),random(0,1),random(2,4),pick([0,1,3,4]),3,(i+1)/8);
    }
    for(let i=0;i<16;i++) circle(random(225,1375),random(180,1020),random(5,24),pick([0,1,2,3,4]),false,3,(i+1)/16);
}
function drawChaos() {
    const cx=random(630,970),cy=random(465,715),d=pick([-1,1]);
    tri(cx-d*random(120,250),cy-150,random(255,350),random(-1.4,1.4),2);
    circle(cx+d*random(135,230),cy+100,random(170,250),0);
    rect(cx-d*170,cy+150,random(80,145),random(380,540),random(-1.1,1.1),1);
    tri(cx,cy,random(315,390),random(-.8,.8),ink,true);
    for(let i=0;i<20;i++) {
        const x=random(200,1400),y=random(160,1040),r=random(28,110),c=pick([0,1,2,ink,4]),v=(i+1)/20;
        if(i%3===0) tri(x,y,r,random(0,TAU),c,false,v);
        else if(i%3===1) rect(x,y,r,r*random(1,3),random(0,Math.PI),c,v);
        else circle(x,y,r,c,true,4,v);
    }
    for(let i=0;i<18;i++) line(random(120,1480),random(100,1100),random(120,1480),random(100,1100),ink,random(2,11),(i+1)/18);
}
function visible(s) {return !s.removed && s.threshold<=density/10+1e-8;}
function luminance(hex) {
    const parts=hex.slice(1).match(/.{2}/g).map(x=>parseInt(x,16)/255);
    return parts.map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
}
function resolvedColor(s) {
    if(s.customColor) return s.customColor;
    const colors=palettes[palette==="original"?selectedMood:palette];
    let c=s.colour===ink?"#171717":colors[s.colour%colors.length];
    // Preserve structural legibility on very dark backgrounds.
    if(luminance(background)<.08 && luminance(c)<.12) c="#f3ebdd";
    return c;
}
function pose(s) {
    // Smooth, bounded reaction to measured bass/mids/highs. No change to editable geometry.
    const active=$("sound-motion").checked && !drag && s.id!==selectedId;
    const strength=selectedMood==="CALM"?.055:selectedMood==="CHAOS"?.16:.11;
    const b=active?bands[(s.type==="Line"||s.type==="Arc")?2:s.id%3]:0;
    const pulse=1+b*strength;
    return {x:s.x+s.dx,y:s.y+s.dy,angle:s.angle+s.turn+(selectedMood==="CHAOS"?b*.045*Math.sin(s.id):0),
        scale:s.scale*(s.type==="Line"?1:shapeSize)*pulse, weight:s.weight*lineWeight*(1+b*.5)};
}
function paint(g,showSelection=true) {
    if(!selectedMood) return;
    g.setTransform(1,0,0,1,0,0);
    g.fillStyle=background;g.fillRect(0,0,W,H);
    g.save();g.translate(W/2,H/2);g.rotate(rotation);g.translate(-W/2,-H/2);
    for(const s of shapes) if(visible(s)) {
        const t=pose(s);
        g.save();g.translate(t.x,t.y);g.rotate(t.angle);g.scale(t.scale,t.scale);
        g.lineWidth=t.weight/t.scale;g.lineCap="round";g.lineJoin="round";
        g.fillStyle=g.strokeStyle=resolvedColor(s);
        if(s.outline) g.stroke(s.path); else g.fill(s.path);
        if(showSelection && s.id===selectedId) {
            g.setLineDash([9/t.scale,7/t.scale]);
            g.strokeStyle="#ffffff";g.lineWidth=7/t.scale;g.stroke(s.path);
            g.strokeStyle="#2450a8";g.lineWidth=3/t.scale;g.stroke(s.path);
        }
        g.restore();
    }
    g.restore();
}
function renderArtwork() {paint(ctx);}
function getShape() {return shapes.find(s=>s.id===selectedId && visible(s))||null;}
function syncSelection() {
    const s=getShape();
    if(!s) selectedId=null;
    $("shape-select").value=s?String(s.id):"";
    $("shape-controls").disabled=!s;
    if(s) {
        $("object-color").value=resolvedColor(s);
        $("object-size").value=Math.round(s.scale*100);
        $("object-size-value").textContent=Math.round(s.scale*100)+"%";
        const deg=Math.round(s.turn*180/Math.PI);
        $("object-rotation").value=deg;
        $("object-rotation-value").textContent=deg+"°";
    }
    $("undo-delete").disabled=!deleted.length;
}
function refreshShapeList() {
    const select=$("shape-select");
    select.replaceChildren(new Option("None selected",""));
    shapes.filter(visible).forEach(s=>select.add(new Option(s.type+" "+s.id,String(s.id))));
    syncSelection();
}
function newComposition() {
    if(!selectedMood) return;
    drag=null;canvas.classList.remove("dragging");
    seed=Math.floor(Math.random()*4294967296);
    randomState=seed;shapes=[];deleted=[];selectedId=null;
    if(selectedMood==="ENERGY") drawEnergy();
    if(selectedMood==="CALM") drawCalm();
    if(selectedMood==="CHAOS") drawChaos();
    $("artwork-number").textContent="COMPOSITION N. "+String(++compositionNumber).padStart(3,"0");
    refreshShapeList();renderArtwork();
}
function updateEditor() {
    density=Number($("density").value);
    shapeSize=.5+Number($("shape-size").value)*.1;
    lineWeight=Number($("line-weight").value)/5;
    rotation=Number($("rotation").value)*Math.PI/180;
    palette=$("palette").value;background=$("background-color").value;
    $("density-value").textContent=density;
    $("size-value").textContent=$("shape-size").value;
    $("weight-value").textContent=$("line-weight").value;
    $("rotation-value").textContent=$("rotation").value+"°";
    refreshShapeList();renderArtwork();
}
["density","shape-size","line-weight","rotation","palette","background-color"].forEach(id=>$(id).addEventListener("input",updateEditor));
$("reset-editor").addEventListener("click",()=>{
    for(const id of ["density","shape-size","line-weight"]) $(id).value=5;
    $("rotation").value=0;$("palette").value="original";$("background-color").value="#f3ebdd";
    shapes.forEach(resetShape);shapes.forEach(s=>s.removed=false);deleted=[];selectedId=null;
    updateEditor();
});
function resetShape(s) {s.dx=0;s.dy=0;s.scale=1;s.turn=0;s.customColor=null;}
$("shape-select").addEventListener("change",()=>{selectedId=Number($("shape-select").value)||null;syncSelection();renderArtwork();});
$("object-color").addEventListener("input",()=>{const s=getShape();if(s){s.customColor=$("object-color").value;renderArtwork();}});
$("object-size").addEventListener("input",()=>{const s=getShape();if(s){s.scale=Number($("object-size").value)/100;syncSelection();renderArtwork();}});
$("object-rotation").addEventListener("input",()=>{const s=getShape();if(s){s.turn=Number($("object-rotation").value)*Math.PI/180;syncSelection();renderArtwork();}});
$("reset-shape").addEventListener("click",()=>{const s=getShape();if(s){resetShape(s);syncSelection();renderArtwork();}});
$("delete-shape").addEventListener("click",()=>{const s=getShape();if(s){s.removed=true;deleted.push(s.id);selectedId=null;refreshShapeList();renderArtwork();}});
$("undo-delete").addEventListener("click",()=>{const id=deleted.pop();const s=shapes.find(s=>s.id===id);if(s){s.removed=false;selectedId=id;refreshShapeList();renderArtwork();}});

// Pointer coordinates are converted to the artwork's underlying coordinate system.
function worldPoint(e) {
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*W/r.width-W/2,y=(e.clientY-r.top)*H/r.height-H/2;
    const c=Math.cos(rotation),s=Math.sin(rotation);
    return {x:W/2+x*c+y*s,y:H/2-x*s+y*c};
}
function hit(point) {
    for(let i=shapes.length-1;i>=0;i--) {
        const s=shapes[i];if(!visible(s))continue;
        const t=pose(s),dx=point.x-t.x,dy=point.y-t.y,c=Math.cos(t.angle),sin=Math.sin(t.angle);
        const x=(dx*c+dy*sin)/t.scale,y=(-dx*sin+dy*c)/t.scale;
        ctx.save();ctx.setTransform(1,0,0,1,0,0);
        ctx.lineWidth=Math.max(t.weight,22)/t.scale;ctx.lineCap="round";ctx.lineJoin="round";
        const found=s.outline?ctx.isPointInStroke(s.path,x,y):ctx.isPointInPath(s.path,x,y);
        ctx.restore();
        if(found)return s;
    }
    return null;
}
canvas.addEventListener("pointerdown",e=>{
    if(!selectedMood||e.button!==0) return;
    const p=worldPoint(e),s=hit(p);
    selectedId=s?s.id:null;
    syncSelection();
    if(s){drag={id:s.id,pointer:e.pointerId,x:p.x,y:p.y,dx:s.dx,dy:s.dy};canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging");}
    renderArtwork();
});
canvas.addEventListener("pointermove",e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const s=getShape();if(!s)return;
    const p=worldPoint(e);s.dx=drag.dx+p.x-drag.x;s.dy=drag.dy+p.y-drag.y;renderArtwork();
});
function endDrag(){drag=null;canvas.classList.remove("dragging");renderArtwork();}
canvas.addEventListener("pointerup",endDrag);
canvas.addEventListener("pointercancel",endDrag);
canvas.addEventListener("lostpointercapture",endDrag);
$("generate-new").addEventListener("click",newComposition);
$("download-art").addEventListener("click",()=>{
    if(!selectedMood)return;
    // Export the current visual state at full resolution, without the selection outline.
    const out=document.createElement("canvas");out.width=W;out.height=H;
    paint(out.getContext("2d"),false);
    const name="sound-of-shapes-"+selectedMood.toLowerCase()+"-"+compositionNumber+".png";
    out.toBlob(blob=>{
        if(!blob)return;
        const url=URL.createObjectURL(blob),link=document.createElement("a");
        link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),2000);
    },"image/png");
});

// Music: play the user's own MP3s from music1, and analyse their signal.
const soundTracks = {
    ENERGY:{file:"music1/energy.mp3",color:"#e74732",description:"DYNAMIC SOUND EXPERIENCE"},
    CALM:{file:"music1/calm.mp3",color:"#91aecb",description:"IMMERSIVE SOUND EXPERIENCE"},
    CHAOS:{file:"music1/chaos.mp3",color:"#e7bb30",description:"EXPERIMENTAL SOUND EXPERIENCE"}
};
const music=new Audio();music.loop=true;music.preload="metadata";
const volumeControl=$("sound-volume"),player=$("sound-player"),wave=[...document.querySelectorAll(".sound-wave span")];
music.volume=Number(volumeControl.value)/100;
let currentTrack=null,audioContext=null,analyser=null,frequencyData=null,raf=0,analysisError=false;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
if(reduceMotion.matches)$("sound-motion").checked=false;
function updateSoundInterface() {
    if(!selectedMood)return;
    const track=soundTracks[selectedMood],playing=!music.paused&&!music.ended;
    $("sound-name").textContent=selectedMood;
    $("sound-bpm").textContent="SOUNDTRACK / 0"+(Object.keys(soundTracks).indexOf(selectedMood)+1);
    player.style.setProperty("--sound-accent",track.color);
    player.classList.toggle("playing",playing);
    $("play-symbol").textContent=playing?"Ⅱ":"▶";
    $("play-sound").setAttribute("aria-pressed",String(playing));
    $("play-sound").setAttribute("aria-label",playing?"Pause music":"Play music");
    $("sound-status").textContent=(playing?"PLAYING — ":"READY — ")+track.description;
}
function ensureAudioGraph() {
    if(!audioContext&&!analysisError) {
        try {
            const AudioClass=window.AudioContext||window.webkitAudioContext;
            if(!AudioClass)throw new Error("Audio analysis unsupported");
            audioContext=new AudioClass();
            analyser=audioContext.createAnalyser();
            analyser.fftSize=1024;analyser.smoothingTimeConstant=.72;
            const source=audioContext.createMediaElementSource(music);
            source.connect(analyser);analyser.connect(audioContext.destination);
            frequencyData=new Uint8Array(analyser.frequencyBinCount);
            document.querySelector(".sound-wave").classList.add("live");
        } catch(e) {analysisError=true;console.warn("Audio analysis unavailable",e);}
    }
    if(audioContext&&audioContext.state==="suspended") audioContext.resume().catch(e=>console.warn(e));
}
function averageBand(lo,hi) {
    const hz=audioContext.sampleRate/analyser.fftSize;
    const start=Math.max(1,Math.floor(lo/hz)),end=Math.min(frequencyData.length-1,Math.max(start,Math.ceil(hi/hz)));
    let sum=0;for(let i=start;i<=end;i++) sum+=frequencyData[i];
    return sum/(end-start+1)/255;
}
function animateAudio(now) {
    if(music.paused){raf=0;return;}
    if(analyser && frequencyData && now-lastFrame>=30) {
        lastFrame=now;analyser.getByteFrequencyData(frequencyData);
        const values=[averageBand(45,250),averageBand(250,2200),averageBand(2200,8000)];
        bands=bands.map((v,i)=>v*.65+values[i]*.35);
        if(!reduceMotion.matches) wave.forEach((bar,i)=>{
            const lo=55*Math.pow(1.48,i),hi=55*Math.pow(1.48,i+1);
            bar.style.transform="scaleY("+(.18+.82*averageBand(lo,hi))+")";
        });
        if($("sound-motion").checked&&!drag)renderArtwork();
    }
    raf=requestAnimationFrame(animateAudio);
}
function startAnimation(){if(!raf)raf=requestAnimationFrame(animateAudio);}
function stopAnimation(){if(raf)cancelAnimationFrame(raf);raf=0;bands=[0,0,0];wave.forEach(bar=>bar.style.removeProperty("transform"));renderArtwork();}
async function startMusic() {
    if(!selectedMood)return;
    try {
        ensureAudioGraph();
        await music.play();
        updateSoundInterface();
    } catch(e) {
        if(e.name==="AbortError")return;
        console.error(e);$("sound-status").textContent="AUDIO UNAVAILABLE — CHECK MP3";
    }
}
function changeTrack() {
    if(!selectedMood||currentTrack===selectedMood)return;
    const wasPlaying=!music.paused;music.pause();stopAnimation();
    currentTrack=selectedMood;music.src=soundTracks[selectedMood].file;music.load();
    updateSoundInterface();if(wasPlaying)startMusic();
}
$("play-sound").addEventListener("click",()=>{if(currentTrack!==selectedMood)changeTrack();if(music.paused)startMusic();else music.pause();});
volumeControl.addEventListener("input",()=>{music.volume=Number(volumeControl.value)/100;$("volume-value").textContent=volumeControl.value+"%";});
$("sound-motion").addEventListener("change",renderArtwork);
music.addEventListener("playing",()=>{updateSoundInterface();startAnimation();});
music.addEventListener("pause",()=>{updateSoundInterface();stopAnimation();});
music.addEventListener("error",()=>{stopAnimation();updateSoundInterface();$("sound-status").textContent="CHECK AUDIO FILE";});

moodButtons.forEach(button=>{
    button.setAttribute("aria-pressed","false");
    button.addEventListener("click",()=>{
        moodButtons.forEach(b=>{b.classList.toggle("active",b===button);b.setAttribute("aria-pressed",String(b===button));});
        selectedMood=button.dataset.mood;
        $("selection").textContent="YOUR SELECTED EMOTION: "+selectedMood;
        $("current-mood").textContent=selectedMood;
        $("current-mood").style.color=selectedMood==="CHAOS"?"#9b7000":soundTracks[selectedMood].color;
        $("generator").hidden=false;
        newComposition();changeTrack();
        $("generator").scrollIntoView({behavior:reduceMotion.matches?"auto":"smooth",block:"start"});
    });
});
updateEditor();
