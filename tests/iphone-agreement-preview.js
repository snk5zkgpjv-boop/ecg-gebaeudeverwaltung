import {buildUsageDocument} from '/assets/event-usage-model.js';
import {showDocument} from '/portal/buchungen/party.js';
const state={rooms:[{id:'room',name:'Freizeitraum',floor:'DG'},{id:'u',name:'Speisesaal',floor:'UG'},{id:'e',name:'Gemeindesaal',floor:'EG'}],calendarEvents:[{id:'example',title:'Fiktive Testveranstaltung',start:'2026-12-20T12:00:00Z',end:'2026-12-20T18:00:00Z'}],eventDocumentSettings:{contactLines:['Fiktiver Testkontakt']}};
for(const [id,wedding] of [['private',false],['wedding',true]]){
 document.getElementById(id).onclick=()=>showDocument(buildUsageDocument({eventId:'example',eventType:wedding?'wedding':'private',roomIds:wedding?['u','e']:['room'],name:'Testperson',fee:wedding?200:50,caretaker:'Test-Hausmeister',cleaningLocation:'Fiktiver Putzschrank',notes:'Nur Testdaten – nicht unterschreiben.'},state,{id:'synthetic'}),true);
}
