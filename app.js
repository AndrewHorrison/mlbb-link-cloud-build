'use strict';

const seedAddons = [
  {id:'better-survival',name:'Better Survival',category:'Mods',version:'1.21+',description:'Take survival to the next level with new crafting options, useful tools and little details that make every adventure feel fresh.',longDescription:'A collection of quality-of-life improvements for your survival world. Discover new tools, extra crafting recipes, smarter progression and plenty of small details designed to make exploring and building more enjoyable.',downloads:12840,creator:'BlockSmith',date:'2026-11-20',icon:'⛏',cover:'cover-cover-one',featured:true},
  {id:'soft-nature',name:'Soft Nature',category:'Texture Packs',version:'1.21+',description:'A calm, natural visual refresh with softer colors and a cozy look for your everyday worlds.',longDescription:'Give your world a softer atmosphere. This visual concept uses gentle greens, warm lighting and a cohesive natural palette to make builds and landscapes feel welcoming.',downloads:9430,creator:'MossyPixel',date:'2026-11-18',icon:'🌿',cover:'cover-cover-two',featured:true},
  {id:'skybound-kingdom',name:'Skybound Kingdom',category:'Maps',version:'1.20+',description:'Explore floating islands, hidden paths and a mysterious kingdom high above the clouds.',longDescription:'Begin your adventure in a hand-crafted floating kingdom. Explore connected islands, search for hidden rooms and make the sky your new home. This is a preview listing; attach the real map file when the storage backend is connected.',downloads:7820,creator:'CloudCraft',date:'2026-11-15',icon:'🏰',cover:'cover-cover-three',featured:true},
  {id:'copper-age',name:'Copper Age',category:'Mods',version:'1.21+',description:'Build mechanical-looking contraptions and bring a little more life to your workshop.',longDescription:'A workshop-themed addon concept for builders who love details. Expand your builds with industrial decorations and a copper-inspired style.',downloads:6190,creator:'RedstoneRay',date:'2026-11-12',icon:'⚙️',cover:'cover-cover-four',featured:false},
  {id:'deep-ocean',name:'Deep Ocean',category:'Shaders',version:'1.20+',description:'Bring a moody underwater atmosphere to your screenshots and ocean adventures.',longDescription:'A visual preset concept focused on deep blues, soft highlights and atmospheric underwater scenes. Compatibility depends on your device and Minecraft version.',downloads:5170,creator:'AquaWorks',date:'2026-11-09',icon:'🌊',cover:'cover-cover-five',featured:false},
  {id:'pixel-heroes',name:'Pixel Heroes',category:'Skins',version:'1.20+',description:'A small collection of adventurous character styles for your next multiplayer session.',longDescription:'A character collection concept for players looking to refresh their look. Add your skin pack file and creator screenshots when publishing the real listing.',downloads:3860,creator:'CraftCostume',date:'2026-11-05',icon:'🛡️',cover:'cover-cover-six',featured:false}
];

const state = {role:'guest',category:'All',query:'',sort:'featured',addons:loadAddons(),selected:null};
const $ = (selector,root=document)=>root.querySelector(selector);
const $$ = (selector,root=document)=>Array.from(root.querySelectorAll(selector));
function loadAddons(){try{const saved=localStorage.getItem('minecyber-addons');return saved?JSON.parse(saved):seedAddons.slice()}catch{return seedAddons.slice()}}
function saveAddons(){localStorage.setItem('minecyber-addons',JSON.stringify(state.addons))}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function formatCount(n){return new Intl.NumberFormat().format(n)}
function roleLabel(){return ({guest:'Guest',free:'Free user',premium:'Premium user',admin:'Admin',owner:'Owner'})[state.role]}
function canUpload(){return state.role==='admin'||state.role==='owner'}
function isOwner(){return state.role==='owner'}
function renderRole(){ $('#profileLabel').textContent=roleLabel();$('#avatarLetter').textContent=state.role==='guest'?'G':state.role==='owner'?'O':state.role==='admin'?'A':state.role==='premium'?'P':'U';$('#addButton').classList.toggle('hidden',!canUpload());$('#creatorButton').textContent=canUpload()?'Open upload studio':'Become a creator';renderAddons(); }
function renderAddons(){
  let list=state.addons.filter(item=>(state.category==='All'||item.category===state.category)&&(`${item.name} ${item.category} ${item.creator} ${item.description}`).toLowerCase().includes(state.query.toLowerCase()));
  if(state.sort==='newest')list.sort((a,b)=>b.date.localeCompare(a.date));
  if(state.sort==='popular')list.sort((a,b)=>b.downloads-a.downloads);
  if(state.sort==='featured')list.sort((a,b)=>(Number(b.featured)-Number(a.featured))||b.date.localeCompare(a.date));
  $('#resultCount').textContent=String(list.length).padStart(2,'0')+' ADDONS';
  $('#addonGrid').innerHTML=list.map(item=>`
    <article class="addon-card" data-id="${escapeHtml(item.id)}">
      <button class="card-open" data-open="${escapeHtml(item.id)}" aria-label="View ${escapeHtml(item.name)}" style="display:block;width:100%;padding:0;border:0;background:none;text-align:left;color:inherit">
        <div class="card-cover ${escapeHtml(item.cover||'cover-cover-custom')}" ${item.image?`style="background-image:linear-gradient(#0003,#0005),url('${escapeHtml(item.image)}');background-size:cover;background-position:center"`:''}>
          <div class="cover-grid"></div><div class="cover-horizon"></div><span class="cover-label">${item.featured?'✦ FEATURED':escapeHtml(item.category.toUpperCase())}</span><span class="cover-art">${escapeHtml(item.icon||'🧱')}</span>
        </div>
        <div class="card-content"><div class="card-category">${escapeHtml(item.category)} · ${escapeHtml(item.version||'Bedrock')}</div><div class="card-title-row"><h3 class="card-title">${escapeHtml(item.name)}</h3></div><p class="card-description">${escapeHtml(item.description)}</p><div class="card-bottom"><span class="card-stats"><span>↓ ${formatCount(item.downloads)}</span><span>by ${escapeHtml(item.creator||'Community')}</span></span><span class="view-link">View details ↗</span></div></div>
      </button>
      ${isOwner()?`<div class="card-owner-actions" style="padding:0 14px 13px"><button class="tiny-action" data-edit="${escapeHtml(item.id)}">Edit</button><button class="tiny-action delete" data-delete="${escapeHtml(item.id)}">Delete</button></div>`:''}
    </article>`).join('');
  $('#emptyState').classList.toggle('hidden',list.length!==0);
  $('#addonGrid').classList.toggle('hidden',list.length===0);
}
function showModal(id){$('#'+id).classList.remove('hidden');document.body.style.overflow='hidden'}
function hideModal(id){$('#'+id).classList.add('hidden');if(!$$('.modal-backdrop:not(.hidden)').length)document.body.style.overflow=''}
function message(title,text,symbol='✦'){ $('#messageTitle').textContent=title;$('#messageText').textContent=text;$('#messageSymbol').textContent=symbol;showModal('messageModal') }
function openDetails(id){const item=state.addons.find(x=>x.id===id);if(!item)return;state.selected=id;$('#detailTitle').textContent=item.name;$('#detailMeta').textContent=`${item.category}  /  ${item.version||'Bedrock'}  /  by ${item.creator||'Community'}`;$('#detailDescription').textContent=item.longDescription||item.description;$('#detailCover').className='detail-cover '+(item.cover||'cover-cover-custom');$('#detailCover').innerHTML=`<span class="cover-label">MINECYBER PICK</span><span>${escapeHtml(item.icon||'🧱')}</span>`;$('#detailInfo').innerHTML=`<span>DOWNLOADS<b>${formatCount(item.downloads)}</b></span><span>MINECRAFT VERSION<b>${escapeHtml(item.version||'Bedrock')}</b></span><span>ADDED<b>${escapeHtml(item.date||'Recently')}</b></span>`;showModal('detailModal')}
function dayKey(){return new Date().toISOString().slice(0,10)}
function freeDownloads(){try{const data=JSON.parse(localStorage.getItem('minecyber-demo-downloads')||'{}');return data.day===dayKey()?Number(data.count)||0:0}catch{return 0}}
function handleDownload(){if(state.role==='guest'){hideModal('detailModal');message('Sign in required','Guest visitors can explore addons, but they need to sign in before downloading. Real Google sign-in must be connected to the backend.','↗');return}if(state.role!=='premium'&&state.role!=='owner'&&freeDownloads()>=5){message('Daily limit reached','Your free preview account has used 5 of 5 downloads today. Premium membership removes the daily cap.','5');return}message('Storage is not connected','This is the HTML preview, so no real addon file is attached yet. Connect the private Google Drive backend to enable secure downloads.','↓')}
function openUpload(item=null){if(!canUpload()){message('Creator access required','Only Admin and Owner accounts can upload addons. Use the Preview role menu to inspect the upload interface.');return}$('#uploadTitle').innerHTML=item?'Edit <span>addon.</span>':'Upload an <span>addon.</span>';const form=$('#uploadForm');form.reset();form.dataset.editId=item?.id||'';if(item){form.elements.name.value=item.name;form.elements.category.value=item.category;form.elements.version.value=item.version||'';form.elements.description.value=item.description;form.elements.image.value=item.image||'';}showModal('uploadModal')}
function publishAddon(form){const data=new FormData(form);const editId=form.dataset.editId;const existing=editId?state.addons.find(x=>x.id===editId):null;if(existing&&!isOwner()){message('Owner permission required','Admins can upload new posts, but only the Owner can edit existing posts.');return}const item={id:editId||('community-'+Date.now()),name:String(data.get('name')).trim(),category:String(data.get('category')),version:String(data.get('version')).trim()||'Bedrock',description:String(data.get('description')).trim(),longDescription:String(data.get('description')).trim(),image:String(data.get('image')).trim(),downloads:existing?.downloads||0,creator:existing?.creator||(state.role==='owner'?'MineCyber Owner':'MineCyber Admin'),date:existing?.date||dayKey(),cover:existing?.cover||'cover-cover-custom',icon:existing?.icon||'🧱',featured:existing?.featured||false};if(existing)state.addons=state.addons.map(x=>x.id===editId?item:x);else state.addons.unshift(item);saveAddons();hideModal('uploadModal');form.reset();form.dataset.editId='';renderAddons();toast(existing?'Addon updated in this browser preview':'Addon added to this browser preview')}
function deleteAddon(id){if(!isOwner()){message('Owner permission required','Only the Owner can delete posts. Admins can upload, but cannot edit or delete posts.');return}const item=state.addons.find(x=>x.id===id);if(!item)return;if(confirm(`Delete “${item.name}” from this browser preview?`)){state.addons=state.addons.filter(x=>x.id!==id);saveAddons();renderAddons();toast('Addon removed from this browser preview')}}
let toastTimer;function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}

$('#profileButton').addEventListener('click',()=>$('#profileMenu').classList.toggle('hidden'));
document.addEventListener('click',event=>{if(!event.target.closest('.top-actions'))$('#profileMenu').classList.add('hidden')});
$('#roleSelect').addEventListener('change',event=>{state.role=event.target.value;renderRole();$('#profileMenu').classList.add('hidden');toast(`Previewing as ${roleLabel()}`)});
$('#loginInfoButton').addEventListener('click',()=>message('Google sign-in setup','Google OAuth is not enabled in this plain HTML preview. It needs a secure authentication backend and OAuth credentials.'));
$('#searchInput').addEventListener('input',event=>{state.query=event.target.value;renderAddons()});
$('#mobileSearch').addEventListener('click',()=>{const value=prompt('Search MineCyber addons:');if(value!==null){$('#searchInput').value=value;state.query=value;renderAddons();location.hash='#explore'}});
$('#sortSelect').addEventListener('change',event=>{state.sort=event.target.value;renderAddons()});
$('#categoryFilters').addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;state.category=button.dataset.category;$$('.filter-chip').forEach(x=>x.classList.toggle('active',x===button));renderAddons()});
$('#addonGrid').addEventListener('click',event=>{const edit=event.target.closest('[data-edit]');const del=event.target.closest('[data-delete]');const open=event.target.closest('[data-open]');if(edit){openUpload(state.addons.find(x=>x.id===edit.dataset.edit));return}if(del){deleteAddon(del.dataset.delete);return}if(open)openDetails(open.dataset.open)});
$('#clearFilters').addEventListener('click',()=>{state.category='All';state.query='';$('#searchInput').value='';$$('.filter-chip').forEach(x=>x.classList.toggle('active',x.dataset.category==='All'));renderAddons()});
$('#addButton').addEventListener('click',()=>openUpload());
$('#creatorButton').addEventListener('click',()=>openUpload());
$('#uploadForm').addEventListener('submit',event=>{event.preventDefault();publishAddon(event.currentTarget)});
$('#downloadButton').addEventListener('click',handleDownload);
$('#premiumButton').addEventListener('click',()=>message('MineCyber Premium','Premium will provide unlimited downloads and access to premium addons. Payment checkout is not connected in this HTML preview.'));
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>hideModal(button.dataset.close)));
$$('.modal-backdrop').forEach(backdrop=>backdrop.addEventListener('click',event=>{if(event.target===backdrop)hideModal(backdrop.id)}));
document.addEventListener('keydown',event=>{if(event.key==='Escape') $$('.modal-backdrop:not(.hidden)').forEach(x=>hideModal(x.id));if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();$('#searchInput').focus()}});
$('#year').textContent=new Date().getFullYear();
renderRole();