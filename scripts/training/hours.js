// Training only. Never change time entries or assume a short week is leave.
function trainingHours(entries,userId,now=Date.now()){
 const target=36000000, current=timeSummaryMonday(now);
 const weeks=personalTimeWeeks(entries.filter(e=>!e.volunteer),userId,now);
 const closed=weeks.filter(w=>w.monday<current&&w.ms>target);
 const credit=closed.reduce((n,w)=>n+w.ms-target,0);
 return {target,credit,worked:weeks[0].ms,closed};
}
function trainingPlan(credit,target,minutes){
 const use=Math.max(0,Math.min(credit,target,minutes*60000));
 return 'Geplante Arbeitszeit '+timeSummaryDuration(target-use)+' · Restguthaben '+timeSummaryDuration(credit-use);
}
function trainingHoursHtml(){
 const {target,credit,worked,closed}=trainingHours(state.timeEntries,state.currentUserId);
 const duration=timeSummaryDuration;
 const plan=(id,amount,initial)=>{
  const limit=Math.floor(Math.min(target,amount)/60000);
  const selected=Math.min(limit,initial);
  return `<label for="${id}">Freizeitausgleich in Minuten (max. ${limit})</label>
   <input type="number" id="${id}" min="0" max="${limit}" step="1" value="${selected}" style="width:100%;margin:6px 0" oninput="document.getElementById('${id}Result').textContent=this.value!==''&&this.validity.valid?trainingPlan(${amount},${target},Number(this.value)):'Bitte 0 bis ${limit} volle Minuten eingeben.'">
   <output id="${id}Result" aria-live="polite">${trainingPlan(amount,target,selected)}</output>`;
 };
 return `<section class="card" aria-label="Mein Stundenkonto" style="border-left:4px solid #79193c;margin:18px 0">
 <h3>Mein Stundenkonto · Testbetrieb</h3>
 <p>Wochensoll <b>10 Std.</b> · Gearbeitet <b>${duration(worked)}</b></p>
 <p>${worked>target?'Diese Woche zusätzlich geleistet':'Bis zum Wochensoll fehlen noch'} <b>${duration(Math.abs(worked-target))}</b></p>
 <p><b>Mehrarbeit aus abgeschlossenen Wochen · ${duration(credit)}</b></p>
 ${closed.map(w=>'<div>'+w.label+' · +'+duration(w.ms-target)+'</div>').join('')}
 <p class="meta">Nur eigene, abgeschlossene Arbeitszeiten aus den Testdaten. Freiwillige Dienste zählen separat. Kürzere Wochen ziehen kein Guthaben ab.</p>
 ${credit>=60000?plan('ownTimeOff',credit,0):''}
 <details open><summary><b>Beispiel ausprobieren · 13 Stunden gearbeitet</b></summary>
 <p>Bei 10 Stunden Soll bleiben 3 Stunden für die nächste Woche.</p>
 ${plan('exampleTimeOff',10800000,180)}</details>
 <p class="meta">Nur Vorschau. Die Planung wird nicht gespeichert und verändert keine Zeitbuchung.</p></section>`;
}
