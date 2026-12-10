import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase, ref, get, set, update, push, onValue } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

// Konfigurasi proyek Firebase AQUEST yang sudah Anda gunakan.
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const storage = getStorage(app);
const provider = new GoogleAuthProvider();

const $ = (id) => document.getElementById(id);
const welcome = $("welcome"), appArea = $("appArea"), workspace = $("workspace"), paywall = $("paywall");
let currentUser = null, hasPaidAccess = false, selectedTemplate = "sage", currentInviteId = null;
let formData = {theme:"sage"};
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("installBtn").classList.remove("hidden");
});
$("installBtn").addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    alert("Di Android: buka menu browser lalu pilih Tambahkan ke layar utama atau Install app.");
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $("installBtn").classList.add("hidden");
});
window.addEventListener("appinstalled", () => {
  $("installBtn").classList.add("hidden");
  $("pwaStatus").textContent = "Terpasang di perangkat";
});
const templates = [
  {id:"sage",name:"Botanical Sage",desc:"Natural · Minimalis",art:"art-sage"},
  {id:"gold",name:"Royal Gold",desc:"Mewah · Elegan",art:"art-gold"},
  {id:"rose",name:"Dusty Romance",desc:"Lembut · Romantis",art:"art-rose"},
  {id:"night",name:"Midnight Blue",desc:"Modern · Eksklusif",art:"art-night"}
];

function setStatus(message){$("saveStatus").textContent=message;}
function safeText(value, fallback=""){return value && String(value).trim() ? String(value) : fallback;}
function collectForm(){
  document.querySelectorAll("[data-field]").forEach(el => { formData[el.dataset.field] = el.value; });
  formData.theme = formData.theme || selectedTemplate;
  return {...formData, templateId:selectedTemplate, updatedAt:Date.now()};
}
function fillForm(data={}){
  formData = {...data};
  document.querySelectorAll("[data-field]").forEach(el => { el.value = data[el.dataset.field] ?? (el.dataset.field==="theme" ? selectedTemplate : ""); });
  selectedTemplate = data.templateId || data.theme || selectedTemplate;
  renderTemplates(); renderPreview();
}
function renderTemplates(){
  $("templates").innerHTML = "";
  templates.forEach(t=>{
    const button=document.createElement("button");
    button.className="template-card"+(selectedTemplate===t.id?" selected":"");
    button.innerHTML=`<div class="template-art ${t.art}">A <i>&</i> B</div><b>${t.name}</b><small>${t.desc}</small>`;
    button.addEventListener("click",()=>{selectedTemplate=t.id;formData.theme=t.id;renderTemplates();renderPreview();});
    $("templates").appendChild(button);
  });
}
function renderPreview(){
  const d=collectForm();
  $("preview").className=`invite-preview ${d.theme||selectedTemplate}`;
  $("pGroom").textContent=safeText(d.groom,"Nama Pria");
  $("pBride").textContent=safeText(d.bride,"Nama Wanita");
  $("pDate").textContent=safeText(d.receptionDate,"Tanggal pernikahan");
  $("pOpening").textContent=safeText(d.opening,"Dengan memohon rahmat dan ridho Tuhan…");
  $("pCouple").textContent=`${safeText(d.groom,"Nama Pria")} & ${safeText(d.bride,"Nama Wanita")}`;
  $("pParents").textContent=[d.groomParents,d.brideParents].filter(Boolean).join(" · ");
  $("pAkadDate").textContent=safeText(d.akadDate,"Tanggal akad");
  $("pAkadTime").textContent=safeText(d.akadTime,"Waktu akad");
  $("pAkadPlace").textContent=safeText(d.akadPlace,"Lokasi akad");
  $("pReceptionDate").textContent=safeText(d.receptionDate,"Tanggal resepsi");
  $("pReceptionTime").textContent=safeText(d.receptionTime,"Waktu resepsi");
  $("pReceptionPlace").textContent=safeText(d.receptionPlace,"Lokasi resepsi");
  $("pStory").textContent=[d.storyTitle,d.story,d.quote].filter(Boolean).join("\n\n");
  const map=$("pMaps");
  if(d.maps && /^https:\/\/(www\.)?(google\.com\/maps|maps\.app\.goo\.gl)/i.test(d.maps)){map.href=d.maps;map.classList.remove("hidden");}
  else map.classList.add("hidden");
}
document.querySelectorAll("[data-field]").forEach(el=>el.addEventListener("input",renderPreview));
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  document.querySelectorAll(".tab-content").forEach(p=>p.classList.add("hidden"));
  $("tab-"+btn.dataset.tab).classList.remove("hidden");
}));
async function signIn(){
  try{await signInWithPopup(auth,provider);}
  catch(e){alert("Login Google gagal: "+e.message);}
}
$("loginBtn").addEventListener("click",signIn); $("heroLogin").addEventListener("click",signIn);
$("logoutBtn").addEventListener("click",()=>signOut(auth));

async function checkPaid(uid){
  // Admin mengaktifkan akses dengan mengatur users/{uid}/access/paid = true.
  const accessSnap=await get(ref(db,`users/${uid}/access/paid`));
  // Status paid hanya boleh diaktifkan oleh admin tepercaya melalui Firebase Console/backend.
  // Jangan menerima status pembayaran yang ditulis langsung oleh browser pelanggan.
  return accessSnap.val()===true;
}
onAuthStateChanged(auth,async user=>{
  currentUser=user;
  welcome.classList.toggle("hidden",!!user);
  appArea.classList.toggle("hidden",!user);
  $("loginBtn").classList.toggle("hidden",!!user);
  $("logoutBtn").classList.toggle("hidden",!user);
  $("userLabel").textContent=user ? (user.displayName||user.email) : "Belum login";
  if(!user)return;
  $("accessPill").textContent="Memeriksa akses…";
  workspace.classList.add("hidden");paywall.classList.add("hidden");
  try{
    await set(ref(db,`users/${user.uid}/profile`),{name:user.displayName||"",email:user.email||"",photoURL:user.photoURL||"",lastLoginAt:Date.now()});
    hasPaidAccess=await checkPaid(user.uid);
    $("accessPill").textContent=hasPaidAccess?"Akses aktif":"Menunggu pembayaran";
    $("accessPill").style.background=hasPaidAccess?"#e3f1e5":"#fff1d9";
    workspace.classList.toggle("hidden",!hasPaidAccess);
    paywall.classList.toggle("hidden",hasPaidAccess);
    if(hasPaidAccess){renderTemplates();loadMyInvites();}
  }catch(e){$("accessPill").textContent="Periksa konfigurasi Firebase";paywall.classList.remove("hidden");console.error(e);}
});

async function saveInvitation(publish=false){
  if(!currentUser || !hasPaidAccess){alert("Akses editor hanya untuk pelanggan yang sudah membayar.");return;}
  const data=collectForm();
  if(!data.groom || !data.bride){alert("Isi nama kedua mempelai terlebih dahulu.");return;}
  try{
    setStatus("Menyimpan…");
    const id=currentInviteId || push(ref(db,`invitations/${currentUser.uid}`)).key;
    data.published=publish;
    data.ownerUid=currentUser.uid;
    data.invitationId=id;
    data.slug=(data.slug||`${data.groom}-${data.bride}`).toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    await set(ref(db,`invitations/${currentUser.uid}/${id}`),data);
    if (publish) {
      await set(ref(db,`publicInvitations/${data.slug}`),{...data,ownerUid:currentUser.uid});
    }
    currentInviteId=id;
    setStatus(publish?"Undangan berhasil diterbitkan di database.":"Tersimpan ke Firebase.");
    loadMyInvites();
    if(publish) { const publicUrl=`https://aquestapp-invitation.vercel.app/u/${data.slug}`; setStatus(`Terbit! Tautan: ${publicUrl}`); alert(`Undangan berhasil diterbitkan!\n\nTautan undangan:\n${publicUrl}`); }
  }catch(e){setStatus("Gagal menyimpan: "+e.message);console.error(e);}
}
$("saveBtn").addEventListener("click",()=>saveInvitation(false));
$("publishBtn").addEventListener("click",()=>saveInvitation(true));
$("newInviteBtn").addEventListener("click",()=>{currentInviteId=null;fillForm({theme:"sage"});setStatus("Undangan baru siap dibuat.");});

let invitesListenerStartedFor = null;
async function loadMyInvites(){
  if(!currentUser || invitesListenerStartedFor === currentUser.uid)return;
  invitesListenerStartedFor = currentUser.uid;
  onValue(ref(db,`invitations/${currentUser.uid}`),snap=>{
    const data=snap.val()||{};const list=$("myInvites");list.innerHTML="";
    const entries=Object.entries(data);
    if(!entries.length){list.innerHTML='<p class="muted">Belum ada undangan tersimpan.</p>';return;}
    entries.forEach(([id,item])=>{
      const row=document.createElement("div");row.className="saved-item";
      const name=document.createElement("b");name.textContent=`${item.groom||"Mempelai"} & ${item.bride||""}`;
      const detail=document.createElement("span");detail.className="muted";detail.textContent=`${item.published?"Terbit":"Draft"} · ${item.slug||id}`;
      const edit=document.createElement("button");edit.className="btn btn-light";edit.textContent="Edit";
      edit.addEventListener("click",()=>{currentInviteId=id;fillForm(item);window.scrollTo({top:$("templates").offsetTop-20,behavior:"smooth"});});
      row.append(name,detail,edit);list.appendChild(row);
    });
  },err=>console.error(err));
}
$("coverUpload").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file||!currentUser||!hasPaidAccess)return;
  try{
    $("uploadStatus").textContent="Mengunggah foto…";
    const path=`invitation-media/${currentUser.uid}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
    const target=storageRef(storage,path);
    await uploadBytes(target,file);
    const url=await getDownloadURL(target);
    formData.coverImage=url;
    $("uploadStatus").textContent="Foto berhasil diunggah. Simpan undangan untuk menyimpan tautannya.";
  }catch(err){$("uploadStatus").textContent="Upload gagal: "+err.message;}
});
renderTemplates();renderPreview();
