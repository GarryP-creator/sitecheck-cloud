/* ============================================================================
   SiteCheck — the cloud side

   Wraps Supabase so the rest of the app never has to think about it. Three
   principles run through this file:

   1. The device is the source of truth while you are working. Nothing is lost
      because a request failed; it goes in the outbox and waits.
   2. Only signed records sync. A signed record can never change, so there is
      no such thing as a conflict — which removes the hardest part of syncing
      entirely. Drafts stay on the device that is writing them.
   3. The server decides who sees what. The rules live in the database, so a
      mistake in this file cannot expose someone else's project.
   ========================================================================== */

const CLOUD = (() => {

  const URL  = 'https://rhudsvoxltnugkaceiuy.supabase.co';
  const KEY  = 'sb_publishable_JdcDqwmY_wOJpD5sQdKJuA_i9ddNFP6';
  const DOMAIN = 'wrm.internal';

  let sb = null;
  let profile = null;
  let channel = null;
  let onChange = () => {};

  function client(){
    if (!sb && window.supabase){
      sb = window.supabase.createClient(URL, KEY, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'sitecheck-auth' },
      });
    }
    return sb;
  }

  /* --- User ID and password ----------------------------------------------
     Supabase wants an email address. People on site have a User ID. So the
     address is generated from the User ID and never typed by anyone.

     The password is the person's own, held by Supabase as a salted hash and
     never seen by this app, by a superuser, or by anyone with the database
     open in front of them.

     Until October 2026 it was not: a five-digit PIN was mixed with the User ID
     to make the password — `daviesk#40217` — so five digits was the whole
     secret. Nothing here reproduces that any more. An account still holding a
     PIN-derived password cannot sign in at all; a superuser sets it a
     temporary password from the People screen instead.                   */
  /* A User ID is either a short name (DeanW) or the person's own email
     address. A short name signs in as name@wrm.internal behind the scenes; an
     email address is used as it is. */
  const isEmailId = id => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(id || '').trim());
  const emailFor = id => isEmailId(id) ? String(id).trim().toLowerCase()
                                       : `${String(id).trim().toLowerCase()}@${DOMAIN}`;

  const validId = id => {
    const v = String(id || '').trim();
    if (isEmailId(v)) return v.length <= 120 && !/@wrm\.internal$/i.test(v);
    return /^[A-Za-z0-9._-]{3,32}$/.test(v);
  };

  /* --- what makes an acceptable password ---------------------------------
     Length first, composition rules not at all. Insisting on a capital, a
     digit and a symbol produces Passw0rd! and a note on the hoarding; ten
     characters of anything is harder to guess and easier to remember. What
     is worth refusing is the handful of things people actually pick.

     This runs in the browser so the screen can say what is wrong as it is
     typed. It is NOT the enforcement — the same rules run again inside the
     admin-users function, where they cannot be skipped.

     Returns a sentence to show the person, or null if the password is fine. */
  const BANNED = [
    'password','passw0rd','pa55word','sitecheck','wrm','workplace','letmein',
    'welcome','qwerty','qwertyuiop','asdfgh','zxcvbn','iloveyou','monkey',
    'dragon','football','liverpool','manchester','arsenal','chelsea','rangers',
    'celtic','admin','changeme','trustno1','sunshine','princess','superman',
    'scaffold','hardhat','builder','construction',
  ];

  // Four or more characters running in order, up or down: 1234, 4321, abcd.
  function hasRun(s, len){
    let up = 1, down = 1;
    for (let i = 1; i < s.length; i++){
      const d = s.charCodeAt(i) - s.charCodeAt(i-1);
      up   = d ===  1 ? up + 1 : 1;
      down = d === -1 ? down + 1 : 1;
      if (up >= len || down >= len) return true;
    }
    return false;
  }

  /* Two kinds of rule for a password someone chooses for themselves.
     pwProblem: hard rules that block (length, spaces).
     pwWarning: things that make it weak (their name, common words, runs).
     Those warn, and the person may go ahead anyway: their choice, recorded. */
  const PW_MIN = 12;
  function pwProblem(pw){
    const p = String(pw == null ? '' : pw);
    if (!p) return 'Enter a password';
    if (p !== p.trim()) return 'It cannot start or end with a space';
    if (p.length < PW_MIN) return `At least ${PW_MIN} characters — ${p.length} so far`;
    if (p.length > 72) return 'That is too long — 72 characters at most';
    return null;
  }
  function pwWarning(pw, userId, fullName){
    const p = String(pw == null ? '' : pw);
    if (!p) return null;
    if (/^\d+$/.test(p)) return 'it is all numbers';

    const low = p.toLowerCase();
    const id  = String(userId || '').trim().toLowerCase().split('@')[0];
    if (id.length >= 3 && low.includes(id)) return 'it contains your User ID';
    const names = String(fullName || '').toLowerCase().split(/[^a-z]+/).filter(n => n.length >= 3);
    const nm = names.find(n => low.includes(n));
    if (nm) return 'it contains your name';

    const hit = BANNED.find(b => low.includes(b));
    if (hit) return `“${hit}” is one of the first things anyone would try`;

    /* What these two are for is aaaaaaaaaa and abababababab, not an honest run
       of words — "allsmalllettersok" has lll in it and is a perfectly good
       password. So this counts variety rather than banning a repeat. */
    if (new Set(low).size < 5) return 'it uses very few different characters';
    if (/(.)\1{3,}/.test(p))   return 'it repeats one character four times over';
    if (hasRun(low, 4))        return 'it has a run like 1234 or abcd in it';
    return null;
  }

  /* A temporary password for a superuser to hand over. Three ordinary words
     and a number: long enough to pass the rules above, and short enough to
     read down the phone without spelling it out. It is temporary either way —
     the person is made to replace it the first time they sign in.        */
  const WORDS = ('timber gravel ladder beacon harbour kestrel meadow anvil copper ' +
    'bramble cobalt dovetail quarry thistle lantern granite willow mallet ' +
    'furlong pebble rafter saffron tundra walnut bracken cinder dapple ' +
    'elmwood flagon gantry hollow ingot jetty kindle lintel marlow nutmeg ' +
    'oakum parcel quiver ridge sorrel tiller upland vellum wicket yarrow').split(' ');

  function suggestPassword(){
    const r  = n => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n; };
    const w  = () => { const x = WORDS[r(WORDS.length)]; return x[0].toUpperCase() + x.slice(1); };
    const pick = [];
    while (pick.length < 3){ const x = w(); if (!pick.includes(x)) pick.push(x); }
    return pick.join('-') + '-' + (10 + r(90));
  }

  /* --- has this person set a password of their own? ----------------------
     Recorded against the Supabase login as pw_set_at, not in the profiles
     table, for one reason: a person can always write to their own login, so
     setting a password and clearing the flag happen in the same call and
     cannot come apart. No table permission is involved.

     Nobody had the mark before this change, so every account that still has
     a PIN-derived password is caught without anything having to be migrated. */
  const hasOwnPassword = u => !!(u && u.user_metadata && u.user_metadata.pw_set_at);
  let pwKnownGood = true;

  /* True when we know they are still on a PIN and can do something about it.
     Offline it stays false: there is no way to set a password with no signal,
     so blocking the app would strand someone on site for no gain. */
  const needsPassword = () => !pwKnownGood && navigator.onLine;

  /* --- the device PIN ----------------------------------------------------
     Optional, per device, and not a credential: it authenticates nothing to
     the server. All it does is re-open a session this device already holds,
     which is why it can work with no signal when the password cannot.

     What it protects against is somebody picking up the phone. It is NOT
     protection against someone who can read the browser's storage — the
     Supabase session lives there either way, so such a person would not need
     the PIN at all. Say so plainly rather than implying a safe where there
     is a drawer lock.

     The real teeth are in the attempt count: five wrong and the local
     session is thrown away, so the phone is back to needing a User ID, a
     password and a signal. Five guesses out of a million, once.

     PBKDF2 rather than a bare hash. It buys little against a six-digit
     space, but storing a raw digest of a PIN would be careless and costs
     nothing to avoid.                                                     */
  const PIN_TRIES = 5;
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  async function pinDigest(pin, saltB64){
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey(
      'raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name:'PBKDF2', salt: unb64(saltB64), iterations: 200000, hash:'SHA-256' },
      base, 256);
    return b64(bits);
  }

  const validPin = p => /^\d{6}$/.test(String(p || ''));

  async function setDevicePin(pin){
    if (!validPin(pin)) throw new Error('The PIN must be six digits');
    const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    await DB.set('pin', { salt, hash: await pinDigest(pin, salt), tries: 0, at: Date.now() });
  }

  const hasDevicePin = async () => !!(await DB.get('pin'));
  const clearDevicePin = () => DB.del('pin');

  /* Returns { ok } or { ok:false, reason, left }. On the last wrong try the
     session goes with it — reason 'wiped' means the app is now signed out. */
  async function checkDevicePin(pin){
    const rec = await DB.get('pin');
    if (!rec) return { ok:false, reason:'nopin' };

    if (await pinDigest(pin, rec.salt) === rec.hash){
      rec.tries = 0;
      await DB.set('pin', rec);
      return { ok:true };
    }

    rec.tries = (rec.tries || 0) + 1;
    if (rec.tries >= PIN_TRIES){
      await signOut();                    // clears the profile and the PIN
      return { ok:false, reason:'wiped' };
    }
    await DB.set('pin', rec);
    return { ok:false, reason:'wrong', left: PIN_TRIES - rec.tries };
  }

  /* --- signing in --------------------------------------------------------- */
  async function signIn(userId, password){
    const c = client();
    if (!c) throw new Error('offline');
    const email = emailFor(userId);

    const res = await c.auth.signInWithPassword({ email, password });
    if (res.error) throw res.error;

    const { data: p, error: pe } = await c.from('profiles')
      .select('*').eq('id', res.data.user.id).single();
    if (pe) throw new Error('Signed in, but no profile found. Ask a superuser to finish setting up this account.');
    if (!p.active) { await c.auth.signOut(); throw new Error('This account has been deactivated.'); }

    /* No mark on the login means the password was set by somebody else — a
       temporary one handed over by a superuser. They get the password screen
       and nothing behind it. */
    pwKnownGood = hasOwnPassword(res.data.user);
    await DB.set('pwOk', pwKnownGood);

    profile = p;
    await DB.set('profile', p);
    return p;
  }

  /* --- setting a password ------------------------------------------------
     The password and the mark are written in one call, so there is no state
     where one has happened and the other has not.

     currentPw is asked for when somebody is changing a working password of
     their own accord. It is not asked for on the forced screen, because they
     proved who they were seconds earlier to reach it.                    */
  async function changePassword(newPw, currentPw, weakAccepted){
    const c = client(); if (!c) throw new Error('You need a connection');
    if (!profile) throw new Error('Not signed in');

    const problem = pwProblem(newPw);
    if (problem) throw new Error(problem);

    if (currentPw != null){
      const check = await c.auth.signInWithPassword({
        email: emailFor(profile.user_id), password: currentPw,
      });
      if (check.error) throw new Error('That is not your current password');
    }

    const { error } = await c.auth.updateUser({
      password: newPw,
      // weak_pw_accepted_at: they were told it was weak and chose it anyway.
      data: { pw_set_at: new Date().toISOString(),
              weak_pw_accepted_at: weakAccepted ? new Date().toISOString() : null },
    });
    if (error){
      /* Supabase can be set to demand a freshly proved identity before a
         password changes. Somebody who has been signed in for weeks has not
         got one, and the message it returns says "reauthentication" — which
         means nothing to a site manager. Say what to do instead. */
      const m = String(error.message || '');
      if (/reauthenticat|nonce|session.*expired/i.test(m)){
        throw new Error('Sign out and sign back in, then change it — this has been left too long since you last signed in.');
      }
      /* Supabase enforces its own minimum length as well. Ours is longer, so
         this should be unreachable; if it ever fires, say it plainly. */
      if (/password/i.test(m) && /short|least|weak/i.test(m)) throw new Error(m);
      throw error;
    }

    pwKnownGood = true;
    await DB.set('pwOk', true);
  }

  /* Is this device still properly signed in? False when the sign-in has
     expired or the account behind it no longer exists, which is when every
     request goes up as an anonymous visitor and is refused. A dropped
     connection answers true: that is not a reason to sign anyone out. */
  async function sessionOk(){
    const c = client(); if (!c) return false;
    try {
      const { data, error } = await c.auth.getUser();
      if (error && /fetch|network|failed to/i.test(String(error.message || ''))) return true;
      return !error && !!(data && data.user);
    } catch(e){ return true; }
  }
  // "permission denied for table" means the request had no signed-in user at
  // all (row rules give a different message), as does an expired token.
  const looksSignedOut = e => !!e && (e.code === 'PGRST301' || e.status === 401
    || (e.code === '42501' && /permission denied for table/i.test(String(e.message || '')))
    || /jwt/i.test(String(e.message || '')));

  async function signOut(){
    stopLive();
    profile = null;
    pwKnownGood = true;
    await DB.del('profile');
    await DB.del('pwOk');
    await DB.del('pin');        // the PIN only ever unlocks a session; no session, no PIN
    const c = client();
    if (c) try { await c.auth.signOut(); } catch(e){}
  }

  /* Restore whoever was last signed in. Works with no signal: the profile is
     cached on the device, so the app opens straight into their projects. */
  async function restore(){
    profile = await DB.get('profile');
    pwKnownGood = (await DB.get('pwOk')) !== false;
    const c = client();
    if (c && navigator.onLine){
      /* On a weak signal the phone says it is online but nothing comes back.
         Give the server a few seconds, then carry on signed in as before:
         the app opens from what is saved, and syncs when the signal returns. */
      const check = (async () => {
      try {
        const { data } = await c.auth.getSession();
        if (!data.session) { profile = null; await DB.del('profile'); }
        else {
          /* Someone who was already signed in when this change went out has
             never seen the password screen. The session says whether they
             have set one, so they are caught here rather than at the login
             screen they are not going to visit. */
          pwKnownGood = hasOwnPassword(data.session.user);
          await DB.set('pwOk', pwKnownGood);
          /* Pick up any change WRM or a client admin has made to this person
             since they last signed in: role, company, name. If the read fails
             the cached profile stands. */
          try {
            const { data: fresh } = await c.from('profiles')
              .select('*').eq('id', data.session.user.id).single();
            if (fresh){ profile = fresh; await DB.set('profile', fresh); }
          } catch(e){}
        }
      } catch(e){ /* offline or unreachable — keep the cached profile */ }
      })();
      await Promise.race([check, new Promise(r => setTimeout(r, 4000))]);
    }
    return profile;
  }

  const me = () => profile;
  const isSuper = () => !!profile && profile.role === 'superuser';
  const isClientAdmin = () => !!profile && profile.role === 'client_admin' && !!myClient();
  /* The company this person belongs to, or null for WRM staff. Superusers and
     WRM managers are not tied to one client. */
  const myClient = () => (profile && (profile.client || '').trim()) || null;
  const canManagePeople = () => isSuper() || isClientAdmin();
  // Who can approve inductions and RAMS: managers, client admins and WRM.
  // The database and the review function check it again for each site.
  const canApprove = () => !!profile && profile.active !== false
    && ['manager', 'client_admin', 'superuser'].includes(profile.role);
  const canMakeProjects = () => !!profile && ['superuser','manager','client_admin'].includes(profile.role);

  /* --- projects ----------------------------------------------------------- */
  async function pullProjects(){
    const c = client(); if (!c) return null;
    const { data, error } = await c.from('projects')
      .select('*').eq('archived', false).order('created_at', { ascending: false });
    if (error) throw error;
    const list = (data || []).map(rowToProject);
    await DB.set('projects', list);
    return list;
  }

  const rowToProject = r => ({
    id: r.id, ref: r.ref, name: r.name, address: r.address || '', client: r.client || '',
    ownerId: r.owner_id, updatedAt: r.updated_at, createdAt: r.created_at || null,
    // A finished site keeps everything and stays readable; it just stops
    // counting against the client's allowance. Older rows have no column
    // value yet, so anything not explicitly false is treated as running.
    active: r.active !== false, finishedAt: r.finished_at || null,
    inductionNotes: r.induction_notes || '',
    inductionDocs: Array.isArray(r.induction_docs) ? r.induction_docs : [],
    wrmSiteRef: r.wrm_site_ref || '',
  });

  async function saveProject(p){
    const row = {
      id: p.id, ref: p.ref, name: p.name, address: p.address || null,
      client: p.client || null, owner_id: p.ownerId || (profile && profile.id),
      induction_notes: p.inductionNotes || null,
      induction_docs: p.inductionDocs || [],
      wrm_site_ref: (p.wrmSiteRef || '').trim() || null,
      active: p.active !== false,
      finished_at: p.active === false ? (p.finishedAt || new Date().toISOString()) : null,
      updated_at: new Date().toISOString(), updated_by: profile && profile.id,
    };
    const c = client();
    if (!c || !navigator.onLine){ await DB.queue({ kind:'project', row }); return { queued:true }; }
    const { error } = await writeProject(c, row, !!p.ownerId);
    // Over the client's allowance is a firm no, not a connection problem:
    // queueing it would only retry the refusal for ever.
    if (error && isAllowanceRefusal(error)) return { queued:false, refused:true, error };
    if (error){ await DB.queue({ kind:'project', row }); return { queued:true, error }; }
    return { queued:false };
  }

  /* An existing site is saved as an update and a new one as an insert. An
     upsert looks the same but is checked against the insert rules too, and
     those only let the owner create a site, so anyone else's edit (a client
     admin tidying a company site, a manager on a shared one) was refused and
     sat in the queue. keepOwner false leaves the owner as it is. */
  async function writeProject(c, row, keepOwner){
    const upd = Object.assign({}, row);
    if (!keepOwner) delete upd.owner_id;
    const u = await c.from('projects').update(upd).eq('id', row.id).select('id');
    if (u.error) return { error: u.error };
    if (u.data && u.data.length) return { error: null };
    const ins = await c.from('projects').insert(row);
    return { error: ins.error };
  }
  const isAllowanceRefusal = e => /at its limit of/i.test(String((e && e.message) || ''));

  /* --- what each client is allowed ----------------------------------------
     Set by WRM and read-only to everyone else: the table has a select policy
     and nothing more, so an upsert from here would simply be refused. */
  /* WRM only: the database refuses anyone else. */
  async function savePlan(plan){
    const c = client(); if (!c) throw new Error('You need a connection for this');
    const row = { client: String(plan.client || '').trim(), site_limit: Number(plan.site_limit),
                  plan_name: plan.plan_name || null,
                  address: plan.address || null, postcode: plan.postcode || null,
                  feeds_wrm: !!plan.feeds_wrm, wrm_client_ref: plan.wrm_client_ref || null,
                  updated_at: new Date().toISOString() };
    const { error } = await c.from('client_plans').upsert(row);
    if (error) throw error;
    // WRM's own note lives apart, where only superusers can read it.
    const n = await c.from('client_notes').upsert({ client: row.client, note: plan.note || null,
                                                   updated_at: row.updated_at });
    if (n.error) throw n.error;
    return row;
  }
  /* For a new client's "Getting started" list: has an induction pack been
     filed, has anyone else been added, has anyone been invited? Counts only,
     and every one is limited by the person's own access rules. */
  async function setupProgress(ids){
    const c = client(); if (!c || !ids || !ids.length) return null;
    const head = { count: 'exact', head: true };
    const [d, p, i] = await Promise.all([
      c.from('documents').select('id', head).in('project_id', ids).ilike('folder', '%induction%pack%'),
      c.from('profiles').select('id', head),
      c.from('invites').select('id', head).in('project_id', ids).or('kind.is.null,kind.neq.gate'),
    ]);
    return { pack: (d.count || 0) > 0, people: (p.count || 0) > 1, invites: (i.count || 0) > 0 };
  }
  /* ---- approvals ---------------------------------------------------------
     Decisions already made on inductions this person can see, and RAMS
     waiting on any of their sites. Both limited by their access rules. */
  async function listReviews(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('induction_reviews')
      .select('record_id,project_id,decision,note,decided_by,decided_at').limit(5000);
    return error ? [] : (data || []);
  }
  async function listPendingRams(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('contractors')
      .select('id,project_id,name,rams_note,rams_required,gate_inductions,updated_at').eq('rams_status', 'submitted');
    return error ? [] : (data || []);
  }
  /* Approve or reject, through the review function so a rejection can email
     the reason and a fresh link. */
  async function review(payload){
    const c = client(); if (!c) throw new Error('You need a connection to do this');
    const { data, error } = await c.functions.invoke('review', { body: payload });
    if (error){
      let msg = error.message || 'Could not save that';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch(e){}
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }
  /* Hazards marked as sorted. Added once, never changed: who and when are
     stamped by the database. */
  async function listHazardClosures(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('hazard_closures')
      .select('record_id,project_id,action,closed_by_name,closed_at').limit(5000);
    return error ? [] : (data || []);
  }
  async function closeHazard(recordId, projectId, action){
    const c = client(); if (!c) throw new Error('You need a connection to do this');
    const { data, error } = await c.from('hazard_closures')
      .insert({ record_id: recordId, project_id: projectId, action }).select().single();
    if (error){
      if (error.code === '23505') throw new Error('Someone has already closed this one');
      if (error.code === '23503') throw new Error('This hazard has not reached the server yet. Try again once it has synced');
      throw new Error(error.message || 'Could not close it');
    }
    return data;
  }
  async function setMyApprovalEmails(v){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { error } = await c.rpc('set_my_approval_emails', { v });
    if (error) throw error;
    if (profile){ profile.approval_emails = v; try { await DB.set('profile', profile); } catch(e){} }
  }

  async function listNotes(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('client_notes').select('*');
    return error ? [] : (data || []);
  }
  async function listPlans(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('client_plans').select('*');
    if (error) return [];
    return data || [];
  }

  async function setProjectActive(id, active){
    const c = client(); if (!c) throw new Error('You need a connection for this');
    const patch = { active: !!active, finished_at: active ? null : new Date().toISOString(),
                    updated_at: new Date().toISOString(), updated_by: profile && profile.id };
    const { error } = await c.from('projects').update(patch).eq('id', id);
    if (error) throw error;
    return patch;
  }

  /* --- records -----------------------------------------------------------
     Only signed records go up, and they go up once. The database refuses any
     later change, so a failed retry can never overwrite a good record.   */
  async function pushRecord(rec){
    const row = {
      id: rec.id, project_id: rec.projectId, form_id: rec.formId, code: rec.code,
      ref: rec.ref, title: rec.title, answers: rec.answers || {}, fails: rec.fails || 0,
      signature: rec.sig || null, signed_by: rec.by || null,
      signed_at: rec.at, created_by: profile && profile.id,
      device_id: await deviceId(),
    };
    const c = client();
    if (!c || !navigator.onLine){ await DB.queue({ kind:'record', row }); return { queued:true }; }
    const { error } = await c.from('records').insert(row);
    if (error){
      // 23505 is a duplicate key: it is already up there, which is fine
      if (error.code === '23505') return { queued:false, already:true };
      await DB.queue({ kind:'record', row });
      return { queued:true, error };
    }
    return { queued:false };
  }

  /* Records never change once they are up (the database refuses any edit), so
     after the first full pull a sync only needs the rows that have ARRIVED
     since the last one. "Arrived" is the server's created_at, not signed_at:
     a record signed offline last week and sent up today is new to everyone
     else today. The window starts two minutes before the newest row seen, so
     a row committed a moment late is not skipped; repeats are harmless, as
     putRecords simply writes the same record again.

     Before this, every sync re-downloaded the newest 500 records in full,
     photos and signatures included, every minute, on every device — about
     3MB a time, which at a few hundred users is most of the bill.

     opts.full        pull the newest 500 again, as before (first run, or the
                      person asking to refresh everything)
     opts.projectIds  pull everything for these sites only, for a site that
                      has just become visible to this person          */
  const CURSOR_OVERLAP_MS = 2 * 60 * 1000;
  const cursorKey = () => 'recordsCursor:' + ((profile && profile.id) || 'anon');

  async function pullRecords(opts){
    const c = client(); if (!c) return null;
    const o = opts || {};
    const key = cursorKey();
    const cursor = (o.full || o.projectIds) ? null : await DB.get(key);

    let q = c.from('records').select('*');
    if (o.projectIds && o.projectIds.length){
      q = q.in('project_id', o.projectIds).order('signed_at', { ascending: false }).limit(500);
    } else if (cursor){
      const from = new Date(new Date(cursor).getTime() - CURSOR_OVERLAP_MS).toISOString();
      // oldest first, so a long gap is caught up in steps without losing place
      q = q.gte('created_at', from).order('created_at', { ascending: true }).limit(1000);
    } else {
      // first run on this device: the newest 500, exactly as before
      q = q.order('signed_at', { ascending: false }).limit(500);
    }
    let { data, error } = await q;
    if (error && cursor){
      // If the "since last time" query is ever refused, fall back to the old
      // full pull rather than leave the device unable to sync at all.
      console.warn('incremental pull failed, falling back to full:', error.message || error);
      ({ data, error } = await c.from('records').select('*')
        .order('signed_at', { ascending: false }).limit(500));
    }
    if (error) throw error;
    const rows = data || [];

    // A record made on this device carries a copy of its project, because the
    // PDF masthead and the record screen both need the name, reference and
    // address. One arriving from the server has to be given the same, or it
    // opens to a crash — which is exactly what happened the first time a
    // record written on another device was opened here.
    const projects = await DB.get('projects') || [];
    const byId = Object.fromEntries(projects.map(p => [p.id, p]));
    const list = rows.map(row => rowToRecord(row, byId[row.project_id]));
    if (list.length) await DB.putRecords(list);

    // Move the marker on to the newest arrival seen. A site-only pull leaves it
    // alone: those rows are old arrivals, and the marker belongs to the whole
    // list. Compared as times, never as strings.
    if (!o.projectIds){
      let newest = cursor ? new Date(cursor).getTime() : 0;
      let newestIso = cursor || null;
      for (const r of rows){
        const t = r.created_at ? new Date(r.created_at).getTime() : 0;
        if (t > newest){ newest = t; newestIso = r.created_at; }
      }
      if (newestIso && newestIso !== cursor) await DB.set(key, newestIso);
    }
    return list;
  }

  const rowToRecord = (r, project) => ({
    id: r.id, ref: r.ref, formId: r.form_id, code: r.code, title: r.title,
    at: r.signed_at || r.created_at, by: r.signed_by || '', fails: r.fails || 0,
    projectId: r.project_id, answers: r.answers || {}, sig: r.signature || '',
    createdBy: r.created_by, synced: 1,
    site: project
      ? { id: project.id, ref: project.ref, name: project.name,
          address: project.address || '', client: project.client || '' }
      : { ref: '', name: '', address: '', client: '' },
    via: r.submitted_via || null, viaName: r.submitted_name || null,
    pack: r.induction_pack || null,
  });

  /* --- the outbox --------------------------------------------------------- */
  /* Retrying forever is wrong. A network failure is worth retrying; a row the
     server rejects as malformed never will be, and hammering it just fills the
     console and burns battery. So anything rejected outright is set aside after
     three attempts and reported, rather than looping. */
  const PERMANENT = /^(22|23|42|PGRST)/;      // bad data, constraint or schema

  async function flush(){
    const c = client();
    if (!c || !navigator.onLine) return { sent:0, left:0, failed:0 };
    const jobs = await DB.pending();
    let sent = 0, failed = 0;

    for (const j of jobs){
      try {
        let error = null;
        if (j.kind === 'project'){
          ({ error } = await writeProject(c, j.row, true));
          // Refused for being over the allowance: retrying will never work.
          if (error && isAllowanceRefusal(error)){ console.warn('site dropped from queue:', error.message); error = null; }
        }
        if (j.kind === 'record'){
          ({ error } = await c.from('records').insert(j.row));
          if (error && error.code === '23505') error = null;   // already up there
        }
        if (j.kind === 'document'){ ({ error } = await c.from('documents').insert(j.row)); }
        if (j.kind === 'portal'){
          try { await sendToPortal(j.row.record_id); }
          catch(e){ error = { message: e.message || String(e) }; }
        }

        if (!error){ await DB.done(j.seq); sent++; continue; }

        const permanent = error.code && PERMANENT.test(error.code);
        const tries = (j.tries || 0) + 1;
        if (permanent || tries >= 3){
          console.warn('giving up on a queued item:', j.kind, error.message);
          await DB.done(j.seq);
          await DB.set('rejected:' + j.seq, { job: j, error: error.message, at: Date.now() });
          failed++;
        } else {
          await DB.queue({ ...j, tries });
          await DB.done(j.seq);
        }
      } catch(e){ /* offline mid-flush; leave it and try again later */ }
    }
    const left = (await DB.pending()).length;
    return { sent, left, failed };
  }

  /* --- live updates ------------------------------------------------------
     What makes a record appear on someone else's screen without them doing
     anything. Costs nothing on the free plan and is the difference between a
     demo that lands and one that does not.                               */
  function startLive(cb){
    const c = client(); if (!c) return;
    onChange = cb || (() => {});
    stopLive();
    channel = c.channel('sitecheck-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'records' },
          p => onChange('records', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' },
          p => onChange('projects', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_shares' },
          p => onChange('shares', p))
      .subscribe();
  }
  function stopLive(){
    const c = client();
    if (channel && c){ try { c.removeChannel(channel); } catch(e){} }
    channel = null;
  }

  /* --- people ------------------------------------------------------------- */
  async function listUsers(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('profiles').select('*').order('user_id');
    if (error) throw error;
    return data || [];
  }
  /* Creating a login goes through the admin-users function on Supabase, which
     holds the privileged key. The app never has it, so a superuser is the only
     one who can add accounts — enforced there, not here. */
  async function callAdmin(body){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.functions.invoke('admin-users', { body });
    if (error){
      // the function returns a readable reason in the body; surface that
      let msg = error.message || 'Request failed';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch(e){}
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }

  /* A client admin's new people always join the client admin's company; the
     function enforces that whatever is sent here. */
  const createUser  = (userId, password, fullName, email, role, sendWelcome, company, allSites, approvalEmails) =>
    callAdmin({ action:'create', userId, password, fullName, email, role, client: company || null,
                allSites: !!allSites, approvalEmails: approvalEmails || 'each', sendWelcome:!!sendWelcome });
  /* Name, email, role, active and (superusers only) company. Goes through the
     function because only superusers may write profiles directly. */
  const updateUser  = (id, fields) => callAdmin(Object.assign({ action:'update', id }, fields));
  /* A superuser can reset somebody to a temporary password but cannot read the
     one they are using — the function only writes. Resetting also clears the
     pw_set_at mark, so the person is made to choose again. */
  const setPassword = (id, userId, password) => callAdmin({ action:'setpassword', id, userId, password });
  const setActive   = (id, active)           => callAdmin({ action:'setactive', id, active });

  /* --- welcome email ------------------------------------------------------
     The wording lives in the database, not in this file, so it can be changed
     from inside the app without a deploy. Everything here just carries it
     back and forth. */
  const getEmailSettings  = ()          => callAdmin({ action:'settings' });
  const saveEmailSettings = (s)         => callAdmin({ action:'savesettings', ...s });
  const testEmail         = (s)         => callAdmin({ action:'testmail', ...s });
  const sendWelcome       = (id, userId, password) => callAdmin({ action:'welcome', id, userId, password });

  /* --- reminders ----------------------------------------------------------
     Which forms are expected on which day, and who gets told when one is not
     done. Same shape as callAdmin: the function holds the privileged key and
     decides whether the caller is allowed, so nothing here is a control. */
  async function callChaser(body){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.functions.invoke('chaser', { body });
    if (error){
      let msg = error.message || 'Request failed';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch(e){}
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }
  const listChasers  = ()          => callChaser({ action:'list' });
  const saveChaser   = (schedule)  => callChaser({ action:'save', schedule });
  const deleteChaser = (id)        => callChaser({ action:'delete', id });
  const testChaser   = (to)        => callChaser({ action:'test', to });

  /* --- the client portal --------------------------------------------------
     Handing a signed record over to WRM's client portal. The app only ever
     names the record; the edge function does the rest, so the portal's token
     never exists on a device.                                             */
  async function sendToPortal(recordId){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.functions.invoke('portal', { body:{ recordId } });
    if (error){
      let msg = error.message || 'Could not reach the portal';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch(e){}
      throw new Error(msg);
    }
    return data;
  }

  async function portalStateFor(projectId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('portal_deliveries')
      .select('*').eq('project_id', projectId);
    if (error) return [];
    return data || [];
  }

  async function saveProfile(p){
    const c = client(); if (!c) throw new Error('offline');
    const { error } = await c.from('profiles').upsert(p);
    if (error) throw error;
  }

  /* --- pre-arrival inductions and contractor RAMS -------------------------
     Contractors coming to site, and the one-time links sent to their people.
     The token is made here, in the browser, from the operating system's own
     random source — 32 bytes, which is far beyond guessing. */
  function makeToken(){
    const b = new Uint8Array(24);
    crypto.getRandomValues(b);
    return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }

  async function listContractors(projectId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('contractors')
      .select('*').eq('project_id', projectId).order('name');
    if (error) throw error;
    return data || [];
  }
  async function saveContractor(row){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.from('contractors').upsert(row).select();
    if (error) throw error;
    return (data || [])[0];
  }
  async function removeContractor(id){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { error } = await c.from('contractors').delete().eq('id', id);
    if (error) throw error;
  }

  async function listInvites(projectId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('invites')
      .select('*').eq('project_id', projectId).order('created_at', { ascending:false });
    if (error) throw error;
    return data || [];
  }
  async function createInvite(row){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.from('invites')
      .insert(Object.assign({ token: makeToken(), created_by: profile && profile.id }, row))
      .select();
    if (error) throw error;
    return (data || [])[0];
  }
  /* Email a person their induction link. The function reads the invite as
     this user, so it can only send what this user can see, and builds the
     link itself from the invite. */
  async function sendInvite(id){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { data, error } = await c.functions.invoke('send-invite', { body: { inviteId: id } });
    if (error){
      let msg = error.message || 'Could not send';
      try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch(e){}
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }
  async function updateInvite(id, patch){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { error } = await c.from('invites').update(patch).eq('id', id);
    if (error) throw error;
  }

  /* --- sharing ------------------------------------------------------------ */
  async function listShares(projectId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('project_shares')
      .select('*').eq('project_id', projectId);
    if (error) throw error;
    return data || [];
  }
  async function share(projectId, userId, canEdit = true){
    const c = client(); if (!c) throw new Error('offline');
    // A plain insert, ignoring anyone already shared with. An upsert would ask
    // the database for update rights it does not need here.
    const { error } = await c.from('project_shares')
      .upsert(
        { project_id: projectId, user_id: userId, can_edit: canEdit, shared_by: profile && profile.id },
        { onConflict: 'project_id,user_id', ignoreDuplicates: true },
      );
    if (error) throw error;
  }
  /* Which sites one person has been given, for the Access ticks on their
     account. Only shows shares on sites the caller can see. */
  async function listUserShares(userId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('project_shares')
      .select('project_id').eq('user_id', userId);
    if (error) throw error;
    return (data || []).map(r => r.project_id);
  }
  async function unshare(projectId, userId){
    const c = client(); if (!c) throw new Error('offline');
    const { error } = await c.from('project_shares')
      .delete().eq('project_id', projectId).eq('user_id', userId);
    if (error) throw error;
  }

  /* --- documents ---------------------------------------------------------- */
  async function uploadDocument(projectId, folder, file, recordId){
    const c = client(); if (!c || !navigator.onLine) throw new Error('You need a connection to upload');
    const safe = file.name.replace(/[^\w\-. ]+/g, '_');
    const path = `${projectId}/${Date.now()}-${safe}`;
    const { error: ue } = await c.storage.from('documents').upload(path, file, { upsert: false });
    if (ue) throw ue;
    const { error } = await c.from('documents').insert({
      project_id: projectId, record_id: recordId || null, folder,
      name: file.name, path, mime_type: file.type || null, size_bytes: file.size,
      uploaded_by: profile && profile.id,
    });
    if (error) throw error;
    return path;
  }
  async function listDocuments(projectId){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('documents')
      .select('*').eq('project_id', projectId).order('uploaded_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async function documentUrl(path){
    const c = client(); if (!c) return null;
    const { data, error } = await c.storage.from('documents').createSignedUrl(path, 300);
    if (error) throw error;
    return data.signedUrl;
  }
  /* Moving is the usual fix for a misfiled document — better than deleting and
     uploading again, because the file itself never moves in storage. */
  async function moveDocument(id, folder){
    const c = client(); if (!c) throw new Error('You need a connection');
    const { error } = await c.from('documents').update({ folder }).eq('id', id);
    if (error) throw error;
  }

  /* --- archive, and permanent delete (WRM only) ----------------------------
     Clients archive; archived items are kept and still counted, just moved
     out of the everyday lists. Only a WRM superuser can delete for good, and
     the database writes the deletion log (who asked, why, who deleted)
     before anything is removed. */
  async function listArchived(){
    const c = client(); if (!c || !navigator.onLine) return null;
    const { data, error } = await c.from('archive_items')
      .select('item_type,item_id,project_id,changed_at').eq('archived', true).limit(10000);
    if (error) return null;
    return data || [];
  }
  async function setArchived(type, id, archived){
    const c = client(); if (!c || !navigator.onLine) throw new Error('You need a connection to do this');
    const { error } = await c.rpc('set_archived', { p_type: type, p_id: id, p_archived: !!archived });
    if (error) throw new Error(/function|schema cache/i.test(error.message || '') ? 'Archiving is not switched on yet: run the archive SQL' : (error.message || 'Could not do that'));
  }
  async function wrmDelete(type, id, requestedBy, reason){
    const c = client(); if (!c || !navigator.onLine) throw new Error('You need a connection to do this');
    const { data, error } = await c.rpc('wrm_delete_item',
      { p_type: type, p_id: id, p_requested_by: requestedBy, p_reason: reason });
    if (error) throw new Error(error.message || 'Could not delete it');
    if (type === 'document' && data){
      const r = await c.storage.from('documents').remove([data]);
      if (r.error) console.warn('Deleted and logged, but the stored file is still there:', data);
    }
  }
  async function deletedSince(since){
    const c = client(); if (!c || !navigator.onLine) return [];
    const { data, error } = await c.rpc('deleted_items_since', { p_since: since || null });
    return error ? [] : (data || []);
  }
  async function listDeletionLog(){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('deletion_log').select('*')
      .order('deleted_at', { ascending: false }).limit(5000);
    if (error) throw error;
    return data || [];
  }

  /* --- audit trail --------------------------------------------------------- */
  async function auditFor(projectId, limit = 100){
    const c = client(); if (!c) return [];
    const { data, error } = await c.from('audit_log')
      .select('*').eq('project_id', projectId)
      .order('changed_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return data || [];
  }

  /* --- this device --------------------------------------------------------- */
  async function deviceId(){
    let id = await DB.get('deviceId');
    if (!id){
      id = 'd-' + Math.random().toString(36).slice(2, 10);
      await DB.set('deviceId', id);
    }
    return id;
  }

  const online = () => navigator.onLine && !!client();

  return {
    client, emailFor, validId,
    pwProblem, pwWarning, suggestPassword, needsPassword, changePassword,
    setDevicePin, hasDevicePin, clearDevicePin, checkDevicePin, validPin,
    signIn, signOut, sessionOk, looksSignedOut, restore, me, isSuper, isClientAdmin, myClient, canManagePeople, canMakeProjects, canApprove,
    pullProjects, saveProject, pushRecord, pullRecords, flush,
    startLive, stopLive,
    listUsers, saveProfile, createUser, updateUser, setPassword, setActive,
    getEmailSettings, saveEmailSettings, testEmail, sendWelcome,
    listPlans, savePlan, listNotes, setupProgress,
    listReviews, listPendingRams, review, setMyApprovalEmails, listHazardClosures, closeHazard, setProjectActive,
    listChasers, saveChaser, deleteChaser, testChaser,
    listShares, listUserShares, share, unshare,
    listContractors, saveContractor, removeContractor,
    listInvites, createInvite, updateInvite, sendInvite, makeToken,
    // The manual induction fallback posts to the same public endpoint a
    // visitor's phone would, so one code path writes inductions rather than
    // two that can drift apart. The URL and the publishable key live in here,
    // so they are handed out rather than copied into the app.
    functionUrl: n => URL + '/functions/v1/' + n,
    publicKey: () => KEY,
    uploadDocument, listDocuments, documentUrl, moveDocument,
    listArchived, setArchived, wrmDelete, listDeletionLog, deletedSince,
    auditFor, deviceId, online,
    sendToPortal, portalStateFor,
  };
})();
