import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDkpN6HFTVzfVnrfRuWJtlLTaI00_hTHkw",
  authDomain: "undangan-web-e7a4f.firebaseapp.com",
  databaseURL: "https://undangan-web-e7a4f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "undangan-web-e7a4f",
  storageBucket: "undangan-web-e7a4f.firebasestorage.app",
  messagingSenderId: "1182088493",
  appId: "1:1182088493:web:1e35978173d876371527a4",
  measurementId: "G-97V2XFK4F0"
};
const db=getDatabase(initializeApp(firebaseConfig));
const $=id=>document.getElementById(id);
const put=(id,value)=>$(id).textContent=value||"";
function validUrl(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}}
async function load(){
  const slug=new URLSearchParams(location.search).get("slug") || location.pathname.split("/").filter(Boolean).pop();
  if(!slug||slug==="invite.html"){showError();return;}
  try{
    const snap=await get(ref(db,`publicInvitations/${slug}`));
    const d=snap.val();
    if(!d||d.published!==true){showError();return;}
    put("groom",d.groom||"Mempelai Pria");put("bride",d.bride||"Mempelai Wanita");
    put("date",d.receptionDate||"Hari bahagia kami");put("opening",d.opening);put("couple",`${d.groom||""} & ${d.bride||""}`);
    put("parents",[d.groomParents,d.brideParents].filter(Boolean).join(" · "));
    put("akadDate",d.akadDate);put("akadTime",d.akadTime);put("akadPlace",d.akadPlace);
    put("receptionDate",d.receptionDate);put("receptionTime",d.receptionTime);put("receptionPlace",d.receptionPlace);
    put("storyTitle",d.storyTitle||"Cerita Kami");put("story",d.story);put("quote",d.quote);
    const story=[d.storyTitle,d.story,d.quote].some(Boolean);$("storySection").classList.toggle("hidden",!story);
    const gift=[d.giftMessage,d.giftAccount].some(Boolean);$("giftSection").classList.toggle("hidden",!gift);put("giftMessage",d.giftMessage);put("giftAccount",d.giftAccount);
    const maps=validUrl(d.maps);if(maps){$("maps").href=maps;$("maps").classList.remove("hidden");}
    const phone=(d.rsvpContact||"").replace(/\D/g,"");if(phone.length>=8){$("rsvp").href=`https://wa.me/${phone}?text=${encodeURIComponent(`Halo, saya ingin konfirmasi kehadiran di pernikahan ${d.groom||""} dan ${d.bride||""}.`)}`;$("rsvp").classList.remove("hidden");}
    if(d.coverImage){const img=$("coverImage");img.src=validUrl(d.coverImage);if(img.src)img.classList.remove("hidden");}
    $("cover").className=`public-cover ${["sage","gold","rose","night"].includes(d.theme)?d.theme:"sage"}`;
    document.title=`Pernikahan ${d.groom||""} & ${d.bride||""} — AQUEST INVITATION`;
    $("loading").classList.add("hidden");$("invitation").classList.remove("hidden");
  }catch(err){console.error(err);showError();}
}
function showError(){$("loading").classList.add("hidden");$("error").classList.remove("hidden");}
load();
