const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow','GET');
    return res.status(405).json({ok:false,message:'GET only'});
  }
  try {
    const response = await fetch(SUPABASE_URL + '/auth/v1/settings', {
      headers:{'apikey':SUPABASE_KEY,'Authorization':'Bearer ' + SUPABASE_KEY}
    });
    if (!response.ok) {
      return res.status(502).json({ok:false,upstreamStatus:response.status,message:'Supabase Auth is not responding correctly.'});
    }
    return res.status(200).json({ok:true,message:'MineCyber account service is reachable.'});
  } catch (error) {
    console.error('MineCyber auth health check failed:',error?.message || 'upstream fetch failed');
    return res.status(502).json({ok:false,message:'Could not reach Supabase Auth from the website server.'});
  }
};
