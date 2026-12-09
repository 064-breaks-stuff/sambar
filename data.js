var ICONS={
globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
flow:'<circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="12" cy="18" r="2.6"/><path d="M8.6 6h6.8M7.2 8.3l3.6 7.4M16.8 8.3l-3.6 7.4"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
chat:'<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><circle cx="17" cy="9" r="2.8"/><path d="M17 14c2.8 0 5 2.2 5 5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
form:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
bell:'<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.3"/>'
};

var X=[200,560,920,1280,1640], R1=210, R2=500;
var X6=[150,474,798,1122,1446,1770];

var WORKFLOWS=[
{
 id:"w1", icon:"chat", accent:"#1558d6", accent2:"#4f8df5", soft:"#e6eefc",
 title:"Lead welcome, follow-up and feedback",
 purpose:"Every new lead is welcomed within about a minute, followed up once if silent, and asked for feedback after speaking with your team.",
 nodes:{
  src:{x:X[0],y:R1,icon:"globe",label:"Lead sources",sub:"Portals, Meta, Google, web"},
  crm:{x:X[1],y:R1,icon:"db",label:"CRM",sub:"System of record"},
  auto:{x:X[2],y:R1,icon:"flow",label:"Automation",sub:"Runs every step"},
  chk:{x:X[3],y:R1,icon:"shield",label:"Safety checks",sub:"Consent, duplicates"},
  msg:{x:X[4],y:R1,icon:"chat",label:"Welcome message",sub:"WhatsApp, email fallback"},
  lead:{x:X[4],y:R2,icon:"user",label:"Lead",sub:"Your prospect"},
  sweep:{x:X[3],y:R2,icon:"clock",label:"Sweeper",sub:"10:00 and 17:00 IST"},
  fu:{x:X[2],y:R2,icon:"mail",label:"Follow-up",sub:"One gentle nudge"},
  fb:{x:X[1],y:R2,icon:"form",label:"Feedback form",sub:"Score returns to CRM"},
  mgr:{x:X[0],y:R2,icon:"bell",label:"Manager alert",sub:"Low scores flagged"}
 },
 steps:[
  {t:"A new lead arrives",d:"Enquiries from property portals, Meta and Google ads, your website and channel partners all land in the CRM first.",edges:[["src","crm"]]},
  {t:"The CRM starts the workflow",d:"The CRM's lead-created event triggers exactly one workflow per lead, so nobody receives a duplicate welcome.",edges:[["crm","auto"]]},
  {t:"Automatic checks run",d:"Phone number format, consent and a 30-day duplicate check all pass before anything is sent.",edges:[["auto","chk"]]},
  {t:"Welcome sent within a minute",d:"The lead is thanked and told a representative will be in touch, on WhatsApp first with email as the fallback.",edges:[["chk","msg"],["msg","lead"]]},
  {t:"Everything is recorded",d:"Each message is logged as a note in the CRM and the lead's status moves to Welcomed.",edges:[["msg","crm",-250]]},
  {t:"A sweeper checks twice a day",d:"At 10:00 and 17:00 IST it looks for replies, booked calls or CRM stage changes. Nothing waits in a long timer.",edges:[["lead","sweep"]]},
  {t:"No response? One follow-up",d:"If there is no response after the set number of days (2 by default), a single follow-up goes out. No further automated messages follow.",edges:[["sweep","fu"]]},
  {t:"Responded? Feedback comes next",d:"After the set number of days from the response (3 by default), a short feedback form is sent. The lead ID travels with the link.",edges:[["sweep","fb",260]]},
  {t:"Feedback flows back",d:"Answers are written to the CRM, and a low score alerts the manager straight away.",edges:[["fb","crm"],["fb","mgr"]]},
  {t:"Built-in stop rules",d:"Opt-out words, leads marked Junk, Lost or Do Not Contact, invalid numbers and missing consent all stop messaging immediately.",focus:["chk"]}
 ]
},
{
 id:"w2", icon:"cal", accent:"#6d3fd1", accent2:"#9b72f2", soft:"#efe9fc",
 title:"Payment reminders",
 purpose:"Instalment reminders go out before, on and after the due day on a fixed schedule, without ever messaging someone who has already paid.",
 nodes:{
  sched:{x:X[0],y:R1,icon:"cal",label:"Payment schedule",sub:"Every instalment"},
  srcs:{x:X[1],y:R1,icon:"db",label:"Billing source",sub:"Sheet, CRM, Zoho, Tally"},
  auto:{x:X[2],y:R1,icon:"flow",label:"Automation",sub:"Nightly sync"},
  paid:{x:X[3],y:R1,icon:"check",label:"Paid check",sub:"Before every send"},
  payer:{x:X[4],y:R1,icon:"user",label:"Customer",sub:"Receives reminders"},
  r1:{x:X6[5],y:R2,icon:"bell",label:"Reminder 1",sub:"3 days before"},
  r2:{x:X6[4],y:R2,icon:"bell",label:"Reminder 2",sub:"1 day before"},
  r3:{x:X6[3],y:R2,icon:"bell",label:"Reminder 3",sub:"Due day, 10:00 IST"},
  r4:{x:X6[2],y:R2,icon:"bell",label:"Reminder 4",sub:"1 day after"},
  r5:{x:X6[1],y:R2,icon:"bell",label:"Reminder 5",sub:"3 days after"},
  mgr:{x:X6[0],y:R2,icon:"alert",label:"Accounts manager",sub:"Tasks and alerts"}
 },
 steps:[
  {t:"A schedule for every instalment",d:"Weekly, monthly or milestone instalments are listed up front, with amount, due date and status visible and editable.",edges:[["sched","srcs"]]},
  {t:"Always in sync with your records",d:"A nightly sync copies the latest payment data from your system of record into the schedule.",edges:[["srcs","auto"]]},
  {t:"Paid status is re-checked first",d:"Just before any message, the paid status is read again from the source. A customer who has paid never gets a reminder.",edges:[["auto","paid"],["paid","srcs",-250]]},
  {t:"Three days before: reminder 1",d:"Ahead of the due date, the amount, unit, project and due date go out by WhatsApp or email.",edges:[["paid","r1"],["r1","payer"]]},
  {t:"One day before: reminder 2",d:"If it is still unpaid, a second reminder goes out the day before the due date.",edges:[["r1","r2"]],focus:["payer"]},
  {t:"Due day: reminder 3",d:"At 10:00 IST on the due day, the amount, unit, project and due date go out by WhatsApp or email.",edges:[["r2","r3"]],focus:["payer"]},
  {t:"One day after: reminder 4",d:"If it is still unpaid, a follow-up goes out noting the instalment is now 1 day overdue.",edges:[["r3","r4"]],focus:["payer"]},
  {t:"Three days after: final reminder",d:"The last automated follow-up goes out, and a task is created for the accounts or sales manager. No further automated messages.",edges:[["r4","r5"],["r5","mgr"]],focus:["payer"]},
  {t:"A reply pauses everything",d:"Any reply from the customer pauses reminders for 48 hours and alerts accounts, because a reply often means already paid.",edges:[["payer","auto",-250],["auto","mgr"]]},
  {t:"Safe by design",d:"Disputed or paused instalments are skipped. If the source cannot be read, an alert is raised instead of sending blind.",focus:["paid"]}
 ]
},
{
 id:"w3", icon:"users", accent:"#0b7285", accent2:"#22a6bd", soft:"#e0f3f7",
 title:"Channel partner lead credit",
 purpose:"When a lead comes through a channel partner, the partner is told automatically that the lead has been credited to them.",
 nodes:{
  lead:{x:X[0],y:R1,icon:"user",label:"New lead",sub:"Partner field filled"},
  crm:{x:X[1],y:R1,icon:"db",label:"CRM",sub:"De-duplicates leads"},
  auto:{x:X[2],y:R1,icon:"flow",label:"Automation",sub:"Triggered per lead"},
  gate:{x:X[3],y:R1,icon:"shield",label:"Duplicate gate",sub:"New leads only"},
  match:{x:X[4],y:R1,icon:"search",label:"Partner match",sub:"Names and aliases"},
  plist:{x:X[4],y:R2,icon:"users",label:"Partner list",sub:"Names, aliases, channel"},
  mgr:{x:X[3],y:R2,icon:"bell",label:"Manager",sub:"One-click approval"},
  send:{x:X[2],y:R2,icon:"chat",label:"Credit message",sub:"WhatsApp or email"},
  partner:{x:X[1],y:R2,icon:"user",label:"Channel partner",sub:"Told automatically"},
  log:{x:X[0],y:R2,icon:"form",label:"CRM note and log",sub:"One per lead and partner"}
 },
 steps:[
  {t:"A lead is tagged to a partner",d:"A lead is created in the CRM with the channel partner field filled in from a picklist, never free text.",edges:[["lead","crm"]]},
  {t:"The CRM starts the workflow",d:"The lead-created event, or the partner field being filled, triggers the workflow.",edges:[["crm","auto"]]},
  {t:"Only new leads continue",d:"If the CRM flags the lead as a duplicate, nothing is sent and a manager reviews it, because crediting a partner is an ownership statement.",edges:[["auto","gate"]]},
  {t:"The partner name is matched",d:"The entered name is cleaned up and checked against the partner list and its known spelling variants.",edges:[["gate","match"],["plist","match"]]},
  {t:"Three possible outcomes",d:"Exact or alias match: sent. Close match: held for one-click manager approval. No match: the manager is alerted. Nothing unconfirmed goes out.",edges:[["match","send"],["match","mgr"],["mgr","send"]]},
  {t:"The partner is told",d:"On their preferred channel, WhatsApp or email, the partner learns a lead has been credited in their name. The lead's phone and email are not shared.",edges:[["send","partner"]]},
  {t:"Everything is recorded",d:"A CRM note and a message log are saved, with one notification per lead and partner.",edges:[["send","log",260],["log","crm"]]},
  {t:"Failures raise alerts",d:"An invalid number, a bounced email or a rejected template alerts the manager, so no credit goes unannounced.",edges:[["partner","mgr",260]]}
 ]
}
];
