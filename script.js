'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  const MYANMAR_TRANSLATIONS = {"PREMIUM ACTIVE":"ပရီမီယံ အသုံးပြုနေသည်","Premium":"ပရီမီယံ","Sign in":"အကောင့်ဝင်ရန်","Guest":"ဧည့်သည်","Browsing as guest":"ဧည့်သည်အဖြစ် ကြည့်ရှုနေသည်","Change photo":"ဓာတ်ပုံပြောင်းရန်","Remove":"ဖယ်ရှားရန်","Saved only on this device":"ဤစက်တွင်သာ သိမ်းထားသည်","Guest · Browse only":"ဧည့်သည် · ကြည့်ရှုရန်သာ","MINECYBER ACCOUNT ID":"MINECYBER အကောင့် ID","Site Liquid Glass":"ဝဘ်ဆိုက် Liquid Glass","On for everyone":"အားလုံးအတွက် ဖွင့်ထားသည်","Off for everyone":"အားလုံးအတွက် ပိတ်ထားသည်","Daily downloads":"နေ့စဉ် ဒေါင်းလုဒ်","Premium membership":"ပရီမီယံ အသင်းဝင်မှု","Download history":"ဒေါင်းလုဒ် မှတ်တမ်း","Owner panel":"Owner စီမံခန့်ခွဲမှု","Sign out":"အကောင့်ထွက်ရန်","MINECRAFT BEDROCK COMMUNITY":"MINECRAFT BEDROCK အသိုင်းအဝိုင်း","Find your next":"နောက်ထပ် စွန့်စားခန်းကို","adventure.":"ရှာဖွေလိုက်ပါ။","A simple place for Minecraft addons, maps and textures.":"Minecraft Addon၊ မြေပုံနှင့် Texture များအတွက် ရိုးရှင်းသောနေရာ။","Made for your":"သင့်ရဲ့","next world.":"နောက်ကမ္ဘာသစ်အတွက်။","Explore addons":"Addon များကို ရှာဖွေပါ","Browse the community library":"အသိုင်းအဝိုင်း၏ Addon စာကြည့်တိုက်ကို ကြည့်ရှုပါ","Sort":"စီရန်","Newest":"အသစ်ဆုံး","Most viewed":"ကြည့်ရှုမှုအများဆုံး","Name":"အမည်","All":"အားလုံး","Mods":"Mod များ","Texture packs":"Texture Pack များ","Maps":"မြေပုံများ","Skins":"Skin များ","Shaders":"Shader များ","No addons found":"Addon မတွေ့ပါ","Try another name or category.":"အခြားအမည် သို့မဟုတ် အမျိုးအစားဖြင့် ရှာကြည့်ပါ။","New worlds start here.":"ကမ္ဘာသစ်များကို ဤနေရာမှ စတင်လိုက်ပါ။","← Back to addons":"← Addon စာရင်းသို့ ပြန်သွားရန်","Minecraft Bedrock addon library":"Minecraft Bedrock Addon စာကြည့်တိုက်","Unofficial community project · Not affiliated with Mojang":"တရားဝင်မဟုတ်သော အသိုင်းအဝိုင်းပရောဂျက် · Mojang နှင့် မသက်ဆိုင်ပါ","WELCOME TO MINECYBER":"MINECYBER မှ ကြိုဆိုပါသည်","Your next world starts here.":"သင့်ရဲ့ နောက်ကမ္ဘာသစ်ကို ဤနေရာမှ စတင်ပါ။","Create your account with email and password, verify the email link, then sign in. You need an account to download addons.":"အီးမေးလ်နှင့် စကားဝှက်ဖြင့် အကောင့်ဖွင့်ပါ။ အီးမေးလ်အတည်ပြုလင့်ခ်ကို အတည်ပြုပြီးနောက် ဝင်ရောက်ပါ။ Addon ဒေါင်းလုဒ်လုပ်ရန် အကောင့်လိုအပ်ပါသည်။","Create account":"အကောင့်ဖွင့်ရန်","Email address":"အီးမေးလ်လိပ်စာ","Username":"အသုံးပြုသူအမည်","Password":"စကားဝှက်","Confirm password":"စကားဝှက်အတည်ပြုရန်","Forgot password?":"စကားဝှက်မေ့နေပါသလား။","No account yet? Choose":"အကောင့်မရှိသေးပါက",". Already registered? Use":"ကို ရွေးပါ။ အကောင့်ရှိပြီးသားဆိုလျှင်","if your password is not accepted.":"စကားဝှက်အဆင်မပြေပါက အသုံးပြုပါ။","Guests can browse freely. An account is required to download.":"ဧည့်သည်များ အခမဲ့ကြည့်ရှုနိုင်ပါသည်။ ဒေါင်းလုဒ်လုပ်ရန် အကောင့်လိုအပ်ပါသည်။","SHARE WITH THE COMMUNITY":"အသိုင်းအဝိုင်းနှင့် မျှဝေပါ","Upload an addon":"Addon တင်ရန်","Add the details and cover. Upload your addon archive (up to 100 MB) to the private MineCyber Google Drive folder, then paste its file link below.":"အသေးစိတ်အချက်အလက်နှင့် မျက်နှာဖုံးပုံ ထည့်ပါ။ Addon ဖိုင် (အများဆုံး 100 MB) ကို သီးသန့် MineCyber Google Drive ဖိုလ်ဒါသို့ တင်ပြီး ဖိုင်လင့်ခ်ကို အောက်တွင် ထည့်ပါ။","Addon name":"Addon အမည်","Category":"အမျိုးအစား","Minecraft version":"Minecraft ဗားရှင်း","Addon version":"Addon ဗားရှင်း","Short description":"အကျဉ်းဖော်ပြချက်","Full description":"အသေးစိတ်ဖော်ပြချက်","English short description":"အင်္ဂလိပ် အကျဉ်းဖော်ပြချက်","Myanmar short description":"မြန်မာ အကျဉ်းဖော်ပြချက်","English full description":"အင်္ဂလိပ် အသေးစိတ်ဖော်ပြချက်","Myanmar full description":"မြန်မာ အသေးစိတ်ဖော်ပြချက်","Cover preview · 16:9 recommended":"မျက်နှာဖုံးပုံ အကြိုကြည့်ရှုမှု · 16:9 အကြံပြုသည်","Cover image (16:9)":"မျက်နှာဖုံးပုံ (16:9)","Extra screenshots (optional)":"အပို Screenshot များ (ရွေးချယ်နိုင်သည်)","Google Drive file link or ID":"Google Drive ဖိုင်လင့်ခ် သို့မဟုတ် ID","Original file name":"မူရင်းဖိုင်အမည်","File size (MB)":"ဖိုင်အရွယ်အစား (MB)","Installation instructions":"ထည့်သွင်းအသုံးပြုနည်း","Show Premium badge (downloads are still free)":"Premium အမှတ်အသား ပြရန် (ဒေါင်းလုဒ် အခမဲ့ဖြစ်နေဆဲ)","Sell this addon with permanent lifetime access":"ဤ Addon ကို တစ်သက်တာ အသုံးပြုခွင့်ဖြင့် ရောင်းရန်","One-time lifetime price (MMK)":"တစ်ကြိမ်တည်း တစ်သက်တာစျေးနှုန်း (MMK)","Owner only. This is an optional lifetime ownership purchase, not required to download. All free accounts still have 5 downloads per day; Premium accounts have unlimited downloads.":"Owner အတွက်သာ။ ဤဝယ်ယူမှုသည် ရွေးချယ်နိုင်သော တစ်သက်တာပိုင်ဆိုင်ခွင့်ဖြစ်ပြီး ဒေါင်းလုဒ်အတွက် မလိုအပ်ပါ။ Free အကောင့်များသည် တစ်နေ့ 5 ကြိမ်၊ Premium အကောင့်များသည် အကန့်အသတ်မရှိ ဒေါင်းလုဒ်လုပ်နိုင်ပါသည်။","Publish addon":"Addon တင်သွင်းရန်","Save changes":"ပြောင်းလဲမှုများ သိမ်းရန်","MINECYBER · ONE-TIME PAYMENT":"MINECYBER · တစ်ကြိမ်တည်း ငွေပေးချေမှု","Buy lifetime access":"တစ်သက်တာ အသုံးပြုခွင့် ဝယ်ရန်","One-time payment · permanent access":"တစ်ကြိမ်တည်း ပေးချေမှု · အမြဲတမ်း အသုံးပြုခွင့်","LIFETIME":"တစ်သက်တာ","YOUR MINECYBER ACCOUNT ID":"သင့် MINECYBER အကောင့် ID","Sign in to see your ID":"သင့် ID ကိုကြည့်ရန် အကောင့်ဝင်ပါ","Access is assigned after the Owner approves your payment.":"Owner မှ ငွေပေးချေမှုကို အတည်ပြုပြီးနောက် အသုံးပြုခွင့်ပေးပါမည်။","SEND THE EXACT AMOUNT TO THIS NUMBER":"သတ်မှတ်ထားသော ငွေပမာဏကို ဤနံပါတ်သို့ ပေးပို့ပါ","KBZPay or WavePay":"KBZPay သို့မဟုတ် WavePay","Which app did you use?":"မည်သည့် App ကို အသုံးပြုခဲ့သနည်း။","Transaction ID (optional)":"ငွေလွှဲ Transaction ID (မဖြစ်မနေမဟုတ်ပါ)","Payment screenshot":"ငွေပေးချေမှု Screenshot","Your screenshot is private and automatically deleted 2 days after upload. Please allow the Owner time to review your purchase.":"သင့် Screenshot ကို သီးသန့်သိမ်းဆည်းထားပြီး တင်ပြီး ၂ ရက်အကြာတွင် အလိုအလျောက် ဖျက်ပါမည်။ Owner မှ စစ်ဆေးနိုင်ရန် အချိန်ပေးပါ။","Submit lifetime purchase":"တစ်သက်တာ ဝယ်ယူမှု တင်ပြရန်","The Owner checks your screenshot. Your purchase is not activated until it is approved.":"Owner မှ Screenshot ကို စစ်ဆေးပါမည်။ အတည်ပြုပြီးမှသာ ဝယ်ယူမှု အသက်ဝင်ပါမည်။","KEEP IT UP TO DATE":"နောက်ဆုံးဗားရှင်းကို ထိန်းသိမ်းပါ","Publish a new version":"ဗားရှင်းအသစ် တင်ရန်","Your old version stays in version history.":"ဗားရှင်းအဟောင်းကို ဗားရှင်းမှတ်တမ်းတွင် ဆက်လက်ထားရှိပါမည်။","New version number":"ဗားရှင်းနံပါတ်အသစ်","What's changed?":"ဘာတွေ ပြောင်းလဲထားသနည်း။","Publish update":"အပ်ဒိတ်တင်ရန်","YOUR MINECYBER ACCOUNT":"သင့် MINECYBER အကောင့်","Loading downloads…":"ဒေါင်းလုဒ်များကို ဖွင့်နေသည်…","MINECYBER PREMIUM":"MINECYBER ပရီမီယံ","More worlds. No limits.":"ကမ္ဘာများ ပိုမိုရယူပါ။ ကန့်သတ်ချက်မရှိပါ။","Unlimited downloads and a premium profile badge.":"အကန့်အသတ်မရှိ ဒေါင်းလုဒ်နှင့် ပရီမီယံ Profile အမှတ်အသား။","One month":"တစ်လ","This ID is attached automatically to your payment request.":"ဤ ID ကို ငွေပေးချေမှုတောင်းဆိုချက်တွင် အလိုအလျောက် ထည့်သွင်းပါမည်။","Copy ID":"ID ကူးယူရန်","1. Choose your payment app":"၁။ ငွေပေးချေသည့် App ကို ရွေးပါ","Send":"ပေးပို့ရန်","to the phone number below using either wallet. Then choose the wallet you used and upload your payment screenshot.":"အောက်ပါဖုန်းနံပါတ်သို့ Wallet တစ်ခုခုဖြင့် ပေးပို့ပါ။ ထို့နောက် အသုံးပြုခဲ့သော Wallet ကိုရွေးပြီး ငွေပေးချေမှု Screenshot ကို တင်ပါ။","Open Google Play ↗":"Google Play ဖွင့်ရန် ↗","2. SEND PAYMENT TO THIS NUMBER":"၂။ ဤနံပါတ်သို့ ငွေပေးပို့ပါ","Same number for KBZPay and WavePay":"KBZPay နှင့် WavePay အတွက် နံပါတ်တစ်ခုတည်း","Copy number":"နံပါတ်ကူးယူရန်","3. Send your payment proof":"၃။ ငွေပေးချေမှု အထောက်အထား ပေးပို့ပါ","Which app did you pay with?":"မည်သည့် App ဖြင့် ငွေပေးချေခဲ့သနည်း။","Your screenshot is private and automatically deleted 2 days after upload. Please allow the Owner time to review your payment.":"သင့် Screenshot ကို သီးသန့်သိမ်းဆည်းထားပြီး တင်ပြီး ၂ ရက်အကြာတွင် အလိုအလျောက် ဖျက်ပါမည်။ Owner မှ ငွေပေးချေမှုကို စစ်ဆေးနိုင်ရန် အချိန်ပေးပါ။","Submit payment for review":"ငွေပေးချေမှုကို စစ်ဆေးရန် တင်ပြပါ","The Owner verifies each payment before activating Premium. Renewals add one month to your current expiry date.":"Premium အသက်ဝင်စေရန် Owner မှ ငွေပေးချေမှုတိုင်းကို စစ်ဆေးအတည်ပြုပါမည်။ သက်တမ်းတိုးပါက လက်ရှိသက်တမ်းကုန်ဆုံးရက်တွင် တစ်လ ထပ်ပေါင်းပါမည်။","MINECYBER MANAGEMENT":"MINECYBER စီမံခန့်ခွဲမှု","Online now":"လက်ရှိ အွန်လိုင်း","Live visitors connected to MineCyber":"MineCyber နှင့် ချိတ်ဆက်ထားသော လက်ရှိဧည့်သည်များ","Connecting to live status…":"လက်ရှိအခြေအနေကို ချိတ်ဆက်နေသည်…","Users":"အသုံးပြုသူများ","Premium payments":"Premium ငွေပေးချေမှုများ","Lifetime purchases":"တစ်သက်တာ ဝယ်ယူမှုများ","On":"ဖွင့်ထားသည်","Off":"ပိတ်ထားသည်","On · this device only":"ဖွင့်ထားသည် · ဤစက်တွင်သာ","Off · this device only":"ပိတ်ထားသည် · ဤစက်တွင်သာ","Liquid Glass: On · click to turn off":"Liquid Glass ဖွင့်ထားသည် · ပိတ်ရန် နှိပ်ပါ","Liquid Glass: Off · click to turn on":"Liquid Glass ပိတ်ထားသည် · ဖွင့်ရန် နှိပ်ပါ","Turn Liquid Glass off":"Liquid Glass ပိတ်ရန်","Turn Liquid Glass on":"Liquid Glass ဖွင့်ရန်","Change Liquid Glass for the whole site":"ဝဘ်ဆိုက်တစ်ခုလုံး၏ Liquid Glass ကို ပြောင်းရန်","Change Liquid Glass on this device":"ဤစက်တွင်သာ Liquid Glass ကို ပြောင်းရန်","Could not update the site-wide Liquid Glass setting.":"ဝဘ်ဆိုက်တစ်ခုလုံး၏ Liquid Glass ကို ပြောင်းလဲ၍ မရပါ။","Liquid Glass is on for everyone.":"Liquid Glass ကို အားလုံးအတွက် ဖွင့်ထားပါသည်။","Liquid Glass is off for everyone.":"Liquid Glass ကို အားလုံးအတွက် ပိတ်ထားပါသည်။","Liquid Glass is off on this device.":"ဤစက်တွင် Liquid Glass ကို ပိတ်ထားပါသည်။","Liquid Glass is on on this device.":"ဤစက်တွင် Liquid Glass ကို ဖွင့်ထားပါသည်။","No description has been added yet.":"ဖော်ပြချက် မထည့်ရသေးပါ။","Screenshots":"Screenshot များ","Installation":"ထည့်သွင်းအသုံးပြုနည်း","Version history":"ဗားရှင်းမှတ်တမ်း","Current version":"လက်ရှိဗားရှင်း","Version update":"ဗားရှင်းအပ်ဒိတ်","Addon details":"Addon အသေးစိတ်","Not specified":"မဖော်ပြထားပါ","Latest version":"နောက်ဆုံးဗားရှင်း","Updated":"နောက်ဆုံးပြင်ဆင်ချိန်","Download addon ↓":"Addon ဒေါင်းလုဒ်လုပ်ရန် ↓","Download addon":"Addon ဒေါင်းလုဒ်လုပ်ရန်","Daily limit reached. Upgrade to Premium for unlimited downloads.":"နေ့စဉ် ဒေါင်းလုဒ်ကန့်သတ်ချက် ပြည့်သွားပါပြီ။ အကန့်အသတ်မရှိ ဒေါင်းလုဒ်လုပ်ရန် Premium သို့ အဆင့်မြှင့်ပါ။","Loading lifetime purchase requests and private screenshots…":"တစ်သက်တာ ဝယ်ယူမှုတောင်းဆိုချက်များနှင့် သီးသန့် Screenshot များကို ဖွင့်နေသည်…","Lifetime addon purchases":"တစ်သက်တာ Addon ဝယ်ယူမှုများ","No pending requests":"စောင့်ဆိုင်းနေသော တောင်းဆိုချက်မရှိပါ","No lifetime purchase requests":"တစ်သက်တာ ဝယ်ယူမှုတောင်းဆိုချက်မရှိပါ","Buyer payment screenshots will appear here.":"ဝယ်ယူသူ၏ ငွေပေးချေမှု Screenshot များ ဤနေရာတွင် ပေါ်လာပါမည်။","Refresh":"ပြန်လည်ဖွင့်ရန်","Private · auto-deletes after 2 days":"သီးသန့် · ၂ ရက်အကြာ အလိုအလျောက်ဖျက်မည်","Screenshot unavailable or expired":"Screenshot မရနိုင်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ","Open full screenshot ↗":"Screenshot အပြည့် ဖွင့်ရန် ↗","Approve · Grant lifetime":"အတည်ပြု · တစ်သက်တာ အသုံးပြုခွင့်ပေးရန်","Reject":"ပယ်ချရန်","Loading pending payments and private proof images…":"စောင့်ဆိုင်းနေသော ငွေပေးချေမှုများနှင့် သီးသန့်အထောက်အထားပုံများကို ဖွင့်နေသည်…","Payment requests":"ငွေပေးချေမှု တောင်းဆိုချက်များ","No pending payments":"စောင့်ဆိုင်းနေသော ငွေပေးချေမှုမရှိပါ","New payment screenshots will appear here after users submit them.":"အသုံးပြုသူများ တင်ပြပြီးနောက် ငွေပေးချေမှု Screenshot များ ဤနေရာတွင် ပေါ်လာပါမည်။","Pending payments":"စောင့်ဆိုင်းနေသော ငွေပေးချေမှုများ","Could not load this screenshot":"ဤ Screenshot ကို ဖွင့်၍မရပါ","Approve · 1 month":"အတည်ပြု · ၁ လ","User / Account ID":"အသုံးပြုသူ / အကောင့် ID","Plan":"အစီအစဉ်","Role":"အခန်းကဏ္ဍ","Access":"အသုံးပြုခွင့်","Free":"အခမဲ့","Add 1 month":"၁ လ ထပ်ထည့်ရန်","User":"အသုံးပြုသူ","Admin":"Admin","Protected":"ကာကွယ်ထားသည်","Restore":"ပြန်ဖွင့်ရန်","Suspend":"ဆိုင်းငံ့ရန်","The MineCyber ID is permanent and can be used to match payment receipts to an account.":"MineCyber ID သည် အမြဲတမ်းဖြစ်ပြီး ငွေပေးချေမှုလက်ခံစာကို အကောင့်နှင့် တိုက်ဆိုင်စစ်ဆေးရန် အသုံးပြုနိုင်ပါသည်။","No downloads yet":"ဒေါင်းလုဒ် မရှိသေးပါ","Your downloaded addons will appear here.":"ဒေါင်းလုဒ်လုပ်ထားသော Addon များ ဤနေရာတွင် ပေါ်လာပါမည်။","Downloaded":"ဒေါင်းလုဒ်လုပ်ခဲ့သည်","One month of Premium added.":"Premium တစ်လ ထည့်ပေးပြီးပါပြီ။","Premium removed.":"Premium ကို ဖယ်ရှားပြီးပါပြီ။","User role updated.":"အသုံးပြုသူ၏ အခန်းကဏ္ဍ ပြင်ဆင်ပြီးပါပြီ။","Account suspended.":"အကောင့်ကို ဆိုင်းငံ့ထားပါသည်။","Account restored.":"အကောင့်ကို ပြန်လည်ဖွင့်ပြီးပါပြီ။","Premium activated.":"Premium အသက်ဝင်ပါပြီ။","Payment request rejected.":"ငွေပေးချေမှု တောင်းဆိုချက်ကို ပယ်ချလိုက်ပါသည်။","Addon updated.":"Addon ကို ပြင်ဆင်ပြီးပါပြီ။","Addon published.":"Addon တင်ပြီးပါပြီ။","Saving addon details…":"Addon အသေးစိတ်ကို သိမ်းဆည်းနေသည်…","Save failed.":"သိမ်းဆည်းမှု မအောင်မြင်ပါ။","Paste a valid Google Drive file link or file ID.":"မှန်ကန်သော Google Drive ဖိုင်လင့်ခ် သို့မဟုတ် ဖိုင် ID ထည့်ပါ။","Enter a whole-number lifetime price greater than 0 MMK.":"0 MMK ထက်ကြီးသော ကိန်းပြည့် တစ်သက်တာစျေးနှုန်း ထည့်ပါ။","Cover image must be 5 MB or smaller.":"မျက်နှာဖုံးပုံသည် 5 MB ထက် မကြီးရပါ။","Choose up to 6 screenshots.":"Screenshot အများဆုံး ၆ ပုံအထိ ရွေးပါ။","Each screenshot must be 5 MB or smaller.":"Screenshot တစ်ပုံလျှင် 5 MB ထက် မကြီးရပါ။","File name must end in .mcaddon, .mcpack, .mcworld or .zip.":"ဖိုင်အမည်အဆုံးတွင် .mcaddon, .mcpack, .mcworld သို့မဟုတ် .zip ဖြစ်ရပါမည်။","Addon archives must be 100 MB or smaller.":"Addon ဖိုင်သည် 100 MB ထက် မကြီးရပါ။","Enter a valid file size in MB.":"မှန်ကန်သော ဖိုင်အရွယ်အစား (MB) ထည့်ပါ။","Paste a new Drive link only if you are replacing the current archive.":"လက်ရှိဖိုင်ကို အစားထိုးမှသာ Drive လင့်ခ်အသစ် ထည့်ပါ။","Keep the archive private in Drive and share it as Viewer with the GOOGLE_SERVICE_ACCOUNT_EMAIL configured in Supabase Edge Function secrets.":"Addon ဖိုင်ကို Drive တွင် သီးသန့်ထားပြီး Supabase Edge Function Secret တွင် သတ်မှတ်ထားသော GOOGLE_SERVICE_ACCOUNT_EMAIL ကို Viewer အဖြစ် မျှဝေပါ။","Profile picture":"Profile ဓာတ်ပုံ","Choose a PNG, JPG or WebP image.":"PNG၊ JPG သို့မဟုတ် WebP ပုံကို ရွေးပါ။","Choose an image smaller than 8 MB.":"8 MB ထက်ငယ်သော ပုံကို ရွေးပါ။","Active browser profiles · live":"လက်ရှိအသုံးပြုနေသော Browser များ","Live count unavailable":"လက်ရှိအရေအတွက် မရနိုင်ပါ","Copied!":"ကူးယူပြီးပါပြီ။","Copy failed. Please select the ID manually.":"ကူးယူမရပါ။ ID ကို ကိုယ်တိုင်ရွေးချယ်ပါ။","MineCyber ID copied.":"MineCyber ID ကို ကူးယူပြီးပါပြီ။","Payment number copied.":"ငွေလက်ခံနံပါတ်ကို ကူးယူပြီးပါပြီ။","Copy failed. Please copy the number manually.":"ကူးယူမရပါ။ နံပါတ်ကို ကိုယ်တိုင်ကူးယူပါ။","Sign in to view your account ID.":"သင့်အကောင့် ID ကိုကြည့်ရန် အကောင့်ဝင်ပါ။","Signed out.":"အကောင့်မှ ထွက်ပြီးပါပြီ။","Search addons…":"Addon များကို ရှာဖွေပါ…","Upload addon":"Addon တင်ရန်","Account menu":"အကောင့်မီနူး","Website language":"ဝဘ်ဆိုက်ဘာသာစကား","Close":"ပိတ်ရန်","Back to addons":"Addon စာရင်းသို့ ပြန်သွားရန်","Account":"အကောင့်","Search":"ရှာဖွေရန်","Edit addon details":"Addon အသေးစိတ် ပြင်ဆင်ရန်","Edit addon":"Addon ပြင်ဆင်ရန်","by":"ဖန်တီးသူ","The image could not be displayed. Use the signed image link or check the Storage file.":"ပုံကို ပြသ၍မရပါ။ Signed image link ကို သုံးပါ သို့မဟုတ် Storage ဖိုင်ကို စစ်ဆေးပါ။","No transaction reference":"Transaction အချက်အလက် မရှိပါ","ID unavailable":"ID မရရှိနိုင်ပါ","MineCyber user":"MineCyber အသုံးပြုသူ","Deleted addon":"ဖျက်ထားသော Addon","Addon:":"Addon:","Edit details":"အသေးစိတ် ပြင်ဆင်ရန်","Update version":"ဗားရှင်းအသစ် တင်ရန်","Delete":"ဖျက်ရန်","Download access":"ဒေါင်းလုဒ် အသုံးပြုခွင့်","Unlimited with Premium":"Premium ဖြင့် အကန့်အသတ်မရှိ","Free · 5 downloads/day":"အခမဲ့ · တစ်နေ့ ဒေါင်းလုဒ် ၅ ကြိမ်","Premium label · free download":"Premium အမှတ်အသား · အခမဲ့ ဒေါင်းလုဒ်","Lifetime purchase recorded. Free accounts still have 5 downloads per day.":"တစ်သက်တာ ဝယ်ယူမှု မှတ်တမ်းတင်ပြီးပါပြီ။ Free အကောင့်များသည် တစ်နေ့ ဒေါင်းလုဒ် ၅ ကြိမ် ရရှိပါသေးသည်။","Optional lifetime purchase is under review. You can still download this addon within your daily limit.":"တစ်သက်တာ ဝယ်ယူမှုကို စစ်ဆေးနေဆဲဖြစ်သည်။ နေ့စဉ်ကန့်သတ်ချက်အတွင်း ဤ Addon ကို ဒေါင်းလုဒ်လုပ်နိုင်ပါသည်။","Preview content · connect Supabase for real files":"အစမ်းကြည့်ရှုမှုသာ · ဖိုင်အစစ်များအတွက် Supabase နှင့် ချိတ်ဆက်ပါ","Preparing secure download…":"လုံခြုံသော ဒေါင်းလုဒ်ကို ပြင်ဆင်နေသည်…","Preparing your secure download…":"သင့်အတွက် လုံခြုံသော ဒေါင်းလုဒ်ကို ပြင်ဆင်နေသည်…","Preparing download…":"ဒေါင်းလုဒ်ကို ပြင်ဆင်နေသည်…","Downloading…":"ဒေါင်းလုဒ်လုပ်နေသည်…","Download complete.":"ဒေါင်းလုဒ် ပြီးဆုံးပါပြီ။","New version published.":"ဗားရှင်းအသစ် တင်ပြီးပါပြီ။","Addon deleted.":"Addon ကို ဖျက်ပြီးပါပြီ။","Welcome to MineCyber.":"MineCyber မှ ကြိုဆိုပါသည်။","Signed in successfully.":"အကောင့်ဝင်ရောက်မှု အောင်မြင်ပါသည်။","Creating your account…":"အကောင့်ဖွင့်နေသည်…","Signing in…":"အကောင့်ဝင်နေသည်…","Passwords do not match.":"စကားဝှက်များ မကိုက်ညီပါ။","Use at least 8 characters for your password.":"စကားဝှက်တွင် အနည်းဆုံး စာလုံး ၈ လုံး ပါဝင်ရပါမည်။","Please choose a username.":"အသုံးပြုသူအမည် ရွေးချယ်ပါ။","Account creation failed. Please try again.":"အကောင့်ဖွင့်၍ မရပါ။ ထပ်မံကြိုးစားပါ။","Check your inbox to verify your MineCyber account.":"MineCyber အကောင့်ကို အတည်ပြုရန် သင့် Inbox ကို စစ်ဆေးပါ။","This is preview content. Real downloads need an addon with a private Drive file.":"ဤသည် အစမ်းကြည့်ရှုမှုဖြစ်သည်။ ဖိုင်အစစ်ကို ဒေါင်းလုဒ်လုပ်ရန် သီးသန့် Drive ဖိုင်ပါသော Addon လိုအပ်သည်။","Your session has expired. Please sign in again.":"သင့် Session သက်တမ်းကုန်သွားပါပြီ။ ပြန်လည်ဝင်ရောက်ပါ။","Myanmar description has not been added yet.":"မြန်မာဘာသာဖြင့် ဖော်ပြချက် မထည့်ရသေးပါ။"," · by ":" · ဖန်တီးသူ "," views · ":" ကြည့်ရှုမှု · "," downloads":" ဒေါင်းလုဒ်","PREMIUM":"ပရီမီယံ","Texture Packs":"Texture Pack များ","MineCyber home":"MineCyber ပင်မစာမျက်နှာ","Liquid Glass: On":"Liquid Glass ဖွင့်ထားသည်","Turn liquid glass off":"Liquid Glass ပိတ်ရန်","Addon library":"Addon စာကြည့်တိုက်","Filter by category":"အမျိုးအစားအလိုက် စစ်ထုတ်ရန်","you@example.com":"you@example.com","Your Minecraft name":"သင့် Minecraft အမည်","At least 8 characters":"အနည်းဆုံး စာလုံး ၈ လုံး","Enter your password again":"စကားဝှက်ကို ထပ်မံရိုက်ထည့်ပါ","Example: Better Survival":"ဥပမာ - Better Survival","e.g. 1.21.x":"ဥပမာ - 1.21.x","e.g. 1.0.0":"ဥပမာ - 1.0.0","Write the short description in English":"အင်္ဂလိပ်ဘာသာဖြင့် အကျဉ်းဖော်ပြချက် ရေးပါ။","Write the full description in English":"အင်္ဂလိပ်ဘာသာဖြင့် အသေးစိတ်ဖော်ပြချက် ရေးပါ။","https://drive.google.com/file/d/…":"https://drive.google.com/file/d/…","Better-Survival.mcaddon":"Better-Survival.mcaddon","e.g. 12.5":"ဥပမာ - 12.5","Optional setup steps":"ထည့်သွင်းအသုံးပြုရန် အဆင့်များ (ရွေးချယ်နိုင်သည်)","e.g. 3000":"ဥပမာ - 3000","Enter your transaction ID":"Transaction ID ထည့်ပါ","e.g. 1.2.0":"ဥပမာ - 1.2.0","Fixes, changes and new features":"ပြင်ဆင်ချက်များ၊ ပြောင်းလဲမှုများနှင့် လုပ်ဆောင်ချက်အသစ်များ","Better-Survival-1.2.mcaddon":"Better-Survival-1.2.mcaddon","Accepted payment methods and payment number":"လက်ခံသော ငွေပေးချေမှုနည်းလမ်းများနှင့် ဖုန်းနံပါတ်","Open KBZPay on Google Play":"Google Play တွင် KBZPay ဖွင့်ရန်","Open WavePay on Google Play":"Google Play တွင် WavePay ဖွင့်ရန်","Account suspended":"အကောင့် ဆိုင်းငံ့ထားသည်","Owner · Full access":"Owner · အပြည့်အဝ အသုံးပြုခွင့်","Admin · Addon creator":"Admin · Addon ဖန်တီးသူ","Free account":"Free အကောင့်","Sign in to generate your ID":"ID ရယူရန် အကောင့်ဝင်ပါ","Account ID is still loading":"အကောင့် ID ကို ဖွင့်နေဆဲဖြစ်သည်","Upload the new archive to the private MineCyber Drive folder first.":"ပထမဦးစွာ Addon ဖိုင်အသစ်ကို သီးသန့် MineCyber Drive ဖိုလ်ဒါသို့ တင်ပါ။","Sign in to add a profile picture.":"Profile ဓာတ်ပုံထည့်ရန် အကောင့်ဝင်ပါ။","Saving…":"သိမ်းဆည်းနေသည်…","Profile picture saved on this device.":"Profile ဓာတ်ပုံကို ဤစက်တွင် သိမ်းဆည်းပြီးပါပြီ။","Profile picture removed from this device.":"Profile ဓာတ်ပုံကို ဤစက်မှ ဖယ်ရှားပြီးပါပြီ။","Could not remove the profile picture.":"Profile ဓာတ်ပုံကို ဖယ်ရှား၍ မရပါ။","Your browser cannot prepare this image.":"သင့် Browser သည် ဤပုံကို ပြင်ဆင်၍ မရပါ။","Your browser could not compress this image.":"သင့် Browser သည် ဤပုံကို ချုံ့၍ မရပါ။","This photo is too large after compression. Try a different image.":"ပုံချုံ့ပြီးနောက် အရွယ်အစား ကြီးနေဆဲဖြစ်သည်။ အခြားပုံတစ်ပုံ ရွေးပါ။","Could not save this photo.":"ဤဓာတ်ပုံကို သိမ်းဆည်း၍ မရပါ။","This image could not be opened.":"ဤပုံကို ဖွင့်၍ မရပါ။","Email or password not recognised. If this is your first time here, choose “Create account”, register, and verify the email link first. If you already registered, use “Forgot password?” to reset your password.":"အီးမေးလ် သို့မဟုတ် စကားဝှက် မမှန်ပါ။ ပထမဆုံးအသုံးပြုသူဖြစ်ပါက “အကောင့်ဖွင့်ရန်” ကိုရွေးပြီး အီးမေးလ်အတည်ပြုပါ။ အကောင့်ရှိပြီးသားဆိုပါက “စကားဝှက်မေ့နေပါသလား” ကို အသုံးပြုပါ။","Please open the verification email from Supabase, confirm your email address, then return here and sign in.":"Supabase မှ အတည်ပြုအီးမေးလ်ကို ဖွင့်ပြီး အီးမေးလ်လိပ်စာကို အတည်ပြုပါ။ ထို့နောက် ဤနေရာသို့ ပြန်လာပြီး အကောင့်ဝင်ပါ။","An account may already exist with this email. Try signing in or use “Forgot password?”.":"ဤအီးမေးလ်ဖြင့် အကောင့်ဖွင့်ပြီးသား ဖြစ်နိုင်ပါသည်။ အကောင့်ဝင်ကြည့်ပါ သို့မဟုတ် “စကားဝှက်မေ့နေပါသလား” ကို အသုံးပြုပါ။","Your addon download is ready.":"သင့် Addon ဒေါင်းလုဒ် အသင့်ဖြစ်ပါပြီ။","Your payment must be linked to a MineCyber account.":"သင့်ငွေပေးချေမှုကို MineCyber အကောင့်နှင့် ချိတ်ဆက်ထားရပါမည်။","Choose your payment screenshot before submitting.":"မတင်ပြမီ ငွေပေးချေမှု Screenshot ကို ရွေးပါ။","Use a JPG, PNG or WebP payment screenshot.":"JPG၊ PNG သို့မဟုတ် WebP ငွေပေးချေမှု Screenshot ကို အသုံးပြုပါ။","Payment screenshot must be 10 MB or smaller.":"ငွေပေးချေမှု Screenshot သည် 10 MB ထက် မကြီးရပါ။","Uploading your screenshot securely…":"သင့် Screenshot ကို လုံခြုံစွာ တင်နေသည်…","Screenshot uploaded. Saving your payment request…":"Screenshot တင်ပြီးပါပြီ။ ငွေပေးချေမှု တောင်းဆိုချက်ကို သိမ်းဆည်းနေသည်…","Payment submitted successfully. Your screenshot is saved privately and is now waiting in the Owner panel for review.":"ငွေပေးချေမှု အောင်မြင်စွာ တင်ပြပြီးပါပြီ။ Screenshot ကို သီးသန့်သိမ်းထားပြီး Owner Panel တွင် စစ်ဆေးရန် စောင့်ဆိုင်းနေပါသည်။","Payment proof received and saved.":"ငွေပေးချေမှု အထောက်အထားကို လက်ခံသိမ်းဆည်းပြီးပါပြီ။"};
  const ENGLISH_TRANSLATIONS = new Map(Object.entries(MYANMAR_TRANSLATIONS).map(([english,myanmar]) => [myanmar,english]));
  let currentLanguage = (() => {
    try { return localStorage.getItem('minecyber-language') === 'en' ? 'en' : 'my'; }
    catch (_) { return 'my'; }
  })();

  function translateValue(value) {
    const text = String(value ?? '');
    const trimmed = text.trim();
    if (!trimmed) return text;
    let translated = currentLanguage === 'my'
      ? MYANMAR_TRANSLATIONS[trimmed]
      : ENGLISH_TRANSLATIONS.get(trimmed);
    if (!translated && currentLanguage === 'my') {
      let match = trimmed.match(/^(\d+) addon(s?) found$/i);
      if (match) translated = match[1] + ' ခုသော Addon ကို တွေ့ရှိပါသည်';
      match = trimmed.match(/^(\d+) request(s?) awaiting review$/i);
      if (match) translated = 'စစ်ဆေးရန် စောင့်ဆိုင်းနေသော တောင်းဆိုချက် ' + match[1] + ' ခု';
      match = trimmed.match(/^Browse the community library$/i);
      if (match) translated = MYANMAR_TRANSLATIONS['Browse the community library'];
    }
    if (!translated) {
      let match;
      if (currentLanguage === 'my') {
        match = trimmed.match(/^([\d,]+) views · ([\d,]+) downloads$/i);
        if (match) translated = match[1] + ' ကြည့်ရှုမှု · ' + match[2] + ' ဒေါင်းလုဒ်';
      } else {
        match = trimmed.match(/^([\d,]+) ကြည့်ရှုမှု · ([\d,]+) ဒေါင်းလုဒ်$/);
        if (match) translated = match[1] + ' views · ' + match[2] + ' downloads';
        match = trimmed.match(/^([\d,]+) ခုသော Addon ကို တွေ့ရှိပါသည်$/);
        if (match) translated = match[1] + ' addons found';
        match = trimmed.match(/^စစ်ဆေးရန် စောင့်ဆိုင်းနေသော တောင်းဆိုချက် ([\d,]+) ခု$/);
        if (match) translated = match[1] + ' request(s) awaiting review';
      }
    }
    if (!translated) return text;
    const prefix = text.slice(0, text.indexOf(trimmed));
    const suffix = text.slice(text.indexOf(trimmed) + trimmed.length);
    return prefix + translated + suffix;
  }

  function translateDom(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => {
      if (node.parentElement?.closest('#languageSelect')) return;
      const value = translateValue(node.nodeValue);
      if (value !== node.nodeValue) node.nodeValue = value;
    });
    const elements = [];
    if (root.nodeType === Node.ELEMENT_NODE) elements.push(root);
    if (root.querySelectorAll) elements.push(...root.querySelectorAll('*'));
    const attrs = ['placeholder','title','aria-label','alt'];
    elements.forEach(element => {
      if (element.closest?.('#languageSelect')) return;
      attrs.forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        const before = element.getAttribute(attribute);
        const after = translateValue(before);
        if (after !== before) element.setAttribute(attribute, after);
      });
    });
  }

  function setLanguage(language) {
    currentLanguage = language === 'en' ? 'en' : 'my';
    document.documentElement.lang = currentLanguage;
    try { localStorage.setItem('minecyber-language', currentLanguage); } catch (_) {}
    document.title = currentLanguage === 'my' ? 'MineCyber — Minecraft Addon များ' : 'MineCyber — Minecraft Addons';
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.content = currentLanguage === 'my' ? 'Minecraft Bedrock Addon များကို ရှာဖွေမျှဝေနိုင်သော MineCyber။' : 'Discover and share Minecraft Bedrock addons on MineCyber.';
    const selector = $('languageSelect');
    if (selector) selector.value = currentLanguage;
    translateDom(document.body);
    renderAddons();
    if (selectedAddon && !$('detailPage').hidden) renderDetail();
    const ownerModal = $('ownerModal');
    if (ownerModal && !ownerModal.hidden) {
      const activeTab = document.querySelector('[data-owner-tab].active')?.dataset.ownerTab || 'users';
      renderOwnerTab(activeTab);
    }
  }

  const languageObserver = new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'characterData') translateDom(record.target.parentElement || document.body);
      else record.addedNodes?.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) translateDom(node.nodeType === Node.TEXT_NODE ? node.parentElement : node);
      });
      if (record.type === 'attributes') translateDom(record.target);
    });
  });
  languageObserver.observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','alt']});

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
  function validAddonFileName(name = '') {
    return /\.(mcaddon|mcpack|mcworld|zip)$/i.test(String(name).trim());
  }

  const demoAddons = [
    {id:'demo-better-survival',slug:'better-survival',title:'Better Survival',short_description:'Small survival improvements for your next world.',description:'Make your survival world feel fresh with useful quality-of-life changes, new crafting options and little details that make exploring more fun.\n\nDesigned to keep the familiar Minecraft feeling while adding a few useful extras.',category:'Mods',minecraft_versions:['1.21.x'],latest_version:'1.4.0',creator_name:'MineCyber Team',download_count:1842,is_premium:false,created_at:'2026-11-20T00:00:00Z',updated_at:'2026-11-23T00:00:00Z',cover_style:'cover-moss',icon:'🌿',file_size:0,instructions:'Download the .mcaddon file and open it with Minecraft. Activate the behavior pack and resource pack in your world settings.'},
    {id:'demo-soft-textures',slug:'soft-textures',title:'Soft Textures',short_description:'A calm, softer look for blocks and items.',description:'A gentle texture refresh with a clean palette and softer visual details. A good fit for builders who want a quieter look without changing the feeling of the game.',category:'Texture Packs',minecraft_versions:['1.20.x','1.21.x'],latest_version:'2.0.1',creator_name:'GreenPixel',download_count:1210,is_premium:false,created_at:'2026-11-18T00:00:00Z',updated_at:'2026-11-22T00:00:00Z',cover_style:'cover-sky',icon:'🌱',file_size:0,instructions:'Open the .mcpack file with Minecraft, then enable it under Global Resources or your world resource packs.'},
    {id:'demo-mountain-home',slug:'mountain-home',title:'Mountain Home',short_description:'A quiet mountain starter world.',description:'A small starter base tucked into a mountain valley. Explore the surrounding hills, build your own village and make the landscape your home.',category:'Maps',minecraft_versions:['1.21.x'],latest_version:'1.0.0',creator_name:'CloudBuilds',download_count:936,is_premium:false,created_at:'2026-11-15T00:00:00Z',updated_at:'2026-11-15T00:00:00Z',cover_style:'cover-gold',icon:'🏡',file_size:0,instructions:'Open the .mcworld file with Minecraft. The world will appear in your world list.'},
    {id:'demo-ember-tools',slug:'ember-tools',title:'Ember Tools',short_description:'A warm-toned set of tools and equipment.',description:'A compact equipment pack with a warm, copper-inspired style. Made for players who like a little extra character in their survival gear.',category:'Mods',minecraft_versions:['1.21.x'],latest_version:'1.2.2',creator_name:'BlockForge',download_count:802,is_premium:true,created_at:'2026-11-12T00:00:00Z',updated_at:'2026-11-21T00:00:00Z',cover_style:'cover-ember',icon:'⚒️',file_size:0,instructions:'Open the addon file with Minecraft and activate both packs in your world settings.'},
    {id:'demo-night-sky',slug:'night-sky',title:'Night Sky',short_description:'A darker sky and a calmer night atmosphere.',description:'An atmospheric visual pack for players who enjoy a darker sky and a more peaceful nighttime look.',category:'Shaders',minecraft_versions:['1.20.x','1.21.x'],latest_version:'1.1.0',creator_name:'LumaCraft',download_count:671,is_premium:false,created_at:'2026-11-10T00:00:00Z',updated_at:'2026-11-19T00:00:00Z',cover_style:'cover-violet',icon:'🌙',file_size:0,instructions:'Open the .mcpack file with Minecraft and enable the resource pack.'},
    {id:'demo-frozen-peaks',slug:'frozen-peaks',title:'Frozen Peaks',short_description:'A small icy exploration map.',description:'Explore a quiet frozen landscape with icy ridges, hidden paths and a small cabin to get you started.',category:'Maps',minecraft_versions:['1.21.x'],latest_version:'1.0.2',creator_name:'NorthCraft',download_count:529,is_premium:false,created_at:'2026-11-08T00:00:00Z',updated_at:'2026-11-18T00:00:00Z',cover_style:'cover-ice',icon:'❄️',file_size:0,instructions:'Open the .mcworld file with Minecraft to import the map.'},
    {id:'demo-golden-hour',slug:'golden-hour',title:'Golden Hour',short_description:'Warm colours for cozy building sessions.',description:'A warm, golden visual refresh that gives your builds a cozy atmosphere. Designed for everyday play and creative worlds.',category:'Texture Packs',minecraft_versions:['1.21.x'],latest_version:'1.0.0',creator_name:'SoftBlocks',download_count:412,is_premium:false,created_at:'2026-11-05T00:00:00Z',updated_at:'2026-11-05T00:00:00Z',cover_style:'cover-gold',icon:'☀️',file_size:0,instructions:'Open the .mcpack file and activate it in your resource pack settings.'}
  ];

  const demoMyanmar = {
    'demo-better-survival': ['အသက်ရှင်ကျန်ရစ်မှုအတွက် အသုံးဝင်သော ပြင်ဆင်မှုများ။','အသစ်သော Crafting ရွေးချယ်စရာများ၊ အဆင်ပြေစေသော ပြောင်းလဲမှုများနှင့် စူးစမ်းလေ့လာမှုကို ပိုမိုပျော်ရွှင်စေမည့် အသေးစိတ်အချက်များဖြင့် Survival ကမ္ဘာကို ပိုမိုစိတ်ဝင်စားဖွယ် ပြုလုပ်ပါ။'],
    'demo-soft-textures': ['Block နှင့် Item များကို နူးညံ့သန့်ရှင်းသော အသွင်အပြင်ပေးသည်။','အရောင်အသွေးသန့်ရှင်းပြီး ရုပ်ထွက်အသေးစိတ်များ နူးညံ့သော Texture ပြောင်းလဲမှုဖြစ်သည်။ ဂိမ်း၏ မူလခံစားချက်ကို မပြောင်းဘဲ တည်ဆောက်ရေးဝါသနာရှင်များအတွက် သင့်တော်သည်။'],
    'demo-mountain-home': ['တောင်တန်းပေါ်ရှိ အေးချမ်းသော စတင်ကမ္ဘာ။','တောင်ကြားအတွင်း တည်ရှိသော အိမ်ငယ်တစ်ခုမှ စတင်ပါ။ ပတ်ဝန်းကျင်တောင်ကုန်းများကို စူးစမ်းပြီး ကိုယ်ပိုင်ရွာတည်ဆောက်ကာ ဤရှုခင်းကို သင့်အိမ်အဖြစ် ဖန်တီးပါ။'],
    'demo-ember-tools': ['နွေးထွေးသောအရောင်ရှိသည့် ကိရိယာနှင့် ပစ္စည်းများ။','ကြေးနီရောင်စတိုင်ဖြင့် ဖန်တီးထားသော ကိရိယာနှင့် ပစ္စည်းအထုပ်ဖြစ်သည်။ Survival ကိရိယာများကို ထူးခြားသောအသွင်အပြင်ပေးလိုသူများအတွက် ပြုလုပ်ထားသည်။'],
    'demo-night-sky': ['ညအချိန်ကို ပိုမိုအေးချမ်းစေသော ကောင်းကင်အရောင်။','ညကောင်းကင်ကို ပိုမိုမှောင်မိုက်စေပြီး ညအချိန်တွင် အေးချမ်းသောအသွင်အပြင်ကို နှစ်သက်သူများအတွက် ဖန်တီးထားသော Visual Pack ဖြစ်သည်။'],
    'demo-frozen-peaks': ['ရေခဲတောင်တန်းများကို စူးစမ်းနိုင်သော မြေပုံငယ်။','ရေခဲတောင်တန်းများ၊ လျှို့ဝှက်လမ်းကြောင်းများနှင့် စတင်နေထိုင်ရန် အိမ်ငယ်တစ်လုံးပါဝင်သော အေးချမ်းသည့် ရေခဲမြေပြင်ကို စူးစမ်းပါ။'],
    'demo-golden-hour': ['အေးချမ်းသော အဆောက်အအုံများအတွက် နွေးထွေးသည့်အရောင်။','အဆောက်အအုံများကို နွေးထွေးပြီး သက်တောင့်သက်သာရှိစေမည့် ရွှေရောင်အသွင်အပြင်ဖြင့် ပြောင်းလဲပေးသည်။ နေ့စဉ်ကစားခြင်းနှင့် Creative ကမ္ဘာများအတွက် သင့်တော်သည်။']
  };
  demoAddons.forEach(addon => {
    const localized = demoMyanmar[addon.id];
    if (localized) { addon.short_description_my = localized[0]; addon.description_my = localized[1]; }
  });

  let supabase = null;
  let isConnected = false;
  let currentUser = null;
  let profile = null;
  let currentRole = 'guest';
  let currentCategory = 'All';
  let addonList = [...demoAddons];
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
  const isPremium = () => isOwner() || (!!profile && profile.plan === 'premium' && profile.premium_until && new Date(profile.premium_until).getTime() > Date.now());
  const isDemoAddon = (addon) => String(addon?.id || '').startsWith('demo-');

  function showToast(message, kind = 'normal') {
    const toast = $('toast');
    toast.textContent = translateValue(message);
    toast.style.borderColor = kind === 'error' ? 'rgba(233,154,154,.35)' : '';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  function openModal(id) { $(id).hidden = false; document.body.style.overflow = 'hidden'; }
  function closeModal(id) { $(id).hidden = true; if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.style.overflow = ''; }
  function setMessage(id, message, error = false) { const node=$(id); node.textContent=message ? translateValue(message) : ''; node.classList.toggle('error', !!error); }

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

  function getCoverUrl(addon) {
    if (addon.cover_url) return addon.cover_url;
    if (addon.cover_path && isConnected) return supabase.storage.from('addon-covers').getPublicUrl(addon.cover_path).data.publicUrl;
    return '';
  }
  function cardMarkup(addon) {
    const cover = getCoverUrl(addon);
    const style = addon.cover_style || 'cover-moss';
    const image = cover ? `<img loading="lazy" decoding="async" src="${escapeHtml(cover)}" alt="${escapeHtml(addon.title)} cover">` : `<div class="cover-art ${escapeHtml(style)}"><span class="cover-icon">${escapeHtml(addon.icon || '🧱')}</span></div>`;
    const accessBadge = addon.lifetime_access_enabled
      ? `<span class="addon-access-badge addon-lifetime-badge">Optional lifetime · ${Number(addon.lifetime_price_mmk||0).toLocaleString('en-US')} MMK</span>`
      : addon.is_premium ? '<span class="addon-access-badge addon-premium-badge">Premium label · free download</span>' : '';
    return `<article class="addon-card" data-addon="${escapeHtml(addon.id)}" tabindex="0" role="button" aria-label="View ${escapeHtml(addon.title)}"><div class="addon-cover">${image}</div><span class="addon-name">${escapeHtml(addon.title)}</span><span class="addon-stats">${Number(addon.view_count||0).toLocaleString('en-US')} views · ${Number(addon.download_count||0).toLocaleString('en-US')} downloads</span>${accessBadge}</article>`;
  }
  function renderAddons() {
    const term = $('searchInput').value.trim().toLowerCase();
    let items = addonList.filter((addon) => (currentCategory === 'All' || addon.category === currentCategory) && `${addon.title} ${addon.short_description || ''} ${addon.short_description_my || ''} ${addon.description || ''} ${addon.description_my || ''} ${addon.category || ''}`.toLowerCase().includes(term));
    const sort = $('sortSelect').value;
    if (sort === 'popular') items.sort((a,b) => (b.view_count||0)-(a.view_count||0) || (b.download_count||0)-(a.download_count||0));
    else if (sort === 'name') items.sort((a,b) => a.title.localeCompare(b.title));
    else items.sort((a,b) => new Date(b.created_at||0)-new Date(a.created_at||0));
    $('addonGrid').innerHTML = items.map(cardMarkup).join('');
    $('emptyState').hidden = items.length > 0;
    $('resultsLabel').textContent = term || currentCategory !== 'All' ? `${items.length} addon${items.length===1?'':'s'} found` : 'Browse the community library';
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
    roleTag.hidden = guest || !!profile?.is_suspended || !['owner','admin'].includes(currentRole);
    roleTag.textContent = isOwner() ? 'OWNER' : currentRole === 'admin' ? 'ADMIN' : '';
    $('menuName').textContent = guest ? 'Guest' : username;
    $('menuEmail').textContent = guest ? 'Browsing as guest' : currentUser.email;
    $('profileStatus').textContent = guest ? 'Guest · Browse only' : profile?.is_suspended ? 'Account suspended' : isOwner() ? 'Owner · Full access' : isAdmin() ? 'Admin · Addon creator' : isPremium() ? `Premium active · until ${formatDate(profile.premium_until)}` : 'Free account';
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
    $('uploadButton').hidden = !isAdmin();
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

    const { data, error } = await supabase
      .from('profiles')
      .select('id,account_id,username,email,role,plan,premium_until,avatar_url,is_suspended')
      .eq('id', userAtStart.id)
      .maybeSingle();

    if (currentUser?.id !== userAtStart.id) return;

    profile = data || null;
    if (!error && data) {
      currentRole = data.role || 'user';
    } else {
      if (error) console.error('MineCyber profile lookup failed:', error);
      // Owner status is decided by Supabase, not by client-side account metadata.
      try {
        const { data: ownerStatus, error: ownerError } = await supabase.rpc('is_owner');
        if (currentUser?.id !== userAtStart.id) return;
        currentRole = !ownerError && ownerStatus === true ? 'owner' : (data?.role || 'user');
      } catch (ownerError) {
        console.error('MineCyber secure owner check failed:', ownerError);
        currentRole = data?.role || 'user';
      }
      if (error) showToast('Your account details could not fully load. Owner access was checked securely.', 'error');
    }

    if (currentUser?.id !== userAtStart.id) return;
    const { data: usage, error: usageError } = await supabase.rpc('get_daily_download_usage');
    if (currentUser?.id !== userAtStart.id) return;
    if (!usageError && usage) dailyUsage = Number(usage.used || 0);
    renderAccount();
  }

  async function loadAddons() {
    if (!isConnected) {
      addonList = [...demoAddons];
      $('libraryFootnote').textContent = 'Preview mode · Add Supabase settings to enable real accounts and shared uploads.';
      renderAddons();
      return;
    }

    const queryPublished = (columns) => supabase
      .from('addons')
      .select(columns)
      .eq('status', 'published')
      .order('created_at', { ascending: false });
    const fullColumns = 'id,slug,title,short_description,short_description_my,description,description_my,category,cover_path,creator_name,minecraft_versions,latest_version,file_path,drive_file_id,file_name,file_size,instructions,is_premium,lifetime_access_enabled,lifetime_price_mmk,download_count,view_count,created_at,updated_at,creator_id,status';
    let { data, error } = await queryPublished(fullColumns);

    if (error) {
      console.warn('MineCyber full addon query failed; trying compatible columns:', error);
      const compatibleColumns = 'id,slug,title,short_description,description,category,cover_path,creator_name,minecraft_versions,latest_version,file_path,drive_file_id,file_name,file_size,instructions,is_premium,download_count,view_count,created_at,updated_at,creator_id,status';
      const fallback = await queryPublished(compatibleColumns);
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      console.error('MineCyber online addon library could not load:', error);
      addonList = [];
      $('libraryFootnote').innerHTML = 'The addon library could not connect. <button type="button" class="owner-action" id="retryAddonLoad">Try again</button>';
      showToast('Could not load the addon library. Check your connection and try again.', 'error');
      renderAddons();
      return;
    }

    addonList = data || [];
    $('libraryFootnote').textContent = 'New worlds start here.';
    renderAddons();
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
    if (!isConnected || !addon || isDemoAddon(addon) || (currentUser?.id && addon.creator_id === currentUser.id)) return;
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
    const art=cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(addon.title)} cover">` : `<div class="detail-art ${escapeHtml(addon.cover_style||'cover-moss')}">${escapeHtml(addon.icon||'🧱')}</div>`;
    const canManage = !!currentUser && (isOwner() || (isAdmin() && currentRole==='admin' && addon.creator_id===currentUser.id));
    let history = []; let screenshots = [];
    let lifetimeOwned = false;
    let lifetimePurchasePending = false;
    selectedAddonLifetimeOwned = false;
    if (isConnected && !isDemoAddon(addon)) {
      const [versionsResult, screenshotsResult] = await Promise.all([
        supabase.from('addon_versions').select('id,version,changelog,file_size,created_at').eq('addon_id',addon.id).order('created_at',{ascending:false}).limit(8),
        supabase.from('addon_screenshots').select('image_path').eq('addon_id',addon.id).order('created_at',{ascending:true})
      ]);
      history = versionsResult.data || []; screenshots = screenshotsResult.data || [];
    }
    if (isConnected && currentUser && !isDemoAddon(addon)) {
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
          <p class="detail-sub">${escapeHtml((currentLanguage === 'my' ? ({'Mods':'Mod များ','Texture Packs':'Texture Pack များ','Maps':'မြေပုံများ','Skins':'Skin များ','Shaders':'Shader များ'}[addon.category] || addon.category) : addon.category)||'Addon')} · by ${escapeHtml(addon.creator_name||'Community')} · ${Number(addon.view_count||0).toLocaleString()} views · ${Number(addon.download_count||0).toLocaleString()} downloads</p>
          <p class="detail-description">${escapeHtml(currentLanguage === 'my' ? (addon.description_my || addon.short_description_my || 'Myanmar description has not been added yet.') : (addon.description || addon.short_description || 'No description has been added yet.'))}</p>
          ${screenshots.length?`<section class="detail-block"><h3>Screenshots</h3><div class="screenshot-grid">${screenshots.map(item=>{const url=supabase.storage.from('addon-covers').getPublicUrl(item.image_path).data.publicUrl;return `<img loading="lazy" src="${escapeHtml(url)}" alt="${escapeHtml(addon.title)} screenshot">`;}).join('')}</div></section>`:''}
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
          ${lifetimeEnabled && !lifetimeOwned
            ? (lifetimePurchasePending
              ? '<p class="modal-footnote">Optional lifetime purchase is under review. You can still download this addon within your daily limit.</p>'
              : '<button class="secondary-button detail-download" id="buyLifetimeAddonButton" type="button">Optional lifetime purchase · '+lifetimePrice.toLocaleString('en-US')+' MMK</button>')
            : lifetimeEnabled && lifetimeOwned
              ? '<p class="modal-footnote">Lifetime purchase recorded. Free accounts still have 5 downloads per day.</p>'
              : ''}
          ${canManage?`<div class="detail-actions"><button class="secondary-button" id="editAddonButton">Edit details</button><button class="secondary-button" id="updateAddonButton">Update version</button><button class="secondary-button danger-text" id="deleteAddonButton">Delete</button></div>`:''}
          ${!isConnected?'<p class="modal-footnote">Preview content · connect Supabase for real files</p>':''}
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
    // Show the signed-in state immediately. Profile, plan and appearance data
    // are secondary and must never keep the login form stuck open.
    currentUser = user;
    profile = null;
    currentRole = 'user';
    dailyUsage = 0;
    renderAccount();
    closeModal('authModal');
    showToast(successMessage);

    // The deferred Auth listener reloads the profile and owner role after
    // Supabase releases its internal Auth lock. Load appearance separately.
    window.setTimeout(() => {
      loadGlassPreference().catch(error => {
        console.error('MineCyber appearance hydration failed after sign-in:', error);
        applyGlassPreference();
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
          setMessage('authMessage','Account created. Check your inbox (including Spam) and click the verification link. Then return here and sign in.');
          showToast('Check your inbox to verify your MineCyber account.');
        }
      } else {
        const {data,error}=await supabase.auth.signInWithPassword({email,password});
        if (error) {
          const code=String(error.code||'');
          const message=String(error.message||'');
          if (code==='invalid_credentials' || /invalid login credentials/i.test(message)) {
            throw new Error('Email or password not recognised. If this is your first time here, choose “Create account”, register, and verify the email link first. If you already registered, use “Forgot password?” to reset your password.');
          }
          if (code==='email_not_confirmed' || /email not confirmed/i.test(message)) {
            throw new Error('Please open the verification email from Supabase, confirm your email address, then return here and sign in.');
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
    if (!isAdmin()) return;
    currentEditAddon=addon;
    $('uploadForm').reset();$('coverPreviewWrap').hidden=true;$('coverPreviewImage').removeAttribute('src');
    $('uploadTitle').textContent=addon?'Edit addon details':'Upload an addon';
    $('publishAddonButton').textContent=addon?'Save changes':'Publish addon';
    $('addonTitle').value=addon?.title||'';$('addonCategory').value=addon?.category||'Mods';$('addonVersion').value=(addon?.minecraft_versions||[]).join(', ')||'1.21.x';$('addonReleaseVersion').value=addon?.latest_version||'1.0.0';$('addonShort').value=addon?.short_description||'';$('addonShortMy').value=addon?.short_description_my||'';$('addonDescription').value=addon?.description||'';$('addonDescriptionMy').value=addon?.description_my||'';$('addonInstructions').value=addon?.instructions||'';$('addonPremiumOnly').checked=!!addon?.is_premium;$('addonDriveFile').value='';$('addonDriveFileName').value=addon?.file_name||'';$('addonDriveFileSize').value=addon?.file_size?String((addon.file_size/1048576).toFixed(2)):'';
    $('addonCover').required=!addon;$('addonDriveFile').required=!addon;$('addonDriveFileName').required=true;$('addonReleaseVersion').readOnly=!!addon;
    $('ownerLifetimeSettings').hidden=!isOwner();
    $('addonLifetimeEnabled').checked=!!addon?.lifetime_access_enabled;
    $('addonLifetimePrice').value=addon?.lifetime_price_mmk ? String(addon.lifetime_price_mmk) : '';
    $('lifetimePriceField').hidden=!addon?.lifetime_access_enabled;
    $('addonPremiumOnly').disabled=!!addon?.lifetime_access_enabled;
    if(addon?.cover_path&&isConnected){const existingCover=supabase.storage.from('addon-covers').getPublicUrl(addon.cover_path).data.publicUrl;$('coverPreviewImage').src=existingCover;$('coverPreviewWrap').hidden=false;}
    setMessage('uploadMessage',addon?'Paste a new Drive link only if you are replacing the current archive.':'Keep the archive private in Drive and share it as Viewer with the GOOGLE_SERVICE_ACCOUNT_EMAIL configured in Supabase Edge Function secrets.');
    openModal('uploadModal');
  }

  async function uploadFile(bucket,path,file) {
    const {error}=await supabase.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type||undefined,cacheControl:'3600'});
    if (error) throw error;
    return path;
  }
  async function saveAddon(event) {
    event.preventDefault();
    if (!isConnected || !isAdmin() || !currentUser) { setMessage('uploadMessage','Sign in with an Admin or Owner account after connecting Supabase.',true); return; }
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
      if(!validAddonFileName(fileName))throw new Error('File name must end in .mcaddon, .mcpack, .mcworld or .zip.');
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
      const record={title,slug:currentEditAddon?.slug||slugify(title)+'-'+stamp.slice(-4),short_description:$('addonShort').value.trim(),short_description_my:$('addonShortMy').value.trim(),description:$('addonDescription').value.trim(),description_my:$('addonDescriptionMy').value.trim(),category:$('addonCategory').value,minecraft_versions:$('addonVersion').value.split(',').map(x=>x.trim()).filter(Boolean),cover_path,file_path,drive_file_id:driveId,file_name:fileName,file_size:fileSize,instructions:$('addonInstructions').value.trim(),is_premium:premiumOnly,latest_version:currentEditAddon?.latest_version||releaseVersion,creator_id:currentEditAddon?.creator_id||currentUser.id,creator_name:profile?.username||currentUser.email.split('@')[0],status:'published',updated_at:new Date().toISOString()};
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
    if(!isConnected||!currentUpdateAddon||!currentUser||!isAdmin())return;
    const driveId=parseDriveFileId($('newDriveFile').value);
    const fileName=$('newDriveFileName').value.trim();
    const sizeInput=$('newDriveFileSize').value.trim();
    const fileSize=sizeInput?Math.round(Number(sizeInput)*1048576):0;
    if(!driveId){setMessage('updateMessage','Paste a valid Google Drive file link or file ID.',true);return;}
    if(!validAddonFileName(fileName)){setMessage('updateMessage','File name must end in .mcaddon, .mcpack, .mcworld or .zip.',true);return;}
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
    const canDelete = isOwner() || (isAdmin() && currentRole === 'admin' && selectedAddon?.creator_id === currentUser?.id);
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
    if (!isConnected || isDemoAddon(addon)) {
      showToast('This is preview content. Real downloads need an addon with a private Drive file.');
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
          amount_mmk: 5000,
          status: 'pending'
        })
        .select('id,account_id,proof_path,status,created_at')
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
      $('ownerPanelContent').innerHTML=`<div class="table-scroll"><table class="owner-table"><thead><tr><th>User / Account ID</th><th>Plan</th><th>Role</th><th>Access</th></tr></thead><tbody>${(data||[]).map(user=>`<tr><td><strong>${escapeHtml(user.username||user.email||'User')}</strong><br><span class="muted-inline">${escapeHtml(user.email||'')}</span><br><span class="account-id-inline">${escapeHtml(user.account_id||'—')}</span></td><td>${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'Premium':'Free'}<br><button class="owner-action" data-premium-user="${escapeHtml(user.id)}" data-premium-active="${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'true':'false'}">${user.plan==='premium'&&user.premium_until&&new Date(user.premium_until)>new Date()?'Remove':'Add 1 month'}</button></td><td><select data-role-user="${escapeHtml(user.id)}" ${user.role==='owner'?'disabled':''}><option value="user" ${user.role==='user'?'selected':''}>User</option><option value="admin" ${user.role==='admin'?'selected':''}>Admin</option></select></td><td>${user.role==='owner'?'Protected':`<button class="owner-action" data-suspend-user="${escapeHtml(user.id)}" data-suspended="${user.is_suspended?'true':'false'}">${user.is_suspended?'Restore':'Suspend'}</button>`}</td></tr>`).join('')}</tbody></table></div><p class="modal-footnote">The MineCyber ID is permanent and can be used to match payment receipts to an account.</p>`;
      $('ownerPanelContent').querySelectorAll('[data-role-user]').forEach(select=>select.addEventListener('change',async()=>{const {error}=await supabase.rpc('set_user_role',{p_user_id:select.dataset.roleUser,p_role:select.value});if(error){showToast(error.message,'error');return;}showToast('User role updated.');}));
      $('ownerPanelContent').querySelectorAll('[data-suspend-user]').forEach(button=>button.addEventListener('click',async()=>{const suspend=button.dataset.suspended!=='true';if(!window.confirm(`${suspend?'Suspend':'Restore'} this account?`))return;const {error}=await supabase.rpc('set_user_suspension',{p_user_id:button.dataset.suspendUser,p_suspended:suspend});if(error){showToast(error.message,'error');return;}showToast(suspend?'Account suspended.':'Account restored.');await renderOwnerTab('users');}));
      $('ownerPanelContent').querySelectorAll('[data-premium-user]').forEach(button=>button.addEventListener('click',async()=>{const active=button.dataset.premiumActive!=='true';if(!window.confirm(`${active?'Grant one month of Premium':'Remove Premium from'} this account?`))return;const {error}=await supabase.rpc('set_user_premium',{p_user_id:button.dataset.premiumUser,p_active:active});if(error){showToast(error.message,'error');return;}showToast(active?'One month of Premium added.':'Premium removed.');await renderOwnerTab('users');}));
    } else {
      $('ownerPanelContent').innerHTML = '<div class="payments-loading"><span class="loading-dot"></span> Loading pending payments and private proof images…</div>';
      const {data,error}=await supabase
        .from('premium_payment_requests')
        .select('id,user_id,account_id,proof_path,reference,amount_mmk,status,created_at,profiles!premium_payment_requests_user_id_fkey(username,email,account_id)')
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
                  <button class="primary-button" data-review="approve" data-request="${escapeHtml(req.id)}">Approve · 1 month</button>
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
      startOnlinePresence();
      loadGlassPreference();
      supabase.auth.getSession().then(async({data})=>{currentUser=data.session?.user||null;await loadProfile();await loadAddons();});
      // Keep the Auth listener synchronous. Do not await Supabase queries while
      // Supabase Auth is notifying subscribers; defer follow-up work until after
      // the auth event has finished so sign-in cannot get stuck on the auth lock.
      supabase.auth.onAuthStateChange((event, session) => {
        currentUser = session?.user || null;
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          window.setTimeout(() => {
            Promise.resolve().then(async () => {
              await loadProfile();
              await loadAddons();
            }).catch(error => {
              console.error('Could not refresh MineCyber after an auth change:', error);
            });
          }, 0);
        }
      });
    } else {
      isConnected=false;currentUser=null;profile=null;currentRole='guest';renderAccount();
      $('libraryFootnote').textContent='Preview mode · Add Supabase settings to enable real accounts and shared uploads.';
      loadAddons();
    }
  }

  $('libraryFootnote').addEventListener('click',event=>{
    if(event.target.closest('#retryAddonLoad')) loadAddons();
  });
  $('languageSelect').addEventListener('change',event=>setLanguage(event.target.value));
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

  // Burmese is the default for first-time visitors; their selection is saved locally.
  setLanguage(currentLanguage);

  // The static preview remains browsable without Supabase credentials.
  setAuthMode('signup');
  applyGlassPreference();
  setConnectedClient();
})();