import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, 'Content-Type': 'application/json' },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Authentication required' }, 401);

  const callerClient = createClient(url, anon, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: authData, error: authError } = await callerClient.auth.getUser();
  if (authError || !authData.user) return json({ error: 'Invalid session' }, 401);
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: callerProfile, error: callerProfileError } = await admin.from('profiles')
    .select('id, role').eq('id', authData.user.id).single();
  if (callerProfileError || !['admin', 'owner'].includes(callerProfile.role)) return json({ error: 'Admin access required' }, 403);

  let targetUserId: string;
  try { ({ targetUserId } = await req.json()); } catch { return json({ error: 'Invalid request body' }, 400); }
  if (!targetUserId || targetUserId === callerProfile.id) return json({ error: 'Invalid target account' }, 400);
  const OWNER_ID = '69c31ed0-13ee-4d82-a807-b3633992d11f';
  if (targetUserId === OWNER_ID) return json({ error: 'The owner account is protected' }, 403);

  const { data: target, error: targetError } = await admin.from('profiles')
    .select('id, role').eq('id', targetUserId).maybeSingle();
  if (targetError || !target) return json({ error: 'Account not found' }, 404);
  if (target.role === 'owner') return json({ error: 'The owner account is protected' }, 403);
  if (target.role === 'admin' && callerProfile.role !== 'owner') {
    return json({ error: 'Only the owner can delete an admin account' }, 403);
  }

  // Remove this account's private avatar objects before deleting Auth; comments are anonymized by FK SET NULL.
  const { data: files } = await admin.storage.from('profile-avatars').list(targetUserId, { limit: 1000 });
  if (files?.length) {
    const paths = files.filter((f) => f.name && !f.name.endsWith('/')).map((f) => `${targetUserId}/${f.name}`);
    if (paths.length) {
      const { error: storageError } = await admin.storage.from('profile-avatars').remove(paths);
      if (storageError) return json({ error: `Avatar cleanup failed: ${storageError.message}` }, 500);
    }
  }
  const { error: deleteError } = await admin.auth.admin.deleteUser(targetUserId);
  if (deleteError) return json({ error: deleteError.message }, 500);
  return json({ success: true });
});
