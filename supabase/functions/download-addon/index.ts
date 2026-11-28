import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length, X-MineCyber-Daily-Used',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
let cachedDriveToken: { value: string; expiresAt: number } | null = null;

function base64Url(bytes: Uint8Array): string {
  let binary=''; for(const byte of bytes) binary+=String.fromCharCode(byte);
  return btoa(binary).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
function pemToBytes(pem: string): Uint8Array {
  const body=pem.replace(/-----BEGIN PRIVATE KEY-----/g,'').replace(/-----END PRIVATE KEY-----/g,'').replace(/\s/g,'');
  const binary=atob(body); return Uint8Array.from(binary,char=>char.charCodeAt(0));
}
async function getDriveAccessToken(): Promise<string> {
  if(cachedDriveToken&&cachedDriveToken.expiresAt>Date.now()+60_000)return cachedDriveToken.value;
  const email=Deno.env.get('GOOGLE_SERVICE_ACCOUNT_EMAIL');
  const privateKey=Deno.env.get('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY');
  if(!email||!privateKey)throw new Error('GOOGLE_DRIVE_NOT_CONFIGURED');
  const now=Math.floor(Date.now()/1000);
  const header=base64Url(new TextEncoder().encode(JSON.stringify({alg:'RS256',typ:'JWT'})));
  const claims=base64Url(new TextEncoder().encode(JSON.stringify({iss:email,scope:'https://www.googleapis.com/auth/drive.readonly',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})));
  const unsigned=header+'.'+claims;
  const normalizedKey=privateKey.replace(/\\n/g,'\n');
  const key=await crypto.subtle.importKey('pkcs8',pemToBytes(normalizedKey),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,new TextEncoder().encode(unsigned));
  const assertion=unsigned+'.'+base64Url(new Uint8Array(signature));
  const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
  if(!tokenResponse.ok){console.error('Google OAuth token request failed:',tokenResponse.status,await tokenResponse.text());throw new Error('GOOGLE_DRIVE_AUTH_FAILED');}
  const tokenData=await tokenResponse.json();if(!tokenData.access_token)throw new Error('GOOGLE_DRIVE_AUTH_FAILED');
  cachedDriveToken={value:tokenData.access_token,expiresAt:Date.now()+Number(tokenData.expires_in||3600)*1000};return cachedDriveToken.value;
}

Deno.serve(async(request:Request)=>{
  if(request.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
  if(request.method!=='POST')return json({error:'METHOD_NOT_ALLOWED'},405);
  const supabaseUrl=Deno.env.get('SUPABASE_URL');
  const readNamedKey=(envName:string,legacyName:string)=>{
    const raw=Deno.env.get(envName);if(raw){try{const parsed=JSON.parse(raw);return parsed.default||Object.values(parsed)[0]||null;}catch{}}
    return Deno.env.get(legacyName);
  };
  const anonKey=readNamedKey('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY');
  const serviceKey=readNamedKey('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY');
  const authorization=request.headers.get('Authorization');
  if(!supabaseUrl||!anonKey||!serviceKey||!authorization)return json({error:'SERVER_NOT_CONFIGURED'},500);
  let addonId='';try{const body=await request.json();addonId=String(body?.addonId||'');if(!/^[0-9a-f-]{36}$/i.test(addonId))return json({error:'INVALID_ADDON_ID'},400);}catch{return json({error:'INVALID_REQUEST'},400);}
  const userClient=createClient(supabaseUrl,anonKey,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:userData,error:authError}=await userClient.auth.getUser();if(authError||!userData.user)return json({error:'AUTH_REQUIRED'},401);
  // Privileged reservation is performed only after the caller's JWT has been verified.
  const adminClient=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:reservation,error:reserveError}=await adminClient.rpc('reserve_addon_download',{p_addon_id:addonId,p_user_id:userData.user.id});
  if(reserveError){const message=reserveError.message||'DOWNLOAD_NOT_ALLOWED';const status=message.includes('DAILY_LIMIT_REACHED')?429:message.includes('PREMIUM_REQUIRED')?403:message.includes('ADDON_NOT_FOUND')?404:400;return json({error:message},status);}
  const rollback=async()=>{if(reservation.download_id){const {error}=await adminClient.rpc('rollback_failed_download',{p_download_id:reservation.download_id});if(error)console.error('Download rollback failed:',error.message);}};
  const fileId=String(reservation.drive_file_id||'');if(!/^[A-Za-z0-9_-]{10,}$/.test(fileId)){await rollback();return json({error:'DRIVE_FILE_ID_MISSING'},500);}
  try{
    const accessToken=await getDriveAccessToken();
    const driveResponse=await fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId)+'?alt=media&supportsAllDrives=true',{headers:{Authorization:'Bearer '+accessToken}});
    if(!driveResponse.ok||!driveResponse.body){console.error('Google Drive download failed:',driveResponse.status,await driveResponse.text());await rollback();return json({error:'GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE'},502);}
    const safeName=String(reservation.file_name||'MineCyber-addon.zip').replace(/[\r\n"]/g,'_');
    const headers=new Headers(corsHeaders);headers.set('Content-Type','application/octet-stream');headers.set('Content-Disposition','attachment; filename="'+safeName+'"');headers.set('Cache-Control','private, no-store, max-age=0');headers.set('X-MineCyber-Daily-Used',String(reservation.download_count??0));
    const length=driveResponse.headers.get('Content-Length');if(length)headers.set('Content-Length',length);
    return new Response(driveResponse.body,{status:200,headers});
  }catch(error){console.error('Drive streaming error:',error);await rollback();return json({error:error instanceof Error?error.message:'GOOGLE_DRIVE_DOWNLOAD_FAILED'},500);}
});