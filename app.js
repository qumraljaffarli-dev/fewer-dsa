const $ = id => document.getElementById(id);
const pages = [...document.querySelectorAll('section')];
const nav = document.querySelector('nav');
let timer, page = 0;
function button(parent, label, action) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = action;
  parent.append(b);
  return b;
}
'Home Idea Pair Window Strings Code Comparison Uses Quiz Sources'.split(' ').forEach((name,i)=>button(nav,name,()=>show(i)));
function show(i){
  clearInterval(timer); document.querySelectorAll('.controls button:first-of-type').forEach(b=>b.textContent='Start'); page = i; if(!i&&document.querySelector('.lane'))race(paths[0].length);
  pages.forEach((s,j)=>{
    s.classList.toggle('active', j===i);
    nav.children[j].classList.toggle('active', j===i);
  });
  nav.scrollLeft = nav.children[i].offsetLeft - nav.clientWidth/2;
  $('count').textContent = (i+1)+' / 10';
  document.querySelector('progress').value=i+1;
  $('back').disabled=!i;
  $('next').textContent=i===9?'Restart ↻':'Next →';
  window.scrollTo(0,0);
}
$('next').onclick=()=>show((page+1)%10);
$('back').onclick=()=>show(page-1);
show(0);

const prices=[2,4,5,7,9,12,16], sales=[4,2,7,1,8,3,5];
function diagram(a,l,r,range=false){
  return '<div class="row">'+a.map((v,i)=>{
    const inside=i>=l && i<=r;
    const color=range && inside?'w':i===l?'l':i===r?'r':'';
    const label=l===r && i===l?'L/R':i===l?'L ↑':i===r?'R ↑':'&nbsp;';
    return '<div class="cell '+(inside?'':'dim')+'">'+i+'<b class="'+color+'">'+v+'</b>'+label+'</div>';
  }).join('')+'</div>';
}
$('brand').onclick=()=>show(0);
$('theme').onclick=()=>{
  $('theme').textContent=document.body.classList.toggle('dark')?'☀':'☾';
};
function motion(off){
  document.body.classList.toggle('still',off);
  $('motion').textContent=off?'Motion off':'Motion on';
}
motion(matchMedia('(prefers-reduced-motion: reduce)').matches);
$('motion').onclick=()=>motion(!document.body.classList.contains('still'));

// Both searches can record the pairs they visit or run without drawing.
function scan(a,t,fast,trace){
  if(!fast){
    for(let l=0;l<a.length;l++){
      for(let r=l+1;r<a.length;r++){
        if(trace) trace.push([l,r]);
        if(a[l]+a[r]===t) return true;
      }
    }
    return false;
  }
  let l=0,r=a.length-1;
  while(l<r){
    if(trace) trace.push([l,r]);
    const sum=a[l]+a[r];
    if(sum===t) return true;
    if(sum<t) l++; else r--;
  }
  return false;
}
const paths=[[],[]];
paths.forEach((path,i)=>scan(prices,16,i,path));
function race(step){
  $('race').innerHTML=paths.map((path,j)=>{
    const seen=path.slice(0,step), [l,r]=seen.at(-1);
    const done=step>=path.length;
    return '<div class="lane"><div><b>'+['All pairs','Two pointers'][j]+'</b><small>'+['O(n²)','O(n)'][j]+'</small></div><div class="tiles">'+prices.map((v,i)=>{
      const state=i===l||i===r?(done?'hit':'current'):seen.some(p=>p.includes(i))?'seen':'';
      return '<b class="'+state+'">'+v+'</b>';
    }).join('')+'</div><b class="'+(done?'good':'')+'">'+seen.length+' check'+(seen.length===1?'':'s')+'</b></div>';
  }).join('');
  const done=step>=paths[0].length;
  $('answer').textContent=done?'✓  4 + 12 = 16':'Comparing pairs…';
  $('difference').textContent=done?(paths[0].length-paths[1].length)+' fewer checks · '+Math.round(100*(1-paths[1].length/paths[0].length))+'% saved':'';
}
race(paths[0].length);
$('replay').onclick=()=>{
  clearInterval(timer);
  let i=1;
  race(i);
  timer=setInterval(()=>{race(++i);if(i===paths[0].length) clearInterval(timer)},500);
};
$('explore').onclick=()=>show(2);
$('idea').innerHTML=diagram(prices,0,5);
function play(id,frames){
  let i=0;
  const box=$(id);
  box.innerHTML='<div aria-live="polite"></div><div class="controls"><span></span><select aria-label="Playback speed"><option value="1000">0.5×</option><option value="500" selected>1×</option><option value="250">2×</option></select></div>';
  const bar=box.lastChild;
  function stop(){clearInterval(timer);run.textContent='Start'}
  function draw(){
    box.firstChild.innerHTML=frames[i];
    bar.firstChild.textContent='Step '+(i+1)+' / '+frames.length;
    back.disabled=!i;
    next.disabled=i===frames.length-1;
    if(next.disabled) stop();
  }
  const run=button(bar,'Start',()=>{
    if(run.textContent==='Pause') return stop();
    if(i===frames.length-1) i=0;
    draw();
    if(next.disabled)return;
    run.textContent='Pause';
    timer=setInterval(()=>{i++;draw()},bar.querySelector('select').value);
  });
  bar.querySelector('select').onchange=()=>{if(run.textContent==='Pause'){stop();run.click()}};
  button(bar,'Reset',()=>{stop();i=0;draw()});
  const back=button(bar,'← Back',()=>{stop();i--;draw()});
  const next=button(bar,'Step →',()=>{stop();i++;draw()});
  draw();
}
function search(){
  clearInterval(timer);
  $('metrics').innerHTML='';
  const values=$('data').value.split(',').map(x=>x.trim());
  const a=values.map(Number);
  if(a.length<5||a.length>10||values.some((x,i)=>!/^\d{1,2}$/.test(x)||a[i]<a[i-1])||!$('target').validity.valid){
    $('pair').textContent='Enter 5–10 sorted whole prices (0–99), separated by commas, and a whole target from 0 to 198.';
    return;
  }
  $('size').value=a.length;
  const t=Number($('target').value),fast=[],slow=[];
  const found=scan(a,t,true,fast);
  scan(a,t,false,slow);
  const frames=fast.map(([l,r])=>{
    const sum=a[l]+a[r];
    const message=sum===t?'Match found. Stop.':sum<t?'Too small. Move L right.':'Too large. Move R left.';
    return diagram(a,l,r)+'<strong>'+a[l]+' + '+a[r]+' = '+sum+'</strong> · '+message;
  });
  if(!found){
    let [l,r]=fast.at(-1);
    const end=a[l]+a[r]<t?r:l;
    frames.push(diagram(a,end,end)+'No pair. The pointers met. One book cannot count twice.');
  }
  play('pair',frames);
  const diff=slow.length-fast.length;
  $('metrics').innerHTML='<b>All pairs · '+slow.length+' &nbsp; / &nbsp; Two pointers · '+fast.length+'</b> &nbsp; '+(diff===0?'Equal checks':(100*Math.abs(diff)/slow.length).toFixed(1)+'% '+(diff>0?'fewer':'more')+' checks with two pointers')+' &nbsp; <button>Measure time</button><p></p>';
  $('metrics').querySelector('button').onclick=()=>{
    const times=[false,true].map(mode=>{
      let hits=0;
      const start=performance.now();
      for(let i=0;i<100000;i++) hits+=Number(scan(a,t,mode));
      if(hits!==Number(found)*100000) throw Error('Search mismatch');
      return (performance.now()-start).toFixed(2);
    });
    $('metrics').lastChild.textContent='100,000 searches in this browser · All pairs '+times[0]+' ms · Two pointers '+times[1]+' ms. Timing varies. Both use O(1) extra space without animation history.';
  };
}
$('data').oninput=$('target').oninput=search;
$('random').onclick=$('size').onchange=()=>{
  const a=Array.from({length:Number($('size').value)},()=>Math.floor(Math.random()*50)).sort((x,y)=>x-y);
  $('data').value=a.join(', ');
  $('target').value=a[1]+a.at(-2);
  search();
};
search();
sales.forEach((_,i)=>$('width').add(new Option(i+1,i+1)));
$('width').value=3;
function slide(){
  clearInterval(timer);
  const k=Number($('width').value),frames=[];
  let sum=sales.slice(0,k).reduce((x,y)=>x+y),best=sum;
  for(let r=k-1;r<sales.length;r++){
    const l=r-k+1;
    let line=l?'':sales.slice(0,k).join(' + ');
    if(l>0){
      line=sum+' − '+sales[l-1]+' + '+sales[r];
      sum=sum-sales[l-1]+sales[r];
      best=Math.max(best,sum);
    }
    frames.push(diagram(sales,l,r,true)+line+' = '+sum+' · <strong>Best so far: '+best+'</strong>');
  }
  play('windowLab',frames);
}
$('scale').oninput=()=>{
  const n=Number($('scale').value);
  $('n').textContent=n;
  $('bars').innerHTML=['All pairs · '+n*(n-1)/2,'Two pointers · '+(n-1)].map((s,i)=>'<p>'+s+'</p><div style="height:12px;border-radius:6px;background:'+(i?'#00b99a':'#5146e5')+';width:'+(i?200/n:100)+'%"></div>').join('');
};
$('scale').oninput();
$('width').onchange=slide;
slide();
const letters=[...'ABCBD'];
play('letters',[[0,0,'Start with A. Best length: 1.'],[0,1,'Add B. Best: 2.'],[0,2,'Add C. Best: 3.'],[0,3,'A second B enters. This window is invalid.'],[1,3,'Remove A. B still repeats.'],[2,3,'Remove the first B. CB is valid.'],[2,4,'Add D. CBD ties ABC. Best length: 3.']].map(([l,r,msg])=>diagram(letters,l,r,true)+msg));
const examples=["def pair(a, target):\n    # Input must be sorted from low to high.\n    left, right = 0, len(a) - 1\n    while left < right:\n        total = a[left] + a[right]\n        if total == target:\n            return a[left], a[right]\n        if total < target:\n            left += 1  # Even the largest partner was too small.\n        else:\n            right -= 1  # Even the smallest partner was too large.\n    return None  # No two distinct positions remain.\n\nprint(pair([2, 4, 5, 7, 9, 12, 16], 14))", "def best_sum(a, k):\n    # Find the largest sum of k consecutive values.\n    if not 1 <= k <= len(a):\n        raise ValueError(\"Invalid window size\")\n    total = 0\n    for i in range(k):\n        total += a[i]\n    best = total  # The first window may be negative.\n    for i in range(k, len(a)):\n        total = total - a[i - k] + a[i]\n        best = max(best, total)\n    return best\n\nprint(best_sum([4, 2, 7, 1, 8, 3, 5], 3))"];
// Keep one draft and result for each exercise.
const editor = $('editor');
const drafts = ['', ''];
const results = ['', ''];
let selected = 0;
const tasks = [
  'Find two prices that add up to ₼14.',
  'Find the highest total for three days in a row.'
];

function example(i) {
  selected = i;
  $('first').classList.toggle('active', i === 0);
  $('second').classList.toggle('active', i === 1);
  $('task').textContent = tasks[i];
  editor.value = drafts[i];
  $('output').textContent = results[i];
  $('reference').open = false;
  $('code').textContent = examples[i];
}
$('first').onclick = () => example(0);
$('second').onclick = () => example(1);
editor.oninput = () => {
  drafts[selected] = editor.value;
  results[selected] = $('output').textContent = '';
};
function indent(text, start = editor.selectionStart) {
  editor.setRangeText(text, start, editor.selectionEnd, 'end');
  editor.oninput();
}
editor.onkeydown = e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    $('run').click();
  } else if (e.key === 'Tab' && !e.shiftKey) {
    e.preventDefault();
    indent('    ');
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const line = editor.value.slice(0, editor.selectionStart).split('\n').pop();
    indent('\n' + line.match(/^ */)[0] + (line.trimEnd().endsWith(':') ? '    ' : ''));
  } else if (e.key === 'Backspace' && editor.selectionStart === editor.selectionEnd) {
    const line = editor.value.slice(0, editor.selectionStart).split('\n').pop();
    if (/^ {4,}$/.test(line)) {
      e.preventDefault();
      indent('', editor.selectionStart - 4);
    }
  }
};
$('clear').onclick = () => {
  editor.value = '';
  editor.oninput();
  editor.focus();
};

// Run Python in a separate worker so a loop cannot freeze the page.
function pythonWorker() {
  self.onmessage = async event => {
    let output = '';
    Sk.configure({
      __future__: Sk.python3,
      read: path => Sk.builtinFiles.files[path],
      output: text => {
        if (output.length + text.length > 8000) throw Error('Output limit reached.');
        output += text;
      }
    });
    try {
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, event.data, true));
      self.postMessage(output || 'No output. Use print() to display a result.');
    } catch (error) {
      self.postMessage(output + String(error));
    }
  };
}
$('run').onclick = () => {
  const i = selected, source = editor.value;
  if (!source.trim()) {
    $('output').textContent = 'Write some Python first.';
    editor.focus();
    return;
  }
  let worker, url, timeout;
  function finish(message) {
    clearTimeout(timeout);
    if (worker) worker.terminate();
    if (url) URL.revokeObjectURL(url);
    $('run').disabled = false;
    if (drafts[i] === source) results[i] = message;
    $('output').textContent = results[selected];
  }
  try {
    $('run').disabled = true;
    $('output').textContent = 'Running…';
    const script = pythonRuntime + '\n;(' + pythonWorker.toString() + ')();';
    url = URL.createObjectURL(new Blob([script], {type:'text/javascript'}));
    worker = new Worker(url);
    worker.onmessage = event => finish(event.data);
    worker.onerror = e => finish(e.message+' '+e.lineno);
    timeout = setTimeout(() => finish('Stopped after 4 seconds. Check your loop.'), 4000);
    worker.postMessage(source);
  } catch (error) { finish(String(error)); }
};
example(0);
const questions=[
 ['The sorted pair sum is too small. What moves?',['R left','L right','Both'],1,'The left price already failed with its largest partner.'],
 ['Why use left < right?',['Avoid reusing an item','Skip equal values'],0,'Two equal prices are fine at different indices.'],
 ['A window totals 13. Remove 4 and add 1. New total?',['18','16','10'],2,'13 − 4 + 1 = 10.'],
 ['At most how many pair sums for 7 sorted prices?',['21','6','7'],1,'The gap starts at six and shrinks after every miss.'],
 ['Which is a valid window with no repeated letters?',['BCB','CBD'],1,'CBD has three different letters.']
];
const score=document.createElement('strong'), correct=new Set();
$('quiz').append(score);
function refresh(){score.textContent=correct.size+' / 5 correct';}
refresh();
questions.forEach(([q,answers,key,why],i)=>{
  const item=document.createElement('article'), note=document.createElement('div');
  item.innerHTML='<p>'+(i+1)+'. '+q+'</p>';
  note.setAttribute('aria-live','polite');
  answers.forEach((answer,j)=>button(item,answer,()=>{
    item.querySelectorAll('button').forEach((b,n)=>b.classList.toggle('active',n===j));
    if(j===key) correct.add(i); else correct.delete(i);
    note.textContent=(j===key?'✓ Correct. ':'Try again. ')+why;
    refresh();
  }));
  item.append(note);
  $('quiz').append(item);
});
