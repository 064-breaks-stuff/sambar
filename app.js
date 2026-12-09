(function(){
'use strict';
var STEP_MS=3000, NS='http://www.w3.org/2000/svg', HW=120, HH=90;
var KIND={globe:'system',db:'system',flow:'system',cal:'system',clock:'system',user:'person',users:'person',chat:'message',mail:'message',bell:'message',form:'message',alert:'message',shield:'control',check:'control',search:'control'};
var $=function(id){return document.getElementById(id);};
var stage=$('stage'), hub=$('hub'), jr=$('journey'), svg=$('diagram');
var mode='hub', run=null, rafId=0;

function fit(){
  var s=Math.min(window.innerWidth/1920, window.innerHeight/1080);
  stage.style.transform='scale('+s+')';
  stage.style.left=((window.innerWidth-1920*s)/2)+'px';
  stage.style.top=((window.innerHeight-1080*s)/2)+'px';
}
window.addEventListener('resize',fit); fit();

function el(name,attrs,parent){
  var e=document.createElementNS(NS,name);
  for(var k in attrs){e.setAttribute(k,attrs[k]);}
  if(parent){parent.appendChild(e);}
  return e;
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function ease(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;}
function anchor(c,to){
  var dx=to.x-c.x, dy=to.y-c.y;
  var tx=dx?(HW+8)/Math.abs(dx):Infinity, ty=dy?(HH+8)/Math.abs(dy):Infinity;
  var t=Math.min(tx,ty);
  return {x:c.x+dx*t,y:c.y+dy*t};
}
function wrapSub(s){
  if(s.length<=21){return [s];}
  var mid=s.length/2, best=-1, bd=1e9;
  for(var i=0;i<s.length;i++){
    if(s.charAt(i)===' '){var dd=Math.abs(i-mid); if(dd<bd){bd=dd;best=i;}}
  }
  if(best<0){return [s];}
  return [s.slice(0,best), s.slice(best+1)];
}

function buildHub(){
  var box=$('cards'); box.innerHTML='';
  WORKFLOWS.forEach(function(w,i){
    var d=document.createElement('div'); d.className='card';
    d.style.setProperty('--acc',w.accent); d.style.setProperty('--acc2',w.accent2); d.style.setProperty('--soft',w.soft);
    d.innerHTML='<div class="top"><span class="num">Workflow '+(i+1)+'</span>'+
      '<span class="ico"><svg viewBox="0 0 24 24">'+ICONS[w.icon]+'</svg></span></div>'+
      '<h3>'+w.title+'</h3><p>'+w.purpose+'</p>'+
      '<div class="meta">'+w.steps.length+' steps &middot; about '+(w.steps.length*STEP_MS/1000)+' seconds</div>'+
      '<button type="button">Start journey</button>';
    d.querySelector('button').addEventListener('click',function(){startJourney(i);});
    box.appendChild(d);
  });
}

function startJourney(wi){
  var w=WORKFLOWS[wi];
  cancelAnimationFrame(rafId);
  if(document.activeElement&&document.activeElement.blur){document.activeElement.blur();}
  hub.hidden=true; jr.hidden=false;
  stage.classList.remove('paused'); $('paused').hidden=true; $('pauselabel').textContent='Pause';
  jr.style.setProperty('--acc',w.accent); jr.style.setProperty('--acc2',w.accent2); jr.style.setProperty('--soft',w.soft);
  $('backbtn').hidden=true; $('keys').hidden=false;
  svg.removeAttribute('class');
  svg.innerHTML='';
  run={w:w,wi:wi,i:-1,t:0,paused:false,last:performance.now(),nodes:{},edges:[],vis:[]};
  $('jnum').textContent='Workflow '+(wi+1);
  $('jtitle').textContent=w.title;

  var gE=el('g',{},svg), gN=el('g',{},svg), gD=el('g',{},svg);

  Object.keys(w.nodes).forEach(function(id){
    var n=w.nodes[id];
    var g=el('g',{transform:'translate('+n.x+' '+n.y+')'},gN);
    g.setAttribute('class','node k-'+KIND[n.icon]);
    var c=el('g',{},g); c.setAttribute('class','card2');
    var ring=el('rect',{x:-HW,y:-HH,width:2*HW,height:2*HH,rx:24},c); ring.setAttribute('class','ring');
    var box=el('rect',{x:-HW,y:-HH,width:2*HW,height:2*HH,rx:24},c); box.setAttribute('class','box');
    var bd=el('circle',{cx:0,cy:-42,r:36},c); bd.setAttribute('class','badge');
    var ic=el('g',{transform:'translate(-31.2 -73.2) scale(2.6)'},c); ic.setAttribute('class','icon'); ic.innerHTML=ICONS[n.icon];
    var l1=el('text',{x:0,y:30},c); l1.setAttribute('class','lbl'); l1.textContent=n.label;
    var sl=wrapSub(n.sub);
    sl.forEach(function(line,li){
      var l2=el('text',{x:0,y:(sl.length===1?60:55)+li*24},c); l2.setAttribute('class','sublbl'); l2.textContent=line;
    });
    run.nodes[id]=g;
  });

  var seen={};
  w.steps.forEach(function(s,si){
    (s.edges||[]).forEach(function(e){seen[e[0]]=1;seen[e[1]]=1;});
    (s.focus||[]).forEach(function(f){seen[f]=1;});
    run.vis.push(JSON.parse(JSON.stringify(seen)));
    (s.edges||[]).forEach(function(e,k){
      var A=w.nodes[e[0]], B=w.nodes[e[1]], bend=e[2]||0;
      var mid={x:(A.x+B.x)/2,y:(A.y+B.y)/2+bend};
      var p0=anchor(A,bend?mid:B), p1=anchor(B,bend?mid:A);
      var d=bend?('M'+p0.x+' '+p0.y+' Q'+mid.x+' '+mid.y+' '+p1.x+' '+p1.y):('M'+p0.x+' '+p0.y+' L'+p1.x+' '+p1.y);
      var path=el('path',{d:d},gE); path.setAttribute('class','edge hid');
      var len=path.getTotalLength();
      path.style.strokeDasharray=len; path.style.strokeDashoffset=len;
      var pb=path.getPointAtLength(Math.max(len-4,0));
      var ang=Math.atan2(p1.y-pb.y,p1.x-pb.x)*180/Math.PI;
      var arrow=el('polygon',{points:'0,0 -24,-12 -24,12',transform:'translate('+p1.x+' '+p1.y+') rotate('+ang+')'},gE);
      arrow.setAttribute('class','arrow'); arrow.style.opacity=0;
      var dot=el('circle',{r:11,cx:p0.x,cy:p0.y},gD); dot.setAttribute('class','dot'); dot.style.opacity=0;
      run.edges.push({si:si,k:k,path:path,len:len,arrow:arrow,dot:dot,from:e[0],to:e[1],hit:false});
    });
  });

  var pips=$('pips'); pips.innerHTML='';
  w.steps.forEach(function(){pips.appendChild(document.createElement('i'));});

  mode='journey';
  enterStep(0);
  run.last=performance.now();
  rafId=requestAnimationFrame(loop);
}

function enterStep(i){
  var w=run.w, s=w.steps[i];
  run.i=i; run.t=0;
  $('cstep').textContent='Step '+(i+1)+' of '+w.steps.length;
  $('ctitle').textContent=s.t;
  $('ctext').textContent=s.d;
  var cap=$('caption'); cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap');
  var pi=$('pips').children;
  for(var p=0;p<pi.length;p++){pi[p].className=(p<=i)?'on':'';}
  Object.keys(run.nodes).forEach(function(id){
    var g=run.nodes[id];
    g.classList.toggle('vis',!!run.vis[i][id]);
    g.classList.remove('hit'); g.classList.remove('active');
  });
  run.edges.forEach(function(e){
    e.hit=false; e.dot.style.opacity=0;
    if(e.si<i){
      e.path.setAttribute('class','edge'); e.path.style.strokeDashoffset=0;
      e.arrow.setAttribute('class','arrow'); e.arrow.style.opacity=1;
    } else if(e.si===i){
      e.path.setAttribute('class','edge cur'); e.path.style.strokeDashoffset=e.len;
      e.arrow.setAttribute('class','arrow cur'); e.arrow.style.opacity=0;
    } else {
      e.path.setAttribute('class','edge hid'); e.path.style.strokeDashoffset=e.len;
      e.arrow.style.opacity=0;
    }
  });
  render();
}

function render(){
  var w=run.w, i=run.i, s=w.steps[i], t=run.t;
  var active={};
  (s.focus||[]).forEach(function(f){active[f]=1;});
  run.edges.forEach(function(e){
    if(e.si!==i){return;}
    var p=clamp((t-300-e.k*700)/600,0,1), ep=ease(p);
    e.path.style.strokeDashoffset=e.len*(1-ep);
    if(p>0&&p<1){
      var pt=e.path.getPointAtLength(e.len*ep);
      e.dot.setAttribute('cx',pt.x); e.dot.setAttribute('cy',pt.y); e.dot.style.opacity=1;
    } else {e.dot.style.opacity=0;}
    e.arrow.style.opacity=(p>=1)?1:0;
    if(p>0){active[e.from]=1;}
    if(p>=1){
      active[e.to]=1;
      if(!e.hit){
        e.hit=true;
        var g=run.nodes[e.to]; g.classList.remove('hit'); void g.getBoundingClientRect(); g.classList.add('hit');
      }
    }
  });
  Object.keys(run.nodes).forEach(function(id){run.nodes[id].classList.toggle('active',!!active[id]);});
  var total=w.steps.length*STEP_MS;
  $('barfill').style.width=(clamp((i*STEP_MS+t)/total,0,1)*100)+'%';
}

function loop(now){
  if(mode!=='journey'){return;}
  var dt=Math.min(now-run.last,100); run.last=now;
  if(!run.paused){
    run.t+=dt;
    if(run.t>=STEP_MS){
      if(run.i<run.w.steps.length-1){enterStep(run.i+1);}
      else{finish();return;}
    } else {render();}
  }
  rafId=requestAnimationFrame(loop);
}

function togglePause(){
  if(mode!=='journey'){return;}
  run.paused=!run.paused;
  run.last=performance.now();
  stage.classList.toggle('paused',run.paused);
  $('paused').hidden=!run.paused;
  $('pauselabel').textContent=run.paused?'Resume':'Pause';
}

function toHub(){
  cancelAnimationFrame(rafId);
  mode='hub'; run=null;
  stage.classList.remove('paused'); $('paused').hidden=true;
  $('backbtn').hidden=true; $('keys').hidden=false;
  svg.removeAttribute('class');
  svg.innerHTML='';
  jr.hidden=true; hub.hidden=false;
}
function finish(){
  cancelAnimationFrame(rafId);
  mode='done';
  stage.classList.remove('paused'); $('paused').hidden=true;
  Object.keys(run.nodes).forEach(function(id){
    var g=run.nodes[id];
    g.classList.add('vis'); g.classList.remove('hit'); g.classList.remove('active');
  });
  run.edges.forEach(function(e){
    e.path.setAttribute('class','edge'); e.path.style.strokeDashoffset=0;
    e.arrow.setAttribute('class','arrow'); e.arrow.style.opacity=1;
    e.dot.style.opacity=0;
  });
  svg.setAttribute('class','done');
  $('barfill').style.width='100%';
  var pi=$('pips').children;
  for(var p=0;p<pi.length;p++){pi[p].className='on';}
  $('cstep').textContent='All '+run.w.steps.length+' steps shown';
  $('ctitle').textContent='Workflow complete';
  $('ctext').textContent='';
  var cap=$('caption'); cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap');
  $('keys').hidden=true;
  $('backbtn').hidden=false;
}

document.addEventListener('keydown',function(e){
  var isSpace=(e.code==='Space'||e.key===' ');
  if(mode==='journey'){
    if(isSpace){e.preventDefault(); if(!e.repeat){togglePause();} }
    else if(e.key==='Escape'){e.preventDefault(); toHub();}
  } else if(mode==='done'){
    if(isSpace||e.key==='Escape'){e.preventDefault();}
  }
});
document.addEventListener('keyup',function(e){
  if(mode!=='hub'&&(e.code==='Space'||e.key===' ')){e.preventDefault();}
});
document.addEventListener('visibilitychange',function(){
  if(document.hidden&&mode==='journey'&&run&&!run.paused){togglePause();}
});
$('backbtn').addEventListener('click',toHub);

buildHub();
})();
