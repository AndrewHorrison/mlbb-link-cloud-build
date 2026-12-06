(() => {
  'use strict';

  const config = window.MINECYBER_CONFIG || {};
  if (!window.supabase || !config.supabaseUrl || !config.supabaseAnonKey) return;

  const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: true, detectSessionInUrl: false },
    db: { retry: false }
  });
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
  const num = (value) => Number(value || 0).toLocaleString();
  const date = (value) => {
    if (!value) return '—';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return '—';
    return new Intl.DateTimeFormat(document.documentElement.lang === 'my' ? 'my-MM' : 'en', {
      year:'numeric', month:'short', day:'numeric'
    }).format(parsed);
  };
  const cover = (path) => {
    if (!path) return '';
    if (/^https:\/\//i.test(path)) return path;
    return '/api/cover?path=' + encodeURIComponent(path);
  };
  const tr = (en, my) => document.documentElement.lang === 'my' ? my : en;

  const FEATURE_MY = {
    'Games':'ဂိမ်းများ','Collections':'Collection များ','Trending':'လူကြိုက်များ','Request a mod':'Mod တောင်းဆိုရန်','Creators':'ဖန်တီးသူများ','Free vs Premium':'Free နှင့် Premium',
    'CHOOSE YOUR GAME':'ဂိမ်းရွေးချယ်ပါ','One home for your game mods.':'Game Mod များအတွက် တစ်နေရာတည်း။',
    'Available now':'အသုံးပြုနိုင်ပြီ','UNDER DEVELOPMENT':'ဖွံ့ဖြိုးဆဲ',
    'Browse addons, maps, textures and skins.':'Addon၊ Map၊ Texture နှင့် Skin များကို ရှာဖွေပါ။',
    'Browse Minecraft':'Minecraft ကိုကြည့်ရန်','GTA V mod support is being prepared. Uploads and downloads are not open yet.':'GTA V Mod စနစ်ကို ပြင်ဆင်နေဆဲဖြစ်သည်။ Upload နှင့် Download ကို မဖွင့်သေးပါ။',
    'Coming soon':'မကြာမီလာမည်','HAND-PICKED BY MINECYBER':'MINECYBER မှ ရွေးချယ်ထားသည်',
    'Curated collections':'ရွေးချယ်ထားသော Collection များ','Great addons gathered into useful playlists.':'အသုံးဝင်သော Addon များကို Collection အဖြစ် စုစည်းထားသည်။',
    'Manage collections':'Collection စီမံရန်','LAST 7 DAYS':'ပြီးခဲ့သော ၇ ရက်','Trending this week':'ဒီအပတ် လူကြိုက်အများဆုံး',
    'The top three addons, based on recent downloads and ratings.':'မကြာသေးမီက Download နှင့် Rating များအပေါ် အခြေခံထားသော ထိပ်ဆုံး Addon ၃ ခု။',
    'COMMUNITY IDEAS':'ကွန်မြူနတီ အကြံပြုချက်များ','Request a mod':'Mod တောင်းဆိုရန်',
    'Suggest a mod and let the community vote for what should be made next.':'Mod အကြံပြုပါ။ နောက်ထပ် ဖန်တီးသင့်သောအရာကို ကွန်မြူနတီက မဲပေးနိုင်သည်။',
    'Sort':'စီရန်','Newest':'အသစ်ဆုံး','Most upvoted':'မဲအများဆုံး','Loading requests…':'တောင်းဆိုမှုများကို ဖွင့်နေသည်…',
    'THE PEOPLE BEHIND THE MODS':'Mod များကို ဖန်တီးသူများ','Meet the creators':'ဖန်တီးသူများနှင့် တွေ့ဆုံပါ',
    'Public creator pages, their uploaded mods and verified profiles.':'ဖန်တီးသူ Public Profile၊ တင်ထားသော Mod များနှင့် အတည်ပြုတံဆိပ်။',
    'Loading creators…':'ဖန်တီးသူများကို ဖွင့်နေသည်…','CHOOSE YOUR PLAN':'Plan ရွေးချယ်ပါ',
    'Free or Premium?':'Free သို့မဟုတ် Premium?','Keep browsing for free, or unlock unlimited downloads.':'Free ဖြင့် ဆက်လက်ကြည့်ရှုပါ၊ သို့မဟုတ် Download အကန့်အသတ်မရှိ အသုံးပြုပါ။',
    'START HERE':'စတင်ရန်','MORE FREEDOM':'ပိုမိုလွတ်လပ်မှု','month':'လ',
    'Browse the full library':'Library အားလုံးကို ကြည့်ရှုနိုင်သည်','Up to 5 downloads per day':'တစ်နေ့ Download ၅ ခုအထိ',
    'Ratings and creator profiles':'Rating နှင့် Creator Profile များ','Unlimited addon downloads':'Addon Download အကန့်အသတ်မရှိ',
    'Access to Premium-only addons':'Premium သီးသန့် Addon များ','Current 1–12 month plans':'လက်ရှိ ၁–၁၂ လ Plan များ',
    'View plans & payment':'Plan နှင့် ငွေပေးချေမှု ကြည့်ရန်','Explore addons':'Addon များကို ကြည့်ရန်',
    'No curated collections have been published yet.':'Curated Collection များ မထုတ်ပြန်ရသေးပါ။',
    'No weekly trend data yet. New downloads and ratings will appear here.':'ဒီအပတ် Trend မရှိသေးပါ။ Download နှင့် Rating အသစ်များ ရှိလာလျှင် ပြသပါမည်။',
    'No requests yet. Be the first to suggest a mod.':'တောင်းဆိုချက် မရှိသေးပါ။ ပထမဆုံး Mod ကို အကြံပြုပါ။',
    'Creator profiles will appear here.':'ဖန်တီးသူ Profile များကို ဤနေရာတွင် ပြသပါမည်။',
    'No published mods yet.':'ထုတ်ပြန်ထားသော Mod မရှိသေးပါ။',
    'Close':'ပိတ်ရန်','Save as draft':'Draft သိမ်းရန်','Publish now':'ယခုထုတ်ပြန်ရန်',
    'Create curated collection':'Collection ဖန်တီးရန်','Choose addons':'Addon များရွေးပါ',
    'Choose at least one addon.':'အနည်းဆုံး Addon တစ်ခုရွေးပါ။','Saving collection…':'Collection သိမ်းနေသည်…',
    'Curated collection saved.':'Curated Collection သိမ်းပြီးပါပြီ။','Sign in to post a mod request and vote on suggestions.':'Mod တောင်းဆိုရန်နှင့် မဲပေးရန် Sign in လုပ်ပါ။',
    'Sign in to request':'Sign in လုပ်ရန်','Post a new request':'တောင်းဆိုချက်အသစ်တင်ရန်',
    'Submit request':'တင်သွင်းရန်','Submitting…':'တင်သွင်းနေသည်…','Your mod request has been posted.':'Mod တောင်းဆိုချက်ကို တင်ပြီးပါပြီ။',
    'Request marked as fulfilled.':'တောင်းဆိုချက် ပြီးမြောက်ကြောင်း သတ်မှတ်ပြီးပါပြီ။',
    'Creator verified.':'Creator ကို အတည်ပြုပြီးပါပြီ။','Verified badge removed.':'Verified Badge ကို ဖယ်ရှားပြီးပါပြီ။',
    'Admin permission required.':'Admin ခွင့်ပြုချက် လိုအပ်သည်။','Choose an uploaded addon first.':'တင်ထားသော Addon တစ်ခုကို ရွေးပါ။',
    'Delete this curated collection?':'ဤ Curated Collection ကို ဖျက်မှာ သေချာပါသလား။',
    'Delete':'ဖျက်ရန်','Publish':'ထုတ်ပြန်ရန်','Unpublish':'ပြန်သိမ်းရန်'
  };
  function applyFeatureLanguage() {
    const root = $('mcFeatureHub');
    const shortcuts = document.querySelector('.mc-feature-shortcuts');
    if (!root) return;
    const myanmar = document.documentElement.lang === 'my';
    const reverse = myanmar ? null : Object.fromEntries(Object.entries(FEATURE_MY).map(([en,my]) => [my,en]));
    const dictionary = myanmar ? FEATURE_MY : reverse;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const value = node.nodeValue.trim();
      if (dictionary[value]) node.nodeValue = node.nodeValue.replace(value,dictionary[value]);
    });
    if (shortcuts) shortcuts.querySelectorAll('button').forEach((button) => {
      const value = button.textContent.trim();
      if (dictionary[value]) button.textContent = dictionary[value];
    });
    root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach((node) => {
      const value = node.getAttribute('placeholder');
      if (dictionary[value]) node.setAttribute('placeholder',dictionary[value]);
    });
  }
  const state = {
    user: null,
    profile: null,
    staff: false,
    collections: [],
    requests: [],
    creators: [],
    games: [],
    addons: [],
    trending: [],
    telegramBot: '',
    telegramReady: false,
    requestSort: 'newest',
    activeCreator: null,
    loading: false
  };

  function notify(message, error) {
    const region = $('toastRegion');
    if (!region) { window.alert(message); return; }
    const item = document.createElement('div');
    item.className = 'toast' + (error ? ' error' : '');
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.remove(), 4200);
  }

  function injectHome() {
    if ($('mcFeatureHub')) return;
    const stats = document.querySelector('#homePage .quick-stats');
    const library = $('library');
    if (!stats || !library) return;

    const shortcuts = document.createElement('nav');
    shortcuts.className = 'mc-feature-shortcuts';
    shortcuts.setAttribute('aria-label', 'MineCyber features');
    shortcuts.innerHTML =
      '<button type="button" data-mc-scroll="mcGames">' + tr('Games','ဂိမ်းများ') + '</button>' +
      '<button type="button" data-mc-scroll="mcCollections">' + tr('Collections','Collection များ') + '</button>' +
      '<button type="button" data-mc-scroll="mcTrending">' + tr('Trending','လူကြိုက်များ') + '</button>' +
      '<button type="button" data-mc-scroll="mcRequests">' + tr('Request a mod','Mod တောင်းဆိုရန်') + '</button>' +
      '<button type="button" data-mc-scroll="mcCreators">' + tr('Creators','ဖန်တီးသူများ') + '</button>' +
      '<button type="button" data-mc-scroll="mcPricing">' + tr('Free vs Premium','Free နှင့် Premium') + '</button>';

    const hub = document.createElement('div');
    hub.id = 'mcFeatureHub';
    hub.innerHTML =
      '<section class="mc-feature-section mc-games-section" id="mcGames">' +
        '<div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('CHOOSE YOUR GAME','ဂိမ်းရွေးချယ်ပါ') + '</span><h2>' + tr('One home for your game mods.','သင်နှစ်သက်သော Game Mod များ၏ နေရာတစ်ခု။') + '</h2></div></div>' +
        '<div class="mc-game-grid" id="mcGamesGrid"><article class="mc-game-card mc-game-live"><div class="mc-game-art mc-game-minecraft">▦</div><div><span class="mc-status mc-status-live">' + tr('Available now','အသုံးပြုနိုင်ပြီ') + '</span><h3>Minecraft Bedrock</h3><p>' + tr('Browse addons, maps, textures and skins.','Addon၊ Map၊ Texture နှင့် Skin များကို ရှာဖွေပါ။') + '</p><button type="button" class="mc-action-btn" data-mc-browse-minecraft>' + tr('Browse Minecraft','Minecraft ကိုကြည့်ရန်') + ' <span>↗</span></button></div></article>' +
        '<article class="mc-game-card mc-game-soon"><div class="mc-game-art mc-game-gta">V</div><div><span class="mc-status mc-status-dev">' + tr('UNDER DEVELOPMENT','ဖွံ့ဖြိုးဆဲ') + '</span><h3>Grand Theft Auto V</h3><p>' + tr('GTA V mod support is being prepared. Uploads and downloads are not open yet.','GTA V Mod စနစ်ကို ပြင်ဆင်နေဆဲဖြစ်သည်။ Upload နှင့် Download ကို မဖွင့်သေးပါ။') + '</p><button type="button" class="mc-action-btn" disabled>' + tr('Coming soon','မကြာမီလာမည်') + '</button></div></article></div>' +
      '</section>' +
      '<section class="mc-feature-section" id="mcCollections"><div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('HAND-PICKED BY MINECYBER','MINECYBER မှ ရွေးချယ်ထားသည်') + '</span><h2>' + tr('Curated collections','ရွေးချယ်ထားသော Collection များ') + '</h2><p>' + tr('Great addons gathered into useful playlists.','အသုံးဝင်သော Addon များကို Collection အဖြစ် စုစည်းထားသည်။') + '</p></div><button class="mc-outline-btn" id="mcManageCollections" hidden>' + tr('Manage collections','Collection စီမံရန်') + '</button></div><div class="mc-collection-grid" id="mcCollectionsGrid"><p class="mc-muted">' + tr('Loading collections…','Collection များကို ဖွင့်နေသည်…') + '</p></div><div class="mc-manager" id="mcCollectionsManager" hidden></div></section>' +
      '<section class="mc-feature-section" id="mcTrending"><div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('LAST 7 DAYS','ပြီးခဲ့သော ၇ ရက်') + '</span><h2>' + tr('Trending this week','ဒီအပတ် လူကြိုက်အများဆုံး') + '</h2><p>' + tr('The top three addons, based on recent downloads and ratings.','မကြာသေးမီက Download နှင့် Rating များအပေါ် အခြေခံထားသော ထိပ်ဆုံး Addon ၃ ခု။') + '</p></div></div><div class="mc-trending-grid" id="mcTrendingGrid"><p class="mc-muted">' + tr('Calculating this week’s trends…','ဒီအပတ် Trend များကို တွက်ချက်နေသည်…') + '</p></div></section>' +
      '<section class="mc-feature-section" id="mcRequests"><div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('COMMUNITY IDEAS','ကွန်မြူနတီ အကြံပြုချက်များ') + '</span><h2>' + tr('Request a mod','Mod တောင်းဆိုရန်') + '</h2><p>' + tr('Suggest a mod and let the community vote for what should be made next.','Mod အကြံပြုပါ။ နောက်ထပ် ဖန်တီးသင့်သောအရာကို ကွန်မြူနတီက မဲပေးနိုင်သည်။') + '</p></div><label class="mc-sort-label">' + tr('Sort','စီရန်') + '<select id="mcRequestSort" class="mc-select"><option value="newest">' + tr('Newest','အသစ်ဆုံး') + '</option><option value="popular">' + tr('Most upvoted','မဲအများဆုံး') + '</option></select></label></div><div class="mc-request-layout"><div class="mc-request-form-wrap" id="mcRequestFormWrap"></div><div class="mc-request-list" id="mcRequestList"><p class="mc-muted">' + tr('Loading requests…','တောင်းဆိုမှုများကို ဖွင့်နေသည်…') + '</p></div></div></section>' +
      '<section class="mc-feature-section" id="mcCreators"><div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('THE PEOPLE BEHIND THE MODS','Mod များကို ဖန်တီးသူများ') + '</span><h2>' + tr('Meet the creators','ဖန်တီးသူများနှင့် တွေ့ဆုံပါ') + '</h2><p>' + tr('Public creator pages, their uploaded mods and verified profiles.','ဖန်တီးသူ၏ Public Profile၊ တင်ထားသော Mod များနှင့် အတည်ပြုတံဆိပ်။') + '</p></div></div><div class="mc-creator-grid" id="mcCreatorsGrid"><p class="mc-muted">' + tr('Loading creators…','ဖန်တီးသူများကို ဖွင့်နေသည်…') + '</p></div><div class="mc-creator-detail" id="mcCreatorDetail" hidden></div></section>' +
      '<section class="mc-feature-section mc-pricing-section" id="mcPricing"><div class="mc-section-heading"><div><span class="mc-eyebrow">' + tr('CHOOSE YOUR PLAN','Plan ရွေးချယ်ပါ') + '</span><h2>' + tr('Free or Premium?','Free သို့မဟုတ် Premium?') + '</h2><p>' + tr('Keep browsing for free, or unlock unlimited downloads.','Free ဖြင့် ဆက်လက်ကြည့်ရှုပါ၊ သို့မဟုတ် Download အကန့်အသတ်မရှိ အသုံးပြုပါ။') + '</p></div></div><div class="mc-price-grid"><article class="mc-price-card"><span class="mc-price-kicker">' + tr('START HERE','စတင်ရန်') + '</span><h3>Free</h3><div class="mc-price">0 <small>MMK</small></div><ul><li>' + tr('Browse the full library','Library အားလုံးကို ကြည့်ရှုနိုင်သည်') + '</li><li>' + tr('Up to 5 downloads per day','တစ်နေ့ Download ၅ ခုအထိ') + '</li><li>' + tr('Ratings and creator profiles','Rating နှင့် Creator Profile များ') + '</li></ul><button type="button" class="mc-outline-btn" data-mc-browse-minecraft>' + tr('Explore addons','Addon များကို ကြည့်ရန်') + '</button></article><article class="mc-price-card mc-price-featured"><span class="mc-price-kicker">' + tr('MORE FREEDOM','ပိုမိုလွတ်လပ်မှု') + '</span><h3>Premium</h3><div class="mc-price">5,000 <small>MMK / ' + tr('month','လ') + '</small></div><ul><li>' + tr('Unlimited addon downloads','Addon Download အကန့်အသတ်မရှိ') + '</li><li>' + tr('Access to Premium-only addons','Premium သီးသန့် Addon များ') + '</li><li>' + tr('Current 1–12 month plans','လက်ရှိ ၁–၁၂ လ Plan များ') + '</li></ul><button type="button" class="mc-action-btn" id="mcPremiumCta">' + tr('View plans & payment','Plan နှင့် ငွေပေးချေမှု ကြည့်ရန်') + ' <span>↗</span></button></article></div><p class="mc-price-note">' + tr('Current price schedule: 1 month 5,000 MMK; 3 months 15,000 MMK; 12 months 60,000 MMK. Other durations follow the existing pricing shown in the Premium payment window.','လက်ရှိဈေးနှုန်း — ၁ လ ၅,၀၀၀ ကျပ်၊ ၃ လ ၁၅,၀၀၀ ကျပ်၊ ၁၂ လ ၆၀,၀၀၀ ကျပ်။ အခြားကာလများကို ရှိပြီးသား Premium ငွေပေးချေမှုတွင် ကြည့်နိုင်သည်။') + '</p></section>';

    stats.insertAdjacentElement('afterend', shortcuts);
    shortcuts.insertAdjacentElement('afterend', hub);
  }

  function renderGameCatalogue() {
    const host = $('mcGamesGrid');
    if (!host || !state.games.length) return;
    const minecraft = state.games.find((game) => game.game_key === 'minecraft-bedrock');
    const gta = state.games.find((game) => game.game_key === 'gta-v');
    if (minecraft) {
      const title = host.querySelector('.mc-game-live h3');
      if (title) title.textContent = minecraft.display_name;
    }
    if (gta) {
      const title = host.querySelector('.mc-game-soon h3');
      const description = host.querySelector('.mc-game-soon p');
      if (title) title.textContent = gta.display_name;
      if (description && gta.description) description.textContent = gta.description;
      const status = host.querySelector('.mc-game-soon .mc-status');
      if (status) status.textContent = tr('UNDER DEVELOPMENT','ဖွံ့ဖြိုးဆဲ');
    }
  }

  function canManage() {
    return !!state.user && !state.profile?.is_suspended &&
      (state.profile?.role === 'owner' || state.profile?.role === 'admin' ||
       state.user.id === 'e109cf44-5fba-40fe-8e86-2f34cc7bbd5b');
  }

  function addonButton(addon, label) {
    const image = cover(addon.cover_path);
    return '<button type="button" class="mc-addon-row" data-mc-open-addon="' + esc(addon.id) + '" data-mc-slug="' + esc(addon.slug || addon.id) + '">' +
      (image ? '<img src="' + esc(image) + '" alt="" loading="lazy">' : '<span class="mc-addon-thumb">▧</span>') +
      '<span class="mc-addon-copy"><strong>' + esc(addon.title) + '</strong><small>' + esc(addon.category || 'Addon') + (label ? ' · ' + esc(label) : '') + '</small></span><span class="mc-addon-arrow">↗</span></button>';
  }

  function openAddon(id, slug) {
    const existing = document.querySelector('.addon-card[data-addon="' + String(id).replace(/"/g,'') + '"]');
    if (existing) {
      existing.click();
      return;
    }
    window.location.hash = '#addon/' + encodeURIComponent(slug || id);
    window.location.reload();
  }

  async function loadGames() {
    const result = await client.from('games').select('game_key,display_name,slug,status,description,sort_order').order('sort_order');
    if (result.error) throw result.error;
    state.games = result.data || [];
    renderGameCatalogue();
  }

  async function loadCollections() {
    const query = client.from('curated_collections')
      .select('id,title,slug,description,cover_url,status,created_by,sort_order,created_at')
      .order('sort_order').order('created_at',{ascending:false}).limit(40);
    if (!state.staff) query.eq('status','published');
    const result = await query;
    if (result.error) throw result.error;
    state.collections = result.data || [];
    const host = $('mcCollectionsGrid');
    const manager = $('mcManageCollections');
    if (!host) return;
    if (manager) manager.hidden = !state.staff;
    if (!state.collections.length) {
      host.innerHTML = '<div class="mc-empty">' + tr('No curated collections have been published yet.','Curated Collection များ မထုတ်ပြန်ရသေးပါ။') + '</div>';
    } else {
      const ids = state.collections.map((row) => row.id);
      const itemsResult = await client.from('curated_collection_items').select('collection_id,addon_id,position').in('collection_id',ids).order('position');
      if (itemsResult.error) throw itemsResult.error;
      const itemIds = Array.from(new Set((itemsResult.data || []).map((row) => row.addon_id)));
      const addonsResult = itemIds.length
        ? await client.from('addons').select('id,slug,title,category,cover_path,creator_name').in('id',itemIds).eq('status','published')
        : {data:[],error:null};
      if (addonsResult.error) throw addonsResult.error;
      const addonMap = new Map((addonsResult.data || []).map((row) => [row.id,row]));
      const rowsByCollection = new Map();
      (itemsResult.data || []).forEach((row) => {
        if (!rowsByCollection.has(row.collection_id)) rowsByCollection.set(row.collection_id,[]);
        const addon = addonMap.get(row.addon_id);
        if (addon) rowsByCollection.get(row.collection_id).push(addon);
      });
      host.innerHTML = state.collections.map((collection) => {
        const addons = rowsByCollection.get(collection.id) || [];
        const hero = collection.cover_url || (addons[0] ? cover(addons[0].cover_path) : '');
        return '<article class="mc-collection-card">' +
          (hero ? '<img class="mc-collection-cover" src="' + esc(hero) + '" alt="" loading="lazy">' : '<div class="mc-collection-cover mc-collection-cover-empty">▦</div>') +
          '<div class="mc-collection-body"><div class="mc-card-kicker">' + addons.length + ' ' + tr('addons','Addon များ') + '</div><h3>' + esc(collection.title) + '</h3><p>' + esc(collection.description || '') + '</p>' +
          '<div class="mc-collection-items">' + (addons.length ? addons.slice(0,4).map((addon) => addonButton(addon,'')).join('') : '<span class="mc-muted">' + tr('No published addons in this collection yet.','ဤ Collection တွင် Addon မရှိသေးပါ။') + '</span>') + '</div></div></article>';
      }).join('');
    }
    if (state.staff) renderCollectionsManager();
  }

  async function renderCollectionsManager() {
    const host = $('mcCollectionsManager');
    if (!host || !state.staff) return;
    const addonsResult = await client.from('addons')
      .select('id,title,category,created_at').eq('status','published')
      .order('created_at',{ascending:false}).limit(200);
    if (addonsResult.error) throw addonsResult.error;
    state.addons = addonsResult.data || [];
    host.innerHTML =
      '<div class="mc-manager-heading"><div><strong>' + tr('Curated playlist manager','Curated Playlist စီမံခန့်ခွဲမှု') + '</strong><p>' + tr('Create a public playlist and choose several published addons.','Public Playlist ဖန်တီးပြီး ထုတ်ပြန်ထားသော Addon အများအပြားကို ရွေးချယ်ပါ။') + '</p></div><button type="button" class="mc-outline-btn" id="mcCloseCollectionManager">' + tr('Close','ပိတ်ရန်') + '</button></div>' +
      '<form id="mcCollectionForm" class="mc-form"><div class="mc-form-grid"><label>' + tr('Collection title','Collection အမည်') + '<input class="mc-input" name="title" maxlength="90" required></label><label>' + tr('URL slug','URL အမည်') + '<input class="mc-input" name="slug" maxlength="90" placeholder="starter-packs"></label><label class="mc-form-wide">' + tr('Description','ဖော်ပြချက်') + '<textarea class="mc-input" name="description" rows="2" maxlength="600"></textarea></label><label>' + tr('Status','အခြေအနေ') + '<select class="mc-input" name="status"><option value="published">' + tr('Publish now','ယခုထုတ်ပြန်ရန်') + '</option><option value="draft">' + tr('Save as draft','Draft သိမ်းရန်') + '</option></select></label></div><div class="mc-addon-picker"><strong>' + tr('Choose addons','Addon များရွေးပါ') + '</strong><div class="mc-addon-picker-grid">' +
        (state.addons.length ? state.addons.map((addon) => '<label class="mc-addon-check"><input type="checkbox" name="addonIds" value="' + esc(addon.id) + '"><span><b>' + esc(addon.title) + '</b><small>' + esc(addon.category) + '</small></span></label>').join('') : '<span class="mc-muted">' + tr('No published addons available.','ထုတ်ပြန်ထားသော Addon မရှိပါ။') + '</span>') +
      '</div></div><button class="mc-action-btn" type="submit">' + tr('Create curated collection','Collection ဖန်တီးရန်') + '</button><p class="mc-form-message" id="mcCollectionMessage" role="status"></p></form>' +
      '<div class="mc-manager-list"><strong>' + tr('Existing collections','ရှိပြီးသား Collection များ') + '</strong>' +
      state.collections.map((row) => '<div class="mc-manager-row"><span><b>' + esc(row.title) + '</b><small>' + esc(row.status) + '</small></span><button type="button" class="mc-small-btn" data-mc-toggle-collection="' + esc(row.id) + '" data-status="' + esc(row.status) + '">' + (row.status === 'published' ? tr('Unpublish','ပြန်သိမ်းရန်') : tr('Publish','ထုတ်ပြန်ရန်')) + '</button><button type="button" class="mc-small-btn mc-danger-btn" data-mc-delete-collection="' + esc(row.id) + '">' + tr('Delete','ဖျက်ရန်') + '</button></div>').join('') +
      '</div>';
    $('mcCollectionForm').addEventListener('submit',createCuratedCollection);
    $('mcCloseCollectionManager').addEventListener('click',() => { host.hidden = true; });
  }

  async function createCuratedCollection(event) {
    event.preventDefault();
    if (!canManage()) return notify(tr('Admin permission required.','Admin ခွင့်ပြုချက် လိုအပ်သည်။'),true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const slug = String(data.get('slug') || title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).trim();
    const addonIds = data.getAll('addonIds').map(String);
    const message = $('mcCollectionMessage');
    if (addonIds.length < 1) { message.textContent = tr('Choose at least one addon.','အနည်းဆုံး Addon တစ်ခုရွေးပါ။'); return; }
    message.textContent = tr('Saving collection…','Collection သိမ်းနေသည်…');
    const created = await client.from('curated_collections')
      .insert({title,slug,description:String(data.get('description') || '').trim(),status:String(data.get('status') || 'draft'),created_by:state.user.id})
      .select('id').single();
    if (created.error) { message.textContent = created.error.message; return; }
    const links = addonIds.map((addonId,index) => ({collection_id:created.data.id,addon_id:addonId,position:index}));
    const inserted = await client.from('curated_collection_items').insert(links);
    if (inserted.error) {
      await client.from('curated_collections').delete().eq('id',created.data.id);
      message.textContent = inserted.error.message;
      return;
    }
    notify(tr('Curated collection saved.','Curated Collection သိမ်းပြီးပါပြီ။'));
    await loadCollections();
  }

  async function loadTrending() {
    const result = await client.rpc('get_trending_addons',{p_limit:3});
    if (result.error) throw result.error;
    state.trending = result.data || [];
    const host = $('mcTrendingGrid');
    if (!host) return;
    if (!state.trending.length) {
      host.innerHTML = '<div class="mc-empty">' + tr('No weekly trend data yet. New downloads and ratings will appear here.','ဒီအပတ် Trend မရှိသေးပါ။ Download နှင့် Rating အသစ်များရှိလာလျှင် ပြသပါမည်။') + '</div>';
      return;
    }
    host.innerHTML = state.trending.map((row,index) => {
      const image = cover(row.cover_path);
      const rating = Number(row.average_rating_7d || 0);
      return '<article class="mc-trend-card"><div class="mc-rank">#' + (index+1) + '</div>' +
        (image ? '<img src="' + esc(image) + '" alt="" loading="lazy">' : '<div class="mc-trend-placeholder">▦</div>') +
        '<div class="mc-trend-body"><span class="mc-card-kicker">' + tr('THIS WEEK','ဒီအပတ်') + '</span><h3>' + esc(row.title) + '</h3><p>' + esc(row.short_description || '') + '</p>' +
        '<div class="mc-trend-stats"><span>↓ ' + num(row.downloads_7d) + ' ' + tr('downloads','Download') + '</span><span>★ ' + (rating ? rating.toFixed(1) : '—') + ' (' + num(row.rating_count_7d) + ')</span></div>' +
        '<button type="button" class="mc-text-btn" data-mc-open-addon="' + esc(row.addon_id) + '" data-mc-slug="' + esc(row.slug) + '">' + tr('View addon','Addon ကြည့်ရန်') + ' ↗</button></div></article>';
    }).join('');
  }

  function requestFormMarkup() {
    if (!state.user) {
      return '<div class="mc-request-form"><strong>' + tr('Have an idea?','အကြံရှိပါသလား။') + '</strong><p>' + tr('Sign in to post a mod request and vote on suggestions.','Mod တောင်းဆိုရန်နှင့် မဲပေးရန် Sign in လုပ်ပါ။') + '</p><button type="button" class="mc-action-btn" id="mcRequestSignIn">' + tr('Sign in to request','Sign in လုပ်ရန်') + '</button></div>';
    }
    return '<form class="mc-request-form" id="mcRequestForm"><strong>' + tr('Post a new request','တောင်းဆိုချက်အသစ်တင်ရန်') + '</strong><label>' + tr('What mod would you like?','ဘယ် Mod ကို လိုချင်ပါသလဲ။') + '<input class="mc-input" name="title" maxlength="100" required placeholder="' + tr('e.g. Better vehicles','ဥပမာ — ယာဉ်အသစ်များ') + '"></label><label>' + tr('Details','အသေးစိတ်') + '<textarea class="mc-input" name="description" rows="3" maxlength="1200" placeholder="' + tr('Describe the features you want…','လိုချင်သော Feature များကို ဖော်ပြပါ…') + '"></textarea></label><div class="mc-form-grid"><label>' + tr('Game','ဂိမ်း') + '<select class="mc-input" name="game_key"><option value="minecraft-bedrock">Minecraft Bedrock</option><option value="gta-v" disabled>Grand Theft Auto V — ' + tr('Under development','ဖွံ့ဖြိုးဆဲ') + '</option></select></label><label>' + tr('Category','အမျိုးအစား') + '<select class="mc-input" name="category"><option>Mods</option><option>Texture Packs</option><option>Maps</option><option>Skins</option><option>Other</option></select></label></div><button type="submit" class="mc-action-btn">' + tr('Submit request','တင်သွင်းရန်') + '</button><p class="mc-form-message" id="mcRequestMessage" role="status"></p></form>';
  }

  async function loadRequests() {
    const formHost = $('mcRequestFormWrap');
    if (formHost) {
      formHost.innerHTML = requestFormMarkup();
      $('mcRequestSignIn')?.addEventListener('click',() => $('menuSignIn')?.click());
      $('mcRequestForm')?.addEventListener('submit',submitModRequest);
    }
    const result = await client.from('mod_requests')
      .select('id,user_id,game_key,title,description,category,status,upvote_count,fulfilled_addon_id,created_at')
      .in('status',['open','fulfilled']).order(state.requestSort === 'popular' ? 'upvote_count' : 'created_at',{ascending:false}).limit(60);
    if (result.error) throw result.error;
    state.requests = result.data || [];
    const ids = state.requests.map((row) => row.id);
    const userIds = Array.from(new Set(state.requests.map((row) => row.user_id)));
    const addonIds = Array.from(new Set(state.requests.map((row) => row.fulfilled_addon_id).filter(Boolean)));
    const [votesResult,profilesResult,addonsResult] = await Promise.all([
      ids.length && state.user ? client.from('mod_request_votes').select('request_id').in('request_id',ids).eq('user_id',state.user.id) : {data:[],error:null},
      userIds.length ? client.from('creator_public_profiles').select('user_id,username,avatar_url').in('user_id',userIds) : {data:[],error:null},
      addonIds.length ? client.from('addons').select('id,slug,title,category,cover_path').in('id',addonIds) : {data:[],error:null}
    ]);
    if (votesResult.error) throw votesResult.error;
    if (profilesResult.error) throw profilesResult.error;
    if (addonsResult.error) throw addonsResult.error;
    const votedRequests = new Set((votesResult.data || []).map((row) => row.request_id));
    const profiles = new Map((profilesResult.data || []).map((row) => [row.user_id,row]));
    const addons = new Map((addonsResult.data || []).map((row) => [row.id,row]));
    const rows = state.requests.slice();
    const host = $('mcRequestList');
    if (!host) return;
    if (!rows.length) {
      host.innerHTML = '<div class="mc-empty">' + tr('No requests yet. Be the first to suggest a mod.','တောင်းဆိုချက် မရှိသေးပါ။ ပထမဆုံး Mod ကို အကြံပြုပါ။') + '</div>';
      return;
    }
    host.innerHTML = rows.map((row) => {
      const author = profiles.get(row.user_id);
      const voteCount = Number(row.upvote_count || 0);
      const voted = state.user && votedRequests.has(row.id);
      const fulfilled = addons.get(row.fulfilled_addon_id);
      const adminControls = state.staff && row.status === 'open'
        ? '<div class="mc-fulfill-controls"><select class="mc-select" data-mc-fulfill-select="' + esc(row.id) + '"><option value="">' + tr('Choose uploaded addon…','တင်ပြီးသော Addon ကိုရွေးပါ…') + '</option>' + state.addonsForFulfillment.map((addon) => '<option value="' + esc(addon.id) + '">' + esc(addon.title) + '</option>').join('') + '</select><button class="mc-small-btn" type="button" data-mc-fulfill="' + esc(row.id) + '">' + tr('Mark fulfilled','ပြီးမြောက်ကြောင်း သတ်မှတ်ရန်') + '</button></div>'
        : '';
      return '<article class="mc-request-card"><div class="mc-vote-column"><button type="button" class="mc-vote-btn' + (voted ? ' is-voted' : '') + '" data-mc-vote="' + esc(row.id) + '" aria-label="' + tr('Upvote request','မဲပေးရန်') + '" ' + (row.status !== 'open' ? 'disabled' : '') + '>▲</button><strong>' + num(voteCount) + '</strong></div><div class="mc-request-content"><div class="mc-request-meta"><span>' + esc(author?.username || tr('MineCyber member','MineCyber အသုံးပြုသူ')) + '</span><span>·</span><span>' + date(row.created_at) + '</span><span class="mc-request-status ' + (row.status === 'fulfilled' ? 'is-fulfilled' : '') + '">' + (row.status === 'fulfilled' ? tr('FULFILLED','ပြီးမြောက်ပြီ') : tr('OPEN','ဖွင့်ထားသည်')) + '</span></div><h3>' + esc(row.title) + '</h3><p>' + esc(row.description || '') + '</p><div class="mc-request-tags"><span>' + esc(row.game_key === 'gta-v' ? 'GTA V' : 'Minecraft Bedrock') + '</span><span>' + esc(row.category) + '</span></div>' +
        (fulfilled ? '<div class="mc-fulfilled-link"><span>' + tr('Fulfilled by','ဖြည့်ဆည်းပေးခဲ့သည်') + '</span>' + addonButton(fulfilled,'') + '</div>' : '') + adminControls + '</div></article>';
    }).join('');
  }

  async function submitModRequest(event) {
    event.preventDefault();
    if (!state.user) return $('menuSignIn')?.click();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') || '').trim();
    const message = $('mcRequestMessage');
    message.textContent = tr('Submitting…','တင်သွင်းနေသည်…');
    const result = await client.from('mod_requests').insert({
      user_id:state.user.id,
      game_key:'minecraft-bedrock',
      title,
      description:String(data.get('description') || '').trim(),
      category:String(data.get('category') || 'Other'),
      status:'open'
    });
    if (result.error) { message.textContent = result.error.message; return; }
    notify(tr('Your mod request has been posted.','Mod တောင်းဆိုချက်ကို တင်ပြီးပါပြီ။'));
    event.currentTarget.reset();
    await loadRequests();
  }

  async function loadCreators() {
    const result = await client.from('creator_public_profiles')
      .select('user_id,username,bio,avatar_url,joined_at')
      .order('username',{ascending:true}).limit(150);
    if (result.error) throw result.error;
    state.creators = result.data || [];
    const userIds = state.creators.map((row) => row.user_id);
    const [verifiedResult,addonsResult] = await Promise.all([
      userIds.length ? client.from('verified_creators').select('user_id').in('user_id',userIds) : {data:[],error:null},
      userIds.length ? client.from('addons').select('id,slug,title,category,cover_path,creator_id,download_count').in('creator_id',userIds).eq('status','published').order('created_at',{ascending:false}).limit(500) : {data:[],error:null}
    ]);
    if (verifiedResult.error) throw verifiedResult.error;
    if (addonsResult.error) throw addonsResult.error;
    const verified = new Set((verifiedResult.data || []).map((row) => row.user_id));
    const addons = addonsResult.data || [];
    const host = $('mcCreatorsGrid');
    if (!host) return;
    if (!state.creators.length) {
      host.innerHTML = '<div class="mc-empty">' + tr('Creator profiles will appear here.','ဖန်တီးသူ Profile များကို ဤနေရာတွင် ပြသပါမည်။') + '</div>';
      return;
    }
    host.innerHTML = state.creators.map((creator) => {
      const count = addons.filter((addon) => addon.creator_id === creator.user_id).length;
      const avatar = creator.avatar_url && /^https:\/\//i.test(creator.avatar_url) ? creator.avatar_url : '';
      const isVerified = verified.has(creator.user_id);
      return '<article class="mc-creator-card"><button type="button" class="mc-creator-open" data-mc-creator="' + esc(creator.user_id) + '">' +
        (avatar ? '<img src="' + esc(avatar) + '" alt="" loading="lazy">' : '<span class="mc-creator-avatar">' + esc((creator.username || 'P').slice(0,1).toUpperCase()) + '</span>') +
        '<span class="mc-creator-copy"><strong>' + esc(creator.username) + (isVerified ? ' <span class="mc-verified" title="Verified creator" aria-label="Verified creator">✓</span>' : '') + '</strong><small>' + count + ' ' + tr('uploaded mods','တင်ထားသော Mod') + '</small><small>' + tr('Joined','ဝင်ရောက်သည့်နေ့') + ' ' + date(creator.joined_at) + '</small></span></button>' +
        (state.staff ? '<button type="button" class="mc-verify-btn" data-mc-verify="' + esc(creator.user_id) + '" data-verified="' + (isVerified ? 'true' : 'false') + '">' + (isVerified ? tr('Remove badge','Badge ဖယ်ရန်') : tr('Verify creator','အတည်ပြုရန်')) + '</button>' : '') +
        '</article>';
    }).join('');
    host.dataset.creatorAddonIds = JSON.stringify(addons.map((row) => row.id));
    host._creatorAddons = addons;
  }

  function renderCreatorDetail(userId) {
    const creator = state.creators.find((row) => row.user_id === userId);
    const host = $('mcCreatorDetail');
    if (!creator || !host) return;
    const addons = ($('mcCreatorsGrid')._creatorAddons || []).filter((row) => row.creator_id === userId);
    const verified = $('mcCreatorsGrid').querySelector('[data-mc-creator="' + userId + '"] .mc-verified');
    host.hidden = false;
    host.innerHTML = '<div class="mc-creator-detail-head"><button type="button" class="mc-outline-btn" id="mcCreatorClose">' + tr('Close','ပိတ်ရန်') + ' ×</button><div class="mc-creator-profile">' +
      (creator.avatar_url && /^https:\/\//i.test(creator.avatar_url) ? '<img src="' + esc(creator.avatar_url) + '" alt="">' : '<span class="mc-creator-avatar mc-creator-avatar-large">' + esc((creator.username || 'P').slice(0,1).toUpperCase()) + '</span>') +
      '<div><span class="mc-eyebrow">' + tr('PUBLIC CREATOR PROFILE','PUBLIC CREATOR PROFILE') + '</span><h3>' + esc(creator.username) + (verified ? ' <span class="mc-verified">✓</span>' : '') + '</h3><p>' + esc(creator.bio || tr('This creator has not added a bio yet.','ဖန်တီးသူသည် Bio မထည့်ရသေးပါ။')) + '</p><small>' + tr('Joined','ဝင်ရောက်သည့်နေ့') + ' ' + date(creator.joined_at) + ' · ' + addons.length + ' ' + tr('published mods','ထုတ်ပြန်ထားသော Mod') + '</small></div></div></div>' +
      '<div class="mc-creator-mods"><h4>' + tr('Uploaded mods','တင်ထားသော Mod များ') + '</h4>' + (addons.length ? addons.map((addon) => addonButton(addon,'↓ ' + num(addon.download_count))).join('') : '<p class="mc-muted">' + tr('No published mods yet.','ထုတ်ပြန်ထားသော Mod မရှိသေးပါ။') + '</p>') + '</div>';
    $('mcCreatorClose').addEventListener('click',() => { host.hidden = true; });
  }

  async function toggleCreatorVerified(userId, verified) {
    if (!canManage()) return;
    let result;
    if (verified) {
      result = await client.from('verified_creators').delete().eq('user_id',userId);
    } else {
      result = await client.from('verified_creators').upsert({user_id:userId,verified_by:state.user.id},{onConflict:'user_id'});
    }
    if (result.error) return notify(result.error.message,true);
    notify(verified ? tr('Verified badge removed.','Verified Badge ကို ဖယ်ရှားပြီးပါပြီ။') : tr('Creator verified.','Creator ကို အတည်ပြုပြီးပါပြီ။'));
    await loadCreators();
  }

  async function setupRequestFulfillment() {
    if (!state.staff) { state.addonsForFulfillment = []; return; }
    const result = await client.from('addons').select('id,title').eq('status','published').order('created_at',{ascending:false}).limit(300);
    if (result.error) throw result.error;
    state.addonsForFulfillment = result.data || [];
  }

  async function markRequestFulfilled(id) {
    if (!canManage()) return;
    const select = document.querySelector('[data-mc-fulfill-select="' + id + '"]');
    const addonId = select?.value;
    if (!addonId) return notify(tr('Choose an uploaded addon first.','တင်ထားသော Addon တစ်ခုကို ရွေးပါ။'),true);
    const result = await client.from('mod_requests').update({
      status:'fulfilled',
      fulfilled_addon_id:addonId,
      fulfilled_by:state.user.id,
      fulfilled_at:new Date().toISOString(),
      updated_at:new Date().toISOString()
    }).eq('id',id);
    if (result.error) return notify(result.error.message,true);
    notify(tr('Request marked as fulfilled.','တောင်းဆိုချက် ပြီးမြောက်ကြောင်း သတ်မှတ်ပြီးပါပြီ။'));
    await loadRequests();
  }

  async function toggleRequestVote(requestId) {
    if (!state.user) return $('menuSignIn')?.click();
    const existing = await client.from('mod_request_votes').select('request_id')
      .eq('request_id',requestId).eq('user_id',state.user.id).maybeSingle();
    if (existing.error) return notify(existing.error.message,true);
    const result = existing.data
      ? await client.from('mod_request_votes').delete().eq('request_id',requestId).eq('user_id',state.user.id)
      : await client.from('mod_request_votes').insert({request_id:requestId,user_id:state.user.id});
    if (result.error) return notify(result.error.message,true);
    await loadRequests();
  }

  async function manageCollection(id, action, status) {
    if (!canManage()) return;
    let result;
    if (action === 'delete') {
      if (!window.confirm(tr('Delete this curated collection?','ဤ Curated Collection ကို ဖျက်မှာ သေချာပါသလား။'))) return;
      result = await client.from('curated_collections').delete().eq('id',id);
    } else {
      result = await client.from('curated_collections').update({status:status === 'published' ? 'draft' : 'published',updated_at:new Date().toISOString()}).eq('id',id);
    }
    if (result.error) return notify(result.error.message,true);
    await loadCollections();
  }

  async function loadTelegramWidget() {
    const form = $('authForm');
    if (!form) return;
    let block = $('mcTelegramAuth');
    if (!block) {
      block = document.createElement('div');
      block.id = 'mcTelegramAuth';
      block.className = 'mc-telegram-auth';
      block.innerHTML = '<div class="mc-telegram-divider"><span>' + tr('OR','သို့မဟုတ်') + '</span></div><div class="mc-telegram-copy"><strong>' + tr('Continue with Telegram','Telegram ဖြင့် ဆက်လက်ရန်') + '</strong><small id="mcTelegramHint">' + tr('Loading Telegram login…','Telegram Login ကို ဖွင့်နေသည်…') + '</small></div><div id="mcTelegramWidget" class="mc-telegram-widget"></div><p class="mc-form-message" id="mcTelegramMessage" role="status"></p>';
      form.insertAdjacentElement('afterend',block);
    }
    try {
      const response = await fetch('/api/telegram-auth?config=1',{headers:{Accept:'application/json'},cache:'no-store'});
      const result = await response.json();
      if (!response.ok || !result.enabled || !result.botUsername) {
        $('mcTelegramHint').textContent = tr('Telegram sign-in is waiting for the Owner to finish bot setup. Email and password login are still available.','Telegram Bot ကို Owner မှ မသတ်မှတ်ရသေးပါ။ Email နှင့် Password Login ကို ဆက်လက်အသုံးပြုနိုင်သည်။');
        return;
      }
      state.telegramBot = result.botUsername;
      state.telegramReady = true;
      $('mcTelegramHint').textContent = tr('Secure Telegram account verification','Telegram အကောင့်ကို လုံခြုံစွာ အတည်ပြုမည်');
      const mount = $('mcTelegramWidget');
      mount.innerHTML = '';
      window.onMineCyberTelegramAuth = async function(telegramUser) {
        const message = $('mcTelegramMessage');
        if (message) message.textContent = tr('Verifying your Telegram account…','Telegram အကောင့်ကို အတည်ပြုနေသည်…');
        try {
          const sessionResult = await client.auth.getSession();
          const session = sessionResult.data?.session;
          const action = session?.access_token ? 'link' : 'login';
          const headers = {'Content-Type':'application/json','Accept':'application/json'};
          if (session?.access_token) headers.Authorization = 'Bearer ' + session.access_token;
          const authResponse = await fetch('/api/telegram-auth',{
            method:'POST',headers,body:JSON.stringify({action,auth:telegramUser})
          });
          const authResult = await authResponse.json();
          if (!authResponse.ok) throw new Error(authResult.message || tr('Telegram login failed.','Telegram Login မအောင်မြင်ပါ။'));
          if (authResult.linked) {
            if (message) message.textContent = tr('Telegram has been linked to your MineCyber account.','Telegram ကို MineCyber အကောင့်နှင့် ချိတ်ဆက်ပြီးပါပြီ။');
            notify(tr('Telegram linked successfully.','Telegram ချိတ်ဆက်ပြီးပါပြီ။'));
          } else {
            const verified = await client.auth.verifyOtp({
              type:'magiclink',
              email:authResult.email,
              token_hash:authResult.token_hash
            });
            if (verified.error) throw verified.error;
            if (message) message.textContent = tr('You are signed in with Telegram.','Telegram ဖြင့် Login ဝင်ပြီးပါပြီ။');
            notify(tr('Signed in with Telegram.','Telegram ဖြင့် Login ဝင်ပြီးပါပြီ။'));
            $('authModal').hidden = true;
            document.body.classList.remove('modal-open');
          }
        } catch (error) {
          if (message) message.textContent = error.message || tr('Telegram verification failed.','Telegram အတည်ပြုမှု မအောင်မြင်ပါ။');
        }
      };
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://telegram.org/js/telegram-widget.js?22';
      script.setAttribute('data-telegram-login',state.telegramBot);
      script.setAttribute('data-size','large');
      script.setAttribute('data-userpic','false');
      script.setAttribute('data-onauth','onMineCyberTelegramAuth(user)');
      mount.appendChild(script);
    } catch (error) {
      $('mcTelegramHint').textContent = tr('Telegram login is temporarily unavailable.','Telegram Login ကို ယာယီအသုံးမပြုနိုင်ပါ။');
    }
  }

  async function loadProfile() {
    const sessionResult = await client.auth.getSession();
    state.user = sessionResult.data?.session?.user || null;
    state.profile = null;
    if (state.user) {
      const result = await client.from('profiles').select('id,role,is_suspended,plan,premium_until').eq('id',state.user.id).maybeSingle();
      if (!result.error) state.profile = result.data;
    }
    state.staff = canManage();
  }

  async function refreshAll() {
    if (state.loading) return;
    state.loading = true;
    try {
      await loadProfile();
      await Promise.all([
        loadGames(),
        loadCollections(),
        loadTrending(),
        setupRequestFulfillment(),
        loadCreators()
      ]);
      await loadRequests();
    } catch (error) {
      console.error('MineCyber community features failed:',error);
      const host = $('mcCollectionsGrid');
      if (host && !state.collections.length) host.innerHTML = '<div class="mc-empty">' + tr('A feature is temporarily unavailable. Please refresh.','Feature ကို ယာယီအသုံးမပြုနိုင်ပါ။ Refresh လုပ်ပါ။') + '</div>';
    } finally {
      state.loading = false;
    }
  }

  document.addEventListener('click',(event) => {
    const scroll = event.target.closest('[data-mc-scroll]');
    if (scroll) {
      const target = $(scroll.dataset.mcScroll);
      target?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    if (event.target.closest('[data-mc-browse-minecraft]')) {
      $('library')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    const addon = event.target.closest('[data-mc-open-addon]');
    if (addon) {
      openAddon(addon.dataset.mcOpenAddon,addon.dataset.mcSlug);
      return;
    }
    const creator = event.target.closest('[data-mc-creator]');
    if (creator) {
      renderCreatorDetail(creator.dataset.mcCreator);
      return;
    }
    const verify = event.target.closest('[data-mc-verify]');
    if (verify) {
      const isVerified = verify.dataset.verified === 'true';
      void toggleCreatorVerified(verify.dataset.mcVerify,isVerified);
      return;
    }
    const vote = event.target.closest('[data-mc-vote]');
    if (vote) { void toggleRequestVote(vote.dataset.mcVote); return; }
    const fulfill = event.target.closest('[data-mc-fulfill]');
    if (fulfill) { void markRequestFulfilled(fulfill.dataset.mcFulfill); return; }
    const manage = event.target.closest('[data-mc-toggle-collection]');
    if (manage) { void manageCollection(manage.dataset.mcToggleCollection,'toggle',manage.dataset.status); return; }
    const remove = event.target.closest('[data-mc-delete-collection]');
    if (remove) { void manageCollection(remove.dataset.mcDeleteCollection,'delete',''); return; }
  });

  $('mcRequestSort')?.addEventListener('change',(event) => {
    state.requestSort = event.target.value;
    void loadRequests();
  });
  $('mcManageCollections')?.addEventListener('click',() => {
    const host = $('mcCollectionsManager');
    if (!host) return;
    host.hidden = false;
    void renderCollectionsManager();
  });
  $('mcPremiumCta')?.addEventListener('click',() => $('premiumButton')?.click());
  document.addEventListener('click',(event) => {
    if (event.target.closest('#languageToggle')) {
      window.setTimeout(() => {
        applyFeatureLanguage();
        void refreshAll();
      },0);
    }
  });

  client.auth.onAuthStateChange(() => {
    window.setTimeout(async () => {
      await loadProfile();
      await Promise.allSettled([loadCollections(),setupRequestFulfillment(),loadRequests(),loadCreators()]);
      if (!$('mcTelegramMessage')?.textContent) void loadTelegramWidget();
    },0);
  });

  injectHome();
  if ($('mcFeatureHub')) {
    state.addonsForFulfillment = [];
    void loadTelegramWidget();
    void refreshAll();
  }
})();