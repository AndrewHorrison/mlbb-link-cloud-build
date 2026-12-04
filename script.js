'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const slugify = (value = '') => String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
  const formatDate = (value) => value ? new Date(value).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'}) : '—';
  const formatBytes = (bytes) => { if (!bytes) return '—'; const units=['B','KB','MB','GB']; let size=bytes, index=0; while(size>=1024 && index<units.length-1){size/=1024;index++;} return `${size.toFixed(index ? 1 : 0)} ${units[index]}`; };
  function parseDriveFileId(value = '') {
    const raw = String(value).trim();
    if (!raw) return '';
    if (/^[A-Za-z0-9_-]{10,}$/.test(raw)) return raw;
    try {
      const url = new URL(raw);
      if (!['drive.google.com','docs.google.com','drive.usercontent.google.com'].includes(url.hostname)) return '';
      const pathMatch = url.pathname.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
      const id = pathMatch?.[1] || url.searchParams.get('id') || '';
      return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : '';
    } catch { return ''; }
  }
  const BEDROCK_FILE_EXTENSIONS = Object.freeze([
    'mcaddon', 'mceditoraddon', 'mcmeta', 'mcpack', 'mcproject',
    'mcshortcut', 'mcstructure', 'mctemplate', 'mcworld', 'mcfunction', 'zip'
  ]);
  const BEDROCK_FILE_TYPES_LABEL = '.mcaddon, .mceditoraddon, .mcpack, .mcworld, .mctemplate, .mcproject, .mcstructure, .mcfunction, .mcmeta, .mcshortcut and .zip';

  function validAddonFileName(name = '') {
    const extension = String(name).trim().toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
    return BEDROCK_FILE_EXTENSIONS.includes(extension);
  }

  // A failed cover should never leave a broken-image icon in the library or detail view.
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-minecyber-cover')) return;
    const fallback = document.createElement('div');
    fallback.className = image.closest('.detail-cover-large') ? 'detail-art cover-moss' : 'cover-art cover-moss';
    fallback.textContent = '🧱';
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', 'Cover image unavailable');
    image.replaceWith(fallback);
  }, true);

  let supabase = null;
  let isConnected = false;
  let currentUser = null;
  let profile = null;
  let currentRole = 'guest';
  let currentCategory = 'All';
  let addonList = [];
  let selectedAddon = null;
  let selectedAddonLifetimeOwned = false;
  let currentPurchaseAddon = null;
  let currentEditAddon = null;
  let currentUpdateAddon = null;
  let authMode = 'signin';
  let dailyUsage = 0;
  let toastTimer = null;
  let glassEnabled = true; // shared site default from Supabase
  let localGlassOverride = null; // personal browser-only preference for visitors and normal users
  let glassSettingBusy = false;
  try {
    const savedGlass = localStorage.getItem('minecyber-glass-override');
    if (savedGlass === 'on') localGlassOverride = true;
    if (savedGlass === 'off') localGlassOverride = false;
  } catch (_) {}


  const isOwner = () => currentRole === 'owner' && !profile?.is_suspended;
  const isAdmin = () => !profile?.is_suspended && (currentRole === 'admin' || currentRole === 'owner');
  const canUploadAddons = () => !profile?.is_suspended && ['creator', 'admin', 'owner'].includes(currentRole);
  const isPremium = () => isOwner() || (!!profile && profile.plan === 'premium' && profile.premium_until && new Date(profile.premium_until).getTime() > Date.now());

  function showToast(message, kind = 'normal') {
    const toast = $('toast');
    toast.textContent = message;
    toast.style.borderColor = kind === 'error' ? 'rgba(233,154,154,.35)' : '';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  function openModal(id) { $(id).hidden = false; document.body.style.overflow = 'hidden'; }
  function closeModal(id) { $(id).hidden = true; if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.style.overflow = ''; }
  function setMessage(id, message, error = false) { const node=$(id); node.textContent=message||''; node.classList.toggle('error', !!error); }

  function effectiveGlassPreference() {
    return localGlassOverride === null ? glassEnabled : localGlassOverride;
  }
  function applyGlassPreference() {
    const effective = effectiveGlassPreference();
    document.body.classList.toggle('glass-off', !effective);
    const toggle = $('glassToggle');
    const status = $('glassValue');
    if (toggle) {
      // Every visitor can turn glass off locally. Admins/Owners change the shared default.
      toggle.hidden = false;
      toggle.disabled = glassSettingBusy;
      toggle.setAttribute('aria-checked', String(effective));
      toggle.setAttribute('aria-label', effective ? 'Turn Liquid Glass off' : 'Turn Liquid Glass on');
      toggle.title = isAdmin()
        ? 'Change Liquid Glass for the whole site'
        : 'Change Liquid Glass on this device';
    }
    const quickToggle = $('glassQuickToggle');
    if (quickToggle) {
      quickToggle.disabled = glassSettingBusy;
      quickToggle.setAttribute('aria-pressed', String(effective));
      quickToggle.setAttribute('aria-label', effective ? 'Turn Liquid Glass off' : 'Turn Liquid Glass on');
      quickToggle.title = effective ? 'Liquid Glass: On · click to turn off' : 'Liquid Glass: Off · click to turn on';
      quickToggle.textContent = effective ? '◐' : '◑';
    }
    if (status) {
      if (isAdmin() && localGlassOverride === null) {
        status.textContent = glassEnabled ? 'On for everyone' : 'Off for everyone';
      } else if (localGlassOverride !== null) {
        status.textContent = effective ? 'On · this device only' : 'Off · this device only';
      } else {
        status.textContent = glassEnabled ? 'On' : 'Off';
      }
    }
  }
  async function loadGlassPreference() {
    if (!isConnected) { applyGlassPreference(); return; }
    const { data, error } = await supabase
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', 'liquid_glass_enabled')
      .maybeSingle();
    if (error) {
      console.error('Could not load site appearance setting:', error);
    } else if (data) {
      glassEnabled = data.setting_value !== false;
    }
    applyGlassPreference();
  }
  async function toggleGlassPreference() {
    if (glassSettingBusy) return;
    // Owner/Admin changes are stored globally in Supabase.
    if (isConnected && isAdmin()) {
      const nextValue = !effectiveGlassPreference();
      glassSettingBusy = true;
      applyGlassPreference();
      const { error } = await supabase
        .from('site_settings')
        .update({ setting_value: nextValue, updated_at: new Date().toISOString() })
        .eq('setting_key', 'liquid_glass_enabled');
      glassSettingBusy = false;
      if (error) {
        console.error('Could not update site appearance setting:', error);
        showToast('Could not update the site-wide Liquid Glass setting.', 'error');
        applyGlassPreference();
        return;
      }
      glassEnabled = nextValue;
      localGlassOverride = null;
      try { localStorage.removeItem('minecyber-glass-override'); } catch (_) {}
      applyGlassPreference();
      showToast(glassEnabled ? 'Liquid Glass is on for everyone.' : 'Liquid Glass is off for everyone.');
      return;
    }
    // Guests and regular users can still opt out locally without needing an account.
    localGlassOverride = !effectiveGlassPreference();
    try {
      localStorage.setItem('minecyber-glass-override', localGlassOverride ? 'on' : 'off');
    } catch (_) {}
    applyGlassPreference();
    showToast(localGlassOverride ? 'Liquid Glass is off on this device.' : 'Liquid Glass is on on this device.');
  }

  function getStoragePublicUrl(bucket, value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    // Older addon rows may already contain a complete URL instead of a Storage object path.
    if (/^https?:\/\//i.test(raw)) return raw;
    const prefix = bucket + '/';
    const path = raw.replace(/^\/+/, '').startsWith(prefix)
      ? raw.replace(/^\/+/, '').slice(prefix.length)
      : raw.replace(/^\/+/, '');
    const base = String(window.MINECYBER_CONFIG?.supabaseUrl || '').replace(/\/+$/, '');
    if (!base || !path) return '';
    const encodedPath = path.split('/').map(part => encodeURIComponent(part)).join('/');
    return base + '/storage/v1/object/public/' + encodeURIComponent(bucket) + '/' + encodedPath;
  }
  function getCoverUrl(addon) {
    const value = addon.cover_url || addon.cover_path || '';
    if (!value) return '';
    // Build the public URL from the saved object path so URLs remain consistent
    // across Supabase JS versions and old rows containing a full URL.
    return getStoragePublicUrl('addon-covers', value);
  }
  function cardMarkup(addon) {
    const cover = getCoverUrl(addon);
    const style = addon.cover_style || 'cover-moss';
    const image = cover ? `<img data-minecyber-cover loading="lazy" decoding="async" src="${escapeHtml(cover)}" alt="${escapeHtml(addon.title)} cover">` : `<div class="cover-art ${escapeHtml(style)}"><span class="cover-icon">${escapeHtml(addon.icon || '🧱')}</span></div>`;
    const accessBadge = addon.lifetime_access_enabled
      ? `<span class="addon-access-badge addon-lifetime-badge">Optional lifetime · ${Number(addon.lifetime_price_mmk||0).toLocaleString('en-US')} MMK</span>`
      : addon.is_premium ? '<span class="addon-access-badge addon-premium-badge">Premium label · free download</span>' : '';
    return `<article class="addon-card" data-addon="${escapeHtml(addon.id)}" tabindex="0" role="button" aria-label="View ${escapeHtml(addon.title)}"><div class="addon-cover">${image}</div><span class="addon-name">${escapeHtml(addon.title)}</span><span class="addon-stats">${Number(addon.view_count||0).toLocaleString('en-US')} views · ${Number(addon.download_count||0).toLocaleString('en-US')} downloads</span>${accessBadge}</article>`;
  }
  let addonLoadState = 'loading';

  function renderAddons() {
    const term = $('searchInput').value.trim().toLowerCase();
    let items = addonList.filter((addon) => (currentCategory === 'All' || addon.category === currentCategory) && `${addon.title} ${addon.short_description || ''} ${addon.category || ''}`.toLowerCase().includes(term));
    const sort = $('sortSelect').value;
    if (sort === 'popular') items.sort((a,b) => (b.view_count||0)-(a.view_count||0) || (b.download_count||0)-(a.download_count||0));
    else if (sort === 'name') items.sort((a,b) => a.title.localeCompare(b.title));
    else items.sort((a,b) => new Date(b.created_at||0)-new Date(a.created_at||0));
    $('addonGrid').innerHTML = items.map(cardMarkup).join('');

    const empty = $('emptyState');
    empty.hidden = items.length > 0;
    if (items.length === 0) {
      const title = empty.querySelector('strong');
      const description = empty.querySelector('p');
      if (addonList.length === 0) {
        title.textContent = addonLoadState === 'offline' ? 'Addon database unavailable' : addonLoadState === 'error' ? 'Could not load addons' : 'No addons published yet';
        description.textContent = addonLoadState === 'offline'
          ? 'MineCyber could not connect to its addon database.'
          : addonLoadState === 'error'
            ? 'Check your connection and try again.'
            : 'Published uploads will appear here.';
      } else {
        title.textContent = 'No addons found';
        description.textContent = 'Try another name or category.';
      }
    }
    $('resultsLabel').textContent = term || currentCategory !== 'All'
      ? `${items.length} addon${items.length===1?'':'s'} found`
      : 'Browse the community library';
  }

  // Profile photos are intentionally local to this browser/device; they never upload to Supabase.
  function localAvatarStorageKey() {
    return currentUser?.id ? `minecyber-profile-photo:${currentUser.id}` : '';
  }
  function getLocalAvatar() {
    const key = localAvatarStorageKey();
    if (!key) return '';
    try { return localStorage.getItem(key) || ''; } catch (_) { return ''; }
  }
  function paintAvatar(elementId, initial, photoDataUrl) {
    const element = $(elementId);
    if (photoDataUrl) {
      const image = document.createElement('img');
      image.src = photoDataUrl;
      image.alt = 'Profile picture';
      element.replaceChildren(image);
    } else {
      element.textContent = initial;
    }
    element.classList.toggle('has-photo', !!photoDataUrl);
  }
  async function compressProfilePhoto(file) {
    if (!file || !file.type.startsWith('image/')) throw new Error('Choose a PNG, JPG or WebP image.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image smaller than 8 MB.');
    const objectUrl = URL.createObjectURL(file);
    let source = null;
    try {
      if (typeof createImageBitmap === 'function') {
        source = await createImageBitmap(file);
      } else {
        source = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('This image could not be opened.'));
          image.src = objectUrl;
        });
      }
      const width = source.width || source.naturalWidth;
      const height = source.height || source.naturalHeight;
      if (!width || !height) throw new Error('This image could not be opened.');
      const scale = Math.min(1, 384 / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser cannot prepare this image.');
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      let blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.8));
      if (!blob) throw new Error('Your browser could not compress this image.');
      if (blob.size > 650 * 1024) {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.62));
      }
      if (!blob || blob.size > 800 * 1024) {
        throw new Error('This photo is too large after compression. Try a different image.');
      }
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not save this photo.'));
        reader.readAsDataURL(blob);
      });
    } finally {
      if (source?.close) source.close();
      URL.revokeObjectURL(objectUrl);
    }
  }
  async function handleProfilePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const key = localAvatarStorageKey();
    if (!key) {
      showToast('Sign in to add a profile picture.', 'error');
      event.target.value = '';
      return;
    }
    const button = $('changeAvatarButton');
    button.disabled = true;
    button.textContent = 'Saving…';
    try {
      const photo = await compressProfilePhoto(file);
      localStorage.setItem(key, photo);
      renderAccount();
      showToast('Profile picture saved on this device.');
    } catch (error) {
      console.error('Could not save the local profile picture:', error);
      showToast(error.message || 'Could not save the profile picture.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Change photo';
      event.target.value = '';
    }
  }
  function removeProfilePhoto() {
    const key = localAvatarStorageKey();
    if (!key) return;
    try {
      localStorage.removeItem(key);
      renderAccount();
      showToast('Profile picture removed from this device.');
    } catch (error) {
      showToast('Could not remove the profile picture.', 'error');
    }
  }

  function renderAccount() {
    const guest = !currentUser;
    const username = profile?.username || currentUser?.user_metadata?.username || currentUser?.email?.split('@')[0] || 'Guest';
    const initial = (username.trim()[0] || 'G').toUpperCase();
    const localPhoto = guest ? '' : getLocalAvatar();
    paintAvatar('navAvatar', initial, localPhoto);
    paintAvatar('menuAvatar', initial, localPhoto);
    $('navAvatar').classList.toggle('premium', isPremium());
    $('navPremiumBadge').hidden = !isPremium();
    $('profilePhotoTools').hidden = guest;
    $('removeAvatarButton').hidden = !localPhoto;
    $('menuAvatar').classList.toggle('premium', isPremium());
    $('navAccountLabel').textContent = guest ? 'Sign in' : username;
    const roleTag = $('navRoleTag');
    roleTag.hidden = guest || !!profile?.is_suspended || !['owner','admin','creator'].includes(currentRole);
    roleTag.textContent = isOwner() ? 'OWNER' : currentRole === 'admin' ? 'ADMIN' : currentRole === 'creator' ? 'CREATOR' : '';
    $('menuName').textContent = guest ? 'Guest' : username;
    $('menuEmail').textContent = guest ? 'Browsing as guest' : currentUser.email;
    $('profileStatus').textContent = guest ? 'Guest · Browse only' : profile?.is_suspended ? 'Account suspended' : isOwner() ? 'Owner · Full access' : currentRole === 'creator' ? 'Approved Creator · Upload your own addons' : isAdmin() ? 'Admin · Addon creator' : isPremium() ? `Premium active · until ${formatDate(profile.premium_until)}` : 'Free account · Ask the Owner for Creator permission to upload';
    const accountId = profile?.account_id || '';
    $('accountIdMenu').hidden = guest || !accountId;
    $('menuAccountId').textContent = accountId || '—';
    $('paymentAccountId').textContent = accountId || (guest ? 'Sign in to generate your ID' : 'Account ID is still loading');
    $('paymentAccountHint').textContent = accountId
      ? 'Automatically attached to your Premium payment request.'
      : 'Sign in to see your permanent MineCyber ID before paying.';
    $('copyPaymentAccountId').disabled = !accountId;
    $('signInMenuButton').hidden = !guest;
    $('downloadHistoryButton').hidden = guest;
    $('signOutButton').hidden = guest;
    $('ownerPanelButton').hidden = !isOwner();
    $('ownerDashboardButton').hidden = !isOwner();
    $('uploadButton').hidden = !canUploadAddons();
    $('downloadMeter').hidden = guest;
    if (!guest) {
      $('downloadCount').textContent = isPremium() ? 'Unlimited' : `${dailyUsage} / 5`;
      $('downloadBar').style.width = isPremium() ? '100%' : `${Math.min(100,dailyUsage/5*100)}%`;
    }
    applyGlassPreference();
  }

  async function loadProfile() {
    const userAtStart = currentUser;
    profile = null;
    dailyUsage = 0;
    if (!isConnected || !userAtStart) {
      currentRole = 'guest';
      renderAccount();
      return;
    }

    let data = null;
    let profileError = null;
    try {
      const result = await supabase
        .from('profiles')
        .select('id,account_id,username,email,role,plan,premium_until,avatar_url,is_suspended')
        .eq('id', userAtStart.id)
        .maybeSingle();
      data = result.data || null;
      profileError = result.error || null;
    } catch (error) {
      profileError = error;
    }
    if (currentUser?.id !== userAtStart.id) return;
    profile = data;
    if (profileError) console.error('MineCyber profile lookup failed:', profileError);

    // Verify owner status separately so a profile-query failure cannot hide
    // the management controls or block the public addon library from loading.
    let verifiedOwner = false;
    try {
      const { data: ownerStatus, error: ownerError } = await supabase.rpc('is_owner');
      if (currentUser?.id !== userAtStart.id) return;
      if (!ownerError) verifiedOwner = ownerStatus === true;
      else console.error('MineCyber secure owner check failed:', ownerError);
    } catch (ownerError) {
      console.error('MineCyber secure owner check failed:', ownerError);
    }

    if (verifiedOwner) currentRole = 'owner';
    else if (data?.role) currentRole = data.role;
    else currentRole = 'user';

    // Usage is an optional dashboard detail; its failure must never prevent
    // the account identity, role, and navigation from rendering.
    try {
      const { data: usage, error: usageError } = await supabase.rpc('get_daily_download_usage');
      if (currentUser?.id !== userAtStart.id) return;
      if (!usageError && usage) dailyUsage = Number(usage.used || 0);
      else if (usageError) console.warn('MineCyber daily usage could not load:', usageError);
    } catch (usageError) {
      console.warn('MineCyber daily usage could not load:', usageError);
    }

    if (currentUser?.id !== userAtStart.id) return;
    renderAccount();
  }

  async function loadAddons() {
    if (!isConnected) {
      addonList = [];
      addonLoadState = 'offline';
      $('libraryFootnote').textContent = 'Addon database is not connected.';
      renderAddons();
      return;
    }

    const columns = 'id,slug,title,short_description,description,category,cover_path,creator_name,minecraft_versions,latest_version,file_path,drive_file_id,file_name,file_size,instructions,is_premium,lifetime_access_enabled,lifetime_price_mmk,download_count,view_count,created_at,updated_at,creator_id,status';
    try {
      const { data, error } = await supabase
        .from('addons')
        .select(columns)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) throw error;
      addonList = data || [];
      addonLoadState = 'ready';
      $('libraryFootnote').textContent = 'New worlds start here.';
      renderAddons();
    } catch (error) {
      console.error('MineCyber online addon library could not load:', error);
      addonList = [];
      addonLoadState = 'error';
      $('libraryFootnote').innerHTML = 'The addon library could not connect. <button type="button" class="owner-action" id="retryAddonLoad">Try again</button>';
      renderAddons();
    }
  }

  let guestViewerKey = null;
  function makeViewerUuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
      const random = Math.random() * 16 | 0;
      return (char === 'x' ? random : (random & 0x3 | 0x8)).toString(16);
    });
  }
  function getAddonViewerKey() {
    if (currentUser?.id) return currentUser.id;
    const storageKey = 'minecyber-addon-viewer-id';
    try {
      let key = localStorage.getItem(storageKey);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key || '')) {
        key = makeViewerUuid();
        localStorage.setItem(storageKey, key);
      }
      return key;
    } catch (_) {
      if (!guestViewerKey) guestViewerKey = makeViewerUuid();
      return guestViewerKey;
    }
  }
  async function recordAddonView(addon) {
    if (!isConnected || !addon || (currentUser?.id && addon.creator_id === currentUser.id)) return;
    const {data,error} = await supabase.rpc('record_addon_view', {
      p_addon_id: addon.id,
      p_viewer_key: getAddonViewerKey()
    });
    if (error) {
      console.warn('Could not record addon view:', error.message);
      return;
    }
    addon.view_count = Number(data ?? addon.view_count ?? 0);
    renderAddons();
  }

  async function openAddon(id) {
    selectedAddon = addonList.find((addon) => String(addon.id) === String(id));
    if (!selectedAddon) return;
    $('homePage').hidden = true; $('detailPage').hidden = false;
    window.location.hash = `addon/${encodeURIComponent(selectedAddon.slug || selectedAddon.id)}`;
    await recordAddonView(selectedAddon);
    await renderDetail();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function renderDetail() {
    const addon=selectedAddon;
    const cover=getCoverUrl(addon);
    const art=cover ? `<img data-minecyber-cover src="${escapeHtml(cover)}" alt="${escapeHtml(addon.title)} cover">` : `<div class="detail-art ${escapeHtml(addon.cover_style||'cover-moss')}">${escapeHtml(addon.icon||'🧱')}</div>`;
    const canManage = !!currentUser && (isOwner() || (canUploadAddons() && addon.creator_id===currentUser.id));
    let history = []; let screenshots = [];
    let lifetimeOwned = false;
    let lifetimePurchasePending = false;
    selectedAddonLifetimeOwned = false;
    if (isConnected) {
      const [versionsResult, screenshotsResult] = await Promise.all([
        supabase.from('addon_versions').select('id,version,changelog,file_size,created_at').eq('addon_id',addon.id).order('created_at',{ascending:false}).limit(8),
        supabase.from('addon_screenshots').select('image_path').eq('addon_id',addon.id).order('created_at',{ascending:true})
      ]);
      history = versionsResult.data || []; screenshots = screenshotsResult.data || [];
    }
    if (isConnected && currentUser) {
      const [ownedResult, pendingResult] = await Promise.all([
        supabase.from('addon_purchases').select('id').eq('addon_id',addon.id).eq('user_id',currentUser.id).maybeSingle(),
        supabase.from('addon_purchase_requests').select('id').eq('addon_id',addon.id).eq('user_id',currentUser.id).eq('status','pending').maybeSingle()
      ]);
      lifetimeOwned = !!ownedResult.data || isOwner();
      lifetimePurchasePending = !!pendingResult.data;
      if (ownedResult.error) console.warn('Could not check lifetime ownership:',ownedResult.error.message);
      if (pendingResult.error) console.warn('Could not check pending lifetime request:',pendingResult.error.message);
    } else if (isOwner()) {
      lifetimeOwned = true;
    }
    selectedAddonLifetimeOwned = lifetimeOwned;
    const lifetimeEnabled = !!addon.lifetime_access_enabled;
    const lifetimePrice = Number(addon.lifetime_price_mmk || 0);
    const versions = history.length ? history : [{version:addon.latest_version || '1.0.0',changelog:'Current version',created_at:addon.updated_at}];
    $('detailContent').innerHTML = `
      <div class="detail-layout">
        <article class="detail-copy">
          <div class="detail-cover-large">${art}</div>
          <h1>${escapeHtml(addon.title)}</h1>
          <p class="detail-sub">${escapeHtml(addon.category||'Addon')} · by ${escapeHtml(addon.creator_name||'Community')} · ${Number(addon.view_count||0).toLocaleString()} views · ${Number(addon.download_count||0).toLocaleString()} downloads</p>
          <p class="detail-description">${escapeHtml(addon.description||addon.short_description||'No description has been added yet.')}</p>
          ${screenshots.length?`<section class="detail-block"><h3>Screenshots</h3><div class="screenshot-grid">${screenshots.map(item=>{const url=getStoragePublicUrl('addon-covers', item.image_path);return `<img loading="lazy" src="${escapeHtml(url)}" alt="${escapeHtml(addon.title)} screenshot">`;}).join('')}</div></section>`:''}
          <section class="detail-block"><h3>Installation</h3><p>${escapeHtml(addon.instructions||'Download the addon file and open it with Minecraft. Then enable the pack in your world settings.')}</p></section>
          <section class="detail-block"><h3>Version history</h3>${versions.map(v=>`<div class="version-item"><strong>Version ${escapeHtml(v.version||'1.0.0')} <span class="muted-inline">· ${formatDate(v.created_at)}</span></strong><p>${escapeHtml(v.changelog||'Version update')}</p></div>`).join('')}</section>
        </article>
        <aside class="detail-side"><h2>Addon details</h2>
          <div class="spec-row"><span>Minecraft</span><strong>${escapeHtml((addon.minecraft_versions||[]).join(', ')||'Not specified')}</strong></div>
          <div class="spec-row"><span>Latest version</span><strong>${escapeHtml(addon.latest_version||'1.0.0')}</strong></div>
          <div class="spec-row"><span>File size</span><strong>${formatBytes(addon.file_size)}</strong></div>
          <div class="spec-row"><span>Updated</span><strong>${formatDate(addon.updated_at||addon.created_at)}</strong></div>
          <div class="spec-row"><span>Download access</span><strong>${isPremium()||isOwner()?'Unlimited with Premium':'Free · 5 downloads/day'}</strong></div>
          <button class="primary-button detail-download" id="downloadAddonButton" type="button">Download addon ↓</button>
          <div class="download-progress" id="downloadProgress" hidden aria-live="polite">
            <div class="download-progress-label"><span id="downloadProgressLabel">Preparing secure download…</span><strong id="downloadProgressPercent">…</strong></div>
            <div class="download-progress-track is-indeterminate" id="downloadProgressTrack" role="progressbar" aria-label="Addon download progress" aria-valuemin="0" aria-valuemax="100"><span id="downloadProgressFill"></span></div>
          </div>
          <div class="download-help" id="downloadHelp" hidden role="status" aria-live="polite">
            <p id="downloadHelpText"></p>
            <a id="downloadHelpLink" href="https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=137238251263" target="_blank" rel="noopener noreferrer" hidden>Open Google Drive API settings ↗</a>
          </div>
          ${lifetimeEnabled && !lifetimeOwned
            ? (lifetimePurchasePending
              ? '<p class="modal-footnote">Optional lifetime purchase is under review. You can still download this addon within your daily limit.</p>'
              : '<button class="secondary-button detail-download" id="buyLifetimeAddonButton" type="button">Optional lifetime purchase · '+lifetimePrice.toLocaleString('en-US')+' MMK</button>')
            : lifetimeEnabled && lifetimeOwned
              ? '<p class="modal-footnote">Lifetime purchase recorded. Free accounts still have 5 downloads per day.</p>'
              : ''}
          ${canManage?`<div class="detail-actions"><button class="secondary-button" id="editAddonButton">Edit details</button><button class="secondary-button" id="updateAddonButton">Update version</button>${isOwner()?'<button class="secondary-button danger-text" id="deleteAddonButton">Delete</button>':''}</div>`:''}
        </aside>
      </div>`;
    $('downloadAddonButton')?.addEventListener('click',downloadSelectedAddon);
    $('buyLifetimeAddonButton')?.addEventListener('click',openAddonPurchaseModal);
    $('editAddonButton')?.addEventListener('click',()=>openUploadModal(addon));
    $('updateAddonButton')?.addEventListener('click',()=>{currentUpdateAddon=addon;$('updateTitle').textContent=`Update ${addon.title}`;$('updateForm').reset();setMessage('updateMessage','Upload the new archive to the private MineCyber Drive folder first.');openModal('updateModal');});
    $('deleteAddonButton')?.addEventListener('click',deleteSelectedAddon);
  }

  function backToLibrary() {
    selectedAddon=null;$('detailPage').hidden=true;$('homePage').hidden=false;
    if (location.hash.startsWith('#addon/')) history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function setAuthMode(mode) {
    authMode=mode;
    document.querySelectorAll('[data-auth-mode]').forEach(button=>button.classList.toggle('active',button.dataset.authMode===mode));
    $('authTitle').textContent=mode==='signup'?'Create your MineCyber account.':'Your next world starts here.';
    $('authSubmit').textContent=mode==='signup'?'Create account':'Sign in';
    $('usernameField').hidden=mode!=='signup';$('confirmPasswordField').hidden=mode!=='signup';
    $('authPassword').autocomplete=mode==='signup'?'new-password':'current-password';
    setMessage('authMessage','');
  }
  function completeSignIn(user, successMessage) {
    if (!user) throw new Error('Supabase accepted the login but did not return an account session. Please try again.');
    currentUser = user;
    profile = null;
    currentRole = 'user';
    dailyUsage = 0;
    renderAccount();
    closeModal('authModal');
    showToast(successMessage);

    // Hydrate profile, role, account ID, addons, and appearance directly after
    // a successful sign-in. Do not rely only on an Auth event reaching a listener.
    window.setTimeout(() => {
      Promise.allSettled([
        loadProfile(),
        loadAddons(),
        loadGlassPreference()
      ]).then(results => {
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            const labels = ['profile', 'addon library', 'appearance'];
            console.error('MineCyber ' + labels[index] + ' hydration failed after sign-in:', result.reason);
          }
        });
      });
    }, 0);
  }

  async function handleAuth(event) {
    event.preventDefault();
    if (!isConnected) {
      setMessage('authMessage','MineCyber is not connected to Supabase. Refresh the page and try again.',true);
      return;
    }
    const email=$('authEmail').value.trim().toLowerCase();
    const password=$('authPassword').value;
    const button=$('authSubmit');
    button.disabled=true;
    setMessage('authMessage',authMode==='signup'?'Creating your account…':'Signing in…');
    try {
      if (authMode==='signup') {
        const username=$('authUsername').value.trim();
        if ($('authConfirmPassword').value!==password) throw new Error('Passwords do not match.');
        if (password.length<8) throw new Error('Use at least 8 characters for your password.');
        if (!username) throw new Error('Please choose a username.');
        const signupResponse = await fetch('/api/auth/signup', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          credentials:'same-origin',
          body:JSON.stringify({
            email,
            password,
            username,
            redirectTo:window.location.origin+window.location.pathname
          })
        });
        const signupPayload = await signupResponse.json().catch(()=>({}));
        if (!signupResponse.ok) {
          const errorCode=String(signupPayload.code||signupPayload.error_code||'');
          const errorMessage=String(signupPayload.msg||signupPayload.message||signupPayload.error_description||signupPayload.error||'');
          if (errorCode==='user_already_exists' || /already registered|already exists/i.test(errorMessage)) {
            throw new Error('An account may already exist with this email. Try signing in or use “Forgot password?”.');
          }
          if (signupResponse.status===502 || signupPayload.code==='AUTH_UPSTREAM_UNREACHABLE') {
            throw new Error('MineCyber cannot reach the account service right now. Please check your connection and try again.');
          }
          throw new Error(errorMessage || 'Account creation failed. Please try again.');
        }
        const signupUser=signupPayload.user||signupPayload;
        if (signupUser && Array.isArray(signupUser.identities) && signupUser.identities.length===0) {
          throw new Error('An account may already exist with this email. Try signing in or use “Forgot password?”.');
        }
        if (signupPayload.access_token && signupPayload.refresh_token) {
          const {data:sessionData,error:sessionError}=await supabase.auth.setSession({
            access_token:signupPayload.access_token,
            refresh_token:signupPayload.refresh_token
          });
          if (sessionError) throw sessionError;
          completeSignIn(sessionData.user || signupUser, 'Welcome to MineCyber.');
        } else {
          setMessage('authMessage','Your account was created, but Supabase did not return an automatic sign-in session. Try signing in with your email and password.');
          showToast('Account created. Please sign in.');
        }
      } else {
        const {data,error}=await supabase.auth.signInWithPassword({email,password});
        if (error) {
          const code=String(error.code||'');
          const message=String(error.message||'');
          if (code==='invalid_credentials' || /invalid login credentials/i.test(message)) {
            throw new Error('Email or password not recognised. Check your details, or use “Forgot password?” to reset your password.');
          }
          if (code==='email_not_confirmed' || /email not confirmed/i.test(message)) {
            throw new Error('Supabase still marks this account as unconfirmed. New MineCyber signups are configured for automatic confirmation; the Owner needs to resolve this older account in Supabase Auth.');
          }
          throw error;
        }
        completeSignIn(data.user || data.session?.user, 'Signed in successfully.');
      }
    } catch(error) {
      console.error('MineCyber authentication error:',error);
      setMessage('authMessage',error.message||'Authentication failed. Please try again.',true);
    } finally {
      button.disabled=false;
    }
  }
  async function googleSignIn() {
    if (!isConnected) { setMessage('authMessage','Google login is not configured yet. Add your Supabase URL and anon key, then enable Google OAuth in Supabase.',true); return; }
    const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.href.split('#')[0]}});
    if (error) setMessage('authMessage',error.message,true);
  }
  async function passwordReset() {
    if (!isConnected) { setMessage('authMessage','Connect Supabase before using password reset.',true); return; }
    const email=$('authEmail').value.trim().toLowerCase();
    const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.href.split('#')[0]});
    setMessage('authMessage',error?error.message:'Password reset email sent. Check your inbox.',!!error);
  }

  function openUploadModal(addon=null) {
    if (!canUploadAddons()) {
      showToast('The Owner must approve your account as a Creator before you can upload.', 'error');
      return;
    }
    if (addon && !isOwner() && addon.creator_id !== currentUser?.id) {
      showToast('You can only edit your own addons.', 'error');
      return;
    }
    currentEditAddon=addon;
    $('uploadForm').reset();$('coverPreviewWrap').hidden=true;$('coverPreviewImage').removeAttribute('src');
    $('uploadTitle').textContent=addon?'Edit addon details':'Upload an addon';
    $('publishAddonButton').textContent=addon?'Save changes':'Publish addon';
    $('addonTitle').value=addon?.title||'';$('addonCategory').value=addon?.category||'Mods';$('addonVersion').value=(addon?.minecraft_versions||[]).join(', ')||'1.21.x';$('addonReleaseVersion').value=addon?.latest_version||'1.0.0';$('addonShort').value=addon?.short_description||'';$('addonDescription').value=addon?.description||'';$('addonInstructions').value=addon?.instructions||'';$('addonPremiumOnly').checked=!!addon?.is_premium;$('addonDriveFile').value='';$('addonDriveFileName').value=addon?.file_name||'';$('addonDriveFileSize').value=addon?.file_size?String((addon.file_size/1048576).toFixed(2)):'';
    $('addonCover').required=!addon;$('addonDriveFile').required=!addon;$('addonDriveFileName').required=true;$('addonReleaseVersion').readOnly=!!addon;
    $('ownerLifetimeSettings').hidden=!isOwner();
    $('addonLifetimeEnabled').checked=!!addon?.lifetime_access_enabled;
    $('addonLifetimePrice').value=addon?.lifetime_price_mmk ? String(addon.lifetime_price_mmk) : '';
    $('lifetimePriceField').hidden=!addon?.lifetime_access_enabled;
    $('addonPremiumOnly').disabled=!!addon?.lifetime_access_enabled;
    if(addon?.cover_path&&isConnected){const existingCover=getStoragePublicUrl('addon-covers', addon.cover_path);$('coverPreviewImage').src=existingCover;$('coverPreviewWrap').hidden=false;}
    setMessage('uploadMessage',addon?'Paste a new Drive link only if you are replacing the current archive.':`Owner-approved Creators can publish their own addons. Supported file types: ${BEDROCK_FILE_TYPES_LABEL}. Keep the archive private in Drive and share it as Viewer with MineCyber’s configured Google service account.`);
    openModal('uploadModal');
  }

  async function uploadFile(bucket,path,file) {
    const {error}=await supabase.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type||undefined,cacheControl:'3600'});
    if (error) throw error;
    return path;
  }
  async function saveAddon(event) {
    event.preventDefault();
    if (!isConnected || !canUploadAddons() || !currentUser) { setMessage('uploadMessage','The Owner must approve your account as a Creator before you can upload.',true); return; }
    if (currentEditAddon && !isOwner() && currentEditAddon.creator_id !== currentUser.id) { setMessage('uploadMessage','You can only edit your own addons.',true); return; }
    const button=$('publishAddonButton');button.disabled=true;setMessage('uploadMessage','Saving addon details…');
    try {
      const title=$('addonTitle').value.trim();
      const coverFile=$('addonCover').files[0];
      const screenshotFiles=Array.from($('addonScreenshots').files||[]);
      const driveInput=$('addonDriveFile').value.trim();
      const driveId=driveInput?parseDriveFileId(driveInput):(currentEditAddon?.drive_file_id||'');
      const fileName=$('addonDriveFileName').value.trim()||currentEditAddon?.file_name||'';
      const sizeInput=$('addonDriveFileSize').value.trim();
      const fileSize=sizeInput?Math.round(Number(sizeInput)*1048576):(currentEditAddon?.file_size||0);
      if(!driveId)throw new Error('Paste a valid Google Drive file link or file ID.');
      if(!validAddonFileName(fileName))throw new Error('File name must end in one of these supported Bedrock types: '+BEDROCK_FILE_TYPES_LABEL+'.');
      if(fileSize>100*1024*1024)throw new Error('Addon archives must be 100 MB or smaller.');
      if(!Number.isFinite(fileSize)||fileSize<0)throw new Error('Enter a valid file size in MB.');
      if(coverFile&&coverFile.size>5*1024*1024)throw new Error('Cover image must be 5 MB or smaller.');
      if(screenshotFiles.length>6)throw new Error('Choose up to 6 screenshots.');
      if(screenshotFiles.some(file=>file.size>5*1024*1024))throw new Error('Each screenshot must be 5 MB or smaller.');
      let cover_path=currentEditAddon?.cover_path||null;
      const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      if(coverFile)cover_path=await uploadFile('addon-covers',currentUser.id+'/'+stamp+'-'+coverFile.name.replace(/[^a-zA-Z0-9._-]/g,'-'),coverFile);
      const file_path='drive:'+driveId;
      const releaseVersion=$('addonReleaseVersion').value.trim()||'1.0.0';
      const lifetimeEnabled = isOwner() ? $('addonLifetimeEnabled').checked : !!currentEditAddon?.lifetime_access_enabled;
      const lifetimePrice = Number($('addonLifetimePrice').value);
      if (isOwner() && lifetimeEnabled && (!Number.isSafeInteger(lifetimePrice) || lifetimePrice <= 0)) throw new Error('Enter a whole-number lifetime price greater than 0 MMK.');
      const premiumOnly = lifetimeEnabled || currentEditAddon?.lifetime_access_enabled ? false : $('addonPremiumOnly').checked;
      const record={title,slug:currentEditAddon?.slug||slugify(title)+'-'+stamp.slice(-4),short_description:$('addonShort').value.trim(),description:$('addonDescription').value.trim(),category:$('addonCategory').value,minecraft_versions:$('addonVersion').value.split(',').map(x=>x.trim()).filter(Boolean),cover_path,file_path,drive_file_id:driveId,file_name:fileName,file_size:fileSize,instructions:$('addonInstructions').value.trim(),is_premium:premiumOnly,latest_version:currentEditAddon?.latest_version||releaseVersion,creator_id:currentEditAddon?.creator_id||currentUser.id,creator_name:profile?.username||currentUser.email.split('@')[0],status:'published',updated_at:new Date().toISOString()};
      if (isOwner()) { record.lifetime_access_enabled = lifetimeEnabled; record.lifetime_price_mmk = lifetimeEnabled ? lifetimePrice : null; }
      let savedAddonId=currentEditAddon?.id;
      if(currentEditAddon){
        const {error}=await supabase.from('addons').update(record).eq('id',currentEditAddon.id);if(error)throw error;
      }else{
        const {data,error}=await supabase.from('addons').insert(record).select('id').single();if(error)throw error;savedAddonId=data.id;
        const {error:versionError}=await supabase.from('addon_versions').insert({addon_id:savedAddonId,version:releaseVersion,changelog:'Initial release',file_path,drive_file_id:driveId,file_name:fileName,file_size:fileSize,created_by:currentUser.id});if(versionError)throw versionError;
      }
      if(screenshotFiles.length){
        const screenshotRows=[];
        for(const image of screenshotFiles){const path=await uploadFile('addon-covers',currentUser.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'-'+image.name.replace(/[^a-zA-Z0-9._-]/g,'-'),image);screenshotRows.push({addon_id:savedAddonId,image_path:path});}
        const {error:screenshotError}=await supabase.from('addon_screenshots').insert(screenshotRows);if(screenshotError)throw screenshotError;
      }
      closeModal('uploadModal');showToast(currentEditAddon?'Addon updated.':'Addon published.');currentEditAddon=null;await loadAddons();
      if(selectedAddon){const refreshed=addonList.find(x=>x.id===selectedAddon.id);if(refreshed){selectedAddon=refreshed;await renderDetail();}}
    }catch(error){console.error(error);setMessage('uploadMessage',error.message||'Save failed.',true);}
    finally{button.disabled=false;}
  }
  async function publishVersion(event) {
    event.preventDefault();
    if(!isConnected||!currentUpdateAddon||!currentUser||!canUploadAddons()||(!isOwner()&&currentUpdateAddon.creator_id!==currentUser.id))return;
    const driveId=parseDriveFileId($('newDriveFile').value);
    const fileName=$('newDriveFileName').value.trim();
    const sizeInput=$('newDriveFileSize').value.trim();
    const fileSize=sizeInput?Math.round(Number(sizeInput)*1048576):0;
    if(!driveId){setMessage('updateMessage','Paste a valid Google Drive file link or file ID.',true);return;}
    if(!validAddonFileName(fileName)){setMessage('updateMessage','File name must end in one of these supported Bedrock types: '+BEDROCK_FILE_TYPES_LABEL+'.',true);return;}
    if(fileSize>100*1024*1024){setMessage('updateMessage','Addon archives must be 100 MB or smaller.',true);return;}
    if(!Number.isFinite(fileSize)||fileSize<0){setMessage('updateMessage','Enter a valid file size in MB.',true);return;}
    const button=$('updateForm').querySelector('button[type="submit"]');button.disabled=true;setMessage('updateMessage','Saving version…');
    try{
      const version=$('newVersion').value.trim();const changelog=$('versionChange').value.trim();const filePath='drive:'+driveId;
      const {error}=await supabase.from('addon_versions').insert({addon_id:currentUpdateAddon.id,version,changelog,file_path:filePath,drive_file_id:driveId,file_name:fileName,file_size:fileSize,created_by:currentUser.id});if(error)throw error;
      const {error:updateError}=await supabase.from('addons').update({latest_version:version,file_path:filePath,drive_file_id:driveId,file_name:fileName,file_size:fileSize,updated_at:new Date().toISOString()}).eq('id',currentUpdateAddon.id);if(updateError)throw updateError;
      closeModal('updateModal');showToast('New version published.');await loadAddons();selectedAddon=addonList.find(x=>x.id===currentUpdateAddon.id)||selectedAddon;currentUpdateAddon=null;await renderDetail();
    }catch(error){console.error(error);setMessage('updateMessage',error.message||'Could not publish version.',true);}
    finally{button.disabled=false;}
  }
  async function deleteSelectedAddon() {
    const canDelete = isOwner();
    if (!isConnected || !selectedAddon || !canDelete) return;
    if (!window.confirm(`Delete “${selectedAddon.title}”? This removes the addon post from the library.`)) return;
    const screenshotsResult = await supabase.from('addon_screenshots').select('image_path').eq('addon_id', selectedAddon.id);
    const coverPaths = [...new Set([selectedAddon.cover_path, ...(screenshotsResult.data || []).map(row => row.image_path)].filter(Boolean))];
    const { error } = await supabase.from('addons').delete().eq('id', selectedAddon.id);
    if (error) { showToast(error.message, 'error'); return; }
    if (coverPaths.length) await supabase.storage.from('addon-covers').remove(coverPaths);
    showToast('Addon deleted.'); backToLibrary(); await loadAddons();
  }

  async function downloadSelectedAddon() {
    const addon = selectedAddon;
    if (!currentUser) {
      openModal('authModal');
      setAuthMode('signin');
      setMessage('authMessage','Sign in or create an account to download addons.');
      return;
    }
    if (!isConnected) {
      showToast('MineCyber is not connected to the addon database.');
      return;
    }

    const button = $('downloadAddonButton');
    const progressPanel = $('downloadProgress');
    const progressLabel = $('downloadProgressLabel');
    const progressPercent = $('downloadProgressPercent');
    const progressTrack = $('downloadProgressTrack');
    const progressFill = $('downloadProgressFill');
    const setProgress = (message, percentage = null) => {
      if (progressPanel) progressPanel.hidden = false;
      if (progressLabel) progressLabel.textContent = message;
      const determinate = Number.isFinite(percentage);
      if (progressPercent) progressPercent.textContent = determinate ? percentage + '%' : '…';
      if (progressFill) progressFill.style.width = determinate ? percentage + '%' : '';
      if (progressTrack) {
        progressTrack.classList.toggle('is-indeterminate', !determinate);
        if (determinate) progressTrack.setAttribute('aria-valuenow', String(percentage));
        else progressTrack.removeAttribute('aria-valuenow');
      }
    };

    if (button) {
      button.disabled = true;
      button.textContent = 'Preparing download…';
    }
    setProgress('Preparing your secure download…');
    const downloadHelp = $('downloadHelp');
    const downloadHelpText = $('downloadHelpText');
    const downloadHelpLink = $('downloadHelpLink');
    if (downloadHelp) downloadHelp.hidden = true;
    if (downloadHelpText) downloadHelpText.textContent = '';
    if (downloadHelpLink) downloadHelpLink.hidden = true;

    try {
      const config = window.MINECYBER_CONFIG || {};
      const {data: sessionData, error: sessionError} = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (sessionError || !accessToken) {
        throw new Error('Your session has expired. Please sign in again.');
      }

      const functionUrl = new URL('/functions/v1/download-addon', config.supabaseUrl).toString();
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          apikey: config.supabaseAnonKey,
          Authorization: 'Bearer ' + accessToken,
          'Content-Type': 'application/json',
          Accept: 'application/octet-stream'
        },
        body: JSON.stringify({addonId: addon.id})
      });

      if (!response.ok) {
        const responseText = await response.text();
        let payload = null;
        try { payload = JSON.parse(responseText); } catch (_) {}
        throw new Error(payload?.error || payload?.message || responseText || ('Download failed (' + response.status + ').'));
      }

      const usedHeader = response.headers.get('x-minecyber-daily-used');
      const used = Number(usedHeader);
      if (usedHeader !== null && Number.isFinite(used) && used >= 0) {
        dailyUsage = used;
        renderAccount();
      }

      const totalHeader = response.headers.get('content-length');
      const total = totalHeader ? Number(totalHeader) : NaN;
      let received = 0;
      let downloadBlob;

      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const chunks = [];
        setProgress(Number.isFinite(total) && total > 0 ? 'Starting download…' : 'Downloading your addon…');
        while (true) {
          const result = await reader.read();
          if (result.done) break;
          if (!result.value) continue;
          chunks.push(result.value);
          received += result.value.byteLength;

          if (Number.isFinite(total) && total > 0) {
            const percentage = Math.min(99, Math.floor((received / total) * 100));
            setProgress('Downloading · ' + formatBytes(received) + ' of ' + formatBytes(total), percentage);
          } else {
            setProgress('Downloading · ' + formatBytes(received) + ' received');
          }
        }
        if (Number.isFinite(total) && total > 0 && received !== total) {
          throw new Error('The download was interrupted before the full file arrived. Please try again.');
        }
        downloadBlob = new Blob(chunks, {
          type: response.headers.get('content-type') || 'application/octet-stream'
        });
      } else {
        downloadBlob = await response.blob();
        received = downloadBlob.size;
      }

      setProgress('Download complete · ' + formatBytes(received), 100);
      if (downloadHelp) downloadHelp.hidden = true;
      const objectUrl = URL.createObjectURL(downloadBlob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = addon.file_name || 'MineCyber-addon.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
      showToast('Your addon download is ready.');

      window.setTimeout(() => {
        if (progressPanel) progressPanel.hidden = true;
      }, 4500);
    } catch (error) {
      if (progressPanel) progressPanel.hidden = true;
      const message = error.message || 'Download failed.';
      if (downloadHelp && downloadHelpText) {
        if (message.includes('GOOGLE_DRIVE_API_DISABLED')) {
          downloadHelpText.textContent = 'Downloads are temporarily unavailable because Google Drive API is disabled for the connected Google Cloud project. The MineCyber Owner must enable it, then try again.';
          if (downloadHelpLink) downloadHelpLink.hidden = !isOwner();
          downloadHelp.hidden = false;
        } else if (message.includes('GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE')) {
          downloadHelpText.textContent = 'This archive is not accessible to MineCyber’s Google Drive service account. The Owner must share this file with that service account as a Viewer in Google Drive, then try again.';
          if (downloadHelpLink) downloadHelpLink.hidden = true;
          downloadHelp.hidden = false;
        } else if (message.includes('GOOGLE_DRIVE_NOT_CONFIGURED')) {
          downloadHelpText.textContent = 'MineCyber’s Google Drive service account is not configured in Supabase Function Secrets. The Owner must add the service-account credentials before downloads can work.';
          if (downloadHelpLink) downloadHelpLink.hidden = true;
          downloadHelp.hidden = false;
        } else if (!message.includes('DAILY_LIMIT_REACHED') && !message.includes('5 downloads')) {
          downloadHelpText.textContent = message.slice(0, 220);
          if (downloadHelpLink) downloadHelpLink.hidden = true;
          downloadHelp.hidden = false;
        }
      }
      if (message.includes('DAILY_LIMIT_REACHED') || message.includes('5 downloads')) {
        showToast('You have used all 5 downloads for today. Come back tomorrow or upgrade to Premium for unlimited downloads.');
      } else if (message.includes('GOOGLE_DRIVE_API_DISABLED')) {
        showToast('Downloads are paused: the Google Drive API must be enabled in the connected Google Cloud project.', 'error');
      } else if (message.includes('GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE')) {
        showToast('The addon file is not shared with MineCyber’s Google service account. Share it as Viewer and try again.', 'error');
      } else if (message.includes('GOOGLE_DRIVE_NOT_CONFIGURED')) {
        showToast('Google Drive is not configured yet. The Owner must add the service-account credentials in Supabase Function Secrets.', 'error');
      } else if (message.includes('AUTH_REQUIRED')) {
        showToast('Your session has expired. Please sign in again.', 'error');
      } else {
        console.error('MineCyber download failed:', error);
        showToast(message, 'error');
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Download addon ↓';
      }
    }
  }
  async function openDownloadHistory() {
    if (!currentUser || !isConnected) return;
    $('profileMenu').hidden = true;
    $('historyList').innerHTML = '<p class="modal-copy">Loading downloads…</p>';
    openModal('historyModal');
    const {data,error}=await supabase.from('downloads').select('id,downloaded_at,addons(title,slug)').eq('user_id',currentUser.id).order('downloaded_at',{ascending:false}).limit(40);
    if(error){$('historyList').textContent=error.message;return;}
    if(!data?.length){$('historyList').innerHTML='<div class="empty-state"><strong>No downloads yet</strong><p>Your downloaded addons will appear here.</p></div>';return;}
    $('historyList').innerHTML=data.map(item=>`<div class="version-item"><strong>${escapeHtml(item.addons?.title||'Addon')}</strong><p>Downloaded ${formatDate(item.downloaded_at)}</p></div>`).join('');
  }

  function openAddonPurchaseModal() {
    if (!currentUser) { openModal('authModal'); setAuthMode('signin'); setMessage('authMessage','Sign in first, then buy lifetime access.'); return; }
    if (!selectedAddon || !selectedAddon.lifetime_access_enabled || selectedAddonLifetimeOwned) return;
    currentPurchaseAddon = selectedAddon;
    $('addonPurchaseTitle').textContent = 'Lifetime access · ' + selectedAddon.title;
    $('addonPurchasePrice').textContent = Number(selectedAddon.lifetime_price_mmk || 0).toLocaleString('en-US') + ' MMK';
    $('addonPurchaseAccountId').textContent = profile?.account_id || 'Loading your MineCyber ID…';
    $('addonPurchaseForm').reset();
    setMessage('addonPurchaseMessage','Send the exact amount to the payment number, then upload your payment screenshot. The Owner will verify it and activate lifetime access.');
    openModal('addonPurchaseModal');
  }

  async function sendAddonPurchaseRequest(event) {
    event.preventDefault();
    if (!currentUser || !currentPurchaseAddon) { setMessage('addonPurchaseMessage','Sign in and reopen this purchase window.',true); return; }
    if (!profile?.account_id) { setMessage('addonPurchaseMessage','Your MineCyber ID is still loading. Refresh and sign in again.',true); return; }
    const proof = $('addonPurchaseProof').files?.[0];
    if (!proof) { setMessage('addonPurchaseMessage','Choose your payment screenshot.',true); return; }
    if (!['image/jpeg','image/png','image/webp'].includes(proof.type)) { setMessage('addonPurchaseMessage','Use a JPG, PNG or WebP screenshot.',true); return; }
    if (proof.size > 10 * 1024 * 1024) { setMessage('addonPurchaseMessage','Payment screenshot must be 10 MB or smaller.',true); return; }
    const {data:existing,error:existingError} = await supabase.from('addon_purchase_requests').select('id').eq('user_id',currentUser.id).eq('addon_id',currentPurchaseAddon.id).eq('status','pending').maybeSingle();
    if (existingError) { setMessage('addonPurchaseMessage',existingError.message,true); return; }
    if (existing) { setMessage('addonPurchaseMessage','Your payment for this addon is already waiting for Owner review.'); return; }
    const button = $('submitAddonPurchase'); const originalLabel = button.textContent; let uploadedPath = '';
    button.disabled = true; button.textContent = 'Uploading proof…';
    try {
      const safeName = proof.name.replace(/[^a-zA-Z0-9._-]/g,'-').slice(-100) || 'addon-payment.jpg';
      const uniqueId = globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2,10);
      uploadedPath = currentUser.id + '/' + Date.now() + '-' + uniqueId + '-' + safeName;
      await uploadFile('payment-proofs',uploadedPath,proof);
      button.textContent = 'Saving request…';
      const reference = [$('addonPurchaseMethod').value,$('addonPurchaseReference').value.trim()].filter(Boolean).join(' · ');
      const {data,error} = await supabase.from('addon_purchase_requests').insert({user_id:currentUser.id,addon_id:currentPurchaseAddon.id,account_id:profile.account_id,proof_path:uploadedPath,reference:reference||null,amount_mmk:Number(currentPurchaseAddon.lifetime_price_mmk),status:'pending'}).select('id').single();
      if (error) throw error;
      if (!data?.id) throw new Error('The lifetime purchase request could not be confirmed.');
      $('addonPurchaseProof').value = ''; closeModal('addonPurchaseModal'); showToast('Lifetime purchase proof sent to the Owner.'); await renderDetail();
    } catch(error) {
      if (uploadedPath) { const {error:cleanupError} = await supabase.storage.from('payment-proofs').remove([uploadedPath]); if (cleanupError) console.warn('Could not clean up unused proof:',cleanupError.message); }
      setMessage('addonPurchaseMessage',error.message || 'Could not submit your payment proof.',true);
    } finally { button.disabled = false; button.textContent = originalLabel; }
  }

  async function renderOwnerAddonPurchases() {
    $('ownerPanelContent').innerHTML = '<div class="payments-loading"><span class="loading-dot"></span> Loading lifetime purchase requests and private screenshots…</div>';
    const {data,error} = await supabase.from('addon_purchase_requests').select('id,user_id,addon_id,account_id,proof_path,reference,amount_mmk,status,created_at,profiles!addon_purchase_requests_user_id_fkey(username,email,account_id),addons(title)').eq('status','pending').order('created_at',{ascending:true}).limit(50);
    if (error) { $('ownerPanelContent').textContent = error.message; return; }
    const requests = await Promise.all((data || []).map(async req => { const {data:signed,error:signedError} = await supabase.storage.from('payment-proofs').createSignedUrl(req.proof_path,3600); return {...req,proofUrl:signed?.signedUrl || '',proofError:signedError?.message || ''}; }));
    if (!requests.length) {
      $('ownerPanelContent').innerHTML = '<div class="payments-toolbar"><div><strong>Lifetime addon purchases</strong><span>No pending requests</span></div><button class="owner-action" id="refreshLifetimePurchases" type="button">Refresh</button></div><div class="empty-state"><strong>No lifetime purchase requests</strong><p>Buyer payment screenshots will appear here.</p></div>';
    } else {
      $('ownerPanelContent').innerHTML = '<div class="payments-toolbar"><div><strong>Lifetime addon purchases</strong><span>' + requests.length + ' request(s) awaiting review</span></div><button class="owner-action" id="refreshLifetimePurchases" type="button">Refresh</button></div><div class="payment-request-list">' + requests.map(req => {
        const person = escapeHtml(req.profiles?.username || 'MineCyber user');
        const email = escapeHtml(req.profiles?.email || '');
        const proofBlock = req.proofUrl ? '<a class="payment-proof-image-link" href="' + escapeHtml(req.proofUrl) + '" target="_blank" rel="noopener noreferrer"><img class="payment-proof-image" src="' + escapeHtml(req.proofUrl) + '" alt="Lifetime addon payment proof" loading="lazy"></a><a class="payment-proof-open-link" href="' + escapeHtml(req.proofUrl) + '" target="_blank" rel="noopener noreferrer">Open full screenshot ↗</a>' : '<div class="payment-proof-unavailable"><strong>Screenshot unavailable or expired</strong><span>' + escapeHtml(req.proofError || 'Payment proof images are automatically deleted 2 days after upload.') + '</span></div>';
        return '<article class="request-card payment-request-card"><div class="request-card-top"><strong class="request-account-id">' + escapeHtml(req.account_id || req.profiles?.account_id || 'ID unavailable') + '</strong><strong class="request-amount">' + Number(req.amount_mmk || 0).toLocaleString('en-US') + ' MMK</strong></div><div class="request-user-block"><strong>' + person + '</strong><p class="request-user-email">' + email + '</p><p class="request-reference">Addon: ' + escapeHtml(req.addons?.title || 'Deleted addon') + ' · ' + formatDate(req.created_at) + '</p></div><p class="request-reference">' + escapeHtml(req.reference || 'No transaction reference') + '</p><div class="payment-proof-block"><div class="payment-proof-heading"><strong>Payment screenshot</strong><span>Private · auto-deletes after 2 days</span></div>' + proofBlock + '</div><div class="request-actions"><button class="primary-button" data-lifetime-review="approve" data-request="' + escapeHtml(req.id) + '" type="button">Approve · Grant lifetime</button><button class="owner-action" data-lifetime-review="reject" data-request="' + escapeHtml(req.id) + '" type="button">Reject</button></div></article>';
      }).join('') + '</div>';
    }
    $('refreshLifetimePurchases')?.addEventListener('click',renderOwnerAddonPurchases);
    $('ownerPanelContent').querySelectorAll('.payment-proof-image').forEach(img => img.addEventListener('error',() => img.closest('.payment-proof-block')?.classList.add('proof-image-error')));
    $('ownerPanelContent').querySelectorAll('[data-lifetime-review]').forEach(button => button.addEventListener('click',async () => {
      const approve = button.dataset.lifetimeReview === 'approve';
      if (!window.confirm(approve ? 'Approve payment and grant permanent access to this addon?' : 'Reject this addon purchase request?')) return;
      button.disabled = true;
      const {error:reviewError} = await supabase.rpc('review_addon_purchase_request',{p_request_id:button.dataset.request,p_approve:approve});
      if (reviewError) { showToast(reviewError.message,'error'); button.disabled = false; return; }
      showToast(approve ? 'Lifetime addon access granted.' : 'Addon purchase request rejected.'); await renderOwnerAddonPurchases();
    }));
  }
  const PREMIUM_PLAN_PRICES = Object.freeze({
    1: 5000, 2: 10000, 3: 15000, 4: 20000, 5: 25000, 6: 30000,
    7: 35000, 8: 40000, 9: 45000, 10: 50000, 11: 55000, 12: 60000
  });

  function getSelectedPremiumPlan() {
    const requestedMonths = Number($('premiumMonths')?.value || 1);
    const months = Number.isInteger(requestedMonths) && Object.prototype.hasOwnProperty.call(PREMIUM_PLAN_PRICES, requestedMonths)
      ? requestedMonths : 1;
    return { months, amount: PREMIUM_PLAN_PRICES[months] };
  }

  function updatePremiumPlanPrice() {
    const plan = getSelectedPremiumPlan();
    $('premiumMonths').value = String(plan.months);
    $('premiumPrice').textContent = plan.amount.toLocaleString('en-US');
    $('premiumPlanLabel').textContent = `${plan.months} month${plan.months===1?'':'s'}`;
    $('paymentPlanAmount').textContent = plan.amount.toLocaleString('en-US') + ' MMK';
  }

  async function sendPaymentRequest() {
    if (!currentUser) {
      setMessage('paymentMessage','Sign in or create an account first. Your payment must be linked to a MineCyber account.',true);
      openModal('authModal');
      return;
    }
    if (!isConnected) {
      setMessage('paymentMessage','MineCyber is not connected to the payment service. Please refresh and try again.',true);
      return;
    }
    if (!profile?.account_id) {
      setMessage('paymentMessage','Your MineCyber ID is still loading. Please refresh the page and sign in again.',true);
      return;
    }
    const proof = $('paymentProof').files?.[0];
    if (!proof) {
      setMessage('paymentMessage','Choose your payment screenshot before submitting.',true);
      return;
    }
    if (!['image/jpeg','image/png','image/webp'].includes(proof.type)) {
      setMessage('paymentMessage','Use a JPG, PNG or WebP payment screenshot.',true);
      return;
    }
    if (proof.size > 10 * 1024 * 1024) {
      setMessage('paymentMessage','Payment screenshot must be 10 MB or smaller.',true);
      return;
    }
    const plan = getSelectedPremiumPlan();
    const button = $('sendPaymentRequest');
    const originalLabel = button.textContent;
    let uploadedPath = '';
    button.disabled = true;
    button.textContent = 'Uploading proof…';
    setMessage('paymentMessage','Uploading your screenshot securely…');
    try {
      const safeName = proof.name.replace(/[^a-zA-Z0-9._-]/g,'-').slice(-100) || 'payment-proof.jpg';
      const uniqueId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
      uploadedPath = `${currentUser.id}/${Date.now()}-${uniqueId}-${safeName}`;
      await uploadFile('payment-proofs', uploadedPath, proof);
      button.textContent = 'Saving request…';
      setMessage('paymentMessage','Screenshot uploaded. Saving your payment request…');
      const transactionNote = [$('paymentMethod').value, $('paymentReference').value.trim()]
        .filter(Boolean).join(' · ');
      const {data: request, error} = await supabase
        .from('premium_payment_requests')
        .insert({
          user_id: currentUser.id,
          account_id: profile.account_id,
          proof_path: uploadedPath,
          reference: transactionNote || null,
          amount_mmk: plan.amount,
          months: plan.months,
          status: 'pending'
        })
        .select('id,account_id,proof_path,status,created_at,months,amount_mmk')
        .single();
      if (error) throw error;
      if (!request?.id || request.proof_path !== uploadedPath) {
        throw new Error('The payment record could not be confirmed. Please contact the MineCyber Owner before submitting again.');
      }
      $('paymentProof').value = '';
      $('paymentReference').value = '';
      setMessage('paymentMessage','Payment submitted successfully. Your screenshot is saved privately and is now waiting in the Owner panel for review.');
      showToast('Payment proof received and saved.');
    } catch(error) {
      console.error('Payment proof submission failed:', error);
      if (uploadedPath) {
        const {error: cleanupError} = await supabase.storage.from('payment-proofs').remove([uploadedPath]);
        if (cleanupError) console.warn('Could not clean up an unused payment proof upload:', cleanupError);
      }
      setMessage('paymentMessage',error.message || 'Could not submit your payment proof. Please try again.',true);
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }

  async function openOwnerPanel(tab='users') {
    if (!isOwner()||!isConnected)return;
    openModal('ownerModal');document.querySelectorAll('[data-owner-tab]').forEach(b=>b.classList.toggle('active',b.dataset.ownerTab===tab));await renderOwnerTab(tab);
  }
  async function renderOwnerTab(tab) {
    if (tab === 'addon-purchases') { await renderOwnerAddonPurchases(); return; }
    if(tab==='users') {
      const {data,error}=await supabase.from('profiles').select('id,account_id,username,email,role,plan,premium_until,is_suspended').order('created_at',{ascending:false}).limit(100);
      if(error){$('ownerPanelContent').textContent=error.message;return;}
      $('ownerPanelContent').innerHTML=`<div class="table-scroll"><table class="owner-table"><thead><tr><th>User / Account ID</th><th>Plan</th><th>Role</th><th>Access</th></tr></thead><tbody>${(data||[]).map(user=>`<tr><td><strong>${escapeHtml(user.username||user.email||'User')}</strong><br><span class="muted-inline">${escapeHtml(user.email||'')}</span><br><span class="account-id-inline">${escapeHtml(user.account_id||'—')}</span></td><td>${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'Premium':'Free'}<br><button class="owner-action" data-premium-user="${escapeHtml(user.id)}" data-premium-active="${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'true':'false'}">${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'Remove':'Add 1 month'}</button></td><td><select data-role-user="${escapeHtml(user.id)}" ${user.role==='owner'?'disabled':''}><option value="user" ${user.role==='user'?'selected':''}>User</option><option value="creator" ${user.role==='creator'?'selected':''}>Creator · Upload own addons</option><option value="admin" ${user.role==='admin'?'selected':''}>Admin</option></select></td><td>${user.role==='owner'?'Protected':`<button class="owner-action" data-suspend-user="${escapeHtml(user.id)}" data-suspended="${user.is_suspended?'true':'false'}">${user.is_suspended?'Restore':'Suspend'}</button>`}</td></tr>`).join('')}</tbody></table></div><p class="modal-footnote">Only the Owner can grant Creator permission. Approved Creators can upload and update their own addons; deleting addon posts remains Owner-only.</p><p class="modal-footnote">The MineCyber ID is permanent and can be used to match payment receipts to an account.</p>`;
      $('ownerPanelContent').querySelectorAll('[data-role-user]').forEach(select=>select.addEventListener('change',async()=>{const {error}=await supabase.rpc('set_user_role',{p_user_id:select.dataset.roleUser,p_role:select.value});if(error){showToast(error.message,'error');return;}showToast('User role updated.');}));
      $('ownerPanelContent').querySelectorAll('[data-suspend-user]').forEach(button=>button.addEventListener('click',async()=>{const suspend=button.dataset.suspended!=='true';if(!window.confirm(`${suspend?'Suspend':'Restore'} this account?`))return;const {error}=await supabase.rpc('set_user_suspension',{p_user_id:button.dataset.suspendUser,p_suspended:suspend});if(error){showToast(error.message,'error');return;}showToast(suspend?'Account suspended.':'Account restored.');await renderOwnerTab('users');}));
      $('ownerPanelContent').querySelectorAll('[data-premium-user]').forEach(button=>button.addEventListener('click',async()=>{const active=button.dataset.premiumActive!=='true';if(!window.confirm(`${active?'Grant one month of Premium':'Remove Premium from'} this account?`))return;const {error}=await supabase.rpc('set_user_premium',{p_user_id:button.dataset.premiumUser,p_active:active});if(error){showToast(error.message,'error');return;}showToast(active?'One month of Premium added.':'Premium removed.');await renderOwnerTab('users');}));
    } else {
      $('ownerPanelContent').innerHTML = '<div class="payments-loading"><span class="loading-dot"></span> Loading pending payments and private proof images…</div>';
      const {data,error}=await supabase
        .from('premium_payment_requests')
        .select('id,user_id,account_id,proof_path,reference,amount_mmk,months,status,created_at,profiles!premium_payment_requests_user_id_fkey(username,email,account_id)')
        .eq('status','pending')
        .order('created_at',{ascending:true})
        .limit(50);
      if(error){$('ownerPanelContent').textContent=error.message;return;}
      const requests = await Promise.all((data||[]).map(async req => {
        const {data:signed,error:signedError} = await supabase
          .storage.from('payment-proofs')
          .createSignedUrl(req.proof_path,3600);
        return {...req,proofUrl:signed?.signedUrl||'',proofError:signedError?.message||''};
      }));
      if(!requests.length){
        $('ownerPanelContent').innerHTML = '<div class="payments-toolbar"><span>Payment requests</span><button class="owner-action" id="refreshPaymentsButton" type="button">Refresh</button></div><div class="empty-state"><strong>No pending payments</strong><p>New payment screenshots will appear here after users submit them.</p></div>';
      } else {
        $('ownerPanelContent').innerHTML = `
          <div class="payments-toolbar">
            <div><strong>Pending payments</strong><span>${requests.length} request${requests.length===1?'':'s'} awaiting review</span></div>
            <button class="owner-action" id="refreshPaymentsButton" type="button">Refresh</button>
          </div>
          <div class="payment-request-list">
            ${requests.map(req => `
              <article class="request-card payment-request-card">
                <div class="request-card-top">
                  <strong class="request-account-id">${escapeHtml(req.account_id||req.profiles?.account_id||'ID unavailable')}</strong>
                  <strong class="request-amount">${(req.amount_mmk||5000).toLocaleString()} MMK</strong>
                </div>
                <div class="request-user-block">
                  <strong>${escapeHtml(req.profiles?.username||'MineCyber user')}</strong>
                  <p class="request-user-email">${escapeHtml(req.profiles?.email||'')}</p>
                </div>
                <p class="request-reference">${escapeHtml(req.reference||'No transaction reference')} <span>· ${formatDate(req.created_at)}</span></p>
                <div class="payment-proof-block">
                  <div class="payment-proof-heading"><strong>Payment screenshot</strong><span>Private · auto-deletes after 2 days</span></div>
                  ${req.proofUrl ? `
                    <a class="payment-proof-image-link" href="${escapeHtml(req.proofUrl)}" target="_blank" rel="noopener noreferrer">
                      <img class="payment-proof-image" src="${escapeHtml(req.proofUrl)}" alt="Payment proof for ${escapeHtml(req.profiles?.username||'MineCyber user')}" loading="lazy">
                    </a>
                    <a class="payment-proof-open-link" href="${escapeHtml(req.proofUrl)}" target="_blank" rel="noopener noreferrer">Open full screenshot ↗</a>
                  ` : `
                    <div class="payment-proof-unavailable">
                      <strong>Could not load this screenshot</strong>
                      <span>${escapeHtml(req.proofError||'The private file is unavailable. Check Storage permissions and the proof path.')}</span>
                    </div>
                  `}
                </div>
                <div class="request-actions">
                  <button class="primary-button" data-review="approve" data-request="${escapeHtml(req.id)}">Approve · ${Number(req.months||1)} month${Number(req.months||1)===1?'':'s'}</button>
                  <button class="owner-action" data-review="reject" data-request="${escapeHtml(req.id)}">Reject</button>
                </div>
              </article>
            `).join('')}
          </div>`;
      }
      $('refreshPaymentsButton')?.addEventListener('click',()=>renderOwnerTab('payments'));
      $('ownerPanelContent').querySelectorAll('.payment-proof-image').forEach(img=>img.addEventListener('error',()=>{
        const block=img.closest('.payment-proof-block');
        if(block) block.classList.add('proof-image-error');
      }));
      $('ownerPanelContent').querySelectorAll('[data-review]').forEach(btn=>btn.addEventListener('click',async()=>{
        btn.disabled=true;
        const {error}=await supabase.rpc('review_premium_request',{p_request_id:btn.dataset.request,p_approve:btn.dataset.review==='approve'});
        if(error){btn.disabled=false;showToast(error.message,'error');return;}
        showToast(btn.dataset.review==='approve'?'Premium activated.':'Payment request rejected.');
        await renderOwnerTab('payments');
      }));
    }
  }

  function createSameOriginAuthFetch(supabaseUrl) {
    const supabaseOrigin = new URL(supabaseUrl).origin;
    return async (input, init) => {
      const requestUrl = input instanceof Request ? input.url : String(input);
      let parsed;
      try { parsed = new URL(requestUrl, window.location.href); }
      catch { return fetch(input, init); }

      if (parsed.origin !== supabaseOrigin || !parsed.pathname.startsWith('/auth/v1/')) {
        return fetch(input, init);
      }

      const authPath = parsed.pathname.slice('/auth/v1/'.length);
      const proxyUrl = new URL('/api/auth-proxy', window.location.origin);
      proxyUrl.searchParams.set('path', authPath);
      parsed.searchParams.forEach((value, key) => proxyUrl.searchParams.append(key, value));

      // Keep the original Auth request method, headers and body, but send it to
      // this site's server so users do not need direct browser access to Supabase Auth.
      const proxiedInput = input instanceof Request
        ? new Request(proxyUrl.toString(), input)
        : proxyUrl.toString();
      return fetch(proxiedInput, init);
    };
  }

  // Supabase Realtime Presence counts one active browser profile per random key.
  // No account IDs, emails, usernames, or other personal details are broadcast.
  let onlinePresenceChannel = null;
  let onlinePresenceStatus = 'connecting';
  let onlinePresenceCount = 0;
  let fallbackPresenceKey = null;

  function getOnlinePresenceKey() {
    const storageKey = 'minecyber-online-presence-key';
    try {
      let key = localStorage.getItem(storageKey);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key || '')) {
        key = makeViewerUuid();
        localStorage.setItem(storageKey, key);
      }
      return key;
    } catch (_) {
      if (!fallbackPresenceKey) fallbackPresenceKey = makeViewerUuid();
      return fallbackPresenceKey;
    }
  }

  function renderOnlinePresence() {
    const countNode = $('onlineUsersCount');
    const captionNode = $('onlineUsersCaption');
    if (!countNode || !captionNode) return;

    if (onlinePresenceStatus === 'connected') {
      countNode.textContent = onlinePresenceCount.toLocaleString('en-US');
      captionNode.textContent = 'Active browser profiles · live';
    } else if (onlinePresenceStatus === 'error') {
      countNode.textContent = '—';
      captionNode.textContent = 'Live count unavailable';
    } else {
      countNode.textContent = '…';
      captionNode.textContent = 'Connecting to live status…';
    }
  }

  function refreshOnlinePresenceCount() {
    if (!onlinePresenceChannel || onlinePresenceStatus !== 'connected') return;
    const state = onlinePresenceChannel.presenceState() || {};
    // Count distinct random browser keys, not presence payloads or account identities.
    onlinePresenceCount = Object.keys(state).length;
    renderOnlinePresence();
  }

  function startOnlinePresence() {
    if (!isConnected || !supabase || onlinePresenceChannel) return;
    onlinePresenceStatus = 'connecting';
    renderOnlinePresence();

    const channel = supabase.channel('minecyber:online-users', {
      config: { presence: { key: getOnlinePresenceKey() } }
    });
    onlinePresenceChannel = channel;

    channel
      .on('presence', { event: 'sync' }, refreshOnlinePresenceCount)
      .on('presence', { event: 'join' }, refreshOnlinePresenceCount)
      .on('presence', { event: 'leave' }, refreshOnlinePresenceCount)
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          onlinePresenceStatus = 'connected';
          try {
            await channel.track({ online: true });
            refreshOnlinePresenceCount();
          } catch (error) {
            console.warn('MineCyber online presence could not be tracked:', error?.message || error);
            onlinePresenceStatus = 'error';
            renderOnlinePresence();
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          onlinePresenceStatus = 'error';
          renderOnlinePresence();
          console.warn('MineCyber online presence channel status:', status);
        }
      });
  }

  function setConnectedClient() {
    const config=window.MINECYBER_CONFIG||{};
    if(window.supabase?.createClient&&config.supabaseUrl&&config.supabaseAnonKey) {
      supabase=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{
        global:{fetch:createSameOriginAuthFetch(config.supabaseUrl)}
      });isConnected=true;

      // Keep public browsing independent from account restoration. On slow
      // mobile networks getUser() can take a while; guests must still see the
      // addon library immediately while authentication recovers in parallel.
      renderAccount();
      void loadAddons();

      // IMPORTANT: finish Supabase's initial auth recovery BEFORE registering
      // onAuthStateChange. Registering the listener in the same tick as
      // getSession/getUser can deadlock the Web Locks auth mutex when a stored
      // access token is close to expiry. This showed up as a PC-only Guest page
      // with a blank addon library after refresh.
      void (async () => {
        try {
          const { data, error } = await supabase.auth.getUser();
          if (error) console.warn('MineCyber initial user lookup:', error);
          currentUser = data?.user || null;
        } catch (error) {
          console.warn('MineCyber initial user lookup failed:', error);
          currentUser = null;
        }

        if (currentUser) {
          currentRole = 'user';
          renderAccount();
        }

        // Subscribe only after getUser() has completed the SDK initialization
        // and any pending token refresh.
        supabase.auth.onAuthStateChange((event, session) => {
          currentUser = session?.user || null;

          if (event === 'INITIAL_SESSION') {
            window.setTimeout(() => {
              startOnlinePresence();
              loadGlassPreference().catch(error => {
                console.error('MineCyber appearance startup failed:', error);
                applyGlassPreference();
              });
            }, 0);
          }

          if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
            window.setTimeout(() => {
              Promise.allSettled([loadProfile(), loadAddons()]).then(results => {
                results.forEach((result, index) => {
                  if (result.status === 'rejected') {
                    console.error(index === 0 ? 'MineCyber profile event hydration failed:' : 'MineCyber addon event hydration failed:', result.reason);
                  }
                });
              });
            }, 0);
          }
        });

        // The SDK may finish restoring its initial session before this listener
        // is registered. Always load the first profile and public addon library
        // explicitly after getUser() completes; the INITIAL_SESSION event is not
        // the only path that should be able to populate the page.
        window.setTimeout(() => {
          Promise.allSettled([loadProfile(), loadAddons()]).then(results => {
            results.forEach((result, index) => {
              if (result.status === 'rejected') {
                console.error(index === 0 ? 'MineCyber initial profile hydration failed:' : 'MineCyber initial addon hydration failed:', result.reason);
              }
            });
          });
        }, 0);
      })().catch(error => {
        console.error('MineCyber auth startup failed:', error);
        currentUser = null;
        currentRole = 'guest';
        renderAccount();
        startOnlinePresence();
        loadAddons();
        applyGlassPreference();
      });
    } else {
      isConnected=false;currentUser=null;profile=null;currentRole='guest';addonList=[];addonLoadState='offline';renderAccount();
      $('libraryFootnote').textContent='Addon database is not connected.';
      renderAddons();
    }
  }

  $('libraryFootnote').addEventListener('click',event=>{
    if(event.target.closest('#retryAddonLoad')) loadAddons();
  });
  $('searchInput').addEventListener('input',renderAddons);
  $('sortSelect').addEventListener('change',renderAddons);
  $('categoryRow').addEventListener('click',(event)=>{const button=event.target.closest('[data-category]');if(!button)return;currentCategory=button.dataset.category;document.querySelectorAll('.category-chip').forEach(b=>b.classList.toggle('active',b===button));renderAddons();});
  $('addonGrid').addEventListener('click',(event)=>{const card=event.target.closest('[data-addon]');if(card)openAddon(card.dataset.addon);});
  $('addonGrid').addEventListener('keydown',(event)=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-addon]')){event.preventDefault();openAddon(event.target.dataset.addon);}});
  $('backToLibrary').addEventListener('click',backToLibrary);
  $('accountButton').addEventListener('click',()=>{$('profileMenu').hidden=!$('profileMenu').hidden;});
  $('changeAvatarButton').addEventListener('click',()=>{$('avatarFileInput').click();});
  $('avatarFileInput').addEventListener('change',handleProfilePhotoChange);
  $('removeAvatarButton').addEventListener('click',removeProfilePhoto);
  $('glassToggle').addEventListener('click',toggleGlassPreference);
  $('glassQuickToggle').addEventListener('click',toggleGlassPreference);
  document.addEventListener('click',(event)=>{if(!$('profileMenu').contains(event.target)&&!$('accountButton').contains(event.target))$('profileMenu').hidden=true;});
  $('signInMenuButton').addEventListener('click',()=>{ $('profileMenu').hidden=true;setAuthMode('signin');openModal('authModal');});
  $('signOutButton').addEventListener('click',async()=>{if(isConnected)await supabase.auth.signOut();$('profileMenu').hidden=true;showToast('Signed out.');});
  $('uploadButton').addEventListener('click',()=>openUploadModal());
  $('premiumButton').addEventListener('click',()=>{ $('premiumPaymentArea').hidden=false; if(isPremium()) setMessage('paymentMessage',`Premium is active until ${formatDate(profile.premium_until)}. A verified renewal adds one month after that date.`); openModal('premiumModal'); });
  $('downloadHistoryButton').addEventListener('click',openDownloadHistory);
  $('menuPremium').addEventListener('click',()=>{$('profileMenu').hidden=true;$('premiumPaymentArea').hidden=false;if(isPremium())setMessage('paymentMessage',`Premium is active until ${formatDate(profile.premium_until)}. A verified renewal adds one month after that date.`);openModal('premiumModal');});
  $('ownerPanelButton').addEventListener('click',()=>{$('profileMenu').hidden=true;openOwnerPanel();});
  $('ownerDashboardButton').addEventListener('click',()=>{openOwnerPanel();});
  $('authForm').addEventListener('submit',handleAuth);$('forgotPasswordButton').addEventListener('click',passwordReset);
  document.querySelectorAll('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>setAuthMode(button.dataset.authMode)));
  $('uploadForm').addEventListener('submit',saveAddon);$('updateForm').addEventListener('submit',publishVersion);
  $('addonPurchaseForm').addEventListener('submit',sendAddonPurchaseRequest);
  $('addonLifetimeEnabled').addEventListener('change',()=>{ $('lifetimePriceField').hidden=!$('addonLifetimeEnabled').checked; if($('addonLifetimeEnabled').checked) $('addonPremiumOnly').checked=false; $('addonPremiumOnly').disabled=$('addonLifetimeEnabled').checked; });
  $('addonCover').addEventListener('change',()=>{const file=$('addonCover').files[0];if(!file){$('coverPreviewWrap').hidden=true;return;}const url=URL.createObjectURL(file);$('coverPreviewImage').src=url;$('coverPreviewWrap').hidden=false;});
  $('sendPaymentRequest').addEventListener('click',sendPaymentRequest);
  $('premiumMonths').addEventListener('change',updatePremiumPlanPrice);
  updatePremiumPlanPrice();
  $('copyPaymentAccountId').addEventListener('click',async()=>{
    const accountId=profile?.account_id;
    if(!accountId){showToast('Sign in to view your account ID.','error');return;}
    try{
      await navigator.clipboard.writeText(accountId);
    }catch(error){
      const field=document.createElement('textarea');
      field.value=accountId;field.style.position='fixed';field.style.opacity='0';
      document.body.appendChild(field);field.select();
      const copied=document.execCommand('copy');field.remove();
      if(!copied){showToast('Copy failed. Please select the ID manually.','error');return;}
    }
    $('copyPaymentAccountId').textContent='Copied!';
    showToast('MineCyber ID copied.');
    window.setTimeout(()=>$('copyPaymentAccountId').textContent='Copy ID',1800);
  });
  $('copyPaymentNumber').addEventListener('click',async()=>{
    const number=$('paymentPhoneNumber').dataset.copyValue||$('paymentPhoneNumber').textContent.replace(/\s+/g,'').trim();
    try{
      await navigator.clipboard.writeText(number);
      $('copyPaymentNumber').textContent='Copied!';
      showToast('Payment number copied.');
      window.setTimeout(()=>$('copyPaymentNumber').textContent='Copy number',1800);
    }catch(error){
      const field=document.createElement('textarea');
      field.value=number;field.style.position='fixed';field.style.opacity='0';
      document.body.appendChild(field);field.select();
      const copied=document.execCommand('copy');field.remove();
      if(copied){
        $('copyPaymentNumber').textContent='Copied!';
        showToast('Payment number copied.');
        window.setTimeout(()=>$('copyPaymentNumber').textContent='Copy number',1800);
      }else showToast('Copy failed. Please copy the number manually.','error');
    }
  });
  document.querySelectorAll('[data-owner-tab]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-owner-tab]').forEach(b=>b.classList.toggle('active',b===button));renderOwnerTab(button.dataset.ownerTab);}));
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>closeModal(button.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(backdrop=>backdrop.addEventListener('click',(event)=>{if(event.target===backdrop)closeModal(backdrop.id);}));
  document.addEventListener('keydown',(event)=>{if(event.key==='Escape'){document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(modal=>closeModal(modal.id));$('profileMenu').hidden=true;}if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();$('searchInput').focus();}});
  window.addEventListener('hashchange',()=>{const match=location.hash.match(/^#addon\/(.+)$/);if(!match){$('detailPage').hidden=true;$('homePage').hidden=false;return;}const candidate=addonList.find(a=>a.slug===decodeURIComponent(match[1])||String(a.id)===decodeURIComponent(match[1]));if(candidate){selectedAddon=candidate;$('homePage').hidden=true;$('detailPage').hidden=false;renderDetail();}});

  // The static preview remains browsable without Supabase credentials.
  setAuthMode('signup');
  applyGlassPreference();
  setConnectedClient();
})();