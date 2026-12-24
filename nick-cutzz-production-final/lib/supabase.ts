import {createClient} from '@supabase/supabase-js';
export const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export const adminDb=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false}});
export async function requireAdmin(req:Request){const t=req.headers.get('authorization')?.replace('Bearer ','');if(!t)return false;const {data}=await adminDb().auth.getUser(t);return !!data.user;}
