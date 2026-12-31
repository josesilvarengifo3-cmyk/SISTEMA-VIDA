const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const today=()=>new Date().toLocaleDateString('en-CA');
const dateText=d=>new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'});
const defaultState=()=>({workouts:[],meals:[],water:{},dailyChecks:{},focus:[],habits:[{id:'h1',name:'Leer o estudiar',done:[]},{id:'h2',name:'Mover el cuerpo',done:[]},{id:'h3',name:'Tomar pausas y descansar',done:[]}],profile:{name:'',notes:''}});
let state=loadState();
function loadState(){try{return {...defaultState(),...JSON.parse(localStorage.getItem('vida40')||'{}')}}catch{return defaultState()}}
function save(){localStorage.setItem('vida40',JSON.stringify(state));renderAll()}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function go(view){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'});if(view==='progreso')renderProgress()}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function isToday(x){return x.date===today()}
function renderHome(){
 const w=state.workouts.filter(isToday), meals=state.meals.filter(isToday), f=state.focus.filter(isToday), done=state.habits.filter(h=>h.done.includes(today())).length;
 $('#workoutCount').textContent=w.length;$('#waterCount').textContent=state.water[today()]||0;$('#focusCount').textContent=(f.reduce((a,x)=>a+x.minutes,0))+' min';$('#habitCount').textContent=done;
 $('#dailyHeadline').textContent=w.length||meals.length||f.length?'Ya estás construyendo constancia':'Un día para avanzar';
 $('#dailySummary').textContent=`${w.length} sesiones · ${meals.length} comidas registradas · ${done} hábitos completados`;
 $('#homeHabits').innerHTML=state.habits.map(h=>`<label class="habit-row ${h.done.includes(today())?'done':''}"><input type="checkbox" data-habit="${h.id}" ${h.done.includes(today())?'checked':''}><span>${esc(h.name)}</span></label>`).join('')||'<p class="empty-state">Añade hábitos en Enfoque.</p>';
 $$('#homeHabits input').forEach(x=>x.addEventListener('change',()=>toggleHabit(x.dataset.habit,x.checked)));
}
const homeExercises=[
 {name:'Marcha en el sitio',dose:'1–2 minutos',detail:'Ponte de pie con los pies separados al ancho de las caderas. Eleva un pie y luego el otro como si caminaras sin avanzar. Balancea los brazos con naturalidad, apoya suavemente cada pie y mantén el tronco erguido. Empieza lento y acelera solo si te sientes cómodo.',link:'https://www.youtube.com/results?search_query=marcha+en+el+sitio+ejercicio+tecnica'},
 {name:'Sentarse y levantarse de una silla',dose:'8–10 repeticiones',detail:'Usa una silla firme apoyada contra la pared. Siéntate cerca del borde, coloca los pies al ancho de las caderas y ligeramente detrás de las rodillas. Inclina un poco el tronco desde las caderas y levántate empujando el suelo con los pies. Vuelve a sentarte despacio, sin dejarte caer. Usa las manos como apoyo si lo necesitas.',link:'https://www.youtube.com/results?search_query=sentarse+y+levantarse+de+una+silla+ejercicio+tecnica'},
 {name:'Flexiones contra la pared',dose:'6–10 repeticiones',detail:'Colócate frente a una pared y apoya las palmas a la altura del pecho, un poco más abiertas que los hombros. Da uno o dos pasos hacia atrás. Mantén el cuerpo alineado, flexiona los codos acercando el pecho a la pared y luego empuja para volver. No arquees la espalda ni bloquees bruscamente los codos.',link:'https://www.youtube.com/results?search_query=flexiones+contra+la+pared+tecnica+correcta'},
 {name:'Puente de glúteos',dose:'8–12 repeticiones',detail:'Acuéstate boca arriba sobre una superficie cómoda, dobla las rodillas y apoya los pies separados al ancho de las caderas. Deja los brazos a los lados. Aprieta suavemente los glúteos y eleva la pelvis hasta formar una línea cómoda entre hombros, caderas y rodillas. Haz una pausa breve y baja lentamente. No arquees la zona lumbar.',link:'https://www.youtube.com/results?search_query=puente+de+gluteos+tecnica+correcta'},
 {name:'Bird-dog (brazo y pierna contrarios)',dose:'5–8 por lado',detail:'Colócate en cuatro apoyos, con manos debajo de hombros y rodillas debajo de caderas. Mantén la espalda estable y mira hacia el suelo. Extiende lentamente un brazo hacia delante y la pierna contraria hacia atrás, sin girar la pelvis ni elevar demasiado la pierna. Regresa al centro y alterna. Si cuesta, mueve solo un brazo o una pierna.',link:'https://www.youtube.com/results?search_query=bird+dog+ejercicio+tecnica+correcta'},
 {name:'Elevación de talones',dose:'10–12 repeticiones',detail:'Ponte de pie detrás de una silla firme y sujétala suavemente para mantener el equilibrio. Con los pies paralelos, eleva los talones despacio hasta quedar sobre la parte delantera de los pies. Mantén un instante y baja con control. Evita balancearte o rebotar.',link:'https://www.youtube.com/results?search_query=elevacion+de+talones+pantorrilla+tecnica'},
 {name:'Vuelta a la calma',dose:'2–3 minutos',detail:'Camina lentamente por la habitación hasta que la respiración vuelva a la normalidad. Afloja hombros y brazos y respira de forma tranquila. No te detengas de golpe si terminaste con el pulso acelerado.',link:'https://www.youtube.com/results?search_query=vuelta+a+la+calma+despues+del+ejercicio'}
];

// Plan semanal predeterminado: comidas accesibles y movimiento moderado.
const weeklyMeals = {
  0: {day:'Domingo', breakfast:'Avena preparada con leche o agua + plátano + huevo', lunch:'Arroz + frejoles o lentejas + ensalada de verduras', dinner:'Sopa de verduras con papa + huevo o menestras'},
  1: {day:'Lunes', breakfast:'Pan + huevo revuelto + fruta de temporada', lunch:'Arroz + lentejas + ensalada de tomate o pepino', dinner:'Papa sancochada + tortilla de verduras'},
  2: {day:'Martes', breakfast:'Avena + plátano o papaya + huevo', lunch:'Arroz + pollo (si hay) o frejoles + verduras', dinner:'Tortilla de huevo con verduras + camote o papa'},
  3: {day:'Miércoles', breakfast:'Pan + huevo + fruta de temporada', lunch:'Arroz + pallares o frejoles + ensalada', dinner:'Sopa casera de verduras + huevo + pan o papa'},
  4: {day:'Jueves', breakfast:'Avena + fruta + huevo sancochado', lunch:'Arroz + lentejas + verduras salteadas', dinner:'Camote o papa + tortilla de verduras'},
  5: {day:'Viernes', breakfast:'Pan + huevo + plátano', lunch:'Arroz + pescado, pollo o menestras + ensalada', dinner:'Sopa de verduras con papa + huevo'},
  6: {day:'Sábado', breakfast:'Avena o pan + huevo + fruta', lunch:'Arroz + frejoles + verduras', dinner:'Tortilla de verduras + papa o camote'}
};
const weeklyMovement = {
  0: {day:'Domingo',kind:'Recuperación',title:'Descanso',duration:'A tu ritmo',detail:'Día de descanso. Si te provoca, haz una caminata tranquila o movilidad suave; no es obligatorio.',items:['Descansa y duerme lo suficiente','Paseo suave opcional']},
  1: {day:'Lunes',kind:'Casa',title:'Rutina básica en casa',duration:'15–20 min',detail:'Empieza con una ronda. Haz los movimientos despacio y descansa cuando lo necesites.',items:['Marcha en el sitio · 1–2 min','Sentarse y levantarse de una silla · 8–10 repeticiones','Flexiones contra la pared · 6–10 repeticiones','Puente de glúteos · 8–12 repeticiones','Bird-dog · 5 por lado','Elevación de talones · 10 repeticiones','Caminar suave para terminar · 2–3 min']},
  2: {day:'Martes',kind:'Fútbol / caminata',title:'Actividad recreativa',duration:'20–30 min suaves',detail:'Si tienes fútbol, juega a tu ritmo y cuenta esa actividad. Si no, puedes caminar cómodamente.',items:['Fútbol recreativo o caminata cómoda','Agua y pausa si hace calor o te sientes cansado']},
  3: {day:'Miércoles',kind:'Movilidad',title:'Movilidad y recuperación',duration:'10–15 min',detail:'Movimientos cómodos, sin rebotes ni forzar articulaciones.',items:['Caminar suave · 2 min','Movilidad de hombros · 8 repeticiones','Movilidad de tobillos · 8 por lado','Gato-vaca suave · 6 repeticiones','Respiración tranquila · 1–2 min']},
  4: {day:'Jueves',kind:'Casa',title:'Rutina básica en casa',duration:'15–20 min',detail:'Repite la rutina solo si te sientes recuperado. Empieza con una ronda y prioriza el control.',items:['Marcha en el sitio · 1–2 min','Sentarse y levantarse de una silla · 8–10 repeticiones','Flexiones contra la pared · 6–10 repeticiones','Puente de glúteos · 8–12 repeticiones','Bird-dog · 5 por lado','Elevación de talones · 10 repeticiones','Caminar suave para terminar · 2–3 min']},
  5: {day:'Viernes',kind:'Fútbol / caminata',title:'Actividad recreativa',duration:'20–30 min suaves',detail:'Fútbol recreativo si corresponde; si ya tuviste un partido exigente, prioriza la recuperación.',items:['Fútbol a tu ritmo o caminata cómoda','Estiramientos suaves solo si se sienten cómodos']},
  6: {day:'Sábado',kind:'Recuperación activa',title:'Paseo y movilidad suave',duration:'15–20 min opcionales',detail:'Actividad ligera para moverte sin exigirte. También puedes descansar.',items:['Paseo tranquilo · 10–15 min','Movilidad suave · 5 min','Descanso si estás cansado']}
};
function dayIndex(){return new Date().getDay()}
function dayChecks(){if(!state.dailyChecks)state.dailyChecks={};if(!state.dailyChecks[today()])state.dailyChecks[today()]={};return state.dailyChecks[today()]}
function setPlanCheck(key,checked){dayChecks()[key]=checked;save()}
function renderDailyPlan(){
 const idx=dayIndex(),meals=weeklyMeals[idx],move=weeklyMovement[idx],checks=dayChecks();
 $('#planDayLabel').textContent=meals.day;
 const tasks=[
  {key:'breakfast',icon:'🍳',label:'Desayuno',text:meals.breakfast},
  {key:'lunch',icon:'🍚',label:'Almuerzo',text:meals.lunch},
  {key:'dinner',icon:'🥘',label:'Cena',text:meals.dinner},
  {key:'movement',icon:'🚶',label:'Movimiento',text:move.title+' · '+move.duration}
 ];
 $('#todayPlan').innerHTML=tasks.map(t=>`<label class="plan-check ${checks[t.key]?'done':''}"><input type="checkbox" data-plan-check="${t.key}" ${checks[t.key]?'checked':''}><span class="plan-icon">${t.icon}</span><span class="plan-copy"><b>${t.label}</b><small>${esc(t.text)}</small></span></label>`).join('');
 $$('#todayPlan [data-plan-check]').forEach(el=>el.addEventListener('change',()=>setPlanCheck(el.dataset.planCheck,el.checked)));
 $('#workoutDayLabel').textContent=move.day+' · '+move.kind;
 $('#todayWorkout').innerHTML=`<div class="workout-intro"><b>${esc(move.title)}</b><span>${esc(move.duration)}</span><p>${esc(move.detail)}</p></div><ul class="workout-steps">${move.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 $('#mealDayLabel').textContent=meals.day;
 const mealCards=[['breakfast','🍳','Desayuno',meals.breakfast],['lunch','🍚','Almuerzo',meals.lunch],['dinner','🥘','Cena',meals.dinner]];
 $('#todayMeals').innerHTML=mealCards.map(([key,icon,label,food])=>`<article class="meal-plan-card"><span>${icon}</span><div><b>${label}</b><p>${esc(food)}</p></div><label class="meal-done"><input type="checkbox" data-plan-check="${key}" ${checks[key]?'checked':''}><small>Hecho</small></label></article>`).join('');
 $$('#todayMeals [data-plan-check]').forEach(el=>el.addEventListener('change',()=>setPlanCheck(el.dataset.planCheck,el.checked)));
}

function renderExercisePlan(){
 $('#exercisePlan').innerHTML=homeExercises.map((x,i)=>`<div class="exercise-item"><span class="exercise-number">${i+1}</span><div class="exercise-copy"><b>${esc(x.name)} · ${esc(x.dose)}</b><small>${esc(x.detail)}</small><a class="exercise-link" href="${x.link}" target="_blank" rel="noopener noreferrer">▶ Ver demostración del ejercicio</a></div></div>`).join('');
}
$('#completeHomeRoutine').addEventListener('click',()=>{
 const already=state.workouts.some(x=>x.date===today()&&x.type==='Entrenamiento en casa'&&x.name==='Rutina básica automática');
 if(already){toast('La rutina de hoy ya está registrada');return}
 state.workouts.push({id:id(),created:Date.now(),date:today(),type:'Entrenamiento en casa',name:'Rutina básica automática',duration:20,effort:'Moderado',notes:'Rutina de movimientos básicos sin equipo.'});
 save();toast('Rutina registrada en tu historial');
});
function renderWorkouts(){
 const list=[...state.workouts].sort((a,b)=>b.created-a.created);$('#workoutTotal').textContent=list.length+' registros';
 $('#workoutHistory').classList.toggle('empty-state',!list.length);
 $('#workoutHistory').innerHTML=list.length?list.map(x=>`<div class="record"><div class="record-main"><b>${esc(x.type)}${x.name?' · '+esc(x.name):''}</b><small>${dateText(x.date)} · ${x.duration} min · Esfuerzo: ${esc(x.effort)}${x.notes?' · '+esc(x.notes):''}</small></div><div class="record-actions"><button class="mini-btn" data-delete-workout="${x.id}">Eliminar</button></div></div>`).join(''):'Todavía no hay sesiones. Registra la primera cuando quieras.';
 $$('[data-delete-workout]').forEach(b=>b.onclick=()=>{state.workouts=state.workouts.filter(x=>x.id!==b.dataset.deleteWorkout);save();toast('Sesión eliminada')});
}
$('#workoutForm').addEventListener('submit',e=>{e.preventDefault();state.workouts.push({id:id(),created:Date.now(),date:today(),type:$('#workoutType').value,name:$('#workoutName').value.trim(),duration:Number($('#workoutDuration').value),effort:$('#workoutEffort').value,notes:$('#workoutNotes').value.trim()});e.target.reset();save();toast('Entrenamiento guardado')});
$('#barWorkoutForm').addEventListener('submit',e=>{
 e.preventDefault();
 state.workouts.push({
  id:id(),created:Date.now(),date:today(),type:'Entrenamiento con barra',
  name:$('#barWorkoutName').value.trim(),
  duration:Number($('#barWorkoutDuration').value),
  effort:'Moderado',
  notes:($('#barWorkoutSupervision').value+'. '+$('#barWorkoutNotes').value.trim()).trim()
 });
 e.target.reset();save();toast('Sesión con barra guardada');
});
function renderMeals(){
 const list=[...state.meals].filter(isToday).sort((a,b)=>b.created-a.created);$('#mealTotal').textContent=list.length+' registros';
 $('#mealHistory').classList.toggle('empty-state',!list.length);
 $('#mealHistory').innerHTML=list.length?list.map(x=>`<div class="record"><div class="record-main"><b>${esc(x.type)} · ${esc(x.name)}</b><small>${x.portion?esc(x.portion)+' · ':''}${x.notes?esc(x.notes):''}</small></div><button class="mini-btn" data-delete-meal="${x.id}">Eliminar</button></div>`).join(''):'Aún no registras comidas hoy.';
 $$('[data-delete-meal]').forEach(b=>b.onclick=()=>{state.meals=state.meals.filter(x=>x.id!==b.dataset.deleteMeal);save();toast('Registro eliminado')});
 $('#waterBig').textContent=state.water[today()]||0;
}
$('#mealForm').addEventListener('submit',e=>{e.preventDefault();state.meals.push({id:id(),created:Date.now(),date:today(),type:$('#mealType').value,name:$('#mealName').value.trim(),portion:$('#mealPortion').value.trim(),notes:$('#mealNotes').value.trim()});e.target.reset();save();toast('Comida guardada')});
$('#addWater').onclick=()=>{state.water[today()]=(state.water[today()]||0)+1;save();toast('Agua registrada')};
$('#removeWater').onclick=()=>{state.water[today()]=Math.max(0,(state.water[today()]||0)-1);save()};
function toggleHabit(hid,checked){const h=state.habits.find(x=>x.id===hid);if(!h)return;h.done=h.done.filter(d=>d!==today());if(checked)h.done.push(today());save()}
$('#habitForm').addEventListener('submit',e=>{e.preventDefault();state.habits.push({id:id(),name:$('#habitName').value.trim(),done:[]});e.target.reset();save();toast('Hábito añadido')});
function renderHabits(){
 $('#habitList').innerHTML=state.habits.map(h=>`<div class="habit-row ${h.done.includes(today())?'done':''}"><input type="checkbox" data-habit="${h.id}" ${h.done.includes(today())?'checked':''}><span>${esc(h.name)}</span><button class="mini-btn" data-delete-habit="${h.id}">×</button></div>`).join('')||'<p class="empty-state">Aún no tienes hábitos. Añade uno arriba.</p>';
 $$('#habitList [data-habit]').forEach(x=>x.onchange=()=>toggleHabit(x.dataset.habit,x.checked));
 $$('[data-delete-habit]').forEach(b=>b.onclick=()=>{state.habits=state.habits.filter(h=>h.id!==b.dataset.deleteHabit);save()});
}
let timerSeconds=25*60,timerRemaining=timerSeconds,timerInterval=null;
function timerDisplay(){const m=Math.floor(timerRemaining/60),s=timerRemaining%60;$('#timerDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
$$('.chip').forEach(b=>b.onclick=()=>{if(timerInterval)return;$$('.chip').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');timerSeconds=Number(b.dataset.min)*60;timerRemaining=timerSeconds;timerDisplay()});
$('#timerStart').onclick=()=>{if(timerInterval){clearInterval(timerInterval);timerInterval=null;$('#timerStart').textContent='Continuar';$('#timerStatus').textContent='Temporizador en pausa.';return}
 $('#timerStart').textContent='Pausar';$('#timerStatus').textContent='Concentración en curso...';
 timerInterval=setInterval(()=>{timerRemaining--;timerDisplay();if(timerRemaining<=0){clearInterval(timerInterval);timerInterval=null;const mins=Math.round(timerSeconds/60);state.focus.push({id:id(),created:Date.now(),date:today(),minutes:mins,task:$('#focusTask').value.trim()||'Sesión de enfoque'});save();$('#timerStart').textContent='Iniciar';$('#timerStatus').textContent='¡Sesión completada!';toast('Sesión de enfoque guardada')}},1000)};
$('#timerReset').onclick=()=>{if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerRemaining=timerSeconds;timerDisplay();$('#timerStart').textContent='Iniciar';$('#timerStatus').textContent='Temporizador reiniciado.'};
function renderFocus(){
 const list=[...state.focus].sort((a,b)=>b.created-a.created);const total=list.reduce((a,x)=>a+x.minutes,0);$('#focusTotal').textContent=total+' minutos';
 $('#focusHistory').classList.toggle('empty-state',!list.length);
 $('#focusHistory').innerHTML=list.length?list.map(x=>`<div class="record"><div class="record-main"><b>${esc(x.task)}</b><small>${dateText(x.date)} · ${x.minutes} minutos</small></div><button class="mini-btn" data-delete-focus="${x.id}">Eliminar</button></div>`).join(''):'Todavía no hay sesiones completadas.';
 $$('[data-delete-focus]').forEach(b=>b.onclick=()=>{state.focus=state.focus.filter(x=>x.id!==b.dataset.deleteFocus);save()});
}
function renderProgress(){
 $('#pWorkouts').textContent=state.workouts.length;$('#pMeals').textContent=state.meals.length;
 const total=state.focus.reduce((a,x)=>a+x.minutes,0);$('#pFocus').textContent=(total/60).toFixed(1)+' h';
 const days=new Set([...state.workouts,...state.meals,...state.focus].map(x=>x.date));$('#pDays').textContent=days.size;
 const now=new Date();const days7=[];for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);const key=d.toLocaleDateString('en-CA');days7.push({key,label:d.toLocaleDateString('es-PE',{weekday:'short'}).replace('.',''),n:state.workouts.filter(x=>x.date===key).length})}
 const max=Math.max(1,...days7.map(x=>x.n));$('#weeklyChart').innerHTML=days7.map(x=>`<div class="bar-col"><b>${x.n}</b><div class="bar" style="height:${Math.max(3,x.n/max*85)}px"></div><small>${x.label}</small></div>`).join('');
 const types={};state.workouts.forEach(x=>types[x.type]=(types[x.type]||0)+1);
 $('#typeSummary').innerHTML=Object.keys(types).length?Object.entries(types).map(([k,v])=>`<div class="summary-line"><span>${esc(k)}</span><b>${v}</b></div>`).join(''):'<p class="empty-state">Aquí aparecerá el resumen cuando registres sesiones.</p>';
}
$('#profileForm').addEventListener('submit',e=>{e.preventDefault();state.profile={name:$('#profileName').value.trim(),notes:$('#profileNotes').value.trim()};save();toast('Perfil guardado')});
function renderAll(){renderHome();renderDailyPlan();renderExercisePlan();renderWorkouts();renderMeals();renderHabits();renderFocus();renderProgress();$('#profileName').value=state.profile.name||'';$('#profileNotes').value=state.profile.notes||''}
$('#backupBtn').onclick=()=>{const choice=confirm('Aceptar: exportar copia de seguridad. Cancelar: importar una copia existente.');if(choice){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='vida-4-0-respaldo-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);toast('Copia preparada')}else $('#importFile').click()};
$('#importFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!data||!Array.isArray(data.workouts)||!Array.isArray(data.meals))throw Error();state={...defaultState(),...data};save();toast('Copia importada correctamente')}catch{toast('Archivo de respaldo no válido')}e.target.value=''};
$('#todayLabel').textContent=new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();$('#dateShort').textContent=new Date().toLocaleDateString('es-PE',{day:'numeric',month:'long'});
renderAll();
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});