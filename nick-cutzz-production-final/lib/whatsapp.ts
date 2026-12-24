import {SITE} from './site';
export const waNumber=(phone:string)=>{const d=phone.replace(/\D/g,'');return d.length===10?'1'+d:d;};
export const waLink=(phone:string,message:string)=>`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(message)}`;
export const fmtDate=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
export const fmtTime=(time:string)=>{let[h,m]=time.slice(0,5).split(':').map(Number);const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${String(m).padStart(2,'0')} ${ap}`;};
export function customerBookingMessage(a:{customer_name:string;service_name:string;date:string;time:string;customer_phone?:string;customer_email?:string;notes?:string}){
 const lines=['Hey Nick, I just requested an appointment:',`Name: ${a.customer_name}`,`Service: ${a.service_name}`,`Date and time: ${fmtDate(a.date)} at ${fmtTime(a.time)}`];
 if(a.customer_phone)lines.push(`Phone: ${a.customer_phone}`);
 if(a.customer_email)lines.push(`Email: ${a.customer_email}`);
 if(a.notes?.trim())lines.push(`Additional details: ${a.notes.trim()}`);
 return lines.join('\n');
}
export const customerBookingLink=(a:any)=>waLink(SITE.phoneIntl,customerBookingMessage(a));
export function adminCustomerMessage(status:string,a:any){
 const when=`${fmtDate(a.date)} at ${fmtTime(a.time)}`;const service=a.services?.name||a.service_name||'your appointment';
 if(status==='approved')return `Hey ${a.customer_name}, this is Nick CUTZZ. Your appointment is approved:\nService: ${service}\nDate and time: ${when}\nLocation: ${SITE.location}\nSee you then.`;
 if(status==='denied')return `Hey ${a.customer_name}, this is Nick CUTZZ. Sorry, your appointment request could not be approved:\nService: ${service}\nDate and time: ${when}\nPlease contact us at 876 205 6390 to arrange another time.`;
 return `Hey ${a.customer_name}, this is Nick CUTZZ. Your appointment has been rescheduled:\nService: ${service}\nDate and time: ${when}\nIf you have any questions or further inquiries regarding your appointment, please feel free to contact us at 876 205 6390.`;
}
export const adminCustomerLink=(status:string,a:any)=>waLink(a.customer_phone,adminCustomerMessage(status,a));

export function adminReminderMessage(a:any){const when=`${fmtDate(a.date)} at ${fmtTime(a.time)}`;const service=a.services?.name||a.service_name||'your appointment';return `Hey ${a.customer_name}, this is Nick CUTZZ. Reminder about your appointment:\nService: ${service}\nDate and time: ${when}\nLocation: ${SITE.location}\nSee you then.`;}
export const adminReminderLink=(a:any)=>waLink(a.customer_phone,adminReminderMessage(a));
