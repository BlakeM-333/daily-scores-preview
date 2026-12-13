"use strict";
(()=>{
const redirect="https://blakem-333.github.io/daily-scores-preview/auth-smoke.html";
if(location.origin+location.pathname!==redirect)return;
const status=document.getElementById("status"),login=document.getElementById("login"),check=document.getElementById("check"),logout=document.getElementById("logout");
if(!window.supabase){status.textContent="Authentication library unavailable.";return;}
const client=window.supabase.createClient("https://bzxojhgtumzpdyrxvbmv.supabase.co","sb_publishable_LKOuFNQPZZkY2GNG2M2PaA_5D4M4CHs",{auth:{flowType:"pkce",storageKey:"daily-scores-prod-smoke-auth",persistSession:true,autoRefreshToken:false,detectSessionInUrl:true}});
let running=false;
async function verify(){
 if(running)return;running=true;login.disabled=check.disabled=logout.disabled=true;
 try{
 const session=await client.auth.getSession();if(session.error)throw session.error;
 const signed=!!session.data.session;login.hidden=signed;check.hidden=logout.hidden=!signed;
 if(!signed){status.textContent="Signed out. Sign in to verify production authentication.";return;}
 const user=await client.auth.getUser();if(user.error||!user.data.user)throw Error("Session verification failed");
 const r=await client.rpc("daily_roll_status");if(r.error)throw r.error;
 if(r.data?.length!==1){status.textContent="REVIEW — Authenticated, but player eligibility not confirmed.";return;}
 const row=r.data[0];
 if(row.value!==null){status.textContent="REVIEW — An unexpected production roll exists. Stop testing.";return;}
 status.textContent="PASS — Production Discord session verified; approved league player; no roll recorded. Sign out to finish.";
 }catch{status.textContent="REVIEW — Authentication or eligibility check failed. Retry sign-in.";login.hidden=false;logout.hidden=false;}finally{running=false;login.disabled=check.disabled=logout.disabled=false;}
}
login.onclick=async()=>{login.disabled=true;try{const {error}=await client.auth.signInWithOAuth({provider:"discord",options:{redirectTo:redirect}});if(error)throw error;}catch{status.textContent="Discord sign-in could not start.";login.disabled=false;}};
check.onclick=verify;
logout.onclick=async()=>{try{const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;await verify();}catch{status.textContent="Sign-out failed; retry.";}};
client.auth.onAuthStateChange(()=>setTimeout(verify,0));verify();
})();