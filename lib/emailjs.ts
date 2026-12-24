import emailjs from '@emailjs/browser';
export async function sendEmail(template:string|undefined,params:Record<string,string>){
 const sid=process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,key=process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
 if(!sid||!key||!template)return 'not_configured';
 try{await emailjs.send(sid,template,params,{publicKey:key});return 'sent';}catch{return 'failed';}
}
