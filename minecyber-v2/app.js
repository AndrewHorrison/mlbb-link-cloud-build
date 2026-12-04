'use strict';

(() => {
  // Detect constrained hardware early and use a lighter visual profile automatically.
  const deviceInfo = window.navigator || {};
  const networkInfo = deviceInfo.connection || deviceInfo.mozConnection || deviceInfo.webkitConnection;
  const limitedMemory = Number(deviceInfo.deviceMemory || 0);
  const limitedCores = Number(deviceInfo.hardwareConcurrency || 0);
  const slowNetwork = !!networkInfo?.saveData || /^(slow-2g|2g)$/.test(networkInfo?.effectiveType || '');
  if ((limitedMemory > 0 && limitedMemory <= 4) ||
      (limitedCores > 0 && limitedCores <= 4) || slowNetwork) {
    document.documentElement.classList.add('low-performance');
  }

  const $ = (id) => document.getElementById(id);
  const state = {
    client: null, connected: false, user: null, profile: null, profileLoading: false, profileError: '', addons: [],
    category: 'All', search: '', sort: 'newest', lang: 'en', glass: true, theme: true, minecraftVersion: '', visibleAddonLimit: 24, searchRenderTimer: null, hubTab: 'saved', activeCreatorId: null, collectionTargetAddonId: null, reportAddonId: null,
    selectedAddon: null, editingAddon: null, authMode: 'signin', ownerTab: 'users',
    christmasThemeEnabled: false, snowCanvas: null, snowFrame: 0, snowResizeHandler: null,
    driveUploading: false, driveUploadResult: null,
    addonsLoaded: false, addonsLoadPromise: null, uploading: false,
    galleryFiles: [], galleryRemovedPaths: new Set(), galleryPreviewUrls: [],
    downloadAbortController: null,
    lightboxImages: [], lightboxIndex: 0, lightboxTitle: '', lightboxTouchStartX: 0, serviceWorkerPromise: null
  };

  const TEXT = {
    en: {
      searchPlaceholder:'Search addons…', premium:'Premium', signIn:'Sign in', signOut:'Sign out',
      upload:'Upload', ownerPanel:'Owner panel', eyebrow:'MINECRAFT BEDROCK COMMUNITY',
      heroTitle:'Make your next world amazing.', heroDescription:'Find useful addons, creative maps and fresh textures — all in one friendly place.',
      exploreAddons:'Explore addons', shareAddon:'Share an addon', heroNote:"Browse freely. Sign in when you're ready to download.",
      addonsAvailable:'Addons available', freeBrowse:'Free', browseAnytime:'Browse anytime', twoLanguages:'2 languages',
      builtForEveryone:'Built for everyone', theLibrary:'THE LIBRARY', exploreHeading:'Explore addons',
      loadingAddons:'Loading addons…', sortBy:'Sort by', newest:'Newest', popular:'Most viewed',
      alphabetical:'A–Z', all:'All', mods:'Mods', texturePacks:'Texture packs', maps:'Maps',
      skins:'Skins', shaders:'Shaders', nothingFound:'No addons found', tryAnotherSearch:'Try another search or category.',
      tryAgain:'Try again', joinCommunity:'JOIN THE COMMUNITY', communityTitle:'Got something cool to share?',
      communityDescription:'Help other players discover your favourite Minecraft creations.', uploadAddon:'Upload an addon',
      backToLibrary:'Back to library', footerTagline:'A friendly home for Minecraft Bedrock addons.',
      premiumMembership:'Premium membership', downloadHistory:'Download history', welcome:'WELCOME TO MINECYBER',
      welcomeBack:'Welcome back', authDescription:'Sign in to download addons, or create a free account.',
      createAccount:'Create account', email:'Email', username:'Username', password:'Password',
      confirmPassword:'Confirm password', forgotPassword:'Forgot password?', guestFootnote:'Guests can browse. An account is required to download.',
      shareWithPlayers:'SHARE WITH PLAYERS', uploadDescription:'Add a cover and up to 8 screenshots. Select your addon archive to upload it directly to Google Drive, or use a manual Drive link as backup.',
      addonName:'Addon name', category:'Category', minecraftVersion:'Minecraft version', addonVersionLabel:'Addon version',
      fileName:'Archive filename', fileSizeMb:'File size (MB · max 10 GB)', fileSizeLimitError:'Archive size must be 10 GB or smaller.', largeDownloadBrowser:'Large-file streaming is unavailable in this browser session. Refresh MineCyber and try again.', downloadProgress:'Downloading {done} / {total}…', downloadPreparing:'Preparing secure download…',
      downloadPanelTitle:'Addon download', downloadPreparingStatus:'Preparing your download…', downloadRunningStatus:'Downloading your file…',
      downloadCompleteStatus:'Download complete', downloadFailedStatus:'Download failed', downloadCancelledStatus:'Download cancelled',
      downloadSizeLabel:'Downloaded', downloadSpeedLabel:'Speed', downloadCancelLabel:'Cancel download', downloadCloseLabel:'Close',
      lightboxPrev:'Previous photo', lightboxNext:'Next photo', lightboxClose:'Close photo viewer',
      googleDriveLink:'Google Drive link or file ID',
      shortDescription:'Short description', fullDescription:'Full description', installInstructions:'Installation instructions',
      coverImage:'Cover image', coverPreview:'Cover preview', galleryImages:'Showcase screenshots (up to 8)', galleryHelp:'Add multiple JPG, PNG or WebP images. Each image is compressed for faster loading.', galleryCount:'{count} / 8 screenshots', galleryEmpty:'No extra screenshots selected yet.', galleryRemove:'Remove', gallerySaved:'Saved', galleryNew:'New', galleryLimitError:'You can add up to 8 extra screenshots. Remove one before adding more.', galleryFileError:'Use JPG, PNG or WebP images smaller than 5 MB each.', galleryUploadStep:'Uploading showcase screenshots…', galleryCleanupWarning:'The addon was saved, but one or more removed screenshots could not be deleted.', galleryTitle:'Screenshots', galleryPhotos:'photos', premiumOnly:'Premium members only',
      publishAddon:'Publish addon', saveChanges:'Save changes',
      driveFootnote:'Share the upload folder with the MineCyber service account as Editor. The service account can then read uploaded files too.',
      membership:'MEMBERSHIP', premiumTitle:'Go Premium', month:'month',
      unlimitedDownloads:'Unlimited addon downloads', supportCreators:'Support addon creators',
      accountBenefits:'Your Premium status on your profile', payWith:'Choose your payment app', manualReview:'Manual review', kbzPayHint:'KBZPay mobile wallet', wavePayHint:'WavePay mobile wallet',
      transferToNumber:'Transfer to this phone number', copyNumber:'Copy number',
      paymentStepOne:'Choose the wallet you will use.', paymentStepTwo:'Send the selected plan amount to the number above.',
      paymentStepThree:'Save a screenshot of the successful transfer.', paymentStepFour:'Attach the screenshot and transaction reference, then send for review.',
      copy:'Copy', paymentNote:'Confirm the recipient name in your wallet app before paying. Premium starts after Owner approval.',
      yourAccountId:'YOUR ACCOUNT ID', paymentMethod:'Payment method', transactionReference:'Transaction reference (optional)',
      paymentScreenshot:'Payment screenshot', sendForReview:'Send for review', management:'MANAGEMENT',
      users:'Users', payments:'Payments', addons:'Addons', loading:'Loading…', yourLibrary:'YOUR LIBRARY',
      guest:'Guest', browseOnly:'Guest · Browse only', freeAccount:'Free account', userIdLabel:'USER ID', loadingAccount:'Checking account access…', profileUnavailable:'Account role could not be loaded. Refresh to retry.', ownerLoadFailed:'The Owner dashboard could not load this section. Check your connection and try again.', ownerRetry:'Retry',
      premiumUntil:'Premium active', owner:'Owner · Full access', admin:'Admin · Addon uploader',
      approvedCreator:'Approved Creator · Upload your own addons',
      signInRequired:'Please sign in first.', accountUnavailable:'Account service is not available. Try again later.',
      noConnection:'Could not connect to the addon library.', published:'Published', premiumTag:'PREMIUM',
      views:'views', viewAddon:'View addon', download:'Download addon', downloadLimit:'Free accounts have 5 downloads each day.',
      signInToDownload:'Sign in to download this addon.', loadingDetail:'Loading addon…',
      noDetails:'No description has been added yet.', coverUnavailable:'Cover image could not be displayed.', install:'Installation instructions', creator:'Creator',
      version:'Version', file:'File', size:'Size', uploaded:'Uploaded', addonNotFound:'This addon could not be found.',
      uploadOnly:'The Owner must approve your account as a Creator before you can upload addons.', driveIdError:'Enter a valid Google Drive file link or file ID.',
      fileExtError:'Use a supported Bedrock filename: .mcaddon, .mceditoraddon, .mcpack, .mcworld, .mctemplate, .mcproject, .mcstructure, .mcfunction, .mcmeta, .mcshortcut or .zip.',
      fileTypesHelp:'Supported Bedrock file types: .mcaddon, .mceditoraddon, .mcpack, .mcworld, .mctemplate, .mcproject, .mcstructure, .mcfunction, .mcmeta, .mcshortcut and .zip. Individual pack components such as .mcstructure and .mcfunction may need to be packaged inside a behavior or resource pack.',
      choosePlan:'Choose Premium duration', planAmount:'Selected payment amount',
      coverRequired:'Choose a cover image.', uploadWorking:'Uploading cover and saving addon…',
      uploadCoverStep:'Uploading cover image…', saveAddonStep:'Saving addon details…', saveVersionStep:'Saving version history…',
      uploadSuccess:'Your addon has been published.', uploadPartial:'Addon published, but version history could not be saved: ',
      uploadFailed:'Could not publish this addon: ', coverFailed:'Cover upload failed: ', saveFailed:'Could not save addon: ',
      deleted:'Addon deleted.', deleteConfirm:'Delete this addon from the library?',
      loginSuccess:'You are signed in.', signupSuccess:'Your account has been created.', signupCheckEmail:'Account created. Check your inbox for the verification link, then sign in here.',
      signOutSuccess:'You are signed out.', authFailed:'Sign in failed: ', signupFailed:'Account creation failed: ',
      forgotSent:'Password reset email sent if this email is registered.',
      missingProof:'Choose your payment screenshot.', paymentSent:'Payment proof sent. The Owner will review it.',
      paymentUploadStep:'Uploading your proof…', paymentSaveStep:'Sending payment information…',
      proofExpired:'This proof image expired and was automatically deleted after 48 hours.', proofDeleted:'This proof image was deleted after the Owner reviewed it.',
      proofLoadFailed:'The screenshot could not be loaded. Refresh the Owner panel and try again.',
      proofDeleteFailed:'The decision was saved, but the proof image could not be deleted yet. Automatic cleanup will retry.',
      paymentFailed:'Payment request failed: ', pendingPayments:'Pending payments', noPendingPayments:'No pending requests.',
      approve:'Approve', reject:'Reject', account:'Account', role:'Role', plan:'Plan', access:'Access',
      addMonth:'Add 1 month', removePremium:'Remove Premium', suspend:'Suspend', restore:'Restore',
      active:'Active', suspended:'Suspended', noUsers:'No users found.', noAddons:'No addons yet.',
      reviewPayments:'Payment requests', manageUsers:'Manage accounts and roles',
      manageAddons:'Manage published addons', confirmApprove:'Approve this payment and activate Premium?',
      confirmReject:'Reject this payment request?', actionFailed:'Action failed: ', saved:'Saved.',
      emptyHistory:'No downloads yet.', liquidGlass:'Liquid Glass', glassOn:'Liquid Glass on', glassOff:'Liquid Glass off',
      darkTheme:'Dark theme', darkOn:'Dark theme on', darkOff:'Dark theme off',
      searchCount:'Showing {shown} of {total} addons', loadMoreAddons:'Load more addons', guestBadge:'Browsing as guest', copySuccess:'Copied.',
      paymentAlerts:'Payment alerts', paymentAlertsHint:'Get notified when a payment request arrives.', enableAlerts:'Enable alerts', alertsEnabled:'Payment alerts are enabled.', alertsPermissionDenied:'Notification permission was not granted.', alertsUnsupported:'Push notifications are not supported here.', alertsEnableError:'Could not enable payment alerts: ',
      uploadNeedsDrive:'Upload your archive into the shared MineCyber Google Drive folder, or paste a manual Drive link.',
      loginFirstPayment:'Sign in before submitting payment.', paymentNotReady:'Your account information is still loading.',
      alreadyPremium:'Your Premium membership is active.', accountIdLoading:'Your account ID is loading.',
      noAddon:'No addon selected.', historyDate:'Downloaded', transaction:'Reference',
      purchased:'Lifetime access', buyLifetime:'Request lifetime access', lifetimePrice:'Lifetime price',
      lifetimeRequest:'Lifetime purchase requests', sendProof:'Send payment proof', chooseProof:'Choose payment screenshot',
      lifetimeNote:'Send the exact amount and attach your proof. The Owner will approve it manually.',
      view:'View', edit:'Edit', delete:'Delete', details:'Details', close:'Close',
      dailyDownloads:'Daily downloads', unlimited:'Unlimited', premiumActive:'Premium Active',
      libraryErrorTitle:'We could not load the library.', libraryErrorHelp:'Your addons are safe in the database. Check the connection and try again.',
      uploadFormHelp:'Required fields are marked. The archive itself stays in Google Drive.',
      pending:'Pending', approved:'Approved', rejected:'Rejected', refresh:'Refresh',
      userUpdated:'Account updated.', confirmSuspend:'Suspend this account?', globalGlass:'Use Liquid Glass', noImage:'No cover image',
      overview:'Overview', analytics:'Analytics', activity:'Activity', refreshDashboard:'Refresh dashboard',
      members:'Members', premiumMembers:'Premium members', activeAccounts:'Enabled accounts', pendingRequests:'Pending requests',
      publishedAddons:'Published addons', uniqueViews:'Unique views', downloads:'Downloads', downloadRate:'Downloads / views',
      lastSevenDays:'Downloads · last 7 days', topAddons:'Top addons', addonPerformance:'Addon performance',
      viewsShort:'Views', downloadsShort:'Downloads', rateShort:'Rate', noAnalytics:'Analytics will appear as people view and download addons.',
      noActivity:'No recent activity yet.', recentActivity:'Recent owner activity',
      downloadsPerViewNote:'Downloads per unique addon view. This can exceed 100% when someone downloads more than once.',
      performanceNote:'A view is counted once per browser per addon. Downloads count successful downloads.',
      siteSettings:'Site settings', driveUploadSettings:'Google Drive connection', christmasTheme:'Christmas snowfall', christmasSnowHint:'Show gentle falling snow and seasonal details to every visitor.', christmasEnabled:'Christmas theme is enabled for everyone.', christmasDisabled:'Christmas theme is currently off.',
      uploadToGoogleDrive:'Addon archive', chooseAddonFile:'Choose file and upload to Drive', driveUploadHelp:'Your selected file is uploaded directly to your MineCyber Drive folder.', driveUploading:'Uploading to Google Drive…', driveUploadDone:'Uploaded to Google Drive. The backup link is ready.', driveUploadFailed:'Google Drive upload failed: ', manualDriveBackup:'Manual Google Drive link (backup)', manualDriveHelp:'Use this if you already uploaded the archive yourself. An automatic upload fills this link too.',
      driveFolderLabel:'Google Drive upload folder', driveFolderHelp:'Create a folder in Google Drive, share it with the service account below as Editor, then paste the folder URL or ID.', driveServiceAccount:'MineCyber service account', driveFolderReady:'Drive folder is connected and ready.', driveFolderMissing:'Drive folder is not configured yet.', driveFolderSave:'Save folder and check access', driveFolderPermission:'The service account needs Editor access to this folder.', driveFolderError:'Could not verify Google Drive setup: ',
      paymentHistory:'Payment history', allStatuses:'All statuses', searchUsers:'Search by name, email or account ID…',
      accountProtected:'Protected owner', activeStatus:'Active', viewDetails:'View details'
    },
    my: {
      searchPlaceholder:'Addon များကို ရှာရန်…', premium:'ပရီမီယံ', signIn:'အကောင့်ဝင်ရန်', signOut:'အကောင့်ထွက်ရန်',
      upload:'တင်ရန်', ownerPanel:'Owner ထိန်းချုပ်ခန်း', eyebrow:'MINECRAFT BEDROCK ကွန်မြူနတီ',
      heroTitle:'သင့်ရဲ့ Minecraft ကမ္ဘာသစ်ကို ပိုလှပစေပါ။', heroDescription:'အသုံးဝင်တဲ့ Addon များ၊ Map များနဲ့ Texture များကို တစ်နေရာတည်းမှာ ရှာဖွေလိုက်ပါ။',
      exploreAddons:'Addon များကြည့်ရန်', shareAddon:'Addon မျှဝေရန်', heroNote:'အခမဲ့ကြည့်ရှုနိုင်ပါတယ်။ Download လုပ်ရန် အကောင့်ဝင်ပါ။',
      addonsAvailable:'ရရှိနိုင်သော Addon များ', freeBrowse:'အခမဲ့', browseAnytime:'အချိန်မရွေး ကြည့်ရှုနိုင်သည်',
      twoLanguages:'ဘာသာစကား ၂ မျိုး', builtForEveryone:'လူတိုင်းအတွက်', theLibrary:'ADDON စာကြည့်တိုက်',
      exploreHeading:'Addon များကို ရှာဖွေပါ', loadingAddons:'Addon များ ဖွင့်နေသည်…', sortBy:'စီရန်',
      newest:'အသစ်ဆုံး', popular:'ကြည့်ရှုမှုများ', alphabetical:'အက္ခရာစဉ်', all:'အားလုံး', mods:'Mod များ',
      texturePacks:'Texture Pack များ', maps:'Map များ', skins:'Skin များ', shaders:'Shader များ',
      nothingFound:'Addon မတွေ့ပါ', tryAnotherSearch:'အခြားစာလုံး သို့မဟုတ် Category နဲ့ ရှာကြည့်ပါ။',
      tryAgain:'ပြန်ကြိုးစားရန်', joinCommunity:'ကွန်မြူနတီတွင် ပါဝင်ပါ', communityTitle:'သင့်မှာ မျှဝေချင်တဲ့ Addon ရှိပါသလား။',
      communityDescription:'သင်နှစ်သက်တဲ့ Minecraft ဖန်တီးမှုတွေကို အခြားသူတွေလည်း ရှာတွေ့နိုင်အောင် မျှဝေပါ။',
      uploadAddon:'Addon တင်ရန်', backToLibrary:'စာကြည့်တိုက်သို့ ပြန်သွားရန်',
      footerTagline:'Minecraft Bedrock Addon များအတွက် နေရာကောင်းတစ်ခု။',
      premiumMembership:'Premium အဖွဲ့ဝင်ခြင်း', downloadHistory:'Download မှတ်တမ်း', welcome:'MINECYBER မှ ကြိုဆိုပါတယ်',
      welcomeBack:'ပြန်လည်ကြိုဆိုပါတယ်', authDescription:'Addon Download လုပ်ရန် အကောင့်ဝင်ပါ၊ သို့မဟုတ် အခမဲ့အကောင့် ဖွင့်ပါ။',
      createAccount:'အကောင့်အသစ်ဖွင့်ရန်', email:'အီးမေးလ်', username:'အသုံးပြုသူအမည်', password:'စကားဝှက်',
      confirmPassword:'စကားဝှက် ထပ်ထည့်ပါ', forgotPassword:'စကားဝှက် မေ့နေပါသလား။',
      guestFootnote:'ဧည့်သည်အဖြစ် ကြည့်ရှုနိုင်သည်။ Download အတွက် အကောင့်လိုအပ်သည်။',
      shareWithPlayers:'ကစားသမားများနှင့် မျှဝေပါ', uploadDescription:'Cover ပုံနှင့် Screenshot ၈ ပုံအထိ ထည့်ပါ။ Addon ဖိုင်ကို ရွေးပြီး Google Drive သို့ တိုက်ရိုက်တင်နိုင်သလို Backup အဖြစ် Drive Link ကို ကိုယ်တိုင်ထည့်နိုင်သည်။',
      addonName:'Addon အမည်', category:'အမျိုးအစား', minecraftVersion:'Minecraft Version', addonVersionLabel:'Addon Version',
      fileName:'Archive ဖိုင်အမည်', fileSizeMb:'ဖိုင်အရွယ်အစား (MB · အများဆုံး 10 GB)', fileSizeLimitError:'Addon ဖိုင်အရွယ်အစားသည် 10 GB ထက် မကျော်ရပါ။', largeDownloadBrowser:'ဤ Browser တွင် ဖိုင်အကြီးစား Streaming မရနိုင်သေးပါ။ MineCyber ကို Refresh လုပ်ပြီး ထပ်စမ်းပါ။', downloadProgress:'Download လုပ်နေသည် {done} / {total}…', downloadPreparing:'လုံခြုံသော Download ပြင်ဆင်နေသည်…',
      downloadPanelTitle:'Addon Download', downloadPreparingStatus:'Download ပြင်ဆင်နေသည်…', downloadRunningStatus:'ဖိုင် Download လုပ်နေသည်…',
      downloadCompleteStatus:'Download ပြီးပါပြီ', downloadFailedStatus:'Download မအောင်မြင်ပါ', downloadCancelledStatus:'Download ပယ်ဖျက်ပြီးပါပြီ',
      downloadSizeLabel:'Download ပြီးသောပမာဏ', downloadSpeedLabel:'အမြန်နှုန်း', downloadCancelLabel:'Download ပယ်ဖျက်ရန်', downloadCloseLabel:'ပိတ်ရန်',
      lightboxPrev:'ယခင်ပုံ', lightboxNext:'နောက်ပုံ', lightboxClose:'ဓာတ်ပုံကြည့်ရန် ပိတ်ရန်',
      googleDriveLink:'Google Drive Link သို့မဟုတ် File ID',
      shortDescription:'အကျဉ်းချုပ်', fullDescription:'အသေးစိတ်ဖော်ပြချက်', installInstructions:'ထည့်သွင်းနည်း',
      coverImage:'Cover ပုံ', coverPreview:'Cover ပုံ အကြိုကြည့်ရန်', galleryImages:'ပြသရန် Screenshot ပုံများ (၈ ပုံအထိ)', galleryHelp:'JPG, PNG သို့မဟုတ် WebP ပုံများစွာ ထည့်နိုင်သည်။ ပုံများကို အလိုအလျောက် အရွယ်လျှော့ပေးမည်။', galleryCount:'Screenshot {count} / ၈ ပုံ', galleryEmpty:'အပို Screenshot ပုံ မရွေးရသေးပါ။', galleryRemove:'ဖယ်ရှားရန်', gallerySaved:'သိမ်းထားပြီး', galleryNew:'အသစ်', galleryLimitError:'Screenshot ၈ ပုံအထိသာ ထည့်နိုင်သည်။ ပိုထည့်လိုပါက ပုံတစ်ပုံ ဖယ်ရှားပါ။', galleryFileError:'5 MB အောက်ရှိ JPG, PNG သို့မဟုတ် WebP ပုံများကိုသာ အသုံးပြုပါ။', galleryUploadStep:'Screenshot ပုံများ တင်နေသည်…', galleryCleanupWarning:'Addon ကို သိမ်းပြီးပါပြီ၊ သို့သော် ဖယ်ရှားထားသော Screenshot အချို့ကို မဖျက်နိုင်သေးပါ။', galleryTitle:'Screenshot များ', galleryPhotos:'ပုံ', premiumOnly:'Premium အဖွဲ့ဝင်များသာ',
      publishAddon:'Addon ထုတ်ဝေရန်', saveChanges:'ပြောင်းလဲမှု သိမ်းရန်',
      driveFootnote:'Google Drive Archive ကို MineCyber Service Account အား Viewer အဖြစ် မျှဝေထားရမည်။',
      membership:'အဖွဲ့ဝင်ခြင်း', premiumTitle:'Premium သို့ အဆင့်မြှင့်ပါ', month:'လ',
      unlimitedDownloads:'Addon များ အကန့်အသတ်မရှိ Download လုပ်နိုင်သည်', supportCreators:'Addon ဖန်တီးသူများကို ပံ့ပိုးနိုင်သည်',
      accountBenefits:'Profile တွင် Premium အခြေအနေ ပြသမည်', payWith:'အသုံးပြုမည့် ငွေပေးချေမှု App ကို ရွေးပါ', manualReview:'Owner မှ စစ်ဆေးမည်', kbzPayHint:'KBZPay Mobile Wallet', wavePayHint:'WavePay Mobile Wallet',
      transferToNumber:'ဤဖုန်းနံပါတ်သို့ ငွေလွှဲပါ', copyNumber:'နံပါတ်ကူးယူရန်',
      paymentStepOne:'အသုံးပြုမည့် Wallet ကို ရွေးပါ။', paymentStepTwo:'ရွေးချယ်ထားသော Plan ၏ ငွေပမာဏကို အပေါ်ပါ နံပါတ်သို့ လွှဲပါ။',
      paymentStepThree:'ငွေလွှဲအောင်မြင်ကြောင်း Screenshot သိမ်းပါ။', paymentStepFour:'Screenshot နှင့် Transaction Reference ကို ထည့်ပြီး စစ်ဆေးရန် ပို့ပါ။',
      copy:'ကူးယူရန်', paymentNote:'ငွေမလွှဲမီ Wallet App တွင် လက်ခံသူအမည်ကို သေချာစစ်ဆေးပါ။ Owner အတည်ပြုပြီးမှ Premium စတင်မည်။',
      yourAccountId:'သင့်အကောင့် ID', paymentMethod:'ငွေပေးချေမှုနည်းလမ်း', transactionReference:'ငွေလွှဲအမှတ်အသား (မဖြစ်မနေ မဟုတ်ပါ)',
      paymentScreenshot:'ငွေလွှဲအထောက်အထားပုံ', sendForReview:'စစ်ဆေးရန် ပို့မည်', management:'စီမံခန့်ခွဲမှု',
      users:'အသုံးပြုသူများ', payments:'ငွေပေးချေမှုများ', addons:'Addon များ', loading:'ဖွင့်နေသည်…',
      yourLibrary:'သင့်စာကြည့်တိုက်', guest:'ဧည့်သည်', browseOnly:'ဧည့်သည် · ကြည့်ရှုရန်သာ',
      freeAccount:'အခမဲ့အကောင့်', userIdLabel:'အသုံးပြုသူ ID', loadingAccount:'အကောင့်ခွင့်ပြုချက် စစ်ဆေးနေသည်…', profileUnavailable:'အကောင့် Role ဖတ်မရပါ။ Refresh ပြန်လုပ်ပါ။', ownerLoadFailed:'Owner Dashboard အချက်အလက် မဖွင့်နိုင်ပါ။ အင်တာနက်ချိတ်ဆက်မှု စစ်ပြီး ပြန်ကြိုးစားပါ။', ownerRetry:'ပြန်ကြိုးစားရန်', premiumUntil:'Premium အသုံးပြုနေသည်', owner:'Owner · အပြည့်အဝထိန်းချုပ်ခွင့်',
      admin:'Admin · Addon တင်ခွင့်', approvedCreator:'Creator ခွင့်ပြုချက် ရရှိပြီး · ကိုယ်ပိုင် Addon များ တင်နိုင်သည်',
      signInRequired:'အရင်ဆုံး အကောင့်ဝင်ပါ။',
      accountUnavailable:'အကောင့်ဝန်ဆောင်မှုကို ချိတ်ဆက်မရပါ။ နောက်မှ ပြန်ကြိုးစားပါ။',
      noConnection:'Addon စာကြည့်တိုက်ကို ချိတ်ဆက်မရပါ။', published:'ထုတ်ဝေပြီး', premiumTag:'ပရီမီယံ',
      views:'ကြည့်ရှုမှု', viewAddon:'Addon ကြည့်ရန်', download:'Addon Download', downloadLimit:'အခမဲ့အကောင့်ဖြင့် တစ်ရက်လျှင် ၅ ခု Download လုပ်နိုင်သည်။',
      signInToDownload:'ဒီ Addon ကို Download လုပ်ရန် အကောင့်ဝင်ပါ။', loadingDetail:'Addon အချက်အလက် ဖွင့်နေသည်…',
      noDetails:'အသေးစိတ် မထည့်ရသေးပါ။', coverUnavailable:'Cover ပုံကို ပြသမရပါ။', install:'ထည့်သွင်းနည်း', creator:'ဖန်တီးသူ',
      version:'Version', file:'ဖိုင်', size:'အရွယ်အစား', uploaded:'တင်သွင်းသည့်ရက်',
      addonNotFound:'ဒီ Addon ကို ရှာမတွေ့ပါ။', uploadOnly:'Addon တင်ရန် Owner ထံမှ Creator ခွင့်ပြုချက် ရယူပါ။',
      driveIdError:'မှန်ကန်တဲ့ Google Drive Link သို့မဟုတ် File ID ထည့်ပါ။',
      fileExtError:'Bedrock ဖိုင်အမျိုးအစားကို အသုံးပြုပါ: .mcaddon, .mceditoraddon, .mcpack, .mcworld, .mctemplate, .mcproject, .mcstructure, .mcfunction, .mcmeta, .mcshortcut သို့မဟုတ် .zip။',
      fileTypesHelp:'လက်ခံသော Bedrock ဖိုင်အမျိုးအစားများ: .mcaddon, .mceditoraddon, .mcpack, .mcworld, .mctemplate, .mcproject, .mcstructure, .mcfunction, .mcmeta, .mcshortcut နှင့် .zip။ .mcstructure နှင့် .mcfunction ကဲ့သို့ ဖိုင်အစိတ်အပိုင်းများကို Behavior သို့မဟုတ် Resource Pack ထဲတွင် ထည့်သွင်းရန် လိုအပ်နိုင်သည်။',
      choosePlan:'Premium ကာလ ရွေးချယ်ပါ', planAmount:'ရွေးချယ်ထားသော ငွေပမာဏ',
      coverRequired:'Cover ပုံ ရွေးချယ်ပါ။', uploadWorking:'Cover တင်ပြီး Addon သိမ်းဆည်းနေသည်…',
      uploadCoverStep:'Cover ပုံ တင်နေသည်…', saveAddonStep:'Addon အချက်အလက် သိမ်းနေသည်…', saveVersionStep:'Version မှတ်တမ်း သိမ်းနေသည်…',
      uploadSuccess:'သင့် Addon ကို ထုတ်ဝေပြီးပါပြီ။', uploadPartial:'Addon ထုတ်ဝေပြီးပါပြီ၊ Version မှတ်တမ်းကို သိမ်းမရပါ: ',
      uploadFailed:'Addon ထုတ်ဝေမရပါ: ', coverFailed:'Cover ပုံ တင်မရပါ: ', saveFailed:'Addon သိမ်းမရပါ: ',
      deleted:'Addon ကို ဖျက်ပြီးပါပြီ။', deleteConfirm:'ဒီ Addon ကို စာကြည့်တိုက်မှ ဖျက်မှာ သေချာပါသလား။',
      loginSuccess:'အကောင့်ဝင်ပြီးပါပြီ။', signupSuccess:'အကောင့်ဖွင့်ပြီးပါပြီ။', signupCheckEmail:'အကောင့်ဖွင့်ပြီးပါပြီ။ အတည်ပြုရန် အီးမေးလ် Inbox ကိုစစ်ဆေးပြီး ဒီနေရာမှာ အကောင့်ဝင်ပါ။',
      signOutSuccess:'အကောင့်ထွက်ပြီးပါပြီ။', authFailed:'အကောင့်ဝင်မရပါ: ', signupFailed:'အကောင့်ဖွင့်မရပါ: ',
      forgotSent:'ဒီအီးမေးလ် မှတ်ပုံတင်ထားပါက စကားဝှက်ပြန်လည်သတ်မှတ်ရန် အီးမေးလ် ပို့ပေးပါမည်။',
      missingProof:'ငွေလွှဲအထောက်အထားပုံ ရွေးချယ်ပါ။', paymentSent:'ငွေလွှဲအထောက်အထား ပို့ပြီးပါပြီ။ Owner က စစ်ဆေးပေးပါမည်။',
      paymentUploadStep:'အထောက်အထားပုံ တင်နေသည်…', paymentSaveStep:'ငွေပေးချေမှု အချက်အလက် ပို့နေသည်…',
      proofExpired:'အထောက်အထားပုံသည် ၄၈ နာရီပြည့်သွားသဖြင့် အလိုအလျောက် ဖျက်ပြီးပါပြီ။', proofDeleted:'Owner က စစ်ဆေးပြီးနောက် အထောက်အထားပုံကို ဖျက်ပြီးပါပြီ။',
      proofLoadFailed:'အထောက်အထားပုံကို ဖွင့်မရပါ။ Owner Panel ကို Refresh ပြန်လုပ်ပါ။',
      proofDeleteFailed:'ဆုံးဖြတ်ချက်ကို သိမ်းပြီးပါပြီ၊ သို့သော် အထောက်အထားပုံကို မဖျက်နိုင်သေးပါ။ အလိုအလျောက် ပြန်လည်ဖျက်ပေးပါမည်။',
      paymentFailed:'ငွေပေးချေမှု တင်ပြမရပါ: ', pendingPayments:'စောင့်ဆိုင်းနေသော ငွေပေးချေမှုများ',
      noPendingPayments:'စောင့်ဆိုင်းနေသော တောင်းဆိုမှု မရှိပါ။', approve:'အတည်ပြုရန်', reject:'ပယ်ချရန်',
      account:'အကောင့်', role:'အခန်းကဏ္ဍ', plan:'အစီအစဉ်', access:'အသုံးပြုခွင့်',
      addMonth:'၁ လ ထည့်ရန်', removePremium:'Premium ဖယ်ရန်', suspend:'ပိတ်ရန်', restore:'ပြန်ဖွင့်ရန်',
      active:'အသုံးပြုနိုင်သည်', suspended:'ပိတ်ထားသည်', noUsers:'အသုံးပြုသူ မတွေ့ပါ။', noAddons:'Addon မရှိသေးပါ။',
      reviewPayments:'ငွေပေးချေမှု တောင်းဆိုချက်များ', manageUsers:'အကောင့်နှင့် Role များ စီမံရန်',
      manageAddons:'ထုတ်ဝေပြီး Addon များ စီမံရန်', confirmApprove:'ဒီငွေပေးချေမှုကို အတည်ပြုပြီး Premium ဖွင့်ပေးမလား။',
      confirmReject:'ဒီငွေပေးချေမှု တောင်းဆိုချက်ကို ပယ်ချမလား။', actionFailed:'လုပ်ဆောင်မရပါ: ',
      saved:'သိမ်းဆည်းပြီးပါပြီ။', emptyHistory:'Download လုပ်ထားတာ မရှိသေးပါ။', liquidGlass:'Liquid Glass',
      glassOn:'Liquid Glass ဖွင့်ထားသည်', glassOff:'Liquid Glass ပိတ်ထားသည်',
      darkTheme:'အမှောင် အပြင်အဆင်', darkOn:'အမှောင် Theme ဖွင့်ထားသည်', darkOff:'အမှောင် Theme ပိတ်ထားသည်',
      searchCount:'Addon {total} ခုအနက် {shown} ခု ပြသနေသည်', loadMoreAddons:'နောက်ထပ် Addon များ ကြည့်ရန်', guestBadge:'ဧည့်သည်အဖြစ် ကြည့်ရှုနေသည်',
      paymentAlerts:'ငွေပေးချေမှု အသိပေးချက်များ', paymentAlertsHint:'ငွေပေးချေမှု တောင်းဆိုချက်အသစ်ရောက်လျှင် အသိပေးမည်။', enableAlerts:'အသိပေးချက် ဖွင့်ရန်', alertsEnabled:'ငွေပေးချေမှု အသိပေးချက် ဖွင့်ပြီးပါပြီ။', alertsPermissionDenied:'အသိပေးချက် ခွင့်ပြုချက် မရရှိပါ။', alertsUnsupported:'ဤနေရာတွင် Push အသိပေးချက် မထောက်ပံ့ပါ။', alertsEnableError:'အသိပေးချက် ဖွင့်မရပါ: ',
      copySuccess:'ကူးယူပြီးပါပြီ။', uploadNeedsDrive:'Archive ကို Google Drive သို့ အရင်တင်ပြီး MineCyber Service Account အား မျှဝေပါ။',
      loginFirstPayment:'ငွေပေးချေမှု မတင်မီ အကောင့်ဝင်ပါ။', paymentNotReady:'သင့်အကောင့်အချက်အလက် ဖွင့်နေဆဲဖြစ်သည်။',
      alreadyPremium:'သင့် Premium အဖွဲ့ဝင်မှု အသက်ဝင်နေပါပြီ။', accountIdLoading:'သင့် Account ID ဖွင့်နေဆဲဖြစ်သည်။',
      noAddon:'Addon မရွေးချယ်ရသေးပါ။', historyDate:'Download လုပ်ခဲ့သည်', transaction:'အမှတ်အသား',
      purchased:'တစ်သက်တာ အသုံးပြုခွင့်', buyLifetime:'တစ်သက်တာ အသုံးပြုခွင့် တောင်းရန်', lifetimePrice:'တစ်သက်တာ စျေးနှုန်း',
      lifetimeRequest:'တစ်သက်တာ ဝယ်ယူမှု တောင်းဆိုချက်များ', sendProof:'ငွေလွှဲအထောက်အထား ပို့ရန်',
      chooseProof:'ငွေလွှဲအထောက်အထားပုံ ရွေးရန်', lifetimeNote:'သတ်မှတ်ငွေပမာဏအတိုင်း ပေးချေပြီး အထောက်အထားပို့ပါ။ Owner က စစ်ဆေးပေးပါမည်။',
      view:'ကြည့်ရန်', edit:'ပြင်ရန်', delete:'ဖျက်ရန်', details:'အသေးစိတ်', close:'ပိတ်ရန်',
      dailyDownloads:'နေ့စဉ် Download', unlimited:'အကန့်အသတ်မရှိ', premiumActive:'Premium အသက်ဝင်နေသည်',
      libraryErrorTitle:'စာကြည့်တိုက်ကို ဖွင့်မရပါ။', libraryErrorHelp:'သင့် Addon များကို Database ထဲတွင် လုံခြုံစွာ သိမ်းထားသည်။ ချိတ်ဆက်မှုစစ်ဆေးပြီး ပြန်ကြိုးစားပါ။',
      uploadFormHelp:'လိုအပ်သော အချက်အလက်များကို ထည့်ပါ။ Archive ဖိုင်ကို Google Drive တွင်သာ ထားပါ။',
      pending:'စောင့်ဆိုင်းဆဲ', approved:'အတည်ပြုပြီး', rejected:'ပယ်ချပြီး', refresh:'ပြန်လည်ဖွင့်ရန်',
      userUpdated:'အကောင့်အချက်အလက် ပြောင်းလဲပြီးပါပြီ။', confirmSuspend:'ဒီအကောင့်ကို ဆိုင်းငံ့ထားမလား။', globalGlass:'Liquid Glass အသုံးပြုရန်', noImage:'Cover ပုံ မရှိပါ။',
      overview:'အကျဉ်းချုပ်', analytics:'စာရင်းအင်း', activity:'လုပ်ဆောင်ချက်မှတ်တမ်း', refreshDashboard:'ပြန်လည်စစ်ဆေးရန်',
      members:'အသုံးပြုသူများ', premiumMembers:'Premium အဖွဲ့ဝင်', activeAccounts:'အသုံးပြုခွင့်ရှိသောအကောင့်', pendingRequests:'စောင့်ဆိုင်းနေသောတောင်းဆိုမှု',
      publishedAddons:'ထုတ်ဝေထားသော Addon', uniqueViews:'ထူးခြားသောကြည့်ရှုမှု', downloads:'Download အကြိမ်', downloadRate:'Download / ကြည့်ရှုမှု',
      lastSevenDays:'နောက်ဆုံး ၇ ရက် Download', topAddons:'လူကြိုက်များသော Addon', addonPerformance:'Addon စွမ်းဆောင်ရည်',
      viewsShort:'ကြည့်ရှုမှု', downloadsShort:'Download', rateShort:'နှုန်း', noAnalytics:'လူများ Addon များကို ကြည့်ရှု၊ Download လုပ်လာသောအခါ စာရင်းပေါ်လာပါမည်။',
      noActivity:'လတ်တလော လုပ်ဆောင်ချက် မရှိသေးပါ။', recentActivity:'Owner ၏ လတ်တလောလုပ်ဆောင်ချက်',
      downloadsPerViewNote:'Addon တစ်ခုချင်းစီအတွက် ထူးခြားသောကြည့်ရှုမှုအပေါ် မူတည်သော Download နှုန်းဖြစ်သည်။ တစ်ဦးတည်း Download အကြိမ်များလျှင် ၁၀၀% ကျော်နိုင်သည်။',
      performanceNote:'Browser တစ်ခုမှ Addon တစ်ခုကို ပထမဆုံးကြည့်ရှုသည့်အကြိမ်ကိုသာ ရေတွက်သည်။ အောင်မြင်သော Download များကို ရေတွက်သည်။',
      siteSettings:'ဝဘ်ဆိုက် ဆက်တင်များ', driveUploadSettings:'Google Drive ချိတ်ဆက်မှု', christmasTheme:'ခရစ္စမတ် နှင်းကျအပြင်အဆင်', christmasSnowHint:'အသုံးပြုသူအားလုံးအတွက် နှင်းကျခြင်းနှင့် ရာသီအလိုက် အလှဆင်မှုများ ပြသမည်။', christmasEnabled:'ခရစ္စမတ်အပြင်အဆင်ကို လူတိုင်းအတွက် ဖွင့်ထားသည်။', christmasDisabled:'ခရစ္စမတ်အပြင်အဆင်ကို ပိတ်ထားသည်။',
      uploadToGoogleDrive:'Addon ဖိုင်', chooseAddonFile:'ဖိုင်ရွေးပြီး Google Drive သို့ တင်ရန်', driveUploadHelp:'ရွေးထားသောဖိုင်ကို MineCyber Google Drive ဖိုလ်ဒါသို့ တိုက်ရိုက်တင်မည်။', driveUploading:'Google Drive သို့ တင်နေသည်…', driveUploadDone:'Google Drive သို့ တင်ပြီးပါပြီ။ Backup Link အဆင်သင့်ဖြစ်ပါပြီ။', driveUploadFailed:'Google Drive တင်ခြင်း မအောင်မြင်ပါ: ', manualDriveBackup:'ကိုယ်တိုင်ထည့်မည့် Google Drive Link (Backup)', manualDriveHelp:'ဖိုင်ကို ကိုယ်တိုင်တင်ထားပါက ဤနေရာတွင် Link ထည့်ပါ။ အလိုအလျောက်တင်ပြီးပါက Link ကို ဖြည့်ပေးမည်။',
      driveFolderLabel:'Google Drive တင်ရန် ဖိုလ်ဒါ', driveFolderHelp:'Google Drive တွင် ဖိုလ်ဒါတစ်ခုဖန်တီးပြီး အောက်ပါ Service Account ကို Editor အခွင့်အရေးပေးကာ ဖိုလ်ဒါ Link သို့မဟုတ် ID ကို ထည့်ပါ။', driveServiceAccount:'MineCyber Service Account', driveFolderReady:'Google Drive ဖိုလ်ဒါ ချိတ်ဆက်ပြီးပါပြီ။', driveFolderMissing:'Google Drive ဖိုလ်ဒါ မသတ်မှတ်ရသေးပါ။', driveFolderSave:'ဖိုလ်ဒါသိမ်းပြီး စစ်ဆေးရန်', driveFolderPermission:'Service Account ကို ဤဖိုလ်ဒါတွင် Editor အခွင့်အရေးပေးပါ။', driveFolderError:'Google Drive ချိတ်ဆက်မှုကို စစ်ဆေးမရပါ: ',
      paymentHistory:'ငွေပေးချေမှုမှတ်တမ်း', allStatuses:'အခြေအနေအားလုံး', searchUsers:'အမည်၊ အီးမေးလ် သို့မဟုတ် Account ID ဖြင့်ရှာရန်…',
      accountProtected:'Owner အကောင့်ကို ကာကွယ်ထားသည်', activeStatus:'အသုံးပြုနေသည်', viewDetails:'အသေးစိတ်ကြည့်ရန်',
      enableLifetimeAccess:'တစ်သက်တာ အသုံးပြုခွင့် ပေးရန်', lifetimePrice:'တစ်သက်တာ စျေးနှုန်း (ကျပ်)'
    }
  };

  const t = (key) => (TEXT[state.lang] && TEXT[state.lang][key]) || TEXT.en[key] || key;

  const FEATURE_TEXT = {
    en: {
      communityHub:'Community', mySpace:'My MineCyber', saved:'Saved addons', savedDescription:'Your favourites and personal collections.',
      updates:'Update center', updatesDescription:'New versions from addons you follow.',
      creators:'Creators', creatorsDescription:'Discover and follow addon creators.',
      community:'Community feed', communityDescription:'Share Minecraft builds, screenshots and addon recommendations.',
      favorites:'Favorites', collections:'Collections', createCollection:'Create collection', collectionName:'Collection name', deleteCollection:'Delete collection',
      noFavorites:'No saved addons yet.', noCollections:'Create a collection to organize addons.',
      addCurrentAddon:'Add this addon to a collection', addToCollection:'Add to collection', added:'Added',
      remove:'Remove', favorite:'Save', unfavorite:'Saved', followAddon:'Follow updates', unfollowAddon:'Following updates',
      noUpdates:'No updates yet. Follow an addon and its new versions will appear here.',
      markRead:'Mark read', creatorsEmpty:'Creator profiles will appear here.',
      creatorProfile:'Creator profile', creatorBio:'About the creator', creatorBioPlaceholder:'Tell players a little about yourself…', creatorViews:'views', creatorDownloads:'downloads',
      saveProfile:'Save profile', followCreator:'Follow creator', unfollowCreator:'Following', followers:'followers',
      creatorAddons:'Published addons', noCreatorAddons:'This creator has not published any addons yet.',
      reviews:'Ratings & reviews', writeReview:'Write a review', rating:'Your rating', reviewPlaceholder:'Share your experience with this addon…',
      submitReview:'Post review', noReviews:'No reviews yet. Be the first to review this addon.',
      report:'Report', reportAddon:'Report this addon', reportDescription:'Send a report to the Owner for review.', selectReason:'Choose reason', reportReason:'What is the problem?', reportDetails:'Additional details',
      reportDetailsPlaceholder:'Tell the Owner what happened…', sendReport:'Send report', reportSent:'Thanks. Your report was sent to the Owner.',
      broken_download:'Broken download', misleading:'Misleading description', malware:'Suspicious or harmful file',
      compatibility:'Compatibility problem', copyright:'Copyright concern', other:'Other',
      reportQueue:'Addon reports', noReports:'There are no reports right now.', reportStatus:'Report status',
      allVersions:'All Minecraft versions', compatibilityFilter:'Minecraft version',
      newPost:'Share with the community', postPlaceholder:'Share a build, screenshot story, or addon recommendation…',
      screenshot:'Screenshot image', screenshotHelp:'Optional image file · JPG, PNG or WebP · up to 3 MB',
      publishPost:'Publish post', noPosts:'No community posts yet. Be the first to share something!',
      commentPlaceholder:'Write a comment…', comment:'Comment', like:'Like', liked:'Liked', deletePost:'Delete post',
      signInFirst:'Sign in to use this feature.', imageTooLarge:'Choose an image smaller than 3 MB.',
      imageType:'Use a JPG, PNG or WebP image.', profileSaved:'Creator profile saved.',
      postPublished:'Your post is live.', reviewSaved:'Your review was saved.', reportReasonRequired:'Choose a report reason.',
      hubLoadFailed:'Could not load this section. Please retry.', creatorNotFound:'Creator profile not found.',
      viewProfile:'View creator profile', chooseRating:'Choose a rating'
    },
    my: {
      communityHub:'ကွန်မြူနတီ', mySpace:'ကျွန်ုပ်၏ MineCyber', saved:'သိမ်းထားသော Addon များ', savedDescription:'နှစ်သက်ရာများနှင့် ကိုယ်ပိုင် Collection များ။',
      updates:'Update အသိပေးချက်', updatesDescription:'Follow လုပ်ထားသော Addon များ၏ Version အသစ်များ။',
      creators:'ဖန်တီးသူများ', creatorsDescription:'Addon ဖန်တီးသူများကို ရှာဖွေပြီး Follow လုပ်ပါ။',
      community:'ကွန်မြူနတီ Feed', communityDescription:'Minecraft Build၊ Screenshot နှင့် Addon အကြံပြုချက်များ မျှဝေပါ။',
      favorites:'နှစ်သက်ရာများ', collections:'Collection များ', createCollection:'Collection အသစ်ဖန်တီးရန်', collectionName:'Collection အမည်', deleteCollection:'Collection ဖျက်ရန်',
      noFavorites:'သိမ်းထားသော Addon မရှိသေးပါ။', noCollections:'Addon များ စုစည်းရန် Collection တစ်ခု ဖန်တီးပါ။',
      addCurrentAddon:'ဤ Addon ကို Collection ထဲထည့်ပါ', addToCollection:'Collection ထဲထည့်ရန်', added:'ထည့်ပြီးပါပြီ',
      remove:'ဖယ်ရှားရန်', favorite:'သိမ်းရန်', unfavorite:'သိမ်းထားပြီး', followAddon:'Version အသစ် Follow လုပ်ရန်', unfollowAddon:'Follow လုပ်ထားသည်',
      noUpdates:'အသိပေးချက် မရှိသေးပါ။ Addon တစ်ခုကို Follow လုပ်ထားပါ။',
      markRead:'ဖတ်ပြီးကြောင်းမှတ်ရန်', creatorsEmpty:'ဖန်တီးသူ Profile များ မကြာမီ ပေါ်လာပါမည်။',
      creatorProfile:'ဖန်တီးသူ Profile', creatorBio:'ဖန်တီးသူအကြောင်း', creatorBioPlaceholder:'မိမိအကြောင်း အနည်းငယ် ရေးပါ…', creatorViews:'ကြည့်ရှုမှု', creatorDownloads:'ဒေါင်းလုဒ်',
      saveProfile:'Profile သိမ်းရန်', followCreator:'ဖန်တီးသူကို Follow လုပ်ရန်', unfollowCreator:'Follow လုပ်ထားသည်', followers:'ဦး Follow လုပ်ထားသည်',
      creatorAddons:'တင်ထားသော Addon များ', noCreatorAddons:'ဤဖန်တီးသူတွင် Addon မရှိသေးပါ။',
      reviews:'အဆင့်သတ်မှတ်ချက်နှင့် သုံးသပ်ချက်', writeReview:'သုံးသပ်ချက်ရေးရန်', rating:'သင့်အဆင့်သတ်မှတ်ချက်',
      reviewPlaceholder:'ဤ Addon အကြောင်း အတွေ့အကြုံကို မျှဝေပါ…', submitReview:'သုံးသပ်ချက်တင်ရန်',
      noReviews:'သုံးသပ်ချက် မရှိသေးပါ။ ပထမဆုံး ရေးပေးပါ။',
      report:'တိုင်ကြားရန်', reportAddon:'ဤ Addon ကို တိုင်ကြားရန်', reportDescription:'စစ်ဆေးရန် Owner ထံ တိုင်ကြားချက်ပို့ပါ။', selectReason:'အကြောင်းရင်း ရွေးပါ', reportReason:'ပြဿနာက ဘာလဲ။', reportDetails:'အသေးစိတ်',
      reportDetailsPlaceholder:'ဖြစ်ပျက်ခဲ့သည်ကို Owner ထံ ရှင်းပြပါ…', sendReport:'တိုင်ကြားချက်ပို့ရန်', reportSent:'ကျေးဇူးတင်ပါတယ်။ တိုင်ကြားချက်ကို Owner ထံ ပို့ပြီးပါပြီ။',
      broken_download:'Download မရပါ', misleading:'ဖော်ပြချက် မှားယွင်းနေသည်', malware:'အန္တရာယ်ရှိနိုင်သော ဖိုင်',
      compatibility:'Minecraft Version မကိုက်ညီပါ', copyright:'မူပိုင်ခွင့်ဆိုင်ရာ ပြဿနာ', other:'အခြား',
      reportQueue:'Addon တိုင်ကြားချက်များ', noReports:'တိုင်ကြားချက် မရှိသေးပါ။', reportStatus:'တိုင်ကြားချက် အခြေအနေ',
      allVersions:'Minecraft Version အားလုံး', compatibilityFilter:'Minecraft Version',
      newPost:'ကွန်မြူနတီတွင် မျှဝေပါ', postPlaceholder:'Build၊ Screenshot သို့မဟုတ် Addon အကြံပြုချက်ကို မျှဝေပါ…',
      screenshot:'Screenshot ပုံ', screenshotHelp:'ရွေးချယ်နိုင်သည် · JPG, PNG သို့မဟုတ် WebP · 3 MB အထိ',
      publishPost:'Post တင်ရန်', noPosts:'Community Post မရှိသေးပါ။ ပထမဆုံး မျှဝေလိုက်ပါ!',
      commentPlaceholder:'မှတ်ချက်ရေးပါ…', comment:'မှတ်ချက်', like:'နှစ်သက်သည်', liked:'နှစ်သက်ပြီး', deletePost:'Post ဖျက်ရန်',
      signInFirst:'ဤ Feature ကို အသုံးပြုရန် အကောင့်ဝင်ပါ။', imageTooLarge:'3 MB ထက်သေးသော ပုံကို ရွေးပါ။',
      imageType:'JPG, PNG သို့မဟုတ် WebP ပုံကို အသုံးပြုပါ။', profileSaved:'Creator Profile သိမ်းပြီးပါပြီ။',
      postPublished:'Post တင်ပြီးပါပြီ။', reviewSaved:'သုံးသပ်ချက် သိမ်းပြီးပါပြီ။', reportReasonRequired:'တိုင်ကြားရသည့် အကြောင်းရင်းကို ရွေးပါ။',
      hubLoadFailed:'ဤအပိုင်းကို ဖွင့်မရပါ။ ထပ်ကြိုးစားပါ။', creatorNotFound:'Creator Profile မတွေ့ပါ။',
      viewProfile:'Creator Profile ကြည့်ရန်', chooseRating:'အဆင့်သတ်မှတ်ချက် ရွေးပါ'
    }
  };
  const ft = (key) => (FEATURE_TEXT[state.lang] && FEATURE_TEXT[state.lang][key]) || FEATURE_TEXT.en[key] || key;

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const formatBytes = (bytes) => {
    const size = Number(bytes || 0);
    if (!size) return '—';
    if (size < 1024 * 1024) return (size / 1024).toFixed(0) + ' KB';
    return (size / 1024 / 1024).toFixed(1) + ' MB';
  };
  const formatDate = (value) => value ? new Date(value).toLocaleDateString(state.lang === 'my' ? 'my-MM' : 'en-GB',{day:'numeric',month:'short',year:'numeric'}) : '—';
  const notify = (message, error = false) => {
    const node = document.createElement('div');
    node.className = 'toast' + (error ? ' error' : '');
    node.textContent = message;
    $('toastRegion').appendChild(node);
    window.setTimeout(() => node.remove(), 4200);
  };
  const setMessage = (id, message, error = false) => {
    const node = $(id);
    if (!node) return;
    node.textContent = message || '';
    node.classList.toggle('error', !!error);
  };
  const slugify = (value) => String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,65);
  const currentRole = () => String(state.profile?.role || '').trim().toLowerCase();
  // UI fallback for the primary site owner when the profile query is temporarily
  // unavailable. Database RLS and Owner RPCs still make the final permission check.
  const PRIMARY_OWNER_USER_ID = 'e109cf44-5fba-40fe-8e86-2f34cc7bbd5b';
  const isOwner = () => {
    if (state.profile?.id === state.user?.id && state.profile?.is_suspended === true) return false;
    if (currentRole() === 'owner') return true;
    return !state.profile && state.user?.id === PRIMARY_OWNER_USER_ID;
  };
  const isAdmin = () => isOwner() || (currentRole() === 'admin' && state.profile?.is_suspended !== true);
  const canUploadAddons = () => isOwner() || (['creator','admin'].includes(currentRole()) && state.profile?.is_suspended !== true);
  const isPremium = () => isOwner() || (state.profile?.plan === 'premium' && (!state.profile?.premium_until || new Date(state.profile.premium_until) > new Date()));
  const openModal = (id) => { $(id).hidden = false; document.body.classList.add('modal-open'); };
  const closeModal = (id) => {
    $(id).hidden = true;
    if (id === 'uploadModal') { resetGalleryEditor(); state.editingAddon = null; }
    if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
  };
  const createSameOriginAuthFetch = (supabaseUrl) => {
    const origin = new URL(supabaseUrl).origin;
    return async (input, init) => {
      const requestUrl = input instanceof Request ? input.url : String(input);
      let parsed;
      try { parsed = new URL(requestUrl, window.location.href); } catch (_) { return fetch(input, init); }

      let target = input;
      let targetInit = init;
      if (parsed.origin === origin && parsed.pathname.startsWith('/auth/v1/')) {
        const proxy = new URL('/api/auth-proxy', window.location.origin);
        proxy.searchParams.set('path', parsed.pathname.slice('/auth/v1/'.length));
        parsed.searchParams.forEach((value,key) => proxy.searchParams.append(key,value));
        target = input instanceof Request ? new Request(proxy.toString(), input) : proxy.toString();
      } else if (parsed.origin === origin && parsed.pathname.startsWith('/rest/v1/')) {
        // Keep authenticated database calls on MineCyber's own domain. This
        // avoids direct browser-to-Supabase network failures for Owner tools.
        const proxy = new URL('/api/rest-proxy', window.location.origin);
        proxy.searchParams.set('path', parsed.pathname.slice('/rest/v1/'.length));
        parsed.searchParams.forEach((value,key) => proxy.searchParams.append(key,value));
        target = input instanceof Request ? new Request(proxy.toString(), input) : proxy.toString();
      }

      // Database requests now use the same-origin Vercel route and have a
      // shorter hard timeout so the Owner panel cannot spin forever.
      const timeoutMs = parsed.origin !== origin ? 0
        : parsed.pathname.startsWith('/storage/v1/object/') ? 90000
        : (parsed.pathname.startsWith('/rest/v1/') || parsed.pathname.startsWith('/auth/v1/')) ? 15000
        : 0;
      if (!timeoutMs) return fetch(target,targetInit);

      const sourceSignal = targetInit?.signal || (target instanceof Request ? target.signal : null);
      const controller = new AbortController();
      let timedOut = false;
      let relayAbort;
      if (sourceSignal) {
        if (sourceSignal.aborted) controller.abort();
        else {
          relayAbort = () => controller.abort();
          sourceSignal.addEventListener('abort',relayAbort,{once:true});
        }
      }

      const timer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      },timeoutMs);

      try {
        if (target instanceof Request) {
          target = new Request(target,{...(targetInit || {}),signal:controller.signal});
          targetInit = undefined;
        } else {
          targetInit = {...(targetInit || {}),signal:controller.signal};
        }
        return await fetch(target,targetInit);
      } catch (error) {
        if (timedOut) {
          const timeoutError = new Error('MineCyber request timed out after ' + Math.round(timeoutMs / 1000) + ' seconds.');
          timeoutError.name = 'TimeoutError';
          throw timeoutError;
        }
        throw error;
      } finally {
        window.clearTimeout(timer);
        if (sourceSignal && relayAbort) sourceSignal.removeEventListener('abort',relayAbort);
      }
    };
  };

  
  function safeHttpsUrl(value) {
    try {
      const url = new URL(String(value || '').trim());
      return url.protocol === 'https:' ? url.href : '';
    } catch (_) { return ''; }
  }

  function requireFeatureLogin() {
    if (state.user) return true;
    notify(ft('signInFirst'),true);
    setAuthMode('signin');
    openModal('authModal');
    return false;
  }

  function addonMiniCard(addon, extra='') {
    if (!addon) return '';
    const image = publicCover(addon.cover_path);
    return '<article class="hub-addon-card"><button class="hub-addon-open" type="button" data-hub-addon="' + escapeHTML(addon.id) + '">' +
      (image ? '<img src="' + escapeHTML(image) + '" alt="" loading="lazy" decoding="async">' : '<span class="hub-addon-placeholder">▧</span>') +
      '<span><strong>' + escapeHTML(addon.title) + '</strong><small>' + escapeHTML(addon.category || 'Addon') + ' · ' + escapeHTML(addon.latest_version || '1.0.0') + '</small></span></button>' +
      (extra || '') + '</article>';
  }

  function openCommunityHub(tab='saved', creatorId=null, addonId=null) {
    if (['saved','updates'].includes(tab) && !requireFeatureLogin()) return;
    state.hubTab = tab;
    state.activeCreatorId = creatorId;
    state.collectionTargetAddonId = addonId;
    openModal('communityModal');
    renderHubPanel();
  }

  async function renderHubPanel() {
    const host = $('hubPanelContent');
    if (!host) return;
    document.querySelectorAll('[data-hub-tab]').forEach(button => button.classList.toggle('active',button.dataset.hubTab === (state.hubTab === 'creator' ? 'creators' : state.hubTab)));
    host.innerHTML = '<p class="hub-loading">' + escapeHTML(t('loading')) + '</p>';
    try {
      if (state.hubTab === 'saved') await renderHubSaved(host);
      else if (state.hubTab === 'updates') await renderHubUpdates(host);
      else if (state.hubTab === 'creators') await renderHubCreators(host);
      else if (state.hubTab === 'creator') await renderCreatorProfile(host,state.activeCreatorId);
      else await renderCommunityFeed(host);
    } catch (error) {
      console.error('MineCyber community hub failed:',error);
      host.innerHTML = '<div class="hub-empty">' + escapeHTML(ft('hubLoadFailed')) + '<p>' + escapeHTML(error.message || '') + '</p><button class="outline-btn" id="hubRetryButton" type="button">' + escapeHTML(t('tryAgain')) + '</button></div>';
      $('hubRetryButton')?.addEventListener('click',renderHubPanel);
    }
  }

  async function renderHubSaved(host) {
    if (!requireFeatureLogin()) return;
    const [favResult,collectionResult] = await Promise.all([
      state.client.from('addon_favorites').select('addon_id').eq('user_id',state.user.id),
      state.client.from('addon_collections').select('id,name,created_at').eq('user_id',state.user.id).order('created_at',{ascending:false})
    ]);
    if (favResult.error) throw favResult.error;
    if (collectionResult.error) throw collectionResult.error;
    const favoriteIds = new Set((favResult.data || []).map(row => row.addon_id));
    const collections = collectionResult.data || [];
    let itemRows = [];
    if (collections.length) {
      const result = await state.client.from('addon_collection_items').select('collection_id,addon_id').in('collection_id',collections.map(row => row.id));
      if (result.error) throw result.error;
      itemRows = result.data || [];
    }
    const favorites = state.addons.filter(addon => favoriteIds.has(addon.id));
    const collectionAddonIds = new Set(itemRows.map(row => row.addon_id));
    const target = state.collectionTargetAddonId ? state.addons.find(addon => addon.id === state.collectionTargetAddonId) : null;
    host.innerHTML =
      '<div class="hub-section-intro"><h3>' + escapeHTML(ft('saved')) + '</h3><p>' + escapeHTML(ft('savedDescription')) + '</p></div>' +
      '<section class="hub-section"><div class="hub-section-title"><h3>' + escapeHTML(ft('favorites')) + '</h3><span>' + favorites.length + '</span></div>' +
      (favorites.length ? '<div class="hub-addon-list">' + favorites.map(addon => addonMiniCard(addon,'<button class="hub-small-action" type="button" data-unfavorite-addon="' + escapeHTML(addon.id) + '">' + escapeHTML(ft('remove')) + '</button>')).join('') + '</div>' :
        '<p class="hub-empty">' + escapeHTML(ft('noFavorites')) + '</p>') + '</section>' +
      (target ? '<section class="hub-target-addon"><strong>' + escapeHTML(ft('addCurrentAddon')) + ': ' + escapeHTML(target.title) + '</strong>' +
        '<button class="hub-small-action" type="button" data-save-current-favorite="' + escapeHTML(target.id) + '">' + escapeHTML(ft('favorite')) + '</button></section>' : '') +
      '<section class="hub-section"><div class="hub-section-title"><h3>' + escapeHTML(ft('collections')) + '</h3><span>' + collections.length + '</span></div>' +
      '<form id="newCollectionForm" class="hub-inline-form"><input class="field" id="newCollectionName" maxlength="48" required placeholder="' + escapeHTML(ft('collectionName')) + '">' +
      '<button class="primary-btn" type="submit">' + escapeHTML(ft('createCollection')) + '</button></form>' +
      (collections.length ? '<div class="hub-collections">' + collections.map(collection => {
        const entries = itemRows.filter(row => row.collection_id === collection.id).map(row => state.addons.find(addon => addon.id === row.addon_id)).filter(Boolean);
        const hasTarget = target && itemRows.some(row => row.collection_id === collection.id && row.addon_id === target.id);
        const targetButton = target && !hasTarget
          ? '<button class="hub-small-action" type="button" data-add-collection="' + escapeHTML(collection.id) + '" data-addon-id="' + escapeHTML(target.id) + '">' + escapeHTML(ft('addToCollection')) + '</button>'
          : '';
        return '<details class="hub-collection"><summary><strong>' + escapeHTML(collection.name) + '</strong><span>' + entries.length + ' · ' + escapeHTML(ft('saved')) + '</span></summary>' +
          '<button class="hub-small-action hub-delete-collection" type="button" data-delete-collection="' + escapeHTML(collection.id) + '">' + escapeHTML(ft('deleteCollection')) + '</button>' + targetButton + (entries.length ? '<div class="hub-collection-items">' + entries.map(addon =>
            '<div class="hub-collection-item"><button type="button" data-hub-addon="' + escapeHTML(addon.id) + '">' + escapeHTML(addon.title) + '</button>' +
            '<button type="button" class="hub-icon-action" data-remove-collection-item="' + escapeHTML(collection.id) + '|' + escapeHTML(addon.id) + '" aria-label="' + escapeHTML(ft('remove')) + '">×</button></div>'
          ).join('') + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('noFavorites')) + '</p>') + '</details>';
      }).join('') + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('noCollections')) + '</p>') + '</section>';
    $('newCollectionForm')?.addEventListener('submit',async event => {
      event.preventDefault();
      const name = $('newCollectionName').value.trim();
      if (!name) return;
      const {error} = await state.client.from('addon_collections').insert({user_id:state.user.id,name});
      if (error) { notify(error.message,true); return; }
      state.collectionTargetAddonId = target?.id || null;
      notify(ft('saved'));
      await renderHubSaved(host);
    });
    host.onclick = async event => {
      const openButton = event.target.closest('[data-hub-addon]');
      if (openButton) {
        const addon = state.addons.find(row => row.id === openButton.dataset.hubAddon);
        if (addon) { closeModal('communityModal'); openDetail(addon); }
        return;
      }
      const unfavorite = event.target.closest('[data-unfavorite-addon]');
      const saveCurrent = event.target.closest('[data-save-current-favorite]');
      if (unfavorite || saveCurrent) {
        const addonId = (unfavorite || saveCurrent).dataset.unfavoriteAddon || (unfavorite || saveCurrent).dataset.saveCurrentFavorite;
        if (unfavorite) await state.client.from('addon_favorites').delete().eq('user_id',state.user.id).eq('addon_id',addonId);
        else await state.client.from('addon_favorites').upsert({user_id:state.user.id,addon_id:addonId},{onConflict:'user_id,addon_id'});
        await renderHubSaved(host);
        return;
      }
      const add = event.target.closest('[data-add-collection]');
      if (add) {
        const {error} = await state.client.from('addon_collection_items').upsert({collection_id:add.dataset.addCollection,addon_id:add.dataset.addonId},{onConflict:'collection_id,addon_id'});
        if (error) notify(error.message,true); else { notify(ft('added')); await renderHubSaved(host); }
        return;
      }
      const deleteCollection = event.target.closest('[data-delete-collection]');
      if (deleteCollection) {
        if (!window.confirm(ft('deleteCollection') + '?')) return;
        const {error} = await state.client.from('addon_collections').delete().eq('id',deleteCollection.dataset.deleteCollection).eq('user_id',state.user.id);
        if (error) notify(error.message,true); else await renderHubSaved(host);
        return;
      }
      const removeItem = event.target.closest('[data-remove-collection-item]');
      if (removeItem) {
        const [collectionId,addonId] = removeItem.dataset.removeCollectionItem.split('|');
        const {error} = await state.client.from('addon_collection_items').delete().eq('collection_id',collectionId).eq('addon_id',addonId);
        if (error) notify(error.message,true); else await renderHubSaved(host);
      }
    };
  }

  async function renderHubUpdates(host) {
    if (!requireFeatureLogin()) return;
    const {data,error} = await state.client.from('addon_notifications')
      .select('id,addon_id,addon_title,version,changelog,is_read,created_at')
      .eq('user_id',state.user.id).order('created_at',{ascending:false}).limit(100);
    if (error) throw error;
    const rows = data || [];
    host.innerHTML = '<div class="hub-section-intro"><h3>' + escapeHTML(ft('updates')) + '</h3><p>' + escapeHTML(ft('updatesDescription')) + '</p></div>' +
      (rows.length ? '<div class="hub-notifications">' + rows.map(row =>
        '<article class="hub-notification ' + (row.is_read ? '' : 'unread') + '"><div><strong>' + escapeHTML(row.addon_title) + ' · v' + escapeHTML(row.version) + '</strong>' +
        '<p>' + escapeHTML(row.changelog || ft('updates')) + '</p><small>' + escapeHTML(formatDate(row.created_at)) + '</small></div>' +
        '<div class="hub-notification-actions"><button class="hub-small-action" type="button" data-open-notification="' + escapeHTML(row.addon_id) + '">' + escapeHTML(t('view')) + '</button>' +
        (!row.is_read ? '<button class="hub-small-action" type="button" data-mark-notification="' + escapeHTML(row.id) + '">' + escapeHTML(ft('markRead')) + '</button>' : '') + '</div></article>'
      ).join('') + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('noUpdates')) + '</p>');
    host.onclick = async event => {
      const open = event.target.closest('[data-open-notification]');
      const mark = event.target.closest('[data-mark-notification]');
      if (mark) {
        const {error} = await state.client.from('addon_notifications').update({is_read:true}).eq('id',mark.dataset.markNotification).eq('user_id',state.user.id);
        if (error) notify(error.message,true); else await renderHubUpdates(host);
      } else if (open) {
        const addon = state.addons.find(row => row.id === open.dataset.openNotification);
        if (addon) { closeModal('communityModal'); openDetail(addon); }
      }
    };
  }

  async function renderHubCreators(host) {
    const [profilesResult,followsResult] = await Promise.all([
      state.client.from('creator_public_profiles').select('user_id,username,bio,avatar_url').order('username',{ascending:true}).limit(200),
      state.client.rpc('get_creator_follow_counts')
    ]);
    if (profilesResult.error) throw profilesResult.error;
    if (followsResult.error) throw followsResult.error;
    const followCounts = new Map((followsResult.data || []).map(row => [row.creator_id,Number(row.follower_count || 0)]));
    const creators = profilesResult.data || [];
    host.innerHTML = '<div class="hub-section-intro"><h3>' + escapeHTML(ft('creators')) + '</h3><p>' + escapeHTML(ft('creatorsDescription')) + '</p></div>' +
      (creators.length ? '<div class="hub-creator-grid">' + creators.map(creator => {
        const addonCount = state.addons.filter(addon => addon.creator_id === creator.user_id).length;
        const avatar = safeHttpsUrl(creator.avatar_url);
        return '<button class="hub-creator-card" type="button" data-open-creator="' + escapeHTML(creator.user_id) + '">' +
          (avatar ? '<img src="' + escapeHTML(avatar) + '" alt="" loading="lazy">' : '<span class="hub-creator-avatar">' + escapeHTML((creator.username || 'P').slice(0,1).toUpperCase()) + '</span>') +
          '<strong>' + escapeHTML(creator.username) + '</strong><small>' + addonCount + ' ' + escapeHTML(ft('creatorAddons')) + '</small>' +
          '<small>' + Number(followCounts.get(creator.user_id) || 0).toLocaleString() + ' ' + escapeHTML(ft('followers')) + '</small></button>';
      }).join('') + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('creatorsEmpty')) + '</p>');
    host.onclick = event => {
      const button = event.target.closest('[data-open-creator]');
      if (button) openCreatorProfile(button.dataset.openCreator);
    };
  }

  async function openCreatorProfile(creatorId) {
    if (!creatorId) return;
    state.hubTab = 'creator';
    state.activeCreatorId = creatorId;
    openModal('communityModal');
    await renderHubPanel();
  }

  async function renderCreatorProfile(host, creatorId) {
    if (!creatorId) { host.textContent = ft('creatorNotFound'); return; }
    const {data:creator,error} = await state.client.from('creator_public_profiles')
      .select('user_id,username,bio,avatar_url').eq('user_id',creatorId).maybeSingle();
    if (error) throw error;
    if (!creator) { host.textContent = ft('creatorNotFound'); return; }
    const {data:statsRows,error:statsError} = await state.client.rpc('get_creator_follow_stats',{p_creator_id:creatorId});
    if (statsError) throw statsError;
    const stats = Array.isArray(statsRows) ? (statsRows[0] || {}) : (statsRows || {});
    const creatorAddons = state.addons.filter(addon => addon.creator_id === creatorId);
    const creatorViews = creatorAddons.reduce((sum,addon) => sum + Number(addon.view_count || 0),0);
    const creatorDownloads = creatorAddons.reduce((sum,addon) => sum + Number(addon.download_count || 0),0);
    const avatar = safeHttpsUrl(creator.avatar_url);
    const own = state.user?.id === creatorId;
    host.innerHTML = '<div class="creator-profile-head">' +
      (avatar ? '<img src="' + escapeHTML(avatar) + '" alt="" class="creator-profile-avatar">' : '<span class="creator-profile-avatar creator-initial">' + escapeHTML((creator.username || 'P').slice(0,1).toUpperCase()) + '</span>') +
      '<div><span class="hub-kicker">' + escapeHTML(ft('creatorProfile')) + '</span><h3>' + escapeHTML(creator.username) + '</h3><p>' + escapeHTML(creator.bio || '') + '</p>' +
      '<small>' + Number(stats.follower_count || 0).toLocaleString() + ' ' + escapeHTML(ft('followers')) + ' · ' + creatorAddons.length + ' ' + escapeHTML(ft('creatorAddons')) + ' · ' + creatorViews.toLocaleString() + ' ' + escapeHTML(ft('creatorViews')) + ' · ' + creatorDownloads.toLocaleString() + ' ' + escapeHTML(ft('creatorDownloads')) + '</small></div>' +
      (!own ? '<button class="primary-btn" id="creatorFollowButton" type="button" data-follow-creator="' + escapeHTML(creatorId) + '">' +
        (stats.is_following ? escapeHTML(ft('unfollowCreator')) : escapeHTML(ft('followCreator'))) + '</button>' : '') + '</div>' +
      (own ? '<form id="creatorProfileForm" class="hub-profile-form"><label>' + escapeHTML(ft('creatorBio')) + '</label><textarea class="field textarea" id="creatorBioInput" maxlength="500" placeholder="' + escapeHTML(ft('creatorBioPlaceholder')) + '">' + escapeHTML(creator.bio || '') + '</textarea>' +
        '<button class="primary-btn" type="submit">' + escapeHTML(ft('saveProfile')) + '</button></form>' : '') +
      '<section class="hub-section"><h3>' + escapeHTML(ft('creatorAddons')) + '</h3>' +
      (creatorAddons.length ? '<div class="hub-addon-list">' + creatorAddons.map(addon => addonMiniCard(addon)).join('') + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('noCreatorAddons')) + '</p>') + '</section>';
    $('creatorFollowButton')?.addEventListener('click',async () => {
      if (!requireFeatureLogin()) return;
      const already = !!stats.is_following;
      const action = already
        ? state.client.from('creator_follows').delete().eq('follower_id',state.user.id).eq('creator_id',creatorId)
        : state.client.from('creator_follows').insert({follower_id:state.user.id,creator_id:creatorId});
      const {error:actionError} = await action;
      if (actionError) notify(actionError.message,true);
      else await renderCreatorProfile(host,creatorId);
    });
    $('creatorProfileForm')?.addEventListener('submit',async event => {
      event.preventDefault();
      const {error:saveError} = await state.client.from('creator_public_profiles')
        .upsert({user_id:state.user.id,username:creator.username,bio:$('creatorBioInput').value.trim(),avatar_url:creator.avatar_url},{onConflict:'user_id'});
      if (saveError) notify(saveError.message,true);
      else { notify(ft('profileSaved')); await renderCreatorProfile(host,creatorId); }
    });
    host.querySelectorAll('[data-hub-addon]').forEach(button => button.addEventListener('click',() => {
      const addon = state.addons.find(row => row.id === button.dataset.hubAddon);
      if (addon) { closeModal('communityModal'); openDetail(addon); }
    }));
  }
  async function renderCommunityFeed(host) {
    const {data:posts,error} = await state.client.from('community_posts')
      .select('id,user_id,body,image_url,created_at').eq('status','published').order('created_at',{ascending:false}).limit(30);
    if (error) throw error;
    const rows = posts || [];
    const authorIds = rows.map(row => row.user_id);
    const postIds = rows.map(row => row.id);
    const [commentsResult,statsResult] = await Promise.all([
      postIds.length ? state.client.from('community_comments').select('id,post_id,user_id,body,created_at').in('post_id',postIds).order('created_at',{ascending:true}) : Promise.resolve({data:[],error:null}),
      postIds.length ? state.client.rpc('get_community_post_stats',{p_post_ids:postIds}) : Promise.resolve({data:[],error:null})
    ]);
    if (commentsResult.error) throw commentsResult.error;
    if (statsResult.error) throw statsResult.error;
    const comments = commentsResult.data || [];
    const stats = new Map((statsResult.data || []).map(row => [row.post_id,row]));
    const profileIds = [...new Set([...authorIds,...comments.map(row => row.user_id)])];
    const profilesResult = profileIds.length
      ? await state.client.from('creator_public_profiles').select('user_id,username,avatar_url').in('user_id',profileIds)
      : {data:[],error:null};
    if (profilesResult.error) throw profilesResult.error;
    const profileMap = new Map((profilesResult.data || []).map(row => [row.user_id,row]));
    const postMarkup = rows.map(post => {
      const author = profileMap.get(post.user_id);
      const postComments = comments.filter(row => row.post_id === post.id);
      const postStats = stats.get(post.id) || {};
      const liked = !!postStats.liked_by_me;
      const image = safeHttpsUrl(post.image_url);
      return '<article class="community-post"><div class="community-post-head"><button type="button" data-open-creator="' + escapeHTML(post.user_id) + '">' +
        escapeHTML(author?.username || 'Player') + '</button><small>' + escapeHTML(formatDate(post.created_at)) + '</small>' +
        (state.user?.id === post.user_id || isOwner() ? '<button class="hub-icon-action" type="button" data-delete-post="' + escapeHTML(post.id) + '" aria-label="' + escapeHTML(ft('deletePost')) + '">×</button>' : '') +
        '</div><p class="community-post-body">' + escapeHTML(post.body).replace(/\n/g,'<br>') + '</p>' +
        (image ? '<a class="community-post-image" href="' + escapeHTML(image) + '" target="_blank" rel="noopener"><img src="' + escapeHTML(image) + '" alt="Community screenshot" loading="lazy"></a>' : '') +
        '<div class="community-post-actions"><button type="button" data-post-like="' + escapeHTML(post.id) + '">' + (liked ? '♥ ' + escapeHTML(ft('liked')) : '♡ ' + escapeHTML(ft('like'))) + ' · ' + Number(postStats.like_count || 0).toLocaleString() + '</button>' +
        '<span>' + postComments.length + ' ' + escapeHTML(ft('comment')) + '</span></div>' +
        '<div class="community-comments">' + postComments.map(comment => '<div class="community-comment"><strong>' +
          escapeHTML(profileMap.get(comment.user_id)?.username || 'Player') + '</strong><span>' + escapeHTML(comment.body) + '</span>' +
          (state.user?.id === comment.user_id || isOwner() ? '<button type="button" data-delete-comment="' + escapeHTML(comment.id) + '">×</button>' : '') +
          '</div>').join('') + '</div>' +
        (state.user ? '<form class="community-comment-form" data-comment-form="' + escapeHTML(post.id) + '"><input class="field" maxlength="1000" name="body" required placeholder="' + escapeHTML(ft('commentPlaceholder')) + '">' +
          '<button class="outline-btn" type="submit">' + escapeHTML(ft('comment')) + '</button></form>' : '') +
        '</article>';
    }).join('');
    host.innerHTML = '<div class="hub-section-intro"><h3>' + escapeHTML(ft('community')) + '</h3><p>' + escapeHTML(ft('communityDescription')) + '</p></div>' +
      (state.user ? '<form id="communityPostForm" class="community-post-form"><label>' + escapeHTML(ft('newPost')) + '</label><textarea class="field textarea" id="communityPostBody" rows="3" maxlength="2000" required placeholder="' + escapeHTML(ft('postPlaceholder')) + '"></textarea>' +
        '<div class="community-post-form-bottom"><label class="community-image-picker">' + escapeHTML(ft('screenshot')) + '<input id="communityPostImage" type="file" accept="image/jpeg,image/png,image/webp"><small>' + escapeHTML(ft('screenshotHelp')) + '</small></label>' +
        '<button class="primary-btn" type="submit">' + escapeHTML(ft('publishPost')) + '</button></div></form>' : '<p class="hub-login-note">' + escapeHTML(ft('signInFirst')) + '</p>') +
      (rows.length ? '<div class="community-post-list">' + postMarkup + '</div>' : '<p class="hub-empty">' + escapeHTML(ft('noPosts')) + '</p>');
    $('communityPostForm')?.addEventListener('submit',submitCommunityPost);
    host.onclick = async event => {
      const author = event.target.closest('[data-open-creator]');
      const like = event.target.closest('[data-post-like]');
      const del = event.target.closest('[data-delete-post]');
      const delComment = event.target.closest('[data-delete-comment]');
      if (author) { openCreatorProfile(author.dataset.openCreator); return; }
      if (like) {
        if (!requireFeatureLogin()) return;
        const postId = like.dataset.postLike;
        const existing = !!stats.get(postId)?.liked_by_me;
        const response = existing
          ? await state.client.from('community_likes').delete().eq('post_id',postId).eq('user_id',state.user.id)
          : await state.client.from('community_likes').insert({post_id:postId,user_id:state.user.id});
        if (response.error) notify(response.error.message,true); else await renderCommunityFeed(host);
      } else if (del) {
        if (!window.confirm(ft('deletePost')+'?')) return;
        const {error:deleteError} = await state.client.from('community_posts').delete().eq('id',del.dataset.deletePost);
        if (deleteError) notify(deleteError.message,true); else await renderCommunityFeed(host);
      } else if (delComment) {
        const {error:deleteError} = await state.client.from('community_comments').delete().eq('id',delComment.dataset.deleteComment);
        if (deleteError) notify(deleteError.message,true); else await renderCommunityFeed(host);
      }
    };
    host.querySelectorAll('[data-comment-form]').forEach(form => form.addEventListener('submit',async event => {
      event.preventDefault();
      if (!requireFeatureLogin()) return;
      const body = String(new FormData(form).get('body') || '').trim();
      if (!body) return;
      const {error:commentError} = await state.client.from('community_comments').insert({post_id:form.dataset.commentForm,user_id:state.user.id,body});
      if (commentError) notify(commentError.message,true); else await renderCommunityFeed(host);
    }));
  }
  async function submitCommunityPost(event) {
    event.preventDefault();
    if (!requireFeatureLogin()) return;
    const body = $('communityPostBody').value.trim();
    const file = $('communityPostImage').files?.[0] || null;
    if (!body) return;
    let imageUrl = null;
    let uploadedPath = null;
    try {
      if (file) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error(ft('imageType'));
        if (file.size > 3 * 1024 * 1024) throw new Error(ft('imageTooLarge'));
        uploadedPath = state.user.id + '/' + Date.now() + '-' + crypto.randomUUID() + '.' + (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg');
        const {error:uploadError} = await uploadStorageFile('community-images',uploadedPath,file);
        if (uploadError) throw uploadError;
        imageUrl = state.client.storage.from('community-images').getPublicUrl(uploadedPath).data.publicUrl;
      }
      const {error} = await state.client.from('community_posts').insert({user_id:state.user.id,body,image_url:imageUrl});
      if (error) {
        if (uploadedPath) await state.client.storage.from('community-images').remove([uploadedPath]);
        throw error;
      }
      notify(ft('postPublished'));
      await renderHubPanel();
    } catch (error) { notify(error.message || t('actionFailed'),true); }
  }

  async function toggleAddonFavorite(addonId, forceRemove=false) {
    if (!requireFeatureLogin()) return;
    let exists = forceRemove;
    if (!forceRemove) {
      const {data,error} = await state.client.from('addon_favorites').select('addon_id').eq('user_id',state.user.id).eq('addon_id',addonId).maybeSingle();
      if (error) { notify(error.message,true); return; }
      exists = !!data;
    }
    const result = exists
      ? await state.client.from('addon_favorites').delete().eq('user_id',state.user.id).eq('addon_id',addonId)
      : await state.client.from('addon_favorites').insert({user_id:state.user.id,addon_id:addonId});
    if (result.error) notify(result.error.message,true);
    else { notify(exists ? ft('remove') : ft('saved')); await loadAddonSocial(addonId); }
  }

  async function toggleAddonFollow(addonId) {
    if (!requireFeatureLogin()) return;
    const {data,error} = await state.client.from('addon_follows').select('addon_id').eq('user_id',state.user.id).eq('addon_id',addonId).maybeSingle();
    if (error) { notify(error.message,true); return; }
    const result = data
      ? await state.client.from('addon_follows').delete().eq('user_id',state.user.id).eq('addon_id',addonId)
      : await state.client.from('addon_follows').insert({user_id:state.user.id,addon_id:addonId});
    if (result.error) notify(result.error.message,true);
    else { notify(data ? ft('remove') : ft('followAddon')); await loadAddonSocial(addonId); }
  }

  async function loadAddonSocial(addonId) {
    if (!state.client || !$('addonReviewPanel')) return;
    const [favoriteResult,followResult,reviewsResult] = await Promise.all([
      state.user ? state.client.from('addon_favorites').select('addon_id').eq('user_id',state.user.id).eq('addon_id',addonId).maybeSingle() : Promise.resolve({data:null,error:null}),
      state.user ? state.client.from('addon_follows').select('addon_id').eq('user_id',state.user.id).eq('addon_id',addonId).maybeSingle() : Promise.resolve({data:null,error:null}),
      state.client.from('addon_reviews').select('id,user_id,rating,body,created_at').eq('addon_id',addonId).order('created_at',{ascending:false}).limit(100)
    ]);
    const failed = [favoriteResult,followResult,reviewsResult].find(result => result.error);
    if (failed) { $('addonReviewPanel').innerHTML = '<p class="hub-empty">' + escapeHTML(failed.error.message) + '</p>'; return; }
    const favoriteButton = $('favoriteAddonButton');
    const followButton = $('followAddonButton');
    if (favoriteButton) favoriteButton.textContent = favoriteResult.data ? '♥ ' + ft('unfavorite') : '♡ ' + ft('favorite');
    if (followButton) followButton.textContent = followResult.data ? '✓ ' + ft('unfollowAddon') : '＋ ' + ft('followAddon');
    const reviews = reviewsResult.data || [];
    const avg = reviews.length ? reviews.reduce((sum,row) => sum + Number(row.rating || 0),0) / reviews.length : 0;
    const summary = $('addonReviewSummary');
    if (summary) summary.textContent = reviews.length ? '★ ' + avg.toFixed(1) + ' · ' + reviews.length : '★ — · 0';
    const ids = [...new Set(reviews.map(row => row.user_id))];
    const profileResult = ids.length ? await state.client.from('creator_public_profiles').select('user_id,username').in('user_id',ids) : {data:[],error:null};
    if (profileResult.error) { $('addonReviewPanel').innerHTML = '<p class="hub-empty">' + escapeHTML(profileResult.error.message) + '</p>'; return; }
    const names = new Map((profileResult.data || []).map(row => [row.user_id,row.username]));
    const ownReview = reviews.find(row => row.user_id === state.user?.id);
    $('addonReviewPanel').innerHTML =
      '<div class="review-list">' + (reviews.length ? reviews.map(row => '<article class="review-card"><div><strong>' + escapeHTML(names.get(row.user_id) || 'Player') + '</strong><span>' + '★'.repeat(Number(row.rating)) + '☆'.repeat(5-Number(row.rating)) + '</span></div>' +
        (row.body ? '<p>' + escapeHTML(row.body) + '</p>' : '') + '<small>' + escapeHTML(formatDate(row.created_at)) + '</small></article>').join('') :
        '<p class="hub-empty">' + escapeHTML(ft('noReviews')) + '</p>') + '</div>' +
      (state.user ? '<form id="addonReviewForm" class="addon-review-form"><strong>' + escapeHTML(ft('writeReview')) + '</strong><label>' + escapeHTML(ft('rating')) +
        '<select class="field" id="addonReviewRating"><option value="">'+escapeHTML(ft('chooseRating'))+'</option>' +
        [5,4,3,2,1].map(n => '<option value="' + n + '"' + (Number(ownReview?.rating) === n ? ' selected' : '') + '>' + '★'.repeat(n) + ' · ' + n + '/5</option>').join('') +
        '</select></label><textarea class="field textarea" id="addonReviewBody" rows="3" maxlength="2000" placeholder="' + escapeHTML(ft('reviewPlaceholder')) + '">' + escapeHTML(ownReview?.body || '') + '</textarea>' +
        '<button class="primary-btn" type="submit">' + escapeHTML(ft('submitReview')) + '</button></form>' :
        '<button class="outline-btn" id="reviewSignInButton" type="button">' + escapeHTML(ft('signInFirst')) + '</button>');
    $('addonReviewForm')?.addEventListener('submit',submitAddonReview);
    $('reviewSignInButton')?.addEventListener('click',requireFeatureLogin);
  }

  async function submitAddonReview(event) {
    event.preventDefault();
    if (!requireFeatureLogin()) return;
    const addon = state.selectedAddon;
    const rating = Number($('addonReviewRating').value);
    if (!addon || !Number.isInteger(rating) || rating < 1 || rating > 5) { notify(ft('chooseRating'),true); return; }
    const {error} = await state.client.from('addon_reviews').upsert({
      addon_id:addon.id,user_id:state.user.id,rating,body:$('addonReviewBody').value.trim()
    },{onConflict:'addon_id,user_id'});
    if (error) notify(error.message,true);
    else { notify(ft('reviewSaved')); await loadAddonSocial(addon.id); }
  }

  function openAddonReport(addonId) {
    if (!requireFeatureLogin()) return;
    state.reportAddonId = addonId;
    $('addonReportForm').reset();
    $('addonReportMessage').textContent = '';
    openModal('reportModal');
  }

  async function submitAddonReport(event) {
    event.preventDefault();
    if (!requireFeatureLogin()) return;
    const reason = $('addonReportReason').value;
    if (!reason) { notify(ft('reportReasonRequired'),true); return; }
    const {error} = await state.client.from('addon_reports').insert({
      addon_id:state.reportAddonId,reporter_id:state.user.id,reason,
      details:$('addonReportDetails').value.trim(),status:'pending'
    });
    if (error) setMessage('addonReportMessage',error.message,true);
    else {
      notify(ft('reportSent'));
      closeModal('reportModal');
      state.reportAddonId = null;
    }
  }

  async function renderOwnerReports(host) {
    const {data,error} = await state.client.from('addon_reports')
      .select('id,addon_id,reporter_id,reason,details,status,created_at')
      .order('created_at',{ascending:false}).limit(200);
    if (error) { host.textContent = error.message; return; }
    const reports = data || [];
    if (!reports.length) { host.innerHTML = '<p class="owner-empty-note">' + escapeHTML(ft('noReports')) + '</p>'; return; }
    const addonIds = [...new Set(reports.map(row => row.addon_id))];
    const reporterIds = [...new Set(reports.map(row => row.reporter_id))];
    const [addonsResult,reportersResult] = await Promise.all([
      state.client.from('addons').select('id,title').in('id',addonIds),
      state.client.from('profiles').select('id,username,email').in('id',reporterIds)
    ]);
    if (addonsResult.error) throw addonsResult.error;
    if (reportersResult.error) throw reportersResult.error;
    const addonMap = new Map((addonsResult.data || []).map(row => [row.id,row.title]));
    const reporterMap = new Map((reportersResult.data || []).map(row => [row.id,row.username || row.email]));
    host.innerHTML = '<div class="hub-report-list">' + reports.map(row =>
      '<article class="hub-report-card"><div><strong>' + escapeHTML(addonMap.get(row.addon_id) || row.addon_id) + '</strong><small>' +
      escapeHTML(reporterMap.get(row.reporter_id) || 'Player') + ' · ' + escapeHTML(formatDate(row.created_at)) + '</small></div>' +
      '<span class="hub-report-reason">' + escapeHTML(ft(row.reason)) + '</span>' +
      (row.details ? '<p>' + escapeHTML(row.details) + '</p>' : '') +
      '<label>' + escapeHTML(ft('reportStatus')) + '<select class="field" data-report-status="' + escapeHTML(row.id) + '">' +
      ['pending','under_review','resolved','rejected'].map(status => '<option value="' + status + '"' + (row.status === status ? ' selected' : '') + '>' + escapeHTML(status.replace('_',' ')) + '</option>').join('') +
      '</select></label></article>'
    ).join('') + '</div>';
    host.querySelectorAll('[data-report-status]').forEach(select => select.addEventListener('change',async () => {
      const {error:updateError} = await state.client.from('addon_reports')
        .update({status:select.value,reviewed_by:state.user.id,reviewed_at:new Date().toISOString()}).eq('id',select.dataset.reportStatus);
      if (updateError) notify(updateError.message,true); else notify(t('saved'));
    }));
  }

  function setLanguage(language) {
    state.lang = language === 'my' ? 'my' : 'en';
    try { localStorage.setItem('minecyber-language',state.lang); } catch (_) {}
    document.documentElement.lang = state.lang === 'my' ? 'my' : 'en';
    $('languageToggle').textContent = state.lang === 'my' ? 'English' : 'မြန်မာ';
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (t(key)) node.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    $('authTitle').textContent = state.authMode === 'signup' ? t('createAccount') : t('welcomeBack');
    $('authSubmit').textContent = state.authMode === 'signup' ? t('createAccount') : t('signIn');
    $('publishAddonButton').textContent = state.editingAddon ? t('saveChanges') : t('publishAddon');
    renderAccount();
    renderAddons();
    if (state.selectedAddon) renderDetail(state.selectedAddon);
    renderMinecraftVersionOptions();
  }

  function setGlass(enabled, remember = true) {
    state.glass = !!enabled;
    document.body.classList.toggle('no-glass',!state.glass);

    const quickToggle = $('glassToggle');
    quickToggle.setAttribute('aria-pressed',String(state.glass));
    quickToggle.setAttribute('aria-label',state.glass ? t('glassOn') : t('glassOff'));
    quickToggle.title = state.glass ? t('glassOn') : t('glassOff');

    const menuToggle = $('glassMenuToggle');
    if (menuToggle) {
      menuToggle.setAttribute('aria-checked',String(state.glass));
      menuToggle.setAttribute('aria-label',state.glass ? t('glassOn') : t('glassOff'));
    }
    const status = $('glassSettingStatus');
    if (status) status.textContent = state.glass ? t('glassOn') : t('glassOff');

    if (remember) {
      try { localStorage.setItem('minecyber-glass',state.glass ? '1' : '0'); } catch (_) {}
    }
  }

  function setTheme(enabled, remember = true) {
    state.theme = !!enabled;

    // Skip CSS transitions during the theme swap to avoid repainting every card.
    const root = document.documentElement;
    root.classList.add('theme-changing');
    document.body.classList.toggle('theme-dark',state.theme);
    root.style.colorScheme = state.theme ? 'dark' : 'light';

    const toggle = $('themeMenuToggle');
    if (toggle) {
      toggle.setAttribute('aria-checked',String(state.theme));
      toggle.setAttribute('aria-label',state.theme ? t('darkOn') : t('darkOff'));
    }
    const status = $('themeSettingStatus');
    if (status) status.textContent = state.theme ? t('darkOn') : t('darkOff');

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content',state.theme ? '#101713' : '#f4f3ed');

    if (remember) {
      try { localStorage.setItem('minecyber-theme',state.theme ? 'dark' : 'light'); } catch (_) {}
    }
    requestAnimationFrame(() => root.classList.remove('theme-changing'));
  }

  function setAccountMenuOpen(open) {
    const menu = $('accountMenu');
    const button = $('accountButton');
    menu.hidden = !open;
    button.setAttribute('aria-expanded',String(!!open));
  }

  function renderAccount() {
    const guest = !state.user;
    const name = state.profile?.username || state.user?.user_metadata?.username || state.user?.email?.split('@')[0] || t('guest');
    const initial = (name.trim()[0] || 'G').toUpperCase();
    $('navAvatar').textContent = initial;
    $('menuAvatar').textContent = initial;
    $('navAccountLabel').textContent = guest ? t('signIn') : name;
    const hasActivePremiumPlan = !guest && !state.profile?.is_suspended &&
      state.profile?.plan === 'premium' && isPremium() && !isOwner();
    const premiumLabel = hasActivePremiumPlan ? t('premiumActive') : t('premium');
    const premiumButton = $('premiumButton');
    premiumButton.textContent = premiumLabel;
    premiumButton.classList.toggle('premium-active',hasActivePremiumPlan);
    premiumButton.setAttribute('aria-label',premiumLabel);
    premiumButton.title = premiumLabel;
    $('menuPremium').textContent = hasActivePremiumPlan ? t('premiumActive') : t('premiumMembership');
    $('menuName').textContent = guest ? t('guest') : name;
    $('menuEmail').textContent = guest ? t('guestBadge') : (state.user.email || '');
    const profileStatus = guest ? t('browseOnly')
      : state.profile?.is_suspended ? t('suspended')
      : isOwner() ? t('owner')
      : currentRole() === 'creator' ? t('approvedCreator')
      : currentRole() === 'admin' ? t('admin')
      : state.profileLoading || !state.profile ? t('loadingAccount')
      : state.profileError ? t('profileUnavailable')
      : isPremium() ? t('premiumActive') : t('freeAccount');
    $('profileStatus').textContent = profileStatus;
    $('accountIdWrap').hidden = guest || !state.profile?.account_id;
    $('accountIdText').textContent = state.profile?.account_id || '—';
    $('userIdWrap').hidden = guest || !state.user?.id;
    $('userIdText').textContent = state.user?.id || '—';
    $('uploadButton').hidden = !canUploadAddons();
    if ($('uploadFab')) {
      $('uploadFab').hidden = !canUploadAddons();
      $('uploadFab').setAttribute('aria-label',t('uploadAddon'));
    }
    $('heroUploadButton').hidden = !canUploadAddons();
    if ($('communityUploadButton')) $('communityUploadButton').hidden = !canUploadAddons();
    $('ownerDashboardButton').hidden = !isOwner();
    $('menuOwner').hidden = !isOwner();
    $('menuOwner').textContent = t('ownerPanel');
    const paymentAlertsSetting = $('paymentAlertsSetting');
    if (paymentAlertsSetting) paymentAlertsSetting.hidden = !isOwner();
    $('communityHubButton').textContent = ft('communityHub');
    $('menuHub').textContent = ft('mySpace');
    $('ownerReportsTab').textContent = ft('reportQueue');
    document.querySelectorAll('[data-feature-i18n]').forEach(node => { node.textContent = ft(node.dataset.featureI18n); });
    document.querySelectorAll('[data-feature-i18n-placeholder]').forEach(node => { node.placeholder = ft(node.dataset.featureI18nPlaceholder); });
    document.querySelectorAll('[data-hub-tab]').forEach(button => { const labels = {saved:ft('saved'),updates:ft('updates'),creators:ft('creators'),community:ft('community')}; button.textContent = labels[button.dataset.hubTab] || button.textContent; });
    $('menuHistory').hidden = guest;
    $('menuPremium').hidden = false;
    $('menuSignIn').hidden = !guest;
    $('signOutButton').hidden = guest;
    $('navAvatar').classList.toggle('premium-avatar',isPremium());
    $('paymentAccountIdWrap').hidden = guest || !state.profile?.account_id;
    $('paymentAccountId').textContent = state.profile?.account_id || '—';
  }


  function pushKeyToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g,'+').replace(/_/g,'/');
    const raw = window.atob(base64);
    return Uint8Array.from(raw,character => character.charCodeAt(0));
  }

  async function enableOwnerPaymentAlerts() {
    const button = $('enablePaymentAlerts');
    const status = $('paymentAlertsStatus');
    if (!state.user || !isOwner() || !state.client) { notify(t('signInRequired'),true); return; }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      if (status) status.textContent = t('alertsUnsupported');
      notify(t('alertsUnsupported'),true);
      return;
    }
    const config = window.MINECYBER_CONFIG || {};
    if (!config.vapidPublicKey) { notify(t('alertsUnsupported'),true); return; }
    if (button) { button.disabled = true; button.textContent = t('loading'); }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        if (status) status.textContent = t('alertsPermissionDenied');
        notify(t('alertsPermissionDenied'),true);
        return;
      }
      const registration = await (state.serviceWorkerPromise || navigator.serviceWorker.ready);
      if (!registration) throw new Error('The MineCyber notification service could not start. Reload the app and retry.');
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({
        userVisibleOnly:true,
        applicationServerKey:pushKeyToUint8Array(config.vapidPublicKey)
      });
      const value = subscription.toJSON();
      if (!value.endpoint || !value.keys?.p256dh || !value.keys?.auth) throw new Error('The push service returned an incomplete subscription.');
      const {error} = await state.client.from('owner_push_subscriptions').upsert({
        user_id:state.user.id,endpoint:value.endpoint,p256dh:value.keys.p256dh,auth:value.keys.auth,
        updated_at:new Date().toISOString()
      },{onConflict:'endpoint'});
      if (error) throw error;
      if (status) status.textContent = t('alertsEnabled');
      notify(t('alertsEnabled'));
    } catch (error) {
      console.warn('MineCyber owner push subscription failed:',error);
      const message = t('alertsEnableError') + (error?.message || 'Please retry.');
      if (status) status.textContent = message;
      notify(message,true);
    } finally {
      if (button) { button.disabled = false; button.textContent = t('enableAlerts'); }
    }
  }

  async function notifyOwnerPaymentRequest(requestId,requestType) {
    if (!state.client || !requestId) return;
    try {
      const {data,error} = await state.client.functions.invoke('notify-owner-payment',{body:{requestId,requestType}});
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      console.info('MineCyber owner payment notification sent:',data?.sent || 0);
    } catch (error) {
      console.warn('MineCyber owner payment notification failed:',error?.message || error);
    }
  }

  function showLibraryError(message) {
    $('libraryError').hidden = false;
    $('libraryError').innerHTML = '<strong>' + escapeHTML(t('libraryErrorTitle')) + '</strong><br>' + escapeHTML(message || t('libraryErrorHelp'));
    $('retryButton').hidden = false;
  }

  async function loadProfile() {
    if (!state.client || !state.user) {
      state.profile = null;
      state.profileLoading = false;
      state.profileError = '';
      renderAccount();
      return;
    }
    const requestedUserId = state.user.id;
    state.profileLoading = true;
    state.profileError = '';
    renderAccount();
    try {
      // This authenticated RPC returns only the currently signed-in user's profile.
      // Fall back to the direct own-row query if the RPC is temporarily unavailable.
      let {data,error} = await state.client.rpc('get_my_profile');
      if (error) {
        console.warn('MineCyber profile RPC failed; trying own-row lookup:',error.message);
        const fallback = await state.client.from('profiles')
          .select('id,username,email,role,plan,premium_until,is_suspended,account_id')
          .eq('id',requestedUserId).maybeSingle();
        data = fallback.data;
        error = fallback.error;
      }
      if (error) throw error;
      const profile = Array.isArray(data) ? (data[0] || null) : data;
      if (state.user?.id !== requestedUserId) return;
      if (!profile || profile.id !== requestedUserId) throw new Error('Your MineCyber profile could not be matched to this login.');
      state.profile = profile;
      state.profileLoading = false;
      state.profileError = '';
      renderAccount();
    } catch (error) {
      if (state.user?.id !== requestedUserId) return;
      console.error('MineCyber profile lookup failed:',error);
      state.profile = null;
      state.profileLoading = false;
      state.profileError = error.message || t('profileUnavailable');
      renderAccount();
    }
  }

  function publicCover(path) {
    if (!path) return '';
    const url = new URL('/api/cover',window.location.origin);
    url.searchParams.set('path',path);
    return url.toString();
  }

  function bindCoverFallback(image) {
    if (!image) return;
    image.addEventListener('error',() => {
      const fallback = document.createElement('div');
      fallback.className = 'addon-cover cover-fallback cover-unavailable';
      fallback.textContent = t('coverUnavailable');
      fallback.setAttribute('role','img');
      fallback.setAttribute('aria-label',t('coverUnavailable'));
      image.replaceWith(fallback);
    },{once:true});
  }

  async function loadAddons() {
    if (!state.client) { showLibraryError(t('accountUnavailable')); return false; }
    if (state.addonsLoadPromise) return state.addonsLoadPromise;

    if (!state.addonsLoaded) {
      $('libraryError').hidden = true;
      $('retryButton').hidden = true;
      $('addonGrid').innerHTML = '<div class="skeleton-card"></div><div class="skeleton-card"></div><div class="skeleton-card"></div>';
      $('resultsLabel').textContent = t('loadingAddons');
    }

    const loadPromise = (async () => {
      try {
        let data = null;
        let proxyError = null;

        // Primary route: same-origin Vercel function in Tokyo, close to the
        // Supabase database. The public catalogue can be safely CDN-cached.
        const proxyController = new AbortController();
        const proxyTimer = window.setTimeout(() => proxyController.abort(),11000);
        try {
          const response = await fetch('/api/addons',{
            method:'GET',
            headers:{Accept:'application/json'},
            signal:proxyController.signal
          });
          const payload = await response.json().catch(() => null);
          if (!response.ok) {
            throw new Error(payload?.message || 'Library proxy returned HTTP ' + response.status + '.');
          }
          if (!Array.isArray(payload)) throw new Error('The library proxy returned an invalid response.');
          data = payload;
        } catch (error) {
          proxyError = error;
          console.warn('MineCyber Vercel library proxy failed; trying direct Supabase:',error);
        } finally {
          window.clearTimeout(proxyTimer);
        }

        // Fallback: direct Supabase read with its own bounded timeout.
        if (!data) {
          const directController = new AbortController();
          const directTimer = window.setTimeout(() => directController.abort(),18000);
          try {
            const columns = 'id,slug,title,short_description,description,category,minecraft_versions,cover_path,creator_name,creator_id,latest_version,file_path,drive_file_id,file_name,file_size,instructions,is_premium,lifetime_access_enabled,lifetime_price_mmk,download_count,view_count,created_at,status';
            const {data:directData,error} = await state.client.from('addons').select(columns)
              .eq('status','published').order('created_at',{ascending:false}).range(0,499)
              .abortSignal(directController.signal);
            if (error) throw error;
            data = directData || [];
          } catch (directError) {
            const proxyMessage = proxyError?.name === 'AbortError'
              ? 'Vercel library proxy timed out.'
              : (proxyError?.message || 'Vercel library proxy unavailable.');
            throw new Error(proxyMessage + ' Supabase fallback: ' + (directError?.message || 'request failed'));
          } finally {
            window.clearTimeout(directTimer);
          }
        }

        state.addons = data;
        state.addonsLoaded = true;
        renderMinecraftVersionOptions();
        $('libraryError').hidden = true;
        $('retryButton').hidden = true;
        $('addonCount').textContent = state.addons.length.toLocaleString();
        renderAddons();
        return true;
      } catch (error) {
        console.error('MineCyber v2 library query failed:',error);
        $('resultsLabel').textContent = t('noConnection');
        showLibraryError(error.message || t('libraryErrorHelp'));
        if (!state.addonsLoaded) {
          state.addons = [];
          $('addonGrid').innerHTML = '';
        } else {
          renderAddons();
        }
        return false;
      } finally {
        state.addonsLoadPromise = null;
      }
    })();
    state.addonsLoadPromise = loadPromise;
    return loadPromise;
  }

    function filteredAddons() {
    let items = state.addons.slice();
    if (state.category !== 'All') items = items.filter(item => item.category === state.category);
    if (state.minecraftVersion) items = items.filter(item => (item.minecraft_versions || []).some(value => value === state.minecraftVersion || (String(value).endsWith('.x') && state.minecraftVersion.startsWith(String(value).slice(0,-1)))));
    const query = state.search.trim().toLocaleLowerCase();
    if (query) items = items.filter(item => [item.title,item.short_description,item.description,item.category,item.creator_name]
      .some(value => String(value || '').toLocaleLowerCase().includes(query)));
    if (state.sort === 'popular') items.sort((a,b) => Number(b.view_count || 0) - Number(a.view_count || 0));
    else if (state.sort === 'name') items.sort((a,b) => String(a.title).localeCompare(String(b.title)));
    else items.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    return items;
  }

  function renderMinecraftVersionOptions() {
    const select = $('versionFilter');
    if (!select) return;
    const versions = [...new Set(state.addons.flatMap(addon => Array.isArray(addon.minecraft_versions) ? addon.minecraft_versions : []).filter(Boolean))];
    versions.sort((a,b) => String(b).localeCompare(String(a),undefined,{numeric:true}));
    select.innerHTML = '<option value="">' + escapeHTML(ft('allVersions')) + '</option>' +
      versions.map(version => '<option value="' + escapeHTML(version) + '">' + escapeHTML(version) + '</option>').join('');
    select.value = state.minecraftVersion;
  }

  function renderAddons() {
    if (!$('addonGrid')) return;
    const items = filteredAddons();
    const visibleItems = items.slice(0,state.visibleAddonLimit);
    $('resultsLabel').textContent = t('searchCount').replace('{shown}',String(visibleItems.length)).replace('{total}',String(items.length));
    $('addonGrid').innerHTML = '';
    $('emptyState').hidden = items.length > 0 || !!$('libraryError').hidden === false;
    if (!items.length) return;
    const fragment = document.createDocumentFragment();
    visibleItems.forEach((addon,index) => {
      const card = document.createElement('article');
      card.className = 'addon-card';
      card.tabIndex = 0;
      card.setAttribute('role','button');
      card.dataset.addon = addon.id;
      const cover = publicCover(addon.cover_path);
      const description = addon.short_description || addon.description || t('noDetails');
      const date = formatDate(addon.created_at);
      card.innerHTML =
        (cover ? '<img class="addon-cover" src="' + escapeHTML(cover) + '" alt="' + escapeHTML(addon.title) +
          '" loading="' + (index < 2 ? 'eager' : 'lazy') + '" decoding="async"' +
          (index < 2 ? ' fetchpriority="high"' : '') + '>' : '<div class="addon-cover cover-fallback">▧</div>') +
        '<div class="addon-body"><div class="card-meta"><span class="category-tag">' + escapeHTML(addon.category || 'Addon') + '</span>' +
        (addon.is_premium ? '<span class="premium-tag">' + escapeHTML(t('premiumTag')) + '</span>' : '<span>' + escapeHTML(date) + '</span>') +
        '</div><h3>' + escapeHTML(addon.title) + '</h3><p>' + escapeHTML(description) + '</p>' +
        '<div class="card-bottom"><span>' + escapeHTML(addon.creator_name || 'MineCyber') + '</span><span class="card-stats"><small>◉ ' + Number(addon.view_count || 0).toLocaleString() + ' ' + escapeHTML(t('views')) + '</small><small>↓ ' + Number(addon.download_count || 0).toLocaleString() + ' ' + escapeHTML(t('downloads')) + '</small></span></div></div>';
      bindCoverFallback(card.querySelector('img.addon-cover'));
      fragment.appendChild(card);
    });
    if (items.length > visibleItems.length) {
      const moreWrap = document.createElement('div');
      moreWrap.className = 'addon-load-more-wrap';
      const moreButton = document.createElement('button');
      moreButton.type = 'button';
      moreButton.className = 'addon-load-more';
      moreButton.dataset.loadMoreAddons = 'true';
      moreButton.textContent = t('loadMoreAddons') + ' · ' + (items.length - visibleItems.length);
      moreWrap.appendChild(moreButton);
      fragment.appendChild(moreWrap);
    }
    $('addonGrid').appendChild(fragment);
  }

  function getAddonViewerKey() {
    const keyName = 'minecyber-addon-viewer-key';
    const makeKey = () => {
      if (window.crypto?.randomUUID) return window.crypto.randomUUID();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,character => {
        const random = Math.random() * 16 | 0;
        return (character === 'x' ? random : (random & 3 | 8)).toString(16);
      });
    };
    try {
      let key = localStorage.getItem(keyName);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key || '')) {
        key = makeKey();
        localStorage.setItem(keyName,key);
      }
      return key;
    } catch (_) { return makeKey(); }
  }

  async function recordAddonView(addonId) {
    if (!state.client || !addonId) return;
    try {
      const {data,error} = await state.client.rpc('record_addon_view',{
        p_addon_id:addonId,
        p_viewer_key:getAddonViewerKey()
      });
      if (error) throw error;
      const count = Number(data || 0);
      const addon = state.addons.find(item => item.id === addonId);
      if (addon) addon.view_count = count;
      if (state.selectedAddon?.id === addonId) {
        state.selectedAddon.view_count = count;
        const counter = $('detailViewCount');
        if (counter) counter.textContent = count.toLocaleString();
      }
      renderAddons();
    } catch (error) {
      console.warn('MineCyber view tracking failed:',error?.message || error);
    }
  }

  function openDetail(addon) {
    state.selectedAddon = addon;
    void recordAddonView(addon.id);
    $('homePage').hidden = true;
    $('detailPage').hidden = false;
    history.replaceState(null,'','#addon/' + encodeURIComponent(addon.slug || addon.id));
    renderDetail(addon);
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function openGalleryLightbox(paths,index,title) {
    const images = (paths || []).filter(path => typeof path === 'string' && path).map(path => publicCover(path));
    if (!images.length) return;
    state.lightboxImages = images;
    state.lightboxIndex = Math.min(Math.max(0,Number(index) || 0),images.length - 1);
    state.lightboxTitle = String(title || 'Addon screenshots');
    updateGalleryLightbox();
    $('galleryLightbox').hidden = false;
    $('galleryLightbox').setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    $('galleryLightboxClose').focus();
  }

  function updateGalleryLightbox() {
    const total = state.lightboxImages.length;
    if (!total) return;
    const image = $('galleryLightboxImage');
    image.classList.add('is-changing');
    image.src = state.lightboxImages[state.lightboxIndex];
    image.alt = state.lightboxTitle + ' screenshot ' + (state.lightboxIndex + 1);
    $('galleryLightboxCaption').textContent = state.lightboxTitle;
    $('galleryLightboxCounter').textContent = (state.lightboxIndex + 1) + ' / ' + total;
    $('galleryLightboxPrev').disabled = total < 2;
    $('galleryLightboxNext').disabled = total < 2;
    requestAnimationFrame(() => image.classList.remove('is-changing'));
  }

  function moveGalleryLightbox(step) {
    const total = state.lightboxImages.length;
    if (total < 2) return;
    state.lightboxIndex = (state.lightboxIndex + step + total) % total;
    updateGalleryLightbox();
  }

  function closeGalleryLightbox() {
    const viewer = $('galleryLightbox');
    if (viewer.hidden) return;
    viewer.hidden = true;
    viewer.setAttribute('aria-hidden','true');
    $('galleryLightboxImage').removeAttribute('src');
    state.lightboxImages = [];
    state.lightboxIndex = 0;
    if (!document.querySelector('.modal-backdrop:not([hidden])') && $('downloadProgressPanel').hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  function renderDetail(addon) {
    if (!addon) return;
    const cover = publicCover(addon.cover_path);
    const galleryPaths = Array.isArray(addon.gallery_paths) ? addon.gallery_paths.filter(path => typeof path === 'string' && path) : [];
    const galleryMarkup = galleryPaths.length
      ? '<section class="detail-gallery"><div class="detail-gallery-head"><h2>' + escapeHTML(t('galleryTitle')) + '</h2><span>' +
        galleryPaths.length + ' ' + escapeHTML(t('galleryPhotos')) + '</span></div><div class="detail-gallery-grid">' +
        galleryPaths.map((path,index) => {
          const imageUrl = publicCover(path);
          return '<button class="detail-gallery-item" type="button" data-gallery-index="' + index + '" aria-label="' +
            escapeHTML(t('view') + ' ' + t('galleryTitle') + ' ' + (index + 1)) + '"><img src="' +
            escapeHTML(imageUrl) + '" alt="' + escapeHTML(addon.title + ' screenshot ' + (index + 1)) + '" loading="lazy" decoding="async"></button>';
        }).join('') + '</div></section>'
      : '';
    const canEdit = isOwner() || (canUploadAddons() && addon.creator_id === state.user?.id);
    const version = (addon.minecraft_versions || []).join(', ') || '—';
    const life = addon.lifetime_access_enabled && Number(addon.lifetime_price_mmk) > 0;
    let panelActions = '';
    if (canEdit) panelActions += '<button class="outline-btn full-width" id="editAddonButton" type="button">' + escapeHTML(t('edit')) + '</button>';
    if (isOwner()) panelActions += '<button class="owner-action full-width" id="deleteAddonButton" type="button">' + escapeHTML(t('delete')) + '</button>';
    const detail = $('detailContent');
    detail.innerHTML =
      '<div class="detail-layout"><div>' + (cover
        ? '<img class="detail-image" src="' + escapeHTML(cover) + '" alt="' + escapeHTML(addon.title) + '" loading="eager" decoding="async" fetchpriority="high">'
        : '<div class="detail-image cover-fallback">▧</div>') +
      '<div class="detail-copy"><span class="category-tag">' + escapeHTML(addon.category) + '</span><h1>' + escapeHTML(addon.title) + '</h1>' +
      '<p>' + escapeHTML(addon.description || addon.short_description || t('noDetails')) + '</p></div>' + galleryMarkup +
      '<div class="detail-section"><h3>' + escapeHTML(t('install')) + '</h3><p>' + escapeHTML(addon.instructions || t('noDetails')) + '</p></div></div>' +
      '<aside class="detail-panel"><div class="card-meta"><span>' + escapeHTML(t('version')) + '</span><strong>' + escapeHTML(addon.latest_version || '1.0.0') + '</strong></div>' +
      '<div class="card-meta"><span>Minecraft</span><strong>' + escapeHTML(version) + '</strong></div>' +
      '<div class="card-meta"><span>' + escapeHTML(t('file')) + '</span><strong>' + escapeHTML(addon.file_name || '—') + '</strong></div>' +
      '<div class="card-meta"><span>' + escapeHTML(t('size')) + '</span><strong>' + escapeHTML(formatBytes(addon.file_size)) + '</strong></div>' +
      '<div class="card-meta"><span>' + escapeHTML(t('creator')) + '</span><button class="creator-inline-link" type="button" data-creator-profile="' + escapeHTML(addon.creator_id || '') + '">' + escapeHTML(addon.creator_name || '—') + '</button></div>' +
      '<div class="detail-metrics"><div><strong id="detailViewCount">' + Number(addon.view_count || 0).toLocaleString() + '</strong><small>◉ ' + escapeHTML(t('views')) + '</small></div><div><strong>' + Number(addon.download_count || 0).toLocaleString() + '</strong><small>↓ ' + escapeHTML(t('downloads')) + '</small></div></div>' +
      '<button class="primary-btn" id="downloadAddonButton" type="button">' + escapeHTML(t('download')) + ' ↓</button>' +
      (life ? '<button class="outline-btn full-width" id="buyLifetimeButton" type="button">' + escapeHTML(t('buyLifetime')) + ' · ' + Number(addon.lifetime_price_mmk).toLocaleString() + ' MMK</button>' : '') +
      panelActions + '<small>' + escapeHTML(t('downloadLimit')) + '</small></aside></div>';
    bindCoverFallback(detail.querySelector('img.detail-image'));
    detail.querySelectorAll('.detail-gallery img').forEach(bindCoverFallback);
    detail.querySelectorAll('[data-gallery-index]').forEach(button => button.addEventListener('click',() => {
      openGalleryLightbox(galleryPaths,Number(button.dataset.galleryIndex),addon.title);
    }));
    $('downloadAddonButton').addEventListener('click',downloadSelectedAddon);
    $('editAddonButton')?.addEventListener('click',() => openUploadModal(addon));
    $('deleteAddonButton')?.addEventListener('click',deleteSelectedAddon);
    $('buyLifetimeButton')?.addEventListener('click',openLifetimeModal);
    detail.querySelector('[data-creator-profile]')?.addEventListener('click',event => openCreatorProfile(event.currentTarget.dataset.creatorProfile));
    detail.insertAdjacentHTML('beforeend',
      '<section class="detail-social"><div class="detail-social-head"><div><span class="hub-kicker">' + escapeHTML(ft('reviews')) + '</span><h2>' + escapeHTML(ft('reviews')) + '</h2><span id="addonReviewSummary" class="addon-review-summary">★ — · 0</span></div>' +
      '<div class="detail-social-actions"><button class="outline-btn" id="favoriteAddonButton" type="button">' + escapeHTML(ft('favorite')) + '</button>' +
      '<button class="outline-btn" id="followAddonButton" type="button">' + escapeHTML(ft('followAddon')) + '</button>' +
      '<button class="outline-btn" id="addCollectionAddonButton" type="button">' + escapeHTML(ft('addToCollection')) + '</button>' +
      '<button class="text-btn" id="reportAddonButton" type="button">' + escapeHTML(ft('report')) + '</button></div></div>' +
      '<div id="addonReviewPanel"><p class="hub-loading">' + escapeHTML(t('loading')) + '</p></div></section>');
    $('favoriteAddonButton').addEventListener('click',() => toggleAddonFavorite(addon.id));
    $('followAddonButton').addEventListener('click',() => toggleAddonFollow(addon.id));
    $('addCollectionAddonButton').addEventListener('click',() => openCommunityHub('saved',null,addon.id));
    $('reportAddonButton').addEventListener('click',() => openAddonReport(addon.id));
    void loadAddonSocial(addon.id);
  }

  function parseDriveId(value) {
    const raw = String(value || '').trim();
    if (/^[A-Za-z0-9_-]{10,}$/.test(raw)) return raw;
    try {
      const url = new URL(raw);
      if (!['drive.google.com','docs.google.com'].includes(url.hostname)) return '';
      const match = url.pathname.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
      const id = match?.[1] || url.searchParams.get('id') || '';
      return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }

  function setDownloadProgress({fileName='',downloaded=0,total=0,speed=0,status='',error='',finished=false}={}) {
    const panel = $('downloadProgressPanel');
    if (!panel) return;
    panel.hidden = false;
    panel.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    $('downloadProgressFilename').textContent = fileName;
    $('downloadProgressStatus').textContent = status;
    $('downloadProgressError').textContent = error;
    $('downloadProgressError').hidden = !error;
    const percent = total > 0 ? Math.min(100,Math.max(0,(downloaded / total) * 100)) : 0;
    $('downloadProgressPercent').textContent = percent.toFixed(percent < 10 && percent > 0 ? 1 : 0) + '%';
    $('downloadProgressFill').style.width = percent + '%';
    $('downloadProgressTrack').setAttribute('aria-valuenow',String(Math.round(percent)));
    $('downloadProgressSize').textContent = formatBytes(downloaded) + ' / ' + formatBytes(total);
    $('downloadProgressSpeed').textContent = speed > 0 ? formatBytes(speed) + '/s' : '—';
    const cancelButton = $('cancelAddonDownloadButton');
    cancelButton.textContent = finished ? t('downloadCloseLabel') : t('downloadCancelLabel');
    cancelButton.disabled = false;
    cancelButton.dataset.finished = finished ? '1' : '0';
  }

  function closeDownloadProgress() {
    $('downloadProgressPanel').hidden = true;
    $('downloadProgressPanel').setAttribute('aria-hidden','true');
    if (!document.querySelector('.modal-backdrop:not([hidden])') && $('galleryLightbox').hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  async function ensureLargeDownloadWorker() {
    if (!window.isSecureContext || !('serviceWorker' in navigator) || !window.streamSaver?.createWriteStream) {
      throw new Error(t('largeDownloadBrowser'));
    }
    const registration = await navigator.serviceWorker.register('/download-worker/sw.js', {
      scope:'/download-worker/'
    });
    if (registration.active) return registration;

    const worker = registration.installing || registration.waiting;
    if (!worker) throw new Error('Large-file download service could not start. Refresh the page and retry.');

    await new Promise((resolve,reject) => {
      const timer = window.setTimeout(() => {
        worker.removeEventListener('statechange',onStateChange);
        reject(new Error('Large-file download service timed out. Refresh the page and retry.'));
      },20000);
      const onStateChange = () => {
        if (worker.state === 'activated') {
          window.clearTimeout(timer);
          worker.removeEventListener('statechange',onStateChange);
          resolve();
        } else if (worker.state === 'redundant') {
          window.clearTimeout(timer);
          worker.removeEventListener('statechange',onStateChange);
          reject(new Error('Large-file download service could not activate. Refresh the page and retry.'));
        }
      };
      worker.addEventListener('statechange',onStateChange);
      onStateChange();
    });
    return registration;
  }

  async function downloadSelectedAddon() {
    const addon = state.selectedAddon;
    if (!addon) return;
    if (!state.user) { setAuthMode('signin'); openModal('authModal'); setMessage('authMessage',t('signInToDownload')); return; }
    if (state.downloadAbortController) return;

    const button = $('downloadAddonButton');
    const expectedSize = Math.max(0,Number(addon.file_size || 0));
    const streamDownloadThreshold = 64 * 1024 * 1024;
    const prefersFilePicker = expectedSize >= 64 * 1024 * 1024 && typeof window.showSaveFilePicker === 'function';
    button.disabled = true;
    button.textContent = t('downloadPreparing');
    let fileHandle = null;

    // Call the save picker directly from the user's click before awaiting anything else.
    if (prefersFilePicker) {
      try {
        fileHandle = await window.showSaveFilePicker({
          suggestedName:addon.file_name || 'MineCyber-addon.zip',
          types:[{description:'Minecraft addon archive',accept:{'application/octet-stream':['.mcpack','.mcaddon','.mcworld','.zip']}}]
        });
      } catch (error) {
        if (error?.name === 'AbortError') {
          button.disabled = false;
          button.textContent = t('download') + ' ↓';
          return;
        }
        notify(error?.message || t('largeDownloadBrowser'),true);
        button.disabled = false;
        button.textContent = t('download') + ' ↓';
        return;
      }
    }

    state.downloadAbortController = new AbortController();
    let activeRequestController = null;
    let downloadToken = '';
    let writable = null;
    let streamWriter = null;
    let reservedCount = 0;
    let fallbackChunks = [];
    let committedBytes = 0;
    let averageSpeed = 0;
    let speedSampleAt = performance.now();
    let speedSampleBytes = 0;
    const startedAt = performance.now();
    const config = window.MINECYBER_CONFIG;
    const endpoint = '/api/addon-download';
    const fileName = addon.file_name || 'MineCyber-addon.zip';

    setDownloadProgress({
      fileName, downloaded:0,total:expectedSize,speed:0,status:t('downloadPreparingStatus')
    });

    const createRequestController = (timeoutMs,cancellable=true) => {
      const controller = new AbortController();
      const externalSignal = cancellable ? state.downloadAbortController?.signal : null;
      const abortFromUser = () => controller.abort();
      if (externalSignal?.aborted) controller.abort();
      else externalSignal?.addEventListener('abort',abortFromUser,{once:true});
      const timer = window.setTimeout(() => controller.abort(),timeoutMs);
      activeRequestController = controller;
      return {
        controller,
        cleanup:() => {
          window.clearTimeout(timer);
          externalSignal?.removeEventListener('abort',abortFromUser);
          if (activeRequestController === controller) activeRequestController = null;
        }
      };
    };

    const fetchAction = async (body,timeoutMs=20000,cancellable=true) => {
      const request = createRequestController(timeoutMs,cancellable);
      try {
        return await fetch(endpoint,{
          method:'POST',
          headers:{
            Authorization:'Bearer ' + (await getCurrentDownloadToken()),
            'Content-Type':'application/json',
            Accept:'application/json, application/octet-stream'
          },
          credentials:'same-origin',
          cache:'no-store',
          body:JSON.stringify(body),
          signal:request.controller.signal
        });
      } catch (error) {
        if (state.downloadAbortController?.signal.aborted && cancellable) {
          const cancelled = new Error('DOWNLOAD_CANCELLED');
          cancelled.code = 'DOWNLOAD_CANCELLED';
          throw cancelled;
        }
        if (error instanceof TypeError) {
          const network = new Error('The MineCyber download connection was interrupted. Please retry.');
          network.code = 'DOWNLOAD_NETWORK_ERROR';
          throw network;
        }
        throw error;
      } finally { request.cleanup(); }
    };

    async function getCurrentDownloadToken() {
      return accessToken;
    }

    let accessToken = '';
    const parseActionError = async response => {
      const raw = await response.text();
      let payload = {};
      try { payload = raw ? JSON.parse(raw) : {}; } catch (_) {}
      return new Error(payload.error || payload.message || raw || ('Download failed (' + response.status + ')'));
    };

    const updateLiveProgress = (downloaded,total) => {
      const now = performance.now();
      const elapsed = now - speedSampleAt;
      if (elapsed >= 350) {
        const instant = Math.max(0,(downloaded - speedSampleBytes) / (elapsed / 1000));
        averageSpeed = averageSpeed > 0 ? (averageSpeed * 0.68 + instant * 0.32) : instant;
        speedSampleAt = now;
        speedSampleBytes = downloaded;
      }
      setDownloadProgress({
        fileName,downloaded,total,speed:averageSpeed,
        status:t('downloadRunningStatus')
      });
    };

    try {
      const {data,error} = await state.client.auth.getSession();
      if (error || !data.session?.access_token) throw new Error('AUTH_REQUIRED');
      accessToken = data.session.access_token;

      const startResponse = await fetchAction({action:'start',addonId:addon.id});
      if (!startResponse.ok) throw await parseActionError(startResponse);
      const startPayload = await startResponse.json();
      downloadToken = String(startPayload.downloadToken || '');
      const fileSize = Number(startPayload.fileSize || 0);
      const chunkSize = Number(startPayload.chunkSize || 0);
      reservedCount = Number(startPayload.downloadCount || 0);
      if (!downloadToken || !Number.isSafeInteger(fileSize) || fileSize <= 0 ||
          fileSize > 10 * 1024 * 1024 * 1024 ||
          !Number.isSafeInteger(chunkSize) || chunkSize < 1024 * 1024 || chunkSize > 64 * 1024 * 1024) {
        throw new Error('The download service returned invalid file information.');
      }
      if (writable === null && fileHandle) writable = await fileHandle.createWritable();
      if (!fileHandle && fileSize > streamDownloadThreshold) {
        await ensureLargeDownloadWorker();
        window.streamSaver.mitm = new URL('/download-worker/mitm.html',window.location.origin).href;
        const downloadStream = window.streamSaver.createWriteStream(
          startPayload.fileName || fileName,
          {size:fileSize}
        );
        streamWriter = downloadStream.getWriter();
      }

      setDownloadProgress({
        fileName,downloaded:0,total:fileSize,speed:0,status:t('downloadRunningStatus')
      });

      const chunks = Math.ceil(fileSize / chunkSize);
      let completedBytes = 0;

      for (let chunkIndex=0;chunkIndex<chunks;chunkIndex++) {
        const start = chunkIndex * chunkSize;
        const end = Math.min(fileSize - 1,start + chunkSize - 1);
        const expectedChunkBytes = end - start + 1;
        let chunkComplete = false;
        let lastChunkError = null;

        for (let attempt=0;attempt<3&&!chunkComplete;attempt++) {
          const request = createRequestController(140000,true);
          let reader = null;
          let chunkParts = [];
          let received = 0;
          try {
            const response = await fetch(endpoint,{
              method:'POST',
              headers:{
                Authorization:'Bearer ' + accessToken,
                'Content-Type':'application/json',
                Accept:'application/octet-stream'
              },
              credentials:'same-origin',
              cache:'no-store',
              body:JSON.stringify({action:'chunk',downloadToken,start,end}),
              signal:request.controller.signal
            });
            if (!response.ok) throw await parseActionError(response);
            if (response.status !== 206) throw new Error('The download service did not return a valid file chunk.');
            const expectedRange = 'bytes ' + start + '-' + end + '/' + fileSize;
            if (response.headers.get('content-range') !== expectedRange) {
              throw new Error('The download service returned the wrong file range.');
            }
            if (!response.body) throw new Error('The download service returned an empty response.');
            reader = response.body.getReader();

            while (true) {
              const part = await reader.read();
              if (part.done) break;
              if (!part.value?.byteLength) continue;
              received += part.value.byteLength;
              if (received > expectedChunkBytes) throw new Error('The download service returned too much data.');
              const overallBytes = completedBytes + received;
              if (writable) {
                await writable.write({
                  type:'write',
                  position:start + received - part.value.byteLength,
                  data:part.value
                });
              } else {
                chunkParts.push(part.value);
              }
              updateLiveProgress(overallBytes,fileSize);
            }

            if (received !== expectedChunkBytes) throw new Error('A file chunk was incomplete. Retrying…');
            if (!writable) {
              if (streamWriter) {
                // Commit only a verified complete chunk. If a network retry is
                // needed, no bytes from the failed attempt have entered the stream.
                for (const part of chunkParts) await streamWriter.write(part);
                chunkParts = [];
              } else {
                fallbackChunks.push(...chunkParts);
              }
            }
            completedBytes += received;
            committedBytes = completedBytes;
            chunkComplete = true;
            if (attempt > 0) console.info('MineCyber download chunk recovered after retry:',chunkIndex + 1);
          } catch (error) {
            lastChunkError = error;
            try { await reader?.cancel(); } catch (_) {}
            if (state.downloadAbortController?.signal.aborted) {
              const cancelled = new Error('DOWNLOAD_CANCELLED');
              cancelled.code = 'DOWNLOAD_CANCELLED';
              throw cancelled;
            }
            setDownloadProgress({
              fileName,downloaded:completedBytes,total:fileSize,speed:averageSpeed,
              status:t('downloadRunningStatus'),
              error:'A connection interruption occurred. Retrying this part…'
            });
            if (attempt < 2 && (
              error?.name === 'AbortError' ||
              error?.code === 'DOWNLOAD_NETWORK_ERROR' ||
              /fetch|network|incomplete|timeout|temporarily|502|503|504|interruption/i.test(error?.message || '')
            )) {
              await new Promise(resolve => window.setTimeout(resolve,800 * (attempt + 1)));
            } else {
              break;
            }
          } finally {
            request.cleanup();
          }
        }

        if (!chunkComplete) throw lastChunkError || new Error('A file chunk could not be downloaded.');
        updateLiveProgress(completedBytes,fileSize);
      }

      if (writable) {
        await writable.close();
        writable = null;
      } else if (streamWriter) {
        await streamWriter.close();
        streamWriter = null;
      } else {
        const blob = new Blob(fallbackChunks,{type:'application/octet-stream'});
        fallbackChunks = [];
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = startPayload.fileName || fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url),60000);
      }

      const used = reservedCount;
      const elapsedSeconds = Math.max(0.001,(performance.now() - startedAt) / 1000);
      averageSpeed = completedBytes / elapsedSeconds;
      setDownloadProgress({
        fileName,downloaded:fileSize,total:fileSize,speed:averageSpeed,
        status:t('downloadCompleteStatus'),finished:true
      });
      if (Number.isFinite(used) && used >= 0 && !isPremium()) notify(t('dailyDownloads') + ': ' + used + ' / 5');
      else notify(t('download') + ' ✓');
    } catch (error) {
      console.error('MineCyber v2 download failed:',error);
      if (writable) {
        try { await writable.abort(); } catch (_) {}
        writable = null;
      }
      if (streamWriter) {
        try { await streamWriter.abort(error); } catch (_) {}
        streamWriter = null;
      }
      if (downloadToken && accessToken) {
        try { await fetchAction({action:'rollback',downloadToken},20000,false); }
        catch (rollbackError) { console.warn('MineCyber download reservation rollback failed:',rollbackError); }
      }
      const cancelled = error?.code === 'DOWNLOAD_CANCELLED' || error?.message === 'DOWNLOAD_CANCELLED';
      const message = error?.message || 'Download failed.';
      setDownloadProgress({
        fileName,downloaded:committedBytes,total:expectedSize,speed:averageSpeed,
        status:cancelled ? t('downloadCancelledStatus') : t('downloadFailedStatus'),
        error:cancelled ? '' : message,finished:true
      });
      if (!cancelled) {
        if (message.includes('DAILY_LIMIT_REACHED') || message.includes('5 downloads')) notify(t('downloadLimit'),true);
        else if (message.includes('GOOGLE_DRIVE_API_DISABLED')) notify('Google Drive API is disabled. Owner must enable it.',true);
        else if (message.includes('GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE')) notify('Google Drive file is not shared with the MineCyber service account.',true);
        else notify(message,true);
      }
    } finally {
      fallbackChunks = [];
      state.downloadAbortController = null;
      button.disabled = false;
      button.textContent = t('download') + ' ↓';
    }
  }
  function uploadStorageFile(bucket,path,file) {
    return state.client.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type || undefined,cacheControl:'3600'});
  }

  async function getPaymentAccessToken() {
    const {data,error} = await state.client.auth.getSession();
    if (error) throw error;
    const token = data?.session?.access_token;
    if (!token) throw new Error('Your login session expired. Sign in again and retry.');
    return token;
  }

  async function uploadPaymentProof(path,prepared,accessToken) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = window.setTimeout(() => { timedOut = true; controller.abort(); },18000);
    try {
      const response = await fetch('/api/upload-payment-proof',{
        method:'POST',headers:{Authorization:'Bearer ' + accessToken,'Content-Type':prepared.type,'X-MineCyber-Proof-Path':path,Accept:'application/json'},
        credentials:'same-origin',cache:'no-store',body:prepared.blob,signal:controller.signal
      });
      const raw = await response.text();
      let payload = {};
      try { payload = raw ? JSON.parse(raw) : {}; } catch (_) {}
      if (!response.ok) throw new Error(payload.message || payload.error || ('Proof upload service returned HTTP ' + response.status + '.'));
      return payload;
    } catch (error) {
      if (timedOut || error?.name === 'AbortError') throw new Error('Proof upload timed out. Please retry with a smaller screenshot.');
      throw error;
    } finally { window.clearTimeout(timer); }
  }

  async function paymentProofAction(action,path,accessToken) {
    const token = accessToken || await getPaymentAccessToken();
    const controller = new AbortController();
    let timedOut = false;
    const timer = window.setTimeout(() => { timedOut = true; controller.abort(); },9000);
    try {
      const response = await fetch('/api/payment-proof',{
        method:'POST',credentials:'same-origin',cache:'no-store',
        headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({action,path}),signal:controller.signal
      });
      const raw = await response.text();
      let payload = {};
      try { payload = raw ? JSON.parse(raw) : {}; } catch (_) {}
      if (!response.ok) throw new Error(payload.message || payload.error || ('Proof service returned HTTP ' + response.status + '.'));
      return payload;
    } catch (error) {
      if (timedOut || error?.name === 'AbortError') throw new Error('The proof service did not respond in time.');
      throw error;
    } finally { window.clearTimeout(timer); }
  }

  const activePaymentProofPreviews = new Set();

  function clearPaymentProofPreviews() {
    activePaymentProofPreviews.forEach(url => URL.revokeObjectURL(url));
    activePaymentProofPreviews.clear();
  }

  async function buildPaymentProofRows(data) {
    const items = data || [];
    const pending = items.filter(item => item.status === 'pending' && item.proof_path);
    const results = new Map();
    if (pending.length) {
      const token = await getPaymentAccessToken();
      let cursor = 0;
      const worker = async () => {
        while (cursor < pending.length) {
          const item = pending[cursor++];
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(),12000);
          try {
            const response = await fetch('/api/payment-proof?path=' + encodeURIComponent(item.proof_path),{
              method:'GET',
              headers:{Authorization:'Bearer ' + token,Accept:'image/webp,image/png,image/jpeg'},
              credentials:'same-origin',cache:'no-store',signal:controller.signal
            });
            if (!response.ok) {
              let message = 'Proof image request failed with HTTP ' + response.status + '.';
              try { const payload = await response.json(); message = payload.message || message; } catch (_) {}
              const error = new Error(message);
              error.status = response.status;
              throw error;
            }
            const contentType = String(response.headers.get('content-type') || '').split(';')[0].toLowerCase();
            if (!['image/webp','image/png','image/jpeg'].includes(contentType)) throw new Error('The proof service returned an unsupported image format.');
            const blob = await response.blob();
            if (!blob.size || blob.size > 3 * 1024 * 1024) throw new Error('The payment screenshot is empty or too large.');
            const previewUrl = URL.createObjectURL(blob);
            activePaymentProofPreviews.add(previewUrl);
            results.set(item.id,{url:previewUrl,error:null});
          } catch (error) {
            results.set(item.id,{url:'',error});
          } finally {
            window.clearTimeout(timer);
          }
        }
      };
      await Promise.all(Array.from({length:Math.min(4,pending.length)},worker));
    }
    return items.map(item => {
      const result = results.get(item.id);
      return {
        item,
        url:result?.url || '',
        proofMissing:item.status === 'pending' && (!item.proof_path || result?.error?.status === 404),
        proofLoadFailed:item.status === 'pending' && !!item.proof_path && !!result?.error && result.error.status !== 404
      };
    });
  }

  async function prepareCoverImage(file,maxDimension = 1440,maxOutputBytes = 3 * 1024 * 1024) {
    let source, width, height, closeSource = () => {};
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        source = bitmap;
        width = bitmap.width;
        height = bitmap.height;
        closeSource = () => bitmap.close();
      } catch (_) {}
    }
    if (!source) {
      const objectUrl = URL.createObjectURL(file);
      try {
        const image = await new Promise((resolve,reject) => {
          const element = new Image();
          element.onload = () => resolve(element);
          element.onerror = () => reject(new Error('The selected cover image could not be opened.'));
          element.src = objectUrl;
        });
        source = image;
        width = image.naturalWidth;
        height = image.naturalHeight;
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    }
    try {
      if (!width || !height) throw new Error('The selected cover image is invalid.');
      const scale = Math.min(1,maxDimension / width,maxDimension / height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(width * scale));
      canvas.height = Math.max(1,Math.round(height * scale));
      const context = canvas.getContext('2d',{alpha:false});
      if (!context) throw new Error('Your browser could not prepare the cover image.');
      context.fillStyle = '#ffffff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(source,0,0,canvas.width,canvas.height);

      let blob = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',0.82));
      if (!blob || !['image/webp','image/jpeg'].includes(blob.type)) {
        blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',0.82));
      }
      if (!blob) throw new Error('Your browser could not compress the cover image.');
      if (blob.size > maxOutputBytes * 0.88) {
        blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',0.68));
      }
      if (!blob || blob.size > maxOutputBytes) {
        throw new Error('The compressed cover is still too large. Choose a smaller image.');
      }
      return {blob,type:blob.type || 'image/jpeg',extension:blob.type === 'image/webp' ? 'webp' : 'jpg'};
    } finally {
      closeSource();
    }
  }

  async function uploadCoverImage(path,prepared,accessToken) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    },18000);
    try {
      const response = await fetch('/api/upload-cover',{
        method:'POST',
        headers:{
          Authorization:'Bearer ' + accessToken,
          'Content-Type':prepared.type,
          'X-MineCyber-Cover-Path':path,
          Accept:'application/json'
        },
        credentials:'same-origin',
        cache:'no-store',
        body:prepared.blob,
        signal:controller.signal
      });
      const responseText = await response.text();
      let payload = {};
      try { payload = responseText ? JSON.parse(responseText) : {}; } catch (_) {}
      if (!response.ok) {
        throw new Error(payload.message || payload.msg || payload.error || ('Cover upload service returned HTTP ' + response.status + '.'));
      }
      return payload;
    } catch (error) {
      if (timedOut || error?.name === 'AbortError') {
        const timeoutError = new Error('Cover upload timed out. Please retry with a smaller image.');
        timeoutError.name = 'TimeoutError';
        throw timeoutError;
      }
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function resetGalleryEditor() {
    state.galleryPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    state.galleryPreviewUrls = [];
    state.galleryFiles = [];
    state.galleryRemovedPaths = new Set();
    if ($('galleryPreview')) $('galleryPreview').innerHTML = '';
    if ($('galleryCount')) $('galleryCount').textContent = t('galleryCount').replace('{count}','0');
    if ($('addonGallery')) $('addonGallery').value = '';
  }

  function renderGalleryUploadPreview() {
    const host = $('galleryPreview');
    if (!host) return;
    state.galleryPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    state.galleryPreviewUrls = [];
    const existing = (state.editingAddon?.gallery_paths || []).filter(path => !state.galleryRemovedPaths.has(path));
    const preview = [];
    existing.forEach(path => {
      preview.push('<div class="gallery-upload-thumb"><img src="' + escapeHTML(publicCover(path)) + '" alt=""><button type="button" data-gallery-remove-existing="' +
        escapeHTML(path) + '" aria-label="' + escapeHTML(t('galleryRemove')) + '">×</button><small>' + escapeHTML(t('gallerySaved')) + '</small></div>');
    });
    state.galleryFiles.forEach((file,index) => {
      const url = URL.createObjectURL(file);
      state.galleryPreviewUrls.push(url);
      preview.push('<div class="gallery-upload-thumb"><img src="' + escapeHTML(url) + '" alt=""><button type="button" data-gallery-remove-selected="' +
        index + '" aria-label="' + escapeHTML(t('galleryRemove')) + '">×</button><small>' + escapeHTML(t('galleryNew')) + '</small></div>');
    });
    host.innerHTML = preview.length ? preview.join('') : '<p class="gallery-upload-empty">' + escapeHTML(t('galleryEmpty')) + '</p>';
    $('galleryCount').textContent = t('galleryCount').replace('{count}',String(existing.length + state.galleryFiles.length));
  }

  async function deleteAddonImages(paths,accessToken) {
    const uniquePaths = [...new Set((paths || []).filter(path => typeof path === 'string' && path))];
    if (!uniquePaths.length) return;
    const token = accessToken || (await state.client.auth.getSession()).data?.session?.access_token;
    if (!token) throw new Error('Your login session expired. Sign in again to manage addon images.');
    const controller = new AbortController();
    let timedOut = false;
    const timer = window.setTimeout(() => { timedOut = true; controller.abort(); },9000);
    try {
      const response = await fetch('/api/delete-addon-images',{
        method:'POST',credentials:'same-origin',cache:'no-store',
        headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({paths:uniquePaths}),signal:controller.signal
      });
      const raw = await response.text();
      let payload = {};
      try { payload = raw ? JSON.parse(raw) : {}; } catch (_) {}
      if (!response.ok) throw new Error(payload.message || payload.error || ('Image cleanup returned HTTP ' + response.status + '.'));
      return payload;
    } catch (error) {
      if (timedOut || error?.name === 'AbortError') throw new Error('Addon image cleanup timed out.');
      throw error;
    } finally { window.clearTimeout(timer); }
  }

  async function openUploadModal(addon = null) {
    if (!canUploadAddons()) { notify(t('uploadOnly'),true); return; }
    if (addon && !isOwner() && addon.creator_id !== state.user?.id) { notify('You can only edit your own addons.',true); return; }
    resetGalleryEditor();
    state.editingAddon = addon;
    $('uploadForm').reset();
    $('addonTitle').value = addon?.title || '';
    $('addonCategory').value = addon?.category || 'Mods';
    $('addonVersion').value = (addon?.minecraft_versions || []).join(', ') || '1.21.x';
    $('addonReleaseVersion').value = addon?.latest_version || '1.0.0';
    $('addonDriveFileName').value = addon?.file_name || '';
    $('addonFileSize').value = addon?.file_size ? String((Number(addon.file_size) / 1048576).toFixed(2)) : '0';
    $('addonDriveFile').value = '';
    state.driveUploadResult = null;
    $('addonDriveUpload').value = '';
    $('driveUploadProgressWrap').hidden = true;
    $('driveUploadProgressFill').style.width = '0%';
    $('driveUploadPercent').textContent = '0%';
    $('driveUploadStatus').textContent = '';
    $('addonShort').value = addon?.short_description || '';
    $('addonDescription').value = addon?.description || '';
    $('addonInstructions').value = addon?.instructions || '';
    $('addonPremiumOnly').checked = !!addon?.is_premium;
    $('addonLifetimeSettings').hidden = !isOwner();
    $('addonLifetimeEnabled').checked = !!addon?.lifetime_access_enabled;
    $('addonLifetimePrice').value = addon?.lifetime_price_mmk ? String(addon.lifetime_price_mmk) : '';
    $('addonLifetimePriceField').hidden = !addon?.lifetime_access_enabled;
    $('addonPremiumOnly').disabled = !!addon?.lifetime_access_enabled;
    $('addonCover').required = !addon;
    $('addonDriveFile').required = false;
    $('publishAddonButton').textContent = addon ? t('saveChanges') : t('publishAddon');
    if (addon?.cover_path) {
      $('coverPreviewImage').src = publicCover(addon.cover_path);
      $('coverPreview').hidden = false;
    } else { $('coverPreview').hidden = true; $('coverPreviewImage').removeAttribute('src'); }
    renderGalleryUploadPreview();
    setMessage('uploadMessage',t('uploadFormHelp'));
    openModal('uploadModal');
  }

  async function saveAddon(event) {
    event.preventDefault();
    if (state.uploading) return;
    if (state.driveUploading) { setMessage('uploadMessage',t('driveUploading'),true); return; }
    if (!canUploadAddons() || !state.user) { setMessage('uploadMessage',t('uploadOnly'),true); return; }

    const button = $('publishAddonButton');
    const editing = state.editingAddon;
    if (editing && !isOwner() && editing.creator_id !== state.user.id) { setMessage('uploadMessage','You can only edit your own addons.',true); return; }
    let uploadedCover = '';
    let uploadedImagePaths = [];
    let accessToken = '';
    let saveRequestStarted = false;
    let removedGalleryPaths = [];
    let currentStep = t('saveAddonStep');
    let versionWarning = '';
    state.uploading = true;
    button.disabled = true;

    const showStep = (message) => {
      currentStep = message;
      button.textContent = message;
      setMessage('uploadMessage',message);
    };

    try {
      const title = $('addonTitle').value.trim();
      const driveInput = $('addonDriveFile').value.trim();
      const driveId = driveInput ? parseDriveId(driveInput) : (state.driveUploadResult?.id || editing?.drive_file_id || '');
      const fileName = $('addonDriveFileName').value.trim() || editing?.file_name || '';
      const sizeMb = Number($('addonFileSize').value || 0);
      const sizeBytes = Math.round(sizeMb * 1048576);
      const coverFile = $('addonCover').files?.[0];
      const galleryFiles = state.galleryFiles.slice();
      const existingGalleryPaths = (editing?.gallery_paths || []).filter(path => !state.galleryRemovedPaths.has(path));
      removedGalleryPaths = (editing?.gallery_paths || []).filter(path => state.galleryRemovedPaths.has(path));
      if (existingGalleryPaths.length + galleryFiles.length > 8) throw new Error(t('galleryLimitError'));
      if (galleryFiles.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
        throw new Error(t('galleryFileError'));
      }

      if (!driveId) throw new Error(t('driveIdError'));
      if (!/\.(mcaddon|mceditoraddon|mcpack|mcworld|mctemplate|mcproject|mcstructure|mcfunction|mcmeta|mcshortcut|zip)$/i.test(fileName)) throw new Error(t('fileExtError'));
      if (!Number.isFinite(sizeMb) || sizeMb < 0 || sizeMb > 10240) throw new Error(t('fileSizeLimitError'));
      if (!editing && !coverFile) throw new Error(t('coverRequired'));
      if (coverFile && coverFile.size > 5 * 1024 * 1024) throw new Error('Cover image must be 5 MB or smaller.');

      const {data:sessionData,error:sessionError} = await state.client.auth.getSession();
      if (sessionError) throw sessionError;
      accessToken = sessionData?.session?.access_token;
      if (!accessToken) throw new Error('Your login session expired. Sign in again and retry.');

      const stamp = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
      let coverPath = editing?.cover_path || '';
      if (coverFile) {
        showStep(t('uploadCoverStep'));
        const preparedCover = await prepareCoverImage(coverFile);
        const safeBaseName = coverFile.name.replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9._-]/g,'-').slice(0,80) || 'cover';
        uploadedCover = state.user.id + '/' + stamp + '-' + safeBaseName + '.' + preparedCover.extension;
        await uploadCoverImage(uploadedCover,preparedCover,accessToken);
        uploadedImagePaths.push(uploadedCover);
        coverPath = uploadedCover;
      }

      const uploadedGalleryPaths = new Array(galleryFiles.length);
      if (galleryFiles.length) {
        let nextIndex = 0;
        let uploadedCount = 0;
        let galleryUploadError = null;
        showStep(t('galleryUploadStep') + ' (0/' + galleryFiles.length + ')');
        const worker = async () => {
          while (!galleryUploadError && nextIndex < galleryFiles.length) {
            const index = nextIndex++;
            try {
              const prepared = await prepareCoverImage(galleryFiles[index],1600,2 * 1024 * 1024);
              const galleryPath = state.user.id + '/' + stamp + '-gallery-' + (index + 1) + '-' + crypto.randomUUID() + '.' + prepared.extension;
              await uploadCoverImage(galleryPath,prepared,accessToken);
              uploadedGalleryPaths[index] = galleryPath;
              uploadedImagePaths.push(galleryPath);
              uploadedCount += 1;
              showStep(t('galleryUploadStep') + ' (' + uploadedCount + '/' + galleryFiles.length + ')');
            } catch (error) {
              galleryUploadError = error;
            }
          }
        };
        await Promise.all(Array.from({length:Math.min(2,galleryFiles.length)},worker));
        if (galleryUploadError) throw galleryUploadError;
      }

      const galleryPaths = [...existingGalleryPaths,...uploadedGalleryPaths.filter(Boolean)];
      const drivePath = 'drive:' + driveId;
      const lifetimeEnabled = isOwner() ? $('addonLifetimeEnabled').checked : !!editing?.lifetime_access_enabled;
      const lifetimePrice = Number($('addonLifetimePrice').value);
      if (isOwner() && lifetimeEnabled && (!Number.isSafeInteger(lifetimePrice) || lifetimePrice <= 0)) {
        throw new Error('Enter a whole-number lifetime price greater than 0 MMK.');
      }
      const premiumOnly = lifetimeEnabled ? false : $('addonPremiumOnly').checked;
      const record = {
        title, slug:editing?.slug || (slugify(title) + '-' + stamp.replace(/-/g,'').slice(-10)),
        short_description:$('addonShort').value.trim(),
        description:$('addonDescription').value.trim(),
        category:$('addonCategory').value,
        minecraft_versions:$('addonVersion').value.split(',').map(value => value.trim()).filter(Boolean),
        cover_path:coverPath, gallery_paths:galleryPaths, file_path:drivePath, drive_file_id:driveId, file_name:fileName,
        file_size:sizeBytes, instructions:$('addonInstructions').value.trim(),
        is_premium:premiumOnly, latest_version:editing?.latest_version || $('addonReleaseVersion').value.trim() || '1.0.0',
        creator_id:editing?.creator_id || state.user.id,
        creator_name:editing?.creator_name || state.profile?.username || state.user.email.split('@')[0],
        status:'published', updated_at:new Date().toISOString()
      };
      if (isOwner()) {
        record.lifetime_access_enabled = lifetimeEnabled;
        record.lifetime_price_mmk = lifetimeEnabled ? lifetimePrice : null;
      }

      showStep(t('saveAddonStep'));
      const requestBody = editing
        ? {action:'update',id:editing.id,record}
        : {action:'create',record};
      const requestController = new AbortController();
      let requestTimedOut = false;
      const requestTimer = window.setTimeout(() => {
        requestTimedOut = true;
        requestController.abort();
      },9500);

      let response;
      let payload;
      saveRequestStarted = true;
      try {
        response = await fetch('/api/addons',{
          method:editing ? 'PATCH' : 'POST',
          headers:{
            'Content-Type':'application/json',
            Accept:'application/json',
            Authorization:'Bearer ' + accessToken
          },
          cache:'no-store',
          credentials:'same-origin',
          body:JSON.stringify(requestBody),
          signal:requestController.signal
        });
        const responseText = await response.text();
        try { payload = responseText ? JSON.parse(responseText) : {}; }
        catch (_) { throw new Error('The save service returned an unreadable response. Please retry.'); }
      } catch (error) {
        if (requestTimedOut || error?.name === 'AbortError') {
          const timeoutError = new Error('The save request timed out. The server may still have saved the addon; refresh the library before submitting it again.');
          timeoutError.name = 'TimeoutError';
          throw timeoutError;
        }
        throw error;
      } finally {
        window.clearTimeout(requestTimer);
      }

      if (!response.ok) {
        throw new Error(payload?.message || payload?.error?.message || payload?.error || ('Save service returned HTTP ' + response.status + '.'));
      }
      const savedAddon = payload?.addon;
      if (!savedAddon?.id) throw new Error('The save service did not confirm the addon record.');
      versionWarning = payload?.versionWarning || '';
      if (removedGalleryPaths.length) {
        try {
          await deleteAddonImages(removedGalleryPaths,accessToken);
        } catch (cleanupError) {
          console.warn('MineCyber saved the addon, but could not delete removed gallery files:',cleanupError);
          versionWarning = [versionWarning,t('galleryCleanupWarning')].filter(Boolean).join(' ');
        }
      }

      // The API returns the confirmed database row, so no follow-up full-library
      // request is needed before the newly saved item appears on the page.
      state.addons = [savedAddon,...state.addons.filter(item => item.id !== savedAddon.id)]
        .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
      state.addonsLoaded = true;
      $('addonCount').textContent = state.addons.length.toLocaleString();
      renderAddons();

      state.editingAddon = null;
      state.driveUploadResult = null;
      closeModal('uploadModal');
      notify(versionWarning ? t('uploadPartial') + versionWarning : t('uploadSuccess'),!!versionWarning);
      openDetail(savedAddon);
    } catch (error) {
      console.error('MineCyber v2 save failed at ' + currentStep + ':',error);
      if (!saveRequestStarted && uploadedImagePaths.length && accessToken) {
        try { await deleteAddonImages(uploadedImagePaths,accessToken); }
        catch (cleanupError) { console.warn('MineCyber could not clean up images from an unsuccessful upload:',cleanupError); }
      }
      const timedOut = error?.name === 'TimeoutError' || /timed out/i.test(error?.message || '');
      const message = timedOut
        ? 'The request timed out. Refresh the library and check whether the addon was saved before trying again.'
        : (error.message || t('uploadFailed'));

      // The server upload may have completed before a connection dropped; do not
      // start a second direct Storage request that could leave the UI hanging.
      setMessage('uploadMessage',t('uploadFailed') + message,true);
      notify(t('uploadFailed') + message,true);
    } finally {
      state.uploading = false;
      button.disabled = false;
      button.textContent = editing ? t('saveChanges') : t('publishAddon');
    }
  }

    async function deleteSelectedAddon() {
    const addon = state.selectedAddon;
    if (!addon) return;
    const allowed = isOwner();
    if (!allowed) return;
    if (!window.confirm(t('deleteConfirm'))) return;
    const {error} = await state.client.from('addons').delete().eq('id',addon.id);
    if (error) { notify(t('actionFailed') + error.message,true); return; }
    const imagePaths = [addon.cover_path,...(Array.isArray(addon.gallery_paths) ? addon.gallery_paths : [])].filter(Boolean);
    if (imagePaths.length) {
      try { await deleteAddonImages(imagePaths); }
      catch (cleanupError) { console.warn('Addon was deleted, but some images could not be removed:',cleanupError); }
    }
    notify(t('deleted'));
    state.selectedAddon = null;
    state.addons = state.addons.filter(item => item.id !== addon.id);
    $('addonCount').textContent = state.addons.length.toLocaleString();
    renderAddons();
    $('detailPage').hidden = true;
    $('homePage').hidden = false;
    history.replaceState(null,'','#home');
  }

  async function handleAuth(event) {
    event.preventDefault();
    if (!state.connected || !state.client) {
      setMessage('authMessage',t('accountUnavailable'),true);
      return;
    }

    const email = $('authEmail').value.trim().toLowerCase();
    const password = $('authPassword').value;
    const button = $('authSubmit');
    button.disabled = true;
    const previousLabel = button.textContent;
    setMessage('authMessage',state.authMode === 'signup' ? 'Creating your account…' : 'Signing in…');

    try {
      if (state.authMode === 'signup') {
        const username = $('authUsername').value.trim();
        if (password.length < 8) throw new Error('Use at least 8 characters for your password.');
        if (password !== $('authConfirmPassword').value) throw new Error('Passwords do not match.');
        if (!username) throw new Error('Please choose a username.');

        const {data,error} = await state.client.auth.signUp({
          email,
          password,
          options:{data:{username}}
        });
        if (error) throw error;

        if (data?.session?.user || data?.user && data?.session) {
          state.user = data.session.user || data.user;
          state.profile = null;
          state.profileLoading = true;
          state.profileError = '';
          renderAccount();
          closeModal('authModal');
          notify(t('signupSuccess'));
        } else {
          // Supabase returns no session when email verification is enabled.
          setAuthMode('signin');
          $('authPassword').value = '';
          setMessage('authMessage',t('signupCheckEmail'));
        }
      } else {
        const {data,error} = await state.client.auth.signInWithPassword({email,password});
        if (error) throw error;

        const signedInUser = data?.user || data?.session?.user;
        if (!signedInUser) throw new Error('Sign-in completed without an account session. Please try again.');

        // Update the UI from the returned session immediately. Do not depend
        // solely on onAuthStateChange, which may not be attached yet on slow loads.
        state.user = signedInUser;
        state.profile = null;
        state.profileLoading = true;
        state.profileError = '';
        renderAccount();
        closeModal('authModal');
        notify(t('loginSuccess'));
      }
    } catch (error) {
      console.error('MineCyber v2 auth failed:',error);
      const prefix = state.authMode === 'signup' ? t('signupFailed') : t('authFailed');
      setMessage('authMessage',prefix + (error.message || 'Please try again.'),true);
    } finally {
      button.disabled = false;
      button.textContent = $('authSubmit').textContent || previousLabel;
    }
  }

  function setAuthMode(mode) {
    state.authMode = mode === 'signup' ? 'signup' : 'signin';
    document.querySelectorAll('[data-auth-mode]').forEach(button => button.classList.toggle('active',button.dataset.authMode === state.authMode));
    $('usernameField').hidden = state.authMode !== 'signup';
    $('confirmPasswordField').hidden = state.authMode !== 'signup';
    $('authPassword').autocomplete = state.authMode === 'signup' ? 'new-password' : 'current-password';
    $('authTitle').textContent = state.authMode === 'signup' ? t('createAccount') : t('welcomeBack');
    $('authSubmit').textContent = state.authMode === 'signup' ? t('createAccount') : t('signIn');
    setMessage('authMessage','');
  }

  async function forgotPassword() {
    const email = $('authEmail').value.trim();
    if (!email) { setMessage('authMessage','Enter your email address first.',true); return; }
    const {error} = await state.client.auth.resetPasswordForEmail(email,{redirectTo:'https://minecyper-website.vercel.app/#reset-password'});
    if (error) setMessage('authMessage',error.message,true);
    else setMessage('authMessage',t('forgotSent'));
  }

  async function openPremium() {
    if (!state.user) { setAuthMode('signin'); openModal('authModal'); setMessage('authMessage',t('signInRequired')); return; }
    if (isPremium()) { setMessage('paymentMessage',t('alreadyPremium')); }
    openModal('premiumModal');
  }

  const PREMIUM_PLAN_PRICES = Object.freeze({
    1:5000, 2:10000, 3:15000, 4:20000, 5:25000, 6:30000,
    7:35000, 8:40000, 9:45000, 10:50000, 11:55000, 12:60000
  });

  function getSelectedPremiumPlan() {
    const raw = Number($('premiumMonths')?.value || 1);
    const months = Number.isInteger(raw) && Object.prototype.hasOwnProperty.call(PREMIUM_PLAN_PRICES,raw) ? raw : 1;
    return {months,amount:PREMIUM_PLAN_PRICES[months]};
  }

  function updatePremiumPlanPrice() {
    const plan = getSelectedPremiumPlan();
    $('premiumMonths').value = String(plan.months);
    $('premiumPrice').textContent = plan.amount.toLocaleString('en-US');
    $('premiumPlanLabel').textContent = plan.months + (plan.months === 1 ? ' month' : ' months');
    $('paymentPlanAmount').textContent = plan.amount.toLocaleString('en-US') + ' MMK';
  }

  async function submitPayment(event) {
    event.preventDefault();
    if (!state.user) { setMessage('paymentMessage',t('loginFirstPayment'),true); return; }
    if (!state.profile?.account_id) {
      try { await loadProfile(); } catch (_) {}
      if (!state.profile?.account_id) { setMessage('paymentMessage',t('paymentNotReady'),true); return; }
    }
    const proof = $('paymentProof').files?.[0];
    if (!proof) { setMessage('paymentMessage',t('missingProof'),true); return; }
    if (!['image/jpeg','image/png','image/webp'].includes(proof.type) || proof.size > 10 * 1024 * 1024) {
      setMessage('paymentMessage','Use a JPG, PNG or WebP image smaller than 10 MB.',true); return;
    }
    const plan = getSelectedPremiumPlan();
    const button = $('sendPaymentRequest');
    if (button.disabled) return;
    button.disabled = true;
    let path = '';
    let accessToken = '';
    try {
      accessToken = await getPaymentAccessToken();
      setMessage('paymentMessage',t('paymentUploadStep'));
      button.textContent = t('paymentUploadStep');
      const prepared = await prepareCoverImage(proof);
      path = state.user.id + '/' + Date.now() + '-' + crypto.randomUUID() + '-payment-proof.' + prepared.extension;
      await uploadPaymentProof(path,prepared,accessToken);
      setMessage('paymentMessage',t('paymentSaveStep'));
      button.textContent = t('paymentSaveStep');
      const reference = [$('paymentMethod').value,$('paymentReference').value.trim()].filter(Boolean).join(' · ');
      const requestController = new AbortController();
      let requestTimedOut = false;
      const requestTimer = window.setTimeout(() => { requestTimedOut = true; requestController.abort(); },13000);
      let result;
      try {
        result = await state.client.from('premium_payment_requests').insert({
          user_id:state.user.id,account_id:state.profile.account_id,proof_path:path,reference:reference || null,
          amount_mmk:plan.amount,months:plan.months,status:'pending'
        }).select('id,account_id,months,amount_mmk').single().abortSignal(requestController.signal);
      } finally { window.clearTimeout(requestTimer); }
      if (requestTimedOut) throw new Error('Saving the payment information timed out. Please retry.');
      if (result.error) throw result.error;
      if (!result.data?.id) throw new Error('Payment request confirmation failed.');
      void notifyOwnerPaymentRequest(result.data.id,'premium');
      $('paymentForm').reset();
      setMessage('paymentMessage',t('paymentSent'));
      notify(t('paymentSent'));
    } catch (error) {
      if (path && accessToken) {
        try { await paymentProofAction('delete',path,accessToken); }
        catch (cleanupError) { console.warn('MineCyber could not remove an unsaved payment proof:',cleanupError); }
      }
      const message = error?.message || t('accountUnavailable');
      setMessage('paymentMessage',t('paymentFailed') + message,true);
      notify(t('paymentFailed') + message,true);
    } finally {
      button.disabled = false;
      button.textContent = t('sendForReview');
    }
  }

  async function openLifetimeModal() {
    if (!state.user) { setAuthMode('signin'); openModal('authModal'); setMessage('authMessage',t('signInRequired')); return; }
    if (!state.selectedAddon?.lifetime_access_enabled) return;
    $('lifetimeTitle').textContent = t('purchased') + ' · ' + state.selectedAddon.title;
    $('lifetimePriceText').textContent = Number(state.selectedAddon.lifetime_price_mmk || 0).toLocaleString() + ' MMK';
    openModal('lifetimeModal');
  }

  async function submitLifetimePayment(event) {
    event.preventDefault();
    const addon = state.selectedAddon;
    if (!state.user || !addon) { setMessage('lifetimeMessage',t('signInRequired'),true); return; }
    if (!state.profile?.account_id) {
      try { await loadProfile(); } catch (_) {}
      if (!state.profile?.account_id) { setMessage('lifetimeMessage',t('paymentNotReady'),true); return; }
    }
    const proof = $('lifetimeProof').files?.[0];
    if (!proof) { setMessage('lifetimeMessage',t('missingProof'),true); return; }
    if (!['image/jpeg','image/png','image/webp'].includes(proof.type) || proof.size > 10 * 1024 * 1024) {
      setMessage('lifetimeMessage','Use a JPG, PNG or WebP screenshot smaller than 10 MB.',true); return;
    }
    const button = $('submitLifetime');
    if (button.disabled) return;
    button.disabled = true;
    let path = '';
    let accessToken = '';
    try {
      const duplicateController = new AbortController();
      let duplicateTimedOut = false;
      const duplicateTimer = window.setTimeout(() => { duplicateTimedOut = true; duplicateController.abort(); },10000);
      let existingResult;
      try {
        existingResult = await state.client.from('addon_purchase_requests')
          .select('id').eq('user_id',state.user.id).eq('addon_id',addon.id).eq('status','pending')
          .maybeSingle().abortSignal(duplicateController.signal);
      } finally { window.clearTimeout(duplicateTimer); }
      if (duplicateTimedOut) throw new Error('Checking your existing request timed out. Please retry.');
      if (existingResult.error) throw existingResult.error;
      if (existingResult.data) throw new Error('You already have a pending request for this addon.');
      accessToken = await getPaymentAccessToken();
      setMessage('lifetimeMessage',t('paymentUploadStep'));
      button.textContent = t('paymentUploadStep');
      const prepared = await prepareCoverImage(proof);
      path = state.user.id + '/' + Date.now() + '-' + crypto.randomUUID() + '-lifetime-proof.' + prepared.extension;
      await uploadPaymentProof(path,prepared,accessToken);
      setMessage('lifetimeMessage',t('paymentSaveStep'));
      button.textContent = t('paymentSaveStep');
      const requestController = new AbortController();
      let requestTimedOut = false;
      const requestTimer = window.setTimeout(() => { requestTimedOut = true; requestController.abort(); },13000);
      let result;
      try {
        result = await state.client.from('addon_purchase_requests').insert({
          user_id:state.user.id,addon_id:addon.id,account_id:state.profile.account_id,
          proof_path:path,reference:[$('lifetimePaymentMethod').value,$('lifetimeReference').value.trim()].filter(Boolean).join(' · ') || null,
          amount_mmk:Number(addon.lifetime_price_mmk),status:'pending'
        }).select('id').single().abortSignal(requestController.signal);
      } finally { window.clearTimeout(requestTimer); }
      if (requestTimedOut) throw new Error('Saving the lifetime purchase information timed out. Please retry.');
      if (result.error) throw result.error;
      if (!result.data?.id) throw new Error('The lifetime purchase request could not be confirmed.');
      void notifyOwnerPaymentRequest(result.data.id,'lifetime');
      setMessage('lifetimeMessage',t('paymentSent'));
      $('lifetimeForm').reset();
      notify(t('paymentSent'));
    } catch (error) {
      if (path && accessToken) {
        try { await paymentProofAction('delete',path,accessToken); }
        catch (cleanupError) { console.warn('MineCyber could not remove an unsaved lifetime proof:',cleanupError); }
      }
      const message = error?.message || t('accountUnavailable');
      setMessage('lifetimeMessage',message,true);
      notify(message,true);
    } finally {
      button.disabled = false;
      button.textContent = t('sendProof');
    }
  }

  async function openHistory() {
    if (!state.user) return;
    $('historyList').textContent = t('loading');
    openModal('historyModal');
    const {data,error} = await state.client.from('downloads')
      .select('id,downloaded_at,addons(title)').eq('user_id',state.user.id)
      .order('downloaded_at',{ascending:false}).limit(40);
    if (error) { $('historyList').textContent = error.message; return; }
    if (!data?.length) { $('historyList').textContent = t('emptyHistory'); return; }
    $('historyList').innerHTML = data.map(row =>
      '<div class="history-item"><strong>' + escapeHTML(row.addons?.title || 'Addon') + '</strong><small>' +
      escapeHTML(t('historyDate')) + ' ' + escapeHTML(formatDate(row.downloaded_at)) + '</small></div>'
    ).join('');
  }

  async function openOwnerPanel(tab = 'overview') {
    if (!isOwner()) return;
    state.ownerTab = tab;
    document.querySelectorAll('[data-owner-tab]').forEach(button => button.classList.toggle('active',button.dataset.ownerTab === tab));
    openModal('ownerModal');
    await renderOwnerPanel();
  }

  function ownerDownloadRate(views,downloads) {
    const safeViews = Math.max(0,Number(views || 0));
    const safeDownloads = Math.max(0,Number(downloads || 0));
    return safeViews > 0 ? safeDownloads / safeViews * 100 : 0;
  }

  function ownerMetricCard(label,value,note,icon) {
    const displayValue = typeof value === 'string' ? value : Number(value || 0).toLocaleString();
    return '<article class="owner-metric"><span class="owner-metric-icon">' + icon + '</span><small>' + escapeHTML(label) +
      '</small><strong>' + escapeHTML(displayValue) + '</strong>' +
      (note ? '<span class="owner-metric-note">' + escapeHTML(note) + '</span>' : '') + '</article>';
  }

  async function renderOwnerOverview(host) {
    const since = new Date();
    since.setDate(since.getDate() - 6);
    since.setHours(0,0,0,0);
    const [usersResult,paymentsResult,lifetimeResult,addonsResult,downloadsResult] = await Promise.all([
      state.client.from('profiles').select('id,role,plan,is_suspended,premium_until').limit(1000),
      state.client.from('premium_payment_requests').select('id,status').limit(1000),
      state.client.from('addon_purchase_requests').select('id,status').limit(1000),
      state.client.from('addons').select('id,title,category,status,view_count,download_count').limit(500),
      state.client.from('downloads').select('id,downloaded_at').gte('downloaded_at',since.toISOString()).order('downloaded_at',{ascending:true}).limit(1000)
    ]);
    const failed = [usersResult,paymentsResult,lifetimeResult,addonsResult,downloadsResult].find(result => result.error);
    if (failed) { host.textContent = failed.error.message; return; }

    const users = usersResult.data || [];
    const payments = paymentsResult.data || [];
    const lifetime = lifetimeResult.data || [];
    const addons = (addonsResult.data || []).filter(item => item.status === 'published');
    const recentDownloads = downloadsResult.data || [];
    const activeUsers = users.filter(user => !user.is_suspended);
    const premiumUsers = activeUsers.filter(user => user.plan === 'premium' && (!user.premium_until || new Date(user.premium_until) > new Date()));
    const pendingPayments = payments.filter(item => item.status === 'pending').length + lifetime.filter(item => item.status === 'pending').length;
    const views = addons.reduce((sum,item) => sum + Number(item.view_count || 0),0);
    const downloads = addons.reduce((sum,item) => sum + Number(item.download_count || 0),0);
    const rate = ownerDownloadRate(views,downloads);
    const buckets = [];
    for (let offset=6;offset>=0;offset--) {
      const day = new Date();
      day.setDate(day.getDate()-offset);
      const key = day.getFullYear() + '-' + String(day.getMonth()+1).padStart(2,'0') + '-' + String(day.getDate()).padStart(2,'0');
      const count = recentDownloads.filter(item => {
        const date = new Date(item.downloaded_at);
        return date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0') === key;
      }).length;
      buckets.push({label:day.toLocaleDateString(state.lang === 'my' ? 'my-MM' : 'en-US',{weekday:'short'}),count});
    }
    const maxDaily = Math.max(1,...buckets.map(item => item.count));
    const top = addons.slice().sort((a,b) => Number(b.view_count || 0)-Number(a.view_count || 0)).slice(0,4);
    host.innerHTML =
      '<div class="owner-metric-grid">' +
        ownerMetricCard(t('members'),users.length,'', '♙') +
        ownerMetricCard(t('activeAccounts'),activeUsers.length,'', '●') +
        ownerMetricCard(t('premiumMembers'),premiumUsers.length,'', '✦') +
        ownerMetricCard(t('pendingRequests'),pendingPayments,'', '◷') +
      '</div>' +
      '<div class="owner-metric-grid owner-metric-grid-secondary">' +
        ownerMetricCard(t('publishedAddons'),addons.length,'', '▧') +
        ownerMetricCard(t('uniqueViews'),views,t('performanceNote'), '◉') +
        ownerMetricCard(t('downloads'),downloads,'', '↓') +
        ownerMetricCard(t('downloadRate'),rate.toFixed(1) + '%',t('downloadsPerViewNote'), '%') +
      '</div>' +
      '<section class="owner-dashboard-card"><div class="owner-section-head"><div><h3>' + t('lastSevenDays') + '</h3><p>' + t('performanceNote') + '</p></div></div>' +
        '<div class="owner-week-chart">' + buckets.map(item =>
          '<div class="owner-week-column" title="' + item.count + ' ' + escapeHTML(t('downloadsShort')) + '">' +
            '<strong>' + item.count + '</strong><div class="owner-week-track"><span style="height:' + Math.max(5,item.count/maxDaily*100) + '%"></span></div><small>' +
            escapeHTML(item.label) + '</small></div>'
        ).join('') + '</div></section>' +
      '<section class="owner-dashboard-card"><div class="owner-section-head"><div><h3>' + t('topAddons') + '</h3><p>' + t('downloadsPerViewNote') + '</p></div>' +
        '<button type="button" class="owner-action" data-owner-go="analytics">' + t('analytics') + ' →</button></div>' +
        (top.length ? '<div class="owner-top-list">' + top.map(item => {
          const itemViews=Number(item.view_count || 0), itemDownloads=Number(item.download_count || 0), itemRate=ownerDownloadRate(itemViews,itemDownloads);
          return '<div class="owner-top-row"><div class="owner-top-title"><strong>' + escapeHTML(item.title) + '</strong><small>' +
            escapeHTML(item.category || 'Addon') + '</small></div><div class="owner-top-stats"><strong>' + itemViews.toLocaleString() + '</strong><small>' +
            escapeHTML(t('viewsShort')) + '</small></div><div class="owner-top-stats"><strong>' + itemDownloads.toLocaleString() + '</strong><small>' +
            escapeHTML(t('downloadsShort')) + '</small></div><div class="owner-rate"><strong>' + itemRate.toFixed(1) + '%</strong><span><i style="width:' +
            Math.min(100,itemRate) + '%"></i></span></div></div>';
        }).join('') + '</div>' : '<p class="owner-empty-note">' + t('noAnalytics') + '</p>') +
      '</section>';
    host.querySelectorAll('[data-owner-go]').forEach(button => button.addEventListener('click',() => {
      state.ownerTab='analytics';
      document.querySelectorAll('[data-owner-tab]').forEach(item => item.classList.toggle('active',item.dataset.ownerTab === 'analytics'));
      renderOwnerPanel();
    }));
  }

  async function renderOwnerAnalytics(host) {
    const {data,error} = await state.client.from('addons')
      .select('id,title,category,status,view_count,download_count')
      .order('view_count',{ascending:false}).limit(500);
    if (error) { host.textContent = error.message; return; }
    const addons = (data || []).filter(item => item.status === 'published');
    const totalViews = addons.reduce((sum,item) => sum + Number(item.view_count || 0),0);
    const totalDownloads = addons.reduce((sum,item) => sum + Number(item.download_count || 0),0);
    const totalRate = ownerDownloadRate(totalViews,totalDownloads);
    host.innerHTML =
      '<div class="owner-analytics-summary">' +
        '<div><small>' + t('uniqueViews') + '</small><strong>' + totalViews.toLocaleString() + '</strong></div>' +
        '<div><small>' + t('downloads') + '</small><strong>' + totalDownloads.toLocaleString() + '</strong></div>' +
        '<div><small>' + t('downloadRate') + '</small><strong>' + totalRate.toFixed(1) + '%</strong></div>' +
      '</div>' +
      '<section class="owner-dashboard-card"><div class="owner-section-head"><div><h3>' + t('addonPerformance') + '</h3><p>' + t('downloadsPerViewNote') + '</p></div></div>' +
      (addons.length ? '<div class="owner-performance-list">' + addons.map(item => {
        const views=Number(item.view_count || 0), downloads=Number(item.download_count || 0), rate=ownerDownloadRate(views,downloads);
        return '<article class="owner-performance-row"><div class="owner-performance-title"><strong>' + escapeHTML(item.title) +
          '</strong><small>' + escapeHTML(item.category || 'Addon') + '</small></div><div class="owner-performance-numbers">' +
          '<span><strong>' + views.toLocaleString() + '</strong><small>' + t('viewsShort') + '</small></span>' +
          '<span><strong>' + downloads.toLocaleString() + '</strong><small>' + t('downloadsShort') + '</small></span>' +
          '<span><strong>' + rate.toFixed(1) + '%</strong><small>' + t('rateShort') + '</small></span></div>' +
          '<div class="owner-rate-track"><i style="width:' + Math.min(100,rate) + '%"></i></div></article>';
      }).join('') + '</div>' : '<p class="owner-empty-note">' + t('noAnalytics') + '</p>') + '</section>';
  }

  async function renderOwnerActivity(host) {
    const {data,error} = await state.client.from('audit_logs')
      .select('id,action,details,created_at').order('created_at',{ascending:false}).limit(40);
    if (error) { host.textContent = error.message; return; }
    if (!data?.length) { host.innerHTML = '<p class="owner-empty-note">' + t('noActivity') + '</p>'; return; }
    host.innerHTML = '<section class="owner-dashboard-card"><div class="owner-section-head"><div><h3>' + t('recentActivity') +
      '</h3><p>' + t('activity') + '</p></div></div><div class="owner-activity-list">' + data.map(item => {
        const details = item.details && typeof item.details === 'object' ? Object.entries(item.details).map(([key,value]) => key + ': ' + String(value)).join(' · ') : '';
        return '<article class="owner-activity-row"><span class="owner-activity-dot"></span><div><strong>' + escapeHTML(String(item.action || 'Update').replace(/_/g,' ')) +
          '</strong><small>' + escapeHTML(details) + '</small><time>' + escapeHTML(formatDate(item.created_at)) + '</time></div></article>';
      }).join('') + '</div></section>';
  }


  function stopChristmasSnow() {
    if (state.snowFrame) window.cancelAnimationFrame(state.snowFrame);
    state.snowFrame = 0;
    if (state.snowResizeHandler) window.removeEventListener('resize',state.snowResizeHandler);
    state.snowResizeHandler = null;
    state.snowCanvas?.remove();
    state.snowCanvas = null;
  }

  function startChristmasSnow() {
    if (state.snowCanvas || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'christmasSnowCanvas';
    canvas.setAttribute('aria-hidden','true');
    const context = canvas.getContext('2d',{alpha:true,desynchronized:true});
    if (!context) return;
    state.snowCanvas = canvas;
    const flakes = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1,1.35);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      context.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      const lowPower = document.documentElement.classList.contains('low-performance');
      const count = width < 700 ? 18 : (lowPower ? 26 : 48);
      flakes.length = 0;
      for (let i=0;i<count;i++) {
        flakes.push({
          x:Math.random()*width, y:Math.random()*height,
          radius:Math.random()*1.8+0.65, speed:Math.random()*0.65+0.35,
          drift:Math.random()*0.45-0.225, phase:Math.random()*Math.PI*2,
          alpha:Math.random()*0.38+0.28
        });
      }
    };
    state.snowResizeHandler = resize;
    window.addEventListener('resize',resize,{passive:true});
    document.body.appendChild(canvas);
    resize();
    const draw = () => {
      if (!state.christmasThemeEnabled || !canvas.isConnected) { stopChristmasSnow(); return; }
      if (!document.hidden) {
        context.clearRect(0,0,width,height);
        for (const flake of flakes) {
          flake.phase += 0.008;
          flake.x += flake.drift + Math.sin(flake.phase)*0.18;
          flake.y += flake.speed;
          if (flake.y > height+5) { flake.y=-6; flake.x=Math.random()*width; }
          if (flake.x < -8) flake.x=width+5;
          if (flake.x > width+8) flake.x=-5;
          context.beginPath();
          context.arc(flake.x,flake.y,flake.radius,0,Math.PI*2);
          context.fillStyle = 'rgba(238,247,252,'+flake.alpha.toFixed(2)+')';
          context.fill();
        }
      }
      state.snowFrame = window.requestAnimationFrame(draw);
    };
    state.snowFrame = window.requestAnimationFrame(draw);
  }

  function applyChristmasTheme(enabled) {
    state.christmasThemeEnabled = !!enabled;
    document.body.classList.toggle('christmas-theme',state.christmasThemeEnabled);
    if (state.christmasThemeEnabled) startChristmasSnow();
    else stopChristmasSnow();
  }

  async function loadChristmasTheme() {
    if (!state.client) return;
    try {
      const {data,error} = await state.client.from('site_settings')
        .select('setting_value').eq('setting_key','christmas_theme_enabled').maybeSingle();
      if (error) throw error;
      const value = data?.setting_value;
      applyChristmasTheme(value === true || value?.enabled === true || value === 'true');
    } catch (error) {
      console.warn('MineCyber Christmas theme setting could not load:',error?.message || error);
      applyChristmasTheme(false);
    }
  }

  function parseDriveFolderId(value) {
    const raw = String(value || '').trim();
    if (/^[A-Za-z0-9_-]{10,}$/.test(raw)) return raw;
    try {
      const url = new URL(raw);
      if (url.hostname !== 'drive.google.com') return '';
      const match = url.pathname.match(/\/(?:drive\/)?folders\/([A-Za-z0-9_-]+)/);
      const id = match?.[1] || url.searchParams.get('id') || '';
      return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }

  async function driveUploadRequest(action,accessToken,{body=null,headers={},signal}={}) {
    const config = window.MINECYBER_CONFIG || {};
    const response = await fetch(config.supabaseUrl + '/functions/v1/minecyber-drive-upload?action=' + encodeURIComponent(action),{
      method:'POST',
      headers:{
        Authorization:'Bearer ' + accessToken,
        apikey:config.supabaseAnonKey,
        Accept:'application/json',
        ...(body !== null ? {'Content-Type':'application/json'} : {}),
        ...headers
      },
      body:body !== null ? JSON.stringify(body) : undefined,
      cache:'no-store',
      signal
    });
    const raw = await response.text();
    let payload = {};
    try { payload = raw ? JSON.parse(raw) : {}; } catch (_) {}
    if (!response.ok) throw new Error(payload.error || payload.message || ('Google Drive upload service returned HTTP ' + response.status + '.'));
    return payload;
  }

  function driveUploadErrorText(code) {
    const messages = {
      GOOGLE_DRIVE_NOT_CONFIGURED:'Google Drive service account is not configured on the server.',
      GOOGLE_DRIVE_UPLOAD_FOLDER_NOT_SET:'Open Owner panel → Site settings and connect a Google Drive folder first.',
      GOOGLE_DRIVE_FOLDER_PERMISSION_DENIED:'Give the MineCyber service account Editor access to the selected folder.',
      GOOGLE_DRIVE_AUTH_FAILED:'Google Drive authentication failed. Check the service account key.',
      GOOGLE_DRIVE_UPLOAD_START_FAILED:'Google Drive could not start the upload. Check folder access and try again.',
      GOOGLE_DRIVE_UPLOAD_PERMISSION_DENIED:'Google Drive denied permission to write this file.',
      UPLOAD_SESSION_EXPIRED:'The Google Drive upload session expired. Please select the file again.',
      UNSUPPORTED_ADDON_FILE_TYPE:'Choose a supported Bedrock addon archive (.mcaddon, .mcpack, .mcworld, or .zip).',
      ADDON_FILE_SIZE_INVALID:'Choose a file larger than 0 bytes and no larger than 10 GB.',
      UPLOAD_NOT_ALLOWED:'Your account does not have addon upload permission.',
      AUTH_REQUIRED:'Your login session expired. Sign in again and retry.'
    };
    return messages[code] || code || 'Unknown upload error.';
  }

  async function getCurrentAccessToken() {
    const {data,error} = await state.client.auth.getSession();
    if (error) throw error;
    const token = data?.session?.access_token;
    if (!token) throw new Error('Your login session expired. Sign in again and retry.');
    return token;
  }

  function sendDriveChunk(uploadUrl,accessToken,fileBlob,start,total,onProgress) {
    return new Promise((resolve,reject) => {
      const xhr = new XMLHttpRequest();
      const end = start + fileBlob.size - 1;
      xhr.open('POST',(window.MINECYBER_CONFIG.supabaseUrl + '/functions/v1/minecyber-drive-upload?action=chunk'),true);
      xhr.timeout = 180000;
      xhr.setRequestHeader('Authorization','Bearer ' + accessToken);
      xhr.setRequestHeader('apikey',window.MINECYBER_CONFIG.supabaseAnonKey);
      xhr.setRequestHeader('Accept','application/json');
      xhr.setRequestHeader('Content-Range','bytes ' + start + '-' + end + '/' + total);
      xhr.setRequestHeader('x-drive-upload-session',uploadUrl);
      xhr.setRequestHeader('x-upload-file-size',String(total));
      xhr.upload.onprogress = event => {
        if (event.lengthComputable && onProgress) onProgress(start + event.loaded,total);
      };
      xhr.onload = () => {
        let payload = {};
        try { payload = xhr.responseText ? JSON.parse(xhr.responseText) : {}; } catch (_) {}
        if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(payload.error || ('Upload chunk returned HTTP ' + xhr.status + '.')));
        resolve(payload);
      };
      xhr.onerror = () => reject(new Error('NETWORK_UPLOAD_INTERRUPTED'));
      xhr.ontimeout = () => reject(new Error('NETWORK_UPLOAD_INTERRUPTED'));
      xhr.onabort = () => reject(new Error('Upload cancelled.'));
      xhr.send(fileBlob);
    });
  }

  async function uploadDriveArchive(file) {
    if (!file || state.driveUploading) return;
    if (!canUploadAddons() || !state.user) { notify(t('uploadOnly'),true); return; }
    const allowed = /\.(mcaddon|mceditoraddon|mcpack|mcworld|mctemplate|mcproject|mcstructure|mcfunction|mcmeta|mcshortcut|zip)$/i;
    if (!allowed.test(file.name)) { notify(t('fileExtError'),true); return; }
    if (!Number.isSafeInteger(file.size) || file.size < 1 || file.size > 10 * 1024 * 1024 * 1024) {
      notify(t('fileSizeLimitError'),true); return;
    }
    const button = $('chooseAddonDriveFile');
    const input = $('addonDriveUpload');
    state.driveUploading = true;
    state.driveUploadResult = null;
    button.disabled = true;
    input.disabled = true;
    $('driveUploadProgressWrap').hidden = false;
    $('driveUploadProgressFill').style.width = '0%';
    $('driveUploadPercent').textContent = '0%';
    $('driveUploadTrack')?.setAttribute('aria-valuenow','0');
    const showProgress = (loaded,total,status) => {
      const percent = total > 0 ? Math.min(100,Math.max(0,loaded/total*100)) : 0;
      $('driveUploadProgressFill').style.width = percent.toFixed(2) + '%';
      $('driveUploadPercent').textContent = percent.toFixed(0) + '%';
      $('driveUploadProgressTrack').setAttribute('aria-valuenow',String(Math.round(percent)));
      $('driveUploadStatus').textContent = status || (t('driveUploading') + ' ' + formatBytes(loaded) + ' / ' + formatBytes(total));
    };
    try {
      $('driveUploadStatus').textContent = t('driveUploading') + ' 0%';
      const accessToken = await getCurrentAccessToken();
      const init = await driveUploadRequest('init',accessToken,{
        body:{fileName:file.name,fileSize:file.size,mimeType:file.type || 'application/octet-stream'}
      });
      const uploadUrl = String(init.uploadUrl || '');
      const chunkSize = Math.max(256 * 1024,Math.min(Number(init.chunkSize) || 16 * 1024 * 1024,16 * 1024 * 1024));
      if (!uploadUrl.startsWith('https://www.googleapis.com/upload/drive/v3/files')) throw new Error('The Drive service returned an invalid upload session.');
      let offset = 0;
      let uploadedFile = null;
      let retryCount = 0;
      while (offset < file.size && !uploadedFile) {
        const chunk = file.slice(offset,Math.min(offset + chunkSize,file.size));
        let result;
        try {
          result = await sendDriveChunk(uploadUrl,accessToken,chunk,offset,file.size,(loaded,total) => {
            showProgress(loaded,total,t('driveUploading') + ' ' + formatBytes(loaded) + ' / ' + formatBytes(total));
          });
        } catch (chunkError) {
          if (retryCount >= 2) throw chunkError;
          retryCount += 1;
          const resumed = await driveUploadRequest('resume',accessToken,{
            headers:{'x-drive-upload-session':uploadUrl,'x-upload-file-size':String(file.size)}
          });
          if (resumed.complete && resumed.file?.id) {
            uploadedFile = resumed.file;
            break;
          }
          const nextOffset = Number(resumed.nextOffset);
          if (!Number.isSafeInteger(nextOffset) || nextOffset < offset || nextOffset > file.size) throw chunkError;
          if (nextOffset === offset && retryCount >= 2) throw chunkError;
          offset = nextOffset;
          continue;
        }
        retryCount = 0;
        if (result.complete && result.file?.id) {
          uploadedFile = result.file;
          offset = file.size;
        } else {
          const nextOffset = Number(result.nextOffset);
          if (!Number.isSafeInteger(nextOffset) || nextOffset <= offset || nextOffset > file.size) {
            throw new Error('Google Drive returned an invalid upload position. Please retry.');
          }
          offset = nextOffset;
          showProgress(offset,file.size,t('driveUploading') + ' ' + formatBytes(offset) + ' / ' + formatBytes(file.size));
        }
      }
      if (!uploadedFile?.id) throw new Error('Google Drive did not confirm the uploaded file.');
      const backupUrl = uploadedFile.webViewLink || ('https://drive.google.com/file/d/' + uploadedFile.id + '/view');
      state.driveUploadResult = uploadedFile;
      $('addonDriveFile').value = backupUrl;
      $('addonDriveFile').required = false;
      $('addonDriveFileName').value = uploadedFile.name || file.name;
      $('addonFileSize').value = (Number(uploadedFile.size || file.size) / 1048576).toFixed(2);
      showProgress(file.size,file.size,t('driveUploadDone'));
      notify(t('driveUploadDone'));
    } catch (error) {
      console.error('MineCyber Google Drive upload failed:',error);
      const message = t('driveUploadFailed') + driveUploadErrorText(error?.message);
      $('driveUploadStatus').textContent = message;
      notify(message,true);
    } finally {
      state.driveUploading = false;
      button.disabled = false;
      input.disabled = false;
      input.value = '';
    }
  }

  async function renderOwnerSiteSettings(host) {
    const [christmasResult,folderResult] = await Promise.all([
      state.client.from('site_settings').select('setting_value').eq('setting_key','christmas_theme_enabled').maybeSingle(),
      state.client.from('site_settings').select('setting_value').eq('setting_key','drive_upload_folder_id').maybeSingle()
    ]);
    if (christmasResult.error) throw christmasResult.error;
    if (folderResult.error) throw folderResult.error;
    const raw = christmasResult.data?.setting_value;
    const enabled = raw === true || raw?.enabled === true || raw === 'true';
    let driveStatus = null;
    let driveError = '';
    try {
      const token = await getCurrentAccessToken();
      driveStatus = await driveUploadRequest('status',token);
    } catch (error) { driveError = driveUploadErrorText(error?.message || String(error)); }

    const folderValue = typeof folderResult.data?.setting_value === 'string' ? folderResult.data.setting_value : '';
    const serviceAccount = driveStatus?.serviceAccountEmail || '';
    const folderReady = driveStatus?.folderReady === true;
    host.innerHTML = '<div class="owner-settings-grid">' +
      '<section class="owner-settings-card"><h3>❄ ' + escapeHTML(t('christmasTheme')) + '</h3><p>' + escapeHTML(t('christmasSnowHint')) + '</p>' +
      '<div class="owner-settings-toggle"><div><strong id="christmasSettingStatus">' + escapeHTML(enabled ? t('christmasEnabled') : t('christmasDisabled')) + '</strong></div>' +
      '<button class="glass-switch" id="ownerChristmasToggle" type="button" role="switch" aria-checked="' + enabled + '" aria-label="' + escapeHTML(t('christmasTheme')) + '"><span></span></button></div></section>' +
      '<section class="owner-settings-card"><h3>☁ ' + escapeHTML(t('driveUploadSettings')) + '</h3><p>' + escapeHTML(t('driveFolderHelp')) + '</p>' +
      '<div class="owner-drive-status ' + (folderReady ? 'ready' : 'warning') + '" id="ownerDriveStatus">' +
      (driveError ? escapeHTML(t('driveFolderError') + driveError) : escapeHTML(folderReady ? t('driveFolderReady') : t('driveFolderMissing'))) +
      (serviceAccount ? '<small>' + escapeHTML(t('driveServiceAccount')) + ': <strong>' + escapeHTML(serviceAccount) + '</strong></small>' : '') +
      (driveStatus?.folderName ? '<small>Folder: ' + escapeHTML(driveStatus.folderName) + '</small>' : '') +
      '</div>' +
      '<form class="owner-drive-form" id="ownerDriveFolderForm">' +
      '<label class="field-label" for="ownerDriveFolderId">' + escapeHTML(t('driveFolderLabel')) + '</label>' +
      '<input class="field" id="ownerDriveFolderId" value="' + escapeHTML(folderValue) + '" placeholder="https://drive.google.com/drive/folders/…">' +
      '<button class="primary-btn" type="submit" id="saveDriveFolderButton">' + escapeHTML(t('driveFolderSave')) + '</button>' +
      '<small>' + escapeHTML(t('driveFolderPermission')) + '</small>' +
      '</form></section></div>';

    $('ownerChristmasToggle').addEventListener('click',async () => {
      const next = !state.christmasThemeEnabled;
      const toggle = $('ownerChristmasToggle');
      toggle.disabled = true;
      const {error} = await state.client.from('site_settings').upsert({
        setting_key:'christmas_theme_enabled',setting_value:next,is_public:true,updated_at:new Date().toISOString()
      },{onConflict:'setting_key'});
      toggle.disabled = false;
      if (error) { notify(t('actionFailed') + error.message,true); return; }
      applyChristmasTheme(next);
      toggle.setAttribute('aria-checked',String(next));
      $('christmasSettingStatus').textContent = next ? t('christmasEnabled') : t('christmasDisabled');
      notify(t('saved'));
    });

    $('ownerDriveFolderForm').addEventListener('submit',async event => {
      event.preventDefault();
      const input = $('ownerDriveFolderId');
      const folderId = parseDriveFolderId(input.value);
      if (!folderId) { notify('Paste a valid Google Drive folder URL or folder ID.',true); return; }
      const button = $('saveDriveFolderButton');
      button.disabled = true;
      button.textContent = t('loading');
      const {error} = await state.client.from('site_settings').upsert({
        setting_key:'drive_upload_folder_id',setting_value:folderId,is_public:false,updated_at:new Date().toISOString()
      },{onConflict:'setting_key'});
      if (error) {
        button.disabled = false;
        button.textContent = t('driveFolderSave');
        notify(t('actionFailed') + error.message,true);
        return;
      }
      notify(t('saved'));
      await renderOwnerSiteSettings(host);
    });
  }

  let ownerRenderSequence = 0;  let ownerRenderSequence = 0;

  async function renderOwnerPanel() {
    clearPaymentProofPreviews();
    const host = $('ownerPanelContent');
    const renderId = ++ownerRenderSequence;
    const requestedTab = state.ownerTab;
    host.textContent = t('loading');
    try {
      if (!state.client || !state.user || !isOwner()) {
        throw new Error(t('signInRequired'));
      }
      if (requestedTab === 'overview') {
        await renderOwnerOverview(host);
      } else if (requestedTab === 'analytics') {
        await renderOwnerAnalytics(host);
      } else if (requestedTab === 'activity') {
        await renderOwnerActivity(host);
      } else if (requestedTab === 'users') {
      const {data,error} = await state.client.from('profiles')
        .select('id,account_id,username,email,role,plan,premium_until,is_suspended')
        .order('created_at',{ascending:false}).limit(100);
      if (error) { host.textContent = error.message; return; }
      if (!data?.length) { host.textContent = t('noUsers'); return; }

      const renderRows = query => {
        const q = query.trim().toLocaleLowerCase();
        const users = data.filter(user => [user.username,user.email,user.account_id].some(value => String(value || '').toLocaleLowerCase().includes(q)));
        return users.map(user => {
          const premium = user.plan === 'premium' && (!user.premium_until || new Date(user.premium_until) > new Date());
          const premiumLabel = premium ? 'Premium' : 'Free';
          const accountStatus = user.is_suspended ? t('suspended') : t('activeStatus');
          const roleEditor = user.role === 'owner'
            ? '<span class="owner-protected">' + t('accountProtected') + '</span>'
            : '<select data-role-user="' + escapeHTML(user.id) + '"><option value="user" ' + (user.role === 'user' ? 'selected' : '') + '>User</option><option value="creator" ' + (user.role === 'creator' ? 'selected' : '') + '>Creator · Upload own addons</option><option value="admin" ' + (user.role === 'admin' ? 'selected' : '') + '>Admin</option></select>';
          return '<tr><td><strong>' + escapeHTML(user.username || user.email || 'Player') + '</strong><br><small>' + escapeHTML(user.email || '') +
            '</small><br><small>' + escapeHTML(user.account_id || '') + '</small></td><td><span class="owner-status-pill ' +
            (premium ? 'premium' : 'free') + '">' + premiumLabel + '</span>' + (premium && user.premium_until ? '<small class="owner-subtext">' + escapeHTML(formatDate(user.premium_until)) + '</small>' : '') +
            '<button class="owner-action" data-premium-user="' + escapeHTML(user.id) + '" data-active="' + premium + '">' +
            (premium ? t('removePremium') : t('addMonth')) + '</button></td><td>' + roleEditor + '</td><td><span class="owner-status-pill ' +
            (user.is_suspended ? 'suspended' : 'active') + '">' + escapeHTML(accountStatus) + '</span>' +
            (user.role === 'owner' ? '' : '<button class="owner-action" data-suspend-user="' + escapeHTML(user.id) + '" data-suspended="' + !!user.is_suspended + '">' +
              (user.is_suspended ? t('restore') : t('suspend')) + '</button>') + '</td></tr>';
        }).join('');
      };
      host.innerHTML = '<div class="owner-user-tools"><input class="owner-user-search" id="ownerUserSearch" type="search" placeholder="' + escapeHTML(t('searchUsers')) +
        '" aria-label="' + escapeHTML(t('searchUsers')) + '"><span>' + data.length.toLocaleString() + ' ' + t('members') + '</span></div>' +
        '<div class="owner-table-wrap"><table class="owner-table"><thead><tr><th>' + t('account') + '</th><th>' + t('plan') + '</th><th>' +
        t('role') + '</th><th>' + t('access') + '</th></tr></thead><tbody id="ownerUsersRows">' + renderRows('') + '</tbody></table></div>' +
        '<p class="owner-empty-note" id="ownerUsersEmpty" hidden>' + t('noUsers') + '</p>';
      $('ownerUserSearch').addEventListener('input',event => {
        const rows = $('ownerUsersRows');
        rows.innerHTML = renderRows(event.target.value);
        $('ownerUsersEmpty').hidden = rows.children.length > 0;
        wireUserActions();
      });
      const wireUserActions = () => {
        host.querySelectorAll('[data-role-user]').forEach(select => select.addEventListener('change',async () => {
          const {error} = await state.client.rpc('set_user_role',{p_user_id:select.dataset.roleUser,p_role:select.value});
          if (error) notify(t('actionFailed') + error.message,true);
          else { notify(t('userUpdated')); await renderOwnerPanel(); }
        }));
        host.querySelectorAll('[data-suspend-user]').forEach(button => button.addEventListener('click',async () => {
          const suspend = button.dataset.suspended !== 'true';
          if (!window.confirm(suspend ? t('confirmSuspend') : t('restore'))) return;
          const {error} = await state.client.rpc('set_user_suspension',{p_user_id:button.dataset.suspendUser,p_suspended:suspend});
          if (error) notify(t('actionFailed') + error.message,true); else await renderOwnerPanel();
        }));
        host.querySelectorAll('[data-premium-user]').forEach(button => button.addEventListener('click',async () => {
          const active = button.dataset.active !== 'true';
          const {error} = await state.client.rpc('set_user_premium',{p_user_id:button.dataset.premiumUser,p_active:active});
          if (error) notify(t('actionFailed') + error.message,true); else await renderOwnerPanel();
        }));
      };
      wireUserActions();
    } else if (requestedTab === 'payments') {
      const {data,error} = await state.client.from('premium_payment_requests')
        .select('id,user_id,account_id,proof_path,reference,amount_mmk,months,status,created_at,profiles!premium_payment_requests_user_id_fkey(username,email)')
        .order('created_at',{ascending:false}).limit(100);
      if (error) { host.textContent = error.message; return; }
      const rows = await buildPaymentProofRows(data || []);
      const cardMarkup = (filter='pending') => {
        const visible = rows.filter(({item}) => filter === 'all' || item.status === filter);
        if (!visible.length) return '<p class="owner-empty-note">' + t('noPendingPayments') + '</p>';
        return visible.map(({item,url,proofLoadFailed}) => '<article class="request-card"><div class="request-card-head"><strong>' +
          escapeHTML(item.account_id || '—') + '</strong><strong>' + Number(item.amount_mmk || 5000).toLocaleString() + ' MMK</strong></div><p>' +
          escapeHTML(item.profiles?.username || item.profiles?.email || 'User') + ' · ' + escapeHTML(formatDate(item.created_at)) + '</p><p>' +
          escapeHTML(Number(item.months || 1) + ' month(s) · ' + Number(item.amount_mmk || 5000).toLocaleString() + ' MMK') + '</p><p>' + escapeHTML(item.reference || '') + '</p>' + (url ? '<a href="' + escapeHTML(url) + '" target="_blank" rel="noopener"><img src="' + escapeHTML(url) +
          '" alt="Payment proof" loading="eager" decoding="sync"></a>' : '<p class="owner-empty-note">' + escapeHTML(item.status === 'pending' ? (proofLoadFailed ? t('proofLoadFailed') : t('proofExpired')) : t('proofDeleted')) + '</p>') + '<span class="owner-status-pill ' + escapeHTML(item.status) + '">' +
          escapeHTML(t(item.status) || item.status) + '</span>' + (item.status === 'pending' ? '<div class="request-actions"><button class="primary-btn" data-review="approve" data-id="' +
          escapeHTML(item.id) + '">' + t('approve') + '</button><button class="owner-action" data-review="reject" data-id="' + escapeHTML(item.id) +
          '">' + t('reject') + '</button></div>' : '') + '</article>').join('');
      };
      host.innerHTML = '<div class="owner-user-tools"><strong>' + t('paymentHistory') + '</strong><select id="paymentStatusFilter" aria-label="' +
        escapeHTML(t('allStatuses')) + '"><option value="pending">' + t('pending') + '</option><option value="all">' + t('allStatuses') +
        '</option><option value="approved">' + t('approved') + '</option><option value="rejected">' + t('rejected') +
        '</option></select></div><div id="paymentRequestList">' + cardMarkup('pending') + '</div>';
      const list = $('paymentRequestList');
      $('paymentStatusFilter').addEventListener('change',event => {
        list.innerHTML = cardMarkup(event.target.value);
        wirePaymentActions();
      });
      const wirePaymentActions = () => {
        list.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click',async () => {
          const approve = button.dataset.review === 'approve';
          if (!window.confirm(approve ? t('confirmApprove') : t('confirmReject'))) return;
          button.disabled = true;
          const {error} = await state.client.rpc('review_premium_request',{p_request_id:button.dataset.id,p_approve:approve});
          if (error) {
            button.disabled = false;
            notify(t('actionFailed') + error.message,true);
          } else {
            const row = rows.find(entry => entry.item.id === button.dataset.id);
            let cleanupFailed = false;
            try { if (row?.item?.proof_path) await paymentProofAction('delete',row.item.proof_path); }
            catch (cleanupError) { cleanupFailed = true; console.warn('Premium proof deletion failed after review:',cleanupError); }
            notify(cleanupFailed ? t('proofDeleteFailed') : t(approve ? 'approved' : 'rejected'),cleanupFailed);
            await renderOwnerPanel();
          }
        }));
      };
      wirePaymentActions();
    } else if (requestedTab === 'lifetime') {
      const {data,error} = await state.client.from('addon_purchase_requests')
        .select('id,user_id,addon_id,account_id,proof_path,reference,amount_mmk,status,created_at,profiles!addon_purchase_requests_user_id_fkey(username,email),addons(title)')
        .order('created_at',{ascending:false}).limit(100);
      if (error) { host.textContent = error.message; return; }
      const rows = await buildPaymentProofRows(data || []);
      const cards = (filter='pending') => {
        const visible=rows.filter(({item}) => filter === 'all' || item.status === filter);
        if (!visible.length) return '<p class="owner-empty-note">' + t('noPendingPayments') + '</p>';
        return visible.map(({item,url,proofLoadFailed}) => '<article class="request-card"><div class="request-card-head"><strong>' + escapeHTML(item.account_id || '—') +
          '</strong><strong>' + Number(item.amount_mmk || 0).toLocaleString() + ' MMK</strong></div><p>' +
          escapeHTML(item.profiles?.username || item.profiles?.email || 'User') + ' · ' + escapeHTML(item.addons?.title || 'Addon') +
          ' · ' + escapeHTML(formatDate(item.created_at)) + '</p><p>' + escapeHTML(item.reference || '') + '</p>' +
          (url ? '<a href="' + escapeHTML(url) + '" target="_blank" rel="noopener"><img src="' + escapeHTML(url) + '" alt="Lifetime payment proof" loading="eager" decoding="sync"></a>' : '<p class="owner-empty-note">' + escapeHTML(item.status === 'pending' ? (proofLoadFailed ? t('proofLoadFailed') : t('proofExpired')) : t('proofDeleted')) + '</p>') +
          '<span class="owner-status-pill ' + escapeHTML(item.status) + '">' + escapeHTML(t(item.status) || item.status) + '</span>' +
          (item.status === 'pending' ? '<div class="request-actions"><button class="primary-btn" data-lifetime-review="approve" data-id="' +
            escapeHTML(item.id) + '">' + t('approve') + '</button><button class="owner-action" data-lifetime-review="reject" data-id="' +
            escapeHTML(item.id) + '">' + t('reject') + '</button></div>' : '') + '</article>').join('');
      };
      host.innerHTML = '<div class="owner-user-tools"><strong>' + t('lifetimeRequest') + '</strong><select id="lifetimeStatusFilter" aria-label="' +
        escapeHTML(t('allStatuses')) + '"><option value="pending">' + t('pending') + '</option><option value="all">' + t('allStatuses') +
        '</option><option value="approved">' + t('approved') + '</option><option value="rejected">' + t('rejected') +
        '</option></select></div><div id="lifetimeRequestList">' + cards('pending') + '</div>';
      const list = $('lifetimeRequestList');
      const wireLifetimeActions = () => {
        list.querySelectorAll('[data-lifetime-review]').forEach(button => button.addEventListener('click',async () => {
          const approve=button.dataset.lifetimeReview === 'approve';
          if (!window.confirm(approve ? t('confirmApprove') : t('confirmReject'))) return;
          button.disabled = true;
          const {error} = await state.client.rpc('review_addon_purchase_request',{p_request_id:button.dataset.id,p_approve:approve});
          if (error) {
            button.disabled = false;
            notify(t('actionFailed') + error.message,true);
          } else {
            const row = rows.find(entry => entry.item.id === button.dataset.id);
            let cleanupFailed = false;
            try { if (row?.item?.proof_path) await paymentProofAction('delete',row.item.proof_path); }
            catch (cleanupError) { cleanupFailed = true; console.warn('Lifetime proof deletion failed after review:',cleanupError); }
            notify(cleanupFailed ? t('proofDeleteFailed') : t(approve ? 'approved' : 'rejected'),cleanupFailed);
            await renderOwnerPanel();
          }
        }));
      };
      $('lifetimeStatusFilter').addEventListener('change',event => {
        list.innerHTML = cards(event.target.value);
        wireLifetimeActions();
      });
      wireLifetimeActions();
    } else if (requestedTab === 'reports') {
      await renderOwnerReports(host);
    } else if (requestedTab === 'site') {
      await renderOwnerSiteSettings(host);
    } else {
      const {data,error} = await state.client.from('addons')
        .select('id,slug,title,short_description,short_description_my,description,description_my,category,minecraft_versions,cover_path,gallery_paths,creator_id,creator_name,latest_version,file_path,drive_file_id,file_name,file_size,instructions,is_premium,lifetime_access_enabled,lifetime_price_mmk,view_count,download_count,status,created_at')
        .order('created_at',{ascending:false}).limit(500);
      if (error) { host.textContent = error.message; return; }
      const addons = data || [];
      if (!addons.length) { host.textContent = t('noAddons'); return; }
      host.innerHTML = '<div class="owner-table-wrap"><table class="owner-table"><thead><tr><th>' + t('addons') + '</th><th>' + t('category') +
        '</th><th>' + t('viewsShort') + '</th><th>' + t('downloadsShort') + '</th><th>' + t('rateShort') + '</th><th></th></tr></thead><tbody>' +
        addons.map(item => {
          const rate=ownerDownloadRate(item.view_count,item.download_count);
          return '<tr><td><strong>' + escapeHTML(item.title) + '</strong><br><small>' + escapeHTML(item.creator_name || '') + '</small>' +
            '<br><small>' + escapeHTML(item.status || '') + '</small></td><td>' + escapeHTML(item.category || '') + '</td><td>' +
            Number(item.view_count || 0).toLocaleString() + '</td><td>' + Number(item.download_count || 0).toLocaleString() + '</td><td>' +
            rate.toFixed(1) + '%</td><td><button class="owner-action" data-edit-addon="' + escapeHTML(item.id) + '">' + t('edit') +
            '</button> <button class="owner-action" data-delete-addon="' + escapeHTML(item.id) + '">' + t('delete') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      host.querySelectorAll('[data-edit-addon]').forEach(button => button.addEventListener('click',() => {
        const item = addons.find(addon => addon.id === button.dataset.editAddon);
        closeModal('ownerModal');
        openUploadModal(item);
      }));
      host.querySelectorAll('[data-delete-addon]').forEach(button => button.addEventListener('click',async () => {
        const item = addons.find(addon => addon.id === button.dataset.deleteAddon);
        if (!item || !window.confirm(t('deleteConfirm'))) return;
        const {error} = await state.client.from('addons').delete().eq('id',item.id);
        if (error) { notify(t('actionFailed') + error.message,true); return; }
        const imagePaths = [item.cover_path,...(Array.isArray(item.gallery_paths) ? item.gallery_paths : [])].filter(Boolean);
        if (imagePaths.length) {
          try { await deleteAddonImages(imagePaths); notify(t('deleted')); }
          catch (cleanupError) { notify(t('deleted') + ' ' + t('galleryCleanupWarning'),true); }
        } else notify(t('deleted'));
        state.selectedAddon = null;
        $('detailPage').hidden = true;
        $('homePage').hidden = false;
        await loadAddons();
        await renderOwnerPanel();
      }));
      }
    } catch (error) {
      console.error('MineCyber Owner dashboard failed:',error);
      if (renderId !== ownerRenderSequence || !host?.isConnected) return;
      host.innerHTML =
        '<div class="owner-empty-note"><strong>' + escapeHTML(t('ownerLoadFailed')) + '</strong>' +
        '<p>' + escapeHTML(error?.message || t('accountUnavailable')) + '</p>' +
        '<button class="owner-action" id="ownerPanelRetry" type="button">' + escapeHTML(t('ownerRetry')) + '</button></div>';
      $('ownerPanelRetry')?.addEventListener('click',() => renderOwnerPanel(),{once:true});
    }
  }

  function bindEvents() {
    $('enablePaymentAlerts')?.addEventListener('click',() => { void enableOwnerPaymentAlerts(); });
    $('languageToggle').addEventListener('click',() => setLanguage(state.lang === 'en' ? 'my' : 'en'));
    $('glassToggle').addEventListener('click',() => setGlass(!state.glass));
    $('glassMenuToggle').addEventListener('click',() => setGlass(!state.glass));
    $('themeMenuToggle').addEventListener('click',() => setTheme(!state.theme));
    $('accountButton').addEventListener('click',() => setAccountMenuOpen($('accountMenu').hidden));
    document.addEventListener('click',event => {
      if (!$('accountMenu').contains(event.target) && !$('accountButton').contains(event.target)) setAccountMenuOpen(false);
    });
    $('menuSignIn').addEventListener('click',() => { setAccountMenuOpen(false); setAuthMode('signin'); openModal('authModal'); });
    $('menuPremium').addEventListener('click',() => { setAccountMenuOpen(false); openPremium(); });
    $('premiumButton').addEventListener('click',openPremium);
    $('communityHubButton').addEventListener('click',() => openCommunityHub('community'));
    $('menuHub').addEventListener('click',() => { setAccountMenuOpen(false); openCommunityHub('saved'); });
    $('menuHistory').addEventListener('click',() => { setAccountMenuOpen(false); openHistory(); });
    $('menuOwner').addEventListener('click',() => { setAccountMenuOpen(false); openOwnerPanel(); });
    $('ownerDashboardButton').addEventListener('click',() => openOwnerPanel());
    $('copyUserId').addEventListener('click',async () => {
      const userId = state.user?.id;
      if (!userId) return;
      try { await navigator.clipboard.writeText(userId); notify(t('copySuccess')); }
      catch (_) { notify(userId); }
    });
    $('signOutButton').addEventListener('click',async () => { await state.client.auth.signOut(); $('accountMenu').hidden = true; notify(t('signOutSuccess')); });
    ['uploadButton','uploadFab','heroUploadButton','communityUploadButton'].forEach(id => $(id)?.addEventListener('click',() => openUploadModal()));
    $('searchInput').addEventListener('input',event => {
      state.search = event.target.value;
      state.visibleAddonLimit = 24;
      window.clearTimeout(state.searchRenderTimer);
      state.searchRenderTimer = window.setTimeout(() => {
        state.searchRenderTimer = null;
        renderAddons();
      },120);
    });
    $('versionFilter').addEventListener('change',event => { state.minecraftVersion = event.target.value; state.visibleAddonLimit = 24; renderAddons(); });
    document.querySelectorAll('[data-hub-tab]').forEach(button => button.addEventListener('click',() => { state.hubTab = button.dataset.hubTab; state.activeCreatorId = null; state.collectionTargetAddonId = null; renderHubPanel(); }));
    $('addonReportForm').addEventListener('submit',submitAddonReport);
    $('sortSelect').addEventListener('change',event => { state.sort = event.target.value; state.visibleAddonLimit = 24; renderAddons(); });
    $('categoryRow').addEventListener('click',event => {
      const button = event.target.closest('[data-category]');
      if (!button) return;
      state.category = button.dataset.category;
      state.visibleAddonLimit = 24;
      document.querySelectorAll('[data-category]').forEach(node => node.classList.toggle('active',node === button));
      renderAddons();
    });
    $('addonGrid').addEventListener('click',event => {
      const moreButton = event.target.closest('[data-load-more-addons]');
      if (moreButton) {
        state.visibleAddonLimit += 24;
        renderAddons();
        return;
      }
      const card = event.target.closest('[data-addon]');
      if (card) { const addon = state.addons.find(item => item.id === card.dataset.addon); if (addon) openDetail(addon); }
    });
    $('addonGrid').addEventListener('keydown',event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('[data-addon]');
      if (!card) return;
      event.preventDefault();
      const addon = state.addons.find(item => item.id === card.dataset.addon);
      if (addon) openDetail(addon);
    });
    $('backButton').addEventListener('click',() => { state.selectedAddon = null; $('detailPage').hidden = true; $('homePage').hidden = false; history.replaceState(null,'','#home'); window.scrollTo(0,0); });
    $('retryButton').addEventListener('click',loadAddons);
    $('authForm').addEventListener('submit',handleAuth);
    $('forgotPasswordButton').addEventListener('click',forgotPassword);
    document.querySelectorAll('[data-auth-mode]').forEach(button => button.addEventListener('click',() => setAuthMode(button.dataset.authMode)));
    $('uploadForm').addEventListener('submit',saveAddon);
    $('chooseAddonDriveFile').addEventListener('click',() => $('addonDriveUpload').click());
    $('addonDriveUpload').addEventListener('change',() => {
      const file = $('addonDriveUpload').files?.[0];
      if (file) void uploadDriveArchive(file);
    });
    $('addonLifetimeEnabled').addEventListener('change',() => {
      $('addonLifetimePriceField').hidden = !$('addonLifetimeEnabled').checked;
      $('addonPremiumOnly').disabled = $('addonLifetimeEnabled').checked;
      if ($('addonLifetimeEnabled').checked) $('addonPremiumOnly').checked = false;
    });
    $('addonCover').addEventListener('change',() => {
      const file = $('addonCover').files?.[0];
      if (!file) { $('coverPreview').hidden = true; return; }
      $('coverPreviewImage').src = URL.createObjectURL(file);
      $('coverPreview').hidden = false;
    });
    $('addonGallery').addEventListener('change',() => {
      const files = Array.from($('addonGallery').files || []);
      const existingCount = (state.editingAddon?.gallery_paths || []).filter(path => !state.galleryRemovedPaths.has(path)).length;
      let rejected = false;
      files.forEach(file => {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
          rejected = true;
          return;
        }
        if (existingCount + state.galleryFiles.length >= 8) {
          notify(t('galleryLimitError'),true);
          return;
        }
        state.galleryFiles.push(file);
      });
      $('addonGallery').value = '';
      if (rejected) notify(t('galleryFileError'),true);
      renderGalleryUploadPreview();
    });
    $('galleryPreview').addEventListener('click',event => {
      const removeExisting = event.target.closest('[data-gallery-remove-existing]');
      if (removeExisting) {
        state.galleryRemovedPaths.add(removeExisting.dataset.galleryRemoveExisting);
        renderGalleryUploadPreview();
        return;
      }
      const removeSelected = event.target.closest('[data-gallery-remove-selected]');
      if (removeSelected) {
        const index = Number(removeSelected.dataset.galleryRemoveSelected);
        if (Number.isInteger(index) && index >= 0 && index < state.galleryFiles.length) state.galleryFiles.splice(index,1);
        renderGalleryUploadPreview();
      }
    });
    $('paymentForm').addEventListener('submit',submitPayment);
    $('premiumMonths').addEventListener('change',updatePremiumPlanPrice);
    updatePremiumPlanPrice();
    document.querySelectorAll('input[name="paymentChoice"]').forEach(input => input.addEventListener('change',() => {
      if (input.checked) $('paymentMethod').value = input.value;
    }));
    document.querySelectorAll('input[name="lifetimePaymentChoice"]').forEach(input => input.addEventListener('change',() => {
      if (input.checked) $('lifetimePaymentMethod').value = input.value;
    }));
    $('copyLifetimePaymentNumber').addEventListener('click',async () => {
      try { await navigator.clipboard.writeText('09770212232'); notify(t('copySuccess')); }
      catch (_) { notify('09 770 212 232'); }
    });
    $('copyPaymentNumber').addEventListener('click',async () => {
      try { await navigator.clipboard.writeText('09770212232'); notify(t('copySuccess')); }
      catch (_) { notify('09 770 212 232'); }
    });
    $('menuPremium').addEventListener('click',() => { if (state.profile?.account_id) $('paymentAccountId').textContent = state.profile.account_id; });
    $('lifetimeForm').addEventListener('submit',submitLifetimePayment);
    $('ownerRefreshButton').addEventListener('click',() => renderOwnerPanel());
    document.querySelectorAll('[data-owner-tab]').forEach(button => button.addEventListener('click',() => {
      state.ownerTab = button.dataset.ownerTab;
      document.querySelectorAll('[data-owner-tab]').forEach(item => item.classList.toggle('active',item === button));
      renderOwnerPanel();
    }));
    document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click',() => closeModal(button.dataset.close)));
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click',event => { if (event.target === backdrop) closeModal(backdrop.id); }));
    $('galleryLightboxClose').addEventListener('click',closeGalleryLightbox);
    $('galleryLightboxPrev').addEventListener('click',() => moveGalleryLightbox(-1));
    $('galleryLightboxNext').addEventListener('click',() => moveGalleryLightbox(1));
    $('galleryLightbox').addEventListener('click',event => { if (event.target === $('galleryLightbox')) closeGalleryLightbox(); });
    $('galleryLightboxStage').addEventListener('touchstart',event => {
      state.lightboxTouchStartX = event.changedTouches?.[0]?.clientX || 0;
    },{passive:true});
    $('galleryLightboxStage').addEventListener('touchend',event => {
      const endX = event.changedTouches?.[0]?.clientX || 0;
      const difference = endX - state.lightboxTouchStartX;
      if (Math.abs(difference) >= 45) moveGalleryLightbox(difference > 0 ? -1 : 1);
      state.lightboxTouchStartX = 0;
    },{passive:true});
    $('cancelAddonDownloadButton').addEventListener('click',() => {
      if (state.downloadAbortController) {
        $('cancelAddonDownloadButton').disabled = true;
        $('downloadProgressStatus').textContent = t('downloadCancelledStatus');
        state.downloadAbortController.abort();
      } else {
        closeDownloadProgress();
      }
    });
    document.addEventListener('keydown',event => {
      if (!$('galleryLightbox').hidden) {
        if (event.key === 'Escape') { event.preventDefault(); closeGalleryLightbox(); return; }
        if (event.key === 'ArrowLeft') { event.preventDefault(); moveGalleryLightbox(-1); return; }
        if (event.key === 'ArrowRight') { event.preventDefault(); moveGalleryLightbox(1); return; }
      }
      if (!$('downloadProgressPanel').hidden && event.key === 'Escape' && !state.downloadAbortController) {
        closeDownloadProgress();
        return;
      }
      if (event.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(modal => closeModal(modal.id));
        setAccountMenuOpen(false);
      }
      if (event.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
        event.preventDefault(); $('searchInput').focus();
      }
    });
  }

  async function initialize() {
    try {
      const savedLang = localStorage.getItem('minecyber-language');
      if (savedLang === 'my' || savedLang === 'en') state.lang = savedLang;
      const savedGlass = localStorage.getItem('minecyber-glass');
      if (savedGlass === '1' || savedGlass === '0') state.glass = savedGlass === '1';
      const savedTheme = localStorage.getItem('minecyber-theme');
      if (savedTheme === 'dark' || savedTheme === 'light') state.theme = savedTheme === 'dark';
    } catch (_) {}
    setLanguage(state.lang);
    setGlass(state.glass,false);
    setTheme(state.theme,false);
    bindEvents();
    if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
      state.serviceWorkerPromise = navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(error => {
        console.warn('MineCyber service worker registration failed:',error);
        return null;
      });
    }
    const config = window.MINECYBER_CONFIG || {};
    if (!window.supabase?.createClient || !config.supabaseUrl || !config.supabaseAnonKey) {
      state.connected = false;
      showLibraryError(t('accountUnavailable'));
      return;
    }
    state.client = window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{
      // Keep database failures bounded by the request timeout above instead of
      // stacking automatic PostgREST retries and leaving publish pending.
      db:{retry:false},
      auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true,flowType:'pkce'},
      global:{fetch:createSameOriginAuthFetch(config.supabaseUrl)}
    });
    state.connected = true;
    try {
      const {data,error} = await state.client.auth.getSession();
      if (error) console.warn('MineCyber initial session restore:',error.message);
      state.user = data?.session?.user || null;
      state.profile = null;
      state.profileLoading = !!state.user;
      state.profileError = '';
    } catch (error) { console.warn('MineCyber session restore failed:',error); state.user = null; }
    renderAccount();

    // Subscribe before waiting for database reads. The auth modal is available
    // while the addon library loads, so a fast sign-in must never be missed.
    state.client.auth.onAuthStateChange((event,session) => {
      const nextUser = session?.user || null;
      const identityChanged = (nextUser?.id || null) !== (state.user?.id || null);
      state.user = nextUser;
      if (event === 'SIGNED_OUT' || (identityChanged && !nextUser)) {
        state.profile = null;
        state.profileLoading = false;
        state.profileError = '';
      } else if (identityChanged) {
        state.profile = null;
        state.profileLoading = true;
        state.profileError = '';
      }
      // The public library is independent of auth. Token refreshes should not
      // trigger a full library fetch or flash cards back to loading skeletons.
      if (event !== 'TOKEN_REFRESHED') renderAccount();
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || (identityChanged && !!nextUser)) {
        window.setTimeout(() => loadProfile(),0);
      }
    });

    state.client.channel('minecyber-site-settings')
      .on('postgres_changes',{event:'*',schema:'public',table:'site_settings',filter:'setting_key=eq.christmas_theme_enabled'},payload => {
        if (payload.eventType === 'DELETE') { applyChristmasTheme(false); return; }
        const value = payload.new?.setting_value;
        applyChristmasTheme(value === true || value?.enabled === true || value === 'true');
      }).subscribe();

    await Promise.allSettled([loadAddons(),loadProfile(),loadChristmasTheme()]);
    if (new URLSearchParams(window.location.search).get('minecyber') === 'payments' && isOwner()) {
      window.history.replaceState({},'',window.location.pathname);
      await openOwnerPanel('payments');
    }
    if (window.location.hash.startsWith('#addon/')) {
      const slug = decodeURIComponent(window.location.hash.slice(7));
      const addon = state.addons.find(item => item.slug === slug || item.id === slug);
      if (addon) openDetail(addon);
    }
    $('paymentAccountId').textContent = state.profile?.account_id || '—';
  }

  initialize().catch(error => {
    console.error('MineCyber v2 startup failed:',error);
    showLibraryError(error.message || t('accountUnavailable'));
  });
})();