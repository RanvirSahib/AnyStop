import { supabase, isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from '../lib/supabaseClient';
import { UserSession } from '../context/AuthContext';

const DEMO_OTP_TTL_MS = 10 * 60 * 1000;
const FALLBACK_OTP_STORAGE_KEY = 'anystop_fallback_otps';
const LOCAL_PROFILES_STORAGE_KEY = 'anystop_local_profiles';

interface FallbackOtpRecord {
  code: string;
  expiresAt: number;
}

const memoryFallbackOtps = new Map<string, FallbackOtpRecord>();
let cachedReachable: { ok: boolean; checkedAt: number } | null = null;

function isNetworkFailureMessage(msg?: string): boolean {
  if (!msg) return false;
  const lower = msg.toLowerCase();
  return (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('name_not_resolved') ||
    lower.includes('fetch') ||
    lower.includes('network request failed') ||
    lower.includes('timeout')
  );
}

/**
 * Checks whether the configured Supabase Auth endpoint is reachable before
 * triggering full-page OAuth redirects or multi-step auth flows.
 */
export async function isSupabaseReachable(): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !supabaseUrl) return false;

  const now = Date.now();
  if (cachedReachable) {
    const ttl = cachedReachable.ok ? 60_000 : 20_000;
    if (now - cachedReachable.checkedAt < ttl) {
      return cachedReachable.ok;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/health`, {
      method: 'GET',
      headers: supabaseAnonKey ? { apikey: supabaseAnonKey } : undefined,
      signal: controller.signal,
    });
    const ok = res.ok || res.status < 500;
    cachedReachable = { ok, checkedAt: now };
    return ok;
  } catch {
    cachedReachable = { ok: false, checkedAt: now };
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function getFallbackKey(identifier: string): string {
  const { email } = normalizeIdentifier(identifier);
  return email;
}

function readStoredOtpMap(): Record<string, FallbackOtpRecord> {
  try {
    const raw = sessionStorage.getItem(FALLBACK_OTP_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, FallbackOtpRecord>) : {};
  } catch {
    return {};
  }
}

function storeFallbackOtp(identifier: string, code: string): void {
  const key = getFallbackKey(identifier);
  const record: FallbackOtpRecord = { code, expiresAt: Date.now() + DEMO_OTP_TTL_MS };
  memoryFallbackOtps.set(key, record);
  try {
    const map = readStoredOtpMap();
    map[key] = record;
    sessionStorage.setItem(FALLBACK_OTP_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function getPendingFallbackOtp(identifier: string): FallbackOtpRecord | null {
  const key = getFallbackKey(identifier);
  const mem = memoryFallbackOtps.get(key);
  if (mem && mem.expiresAt > Date.now()) return mem;
  const map = readStoredOtpMap();
  const stored = map[key];
  if (stored && stored.expiresAt > Date.now()) return stored;
  return null;
}

function clearFallbackOtp(identifier: string): void {
  const key = getFallbackKey(identifier);
  memoryFallbackOtps.delete(key);
  try {
    const map = readStoredOtpMap();
    delete map[key];
    sessionStorage.setItem(FALLBACK_OTP_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function saveLocalProfile(identifier: string, user: UserSession): void {
  try {
    const key = getFallbackKey(identifier);
    if (!key) return;
    const raw = localStorage.getItem(LOCAL_PROFILES_STORAGE_KEY);
    const profiles = raw ? (JSON.parse(raw) as Record<string, UserSession>) : {};
    profiles[key] = user;
    localStorage.setItem(LOCAL_PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalProfile(identifier: string): UserSession | null {
  try {
    const key = getFallbackKey(identifier);
    if (!key) return null;
    const raw = localStorage.getItem(LOCAL_PROFILES_STORAGE_KEY);
    if (!raw) return null;
    const profiles = JSON.parse(raw) as Record<string, UserSession>;
    return profiles[key] || null;
  } catch {
    return null;
  }
}

export function syncUserSessionToLocalDb(user: UserSession): void {
  if (!user) return;
  if (user.phoneOrEmail) {
    saveLocalProfile(user.phoneOrEmail, user);
  }
  if (user.id) {
    saveLocalProfile(`uid:${user.id}`, user);
  }
}

/**
 * Normalizes user input (email or phone number) into a valid authentication identifier.
 * If a 10-digit Indian phone number is supplied, converts it to an internal alias
 * e.g., 9876543210 -> 9876543210@phone.anystop.app, enabling seamless login without SMS gateway cost.
 */
export const normalizeIdentifier = (raw: string): { email: string; isPhone: boolean; phoneDisplay: string } => {
  const trimmed = (raw || '').trim();
  let digitsOnly = trimmed.replace(/\D/g, '');

  // Strip international +91 prefix or national trunk 0 prefix if present
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    digitsOnly = digitsOnly.slice(2);
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    digitsOnly = digitsOnly.slice(1);
  }

  if (/^[6-9]\d{9}$/.test(digitsOnly)) {
    return {
      email: `${digitsOnly}@phone.anystop.app`,
      isPhone: true,
      phoneDisplay: digitsOnly,
    };
  }

  return {
    email: trimmed.toLowerCase(),
    isPhone: false,
    phoneDisplay: '',
  };
};

export interface AuthResult {
  success: boolean;
  user?: UserSession;
  error?: string;
}

/**
 * Signs up a new passenger via Supabase Auth & creates their PostgreSQL profile.
 */
export async function signUpWithSupabase(
  name: string,
  identifier: string,
  password: string,
  ticketNo?: string,
  phoneParam?: string
): Promise<AuthResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
    };
  }

  const { email, phoneDisplay } = normalizeIdentifier(identifier);
  const finalPhone = phoneParam ? phoneParam.replace(/\D/g, '') : phoneDisplay;
  const assignedTicket = ticketNo || `NO. ${Math.floor(Math.random() * 8999 + 1000)}`;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          phone: finalPhone || null,
          ticketNo: assignedTicket,
          homeStop: 'Chandigarh ISBT-43',
          preferredClass: 'All Types',
        },
      },
    });

    if (error) {
      return { success: false, error: formatSupabaseError(error.message) };
    }

    if (!data.user) {
      return { success: false, error: 'Registration failed. Please try again.' };
    }

    // Try creating profile record if trigger didn't fire
    try {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        name,
        email: data.user.email,
        phone: finalPhone || null,
        ticket_no: assignedTicket,
        home_stop: 'Chandigarh ISBT-43',
        preferred_class: 'All Types',
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
    } catch (upsertErr) {
      console.warn('Profile table upsert fallback warning:', upsertErr);
    }

    const sessionUser: UserSession = {
      id: data.user.id,
      name,
      phoneOrEmail: identifier,
      ticketNo: assignedTicket,
      boardedAt: Date.now(),
      homeStop: 'Chandigarh ISBT-43',
      preferredClass: 'All Types',
      totalSearches: 0,
      avatarUrl: undefined,
    };

    return { success: true, user: sessionUser };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred during signup';
    return { success: false, error: formatSupabaseError(message) };
  }
}

/**
 * Signs in an existing passenger via Supabase Auth & retrieves their PostgreSQL profile.
 */
export async function signInWithSupabase(
  identifier: string,
  password: string
): Promise<AuthResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
    };
  }

  const { email } = normalizeIdentifier(identifier);

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: formatSupabaseError(error.message) };
    }

    if (!data.user) {
      return { success: false, error: 'Invalid user credentials.' };
    }

    // Fetch rich profile from Postgres profiles table
    let profileData: Partial<UserSession> = {};
    try {
      const { data: dbProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (dbProfile) {
        profileData = {
          name: dbProfile.name || undefined,
          ticketNo: dbProfile.ticket_no || undefined,
          homeStop: dbProfile.home_stop || undefined,
          preferredClass: dbProfile.preferred_class || undefined,
          totalSearches: dbProfile.total_searches ?? 0,
          avatarUrl: dbProfile.avatar_url || undefined,
        };
      }
    } catch (profileErr) {
      console.warn('Could not fetch profiles row, falling back to auth metadata:', profileErr);
    }

    const meta = data.user.user_metadata || {};
    const displayName =
      profileData.name ||
      meta.name ||
      (identifier.includes('@') ? identifier.split('@')[0] : 'Passenger');

    const sessionUser: UserSession = {
      id: data.user.id,
      name: displayName,
      phoneOrEmail: identifier,
      ticketNo: profileData.ticketNo || meta.ticketNo || `NO. ${Math.floor(Math.random() * 8999 + 1000)}`,
      boardedAt: Date.now(),
      homeStop: profileData.homeStop || meta.homeStop || 'Chandigarh ISBT-43',
      preferredClass: profileData.preferredClass || meta.preferredClass || 'All Types',
      totalSearches: profileData.totalSearches ?? 0,
      avatarUrl: profileData.avatarUrl || meta.avatarUrl || undefined,
    };

    return { success: true, user: sessionUser };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred during login';
    return { success: false, error: formatSupabaseError(message) };
  }
}

/**
 * Signs out from Supabase Auth session.
 */
export async function signOutFromSupabase(): Promise<void> {
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error signing out of Supabase:', err);
    }
  }
}

/**
 * Persists profile changes to PostgreSQL profiles table and Supabase auth metadata.
 */
export async function updateSupabaseProfile(
  userId: string,
  updates: Partial<UserSession>
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase) return false;
  const reachable = await isSupabaseReachable();
  if (!reachable) return false;

  try {
    // 1. Update database table via upsert so it never fails even if record was missing
    const dbPayload: Record<string, unknown> = {
      id: userId,
      updated_at: new Date().toISOString(),
    };
    if (updates.name !== undefined) dbPayload.name = updates.name;
    if (updates.homeStop !== undefined) dbPayload.home_stop = updates.homeStop;
    if (updates.preferredClass !== undefined) dbPayload.preferred_class = updates.preferredClass;
    if (updates.avatarUrl !== undefined) dbPayload.avatar_url = updates.avatarUrl || null;
    if (updates.totalSearches !== undefined) dbPayload.total_searches = updates.totalSearches;

    const { error: dbError } = await supabase
      .from('profiles')
      .upsert(dbPayload, { onConflict: 'id' });

    if (dbError) {
      console.warn('Profile upsert note:', dbError);
    }

    // 2. Update auth user metadata
    await supabase.auth.updateUser({
      data: updates,
    });

    return true;
  } catch (err) {
    console.error('Failed to sync profile update to Supabase:', err);
    return false;
  }
}

/**
 * Saves and updates a user's profile avatar in Supabase.
 * Attempts Supabase Storage upload first; if storage bucket is not configured,
 * seamlessly falls back to storing the compressed image data directly in PostgreSQL profiles.avatar_url.
 */
export async function saveProfileAvatar(
  userId: string,
  dataUrlOrBlob: string | Blob
): Promise<{ success: boolean; avatarUrl?: string; error?: string }> {
  const fallbackUrl = typeof dataUrlOrBlob === 'string' ? dataUrlOrBlob : undefined;
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true, avatarUrl: fallbackUrl };
  }

  const reachable = await isSupabaseReachable();
  if (!reachable) {
    return { success: true, avatarUrl: fallbackUrl };
  }

  let finalUrl: string | null = null;

  try {
    // 1. Try uploading to Supabase Storage 'avatars' bucket
    if (typeof dataUrlOrBlob === 'string' && dataUrlOrBlob.startsWith('data:')) {
      const res = await fetch(dataUrlOrBlob);
      const blob = await res.blob();
      const fileExt = blob.type.split('/')[1] || 'jpg';
      const filePath = `${userId}/avatar_${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, blob, {
          upsert: true,
          contentType: blob.type || 'image/jpeg',
          cacheControl: '3600',
        });

      if (!uploadError && uploadData) {
        const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        if (pubData?.publicUrl) {
          finalUrl = pubData.publicUrl;
        }
      }
    }
  } catch (storageErr) {
    console.warn('Supabase storage upload note, falling back to database text column:', storageErr);
  }

  // 2. If storage upload did not yield a URL, store the dataUrl directly in Postgres column
  if (!finalUrl && typeof dataUrlOrBlob === 'string') {
    finalUrl = dataUrlOrBlob;
  }

  // 3. Persist avatar_url in public.profiles table with upsert
  try {
    const { error: dbError } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        avatar_url: finalUrl,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (dbError) {
      console.warn('Error updating profiles avatar_url in DB:', dbError);
    }

    // 4. Also update Supabase auth metadata
    await supabase.auth.updateUser({
      data: { avatarUrl: finalUrl },
    });

    return { success: true, avatarUrl: finalUrl || undefined };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save avatar to database';
    return { success: false, error: message };
  }
}

/**
 * Removes the profile avatar from Supabase PostgreSQL and auth metadata.
 */
export async function removeProfileAvatar(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase) return true;
  const reachable = await isSupabaseReachable();
  if (!reachable) return true;

  try {
    await supabase.from('profiles').upsert({
      id: userId,
      avatar_url: null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });

    await supabase.auth.updateUser({
      data: { avatarUrl: null },
    });

    return true;
  } catch (err) {
    console.error('Failed to remove avatar from database:', err);
    return false;
  }
}

/**
 * Initiates Google OAuth sign in via Supabase.
 */
export async function signInWithGoogleOAuth(): Promise<{ error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      error: 'SUPABASE_UNREACHABLE',
    };
  }

  const reachable = await isSupabaseReachable();
  if (!reachable) {
    return { error: 'SUPABASE_UNREACHABLE' };
  }

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/buses`,
      },
    });

    if (error) {
      return { error: formatSupabaseError(error.message) };
    }

    return {};
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google sign in failed';
    if (isNetworkFailureMessage(msg)) {
      return { error: 'SUPABASE_UNREACHABLE' };
    }
    return { error: msg };
  }
}

/**
 * Sends a password reset email via Supabase Auth using configured SMTP.
 */
export async function sendPasswordResetEmail(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || !trimmed.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        return { success: false, error: formatSupabaseError(error.message) };
      }
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send password reset email';
      return { success: false, error: formatSupabaseError(msg) };
    }
  }

  return { success: true };
}

/**
 * Sends a 6-digit OTP code to an email or Indian mobile number via Supabase or demo generator.
 */
export async function sendOtpToIdentifier(
  identifier: string
): Promise<{ success: boolean; error?: string; otp?: string }> {
  const { email, isPhone, phoneDisplay } = normalizeIdentifier(identifier);

  if (isSupabaseConfigured() && supabase) {
    const reachable = await isSupabaseReachable();
    if (reachable) {
      try {
        if (isPhone && phoneDisplay) {
          const { error } = await supabase.auth.signInWithOtp({
            phone: `+91${phoneDisplay}`,
          });
          if (!error) {
            clearFallbackOtp(identifier);
            return { success: true };
          }
          console.warn('Supabase SMS OTP note, falling back to simulated OTP:', error.message);
        } else {
          const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
              shouldCreateUser: true,
            },
          });
          if (!error) {
            clearFallbackOtp(identifier);
            return { success: true };
          }
          console.warn('Supabase Email OTP note, falling back to simulated OTP:', error.message);
        }
      } catch (err: unknown) {
        console.warn('Supabase OTP catch note:', err);
      }
    } else {
      console.warn('Supabase auth host unreachable; issuing simulated Demo OTP.');
    }
  }

  // Demo / local fallback mode: generate and store realistic 6-digit OTP
  const demoCode = Math.floor(100000 + Math.random() * 900000).toString();
  storeFallbackOtp(identifier, demoCode);
  return { success: true, otp: demoCode };
}

/**
 * Verifies an OTP code and retrieves or initializes the user session.
 */
export async function verifyOtpWithSupabase(
  identifier: string,
  token: string
): Promise<AuthResult> {
  const { email, isPhone, phoneDisplay } = normalizeIdentifier(identifier);
  const pendingFallback = getPendingFallbackOtp(identifier);

  // If sendOtpToIdentifier fell back to simulated Demo OTP, verify it locally cleanly
  if (pendingFallback) {
    if (token.trim() !== pendingFallback.code) {
      return {
        success: false,
        error: 'Incorrect OTP code. Please enter the 6-digit code shown or click Auto-fill.',
      };
    }
    clearFallbackOtp(identifier);
    const existing = getLocalProfile(identifier);
    const who =
      existing?.name ||
      (isPhone ? `Passenger ${phoneDisplay.slice(-4)}` : identifier.includes('@') ? identifier.split('@')[0] : 'Passenger');

    const sessionUser: UserSession = {
      ...(existing || {}),
      name: who,
      phoneOrEmail: identifier,
      ticketNo: existing?.ticketNo || `NO. ${Math.floor(Math.random() * 4000) + 1000}`,
      boardedAt: Date.now(),
      homeStop: existing?.homeStop || 'Chandigarh ISBT-43',
      preferredClass: existing?.preferredClass || 'All Types',
      totalSearches: existing?.totalSearches ?? 0,
    };
    saveLocalProfile(identifier, sessionUser);
    return { success: true, user: sessionUser };
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      let res;
      if (isPhone && phoneDisplay) {
        res = await supabase.auth.verifyOtp({
          phone: `+91${phoneDisplay}`,
          token,
          type: 'sms',
        });
      } else {
        res = await supabase.auth.verifyOtp({
          email,
          token,
          type: 'email',
        });
      }

      if (res.error) {
        return { success: false, error: formatSupabaseError(res.error.message) };
      }

      if (!res.data.user) {
        return { success: false, error: 'Incorrect OTP code. Please check your 6-digit code or request a new one.' };
      }

      // Fetch saved profile (including persistent avatar_url) from Postgres profiles table
      let profileData: Partial<UserSession> = {};
      try {
        const { data: dbProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', res.data.user.id)
          .maybeSingle();

        if (dbProfile) {
          profileData = {
            name: dbProfile.name || undefined,
            ticketNo: dbProfile.ticket_no || undefined,
            homeStop: dbProfile.home_stop || undefined,
            preferredClass: dbProfile.preferred_class || undefined,
            totalSearches: dbProfile.total_searches ?? 0,
            avatarUrl: dbProfile.avatar_url || undefined,
          };
        }
      } catch (profileErr) {
        console.warn('Could not fetch profiles row during OTP login:', profileErr);
      }

      const localSaved = getLocalProfile(identifier) || getLocalProfile(`uid:${res.data.user.id}`);
      const meta = res.data.user.user_metadata || {};
      const who =
        profileData.name ||
        meta.name ||
        localSaved?.name ||
        (isPhone ? `Passenger ${phoneDisplay.slice(-4)}` : email.split('@')[0]);

      const sessionUser: UserSession = {
        id: res.data.user.id,
        name: who,
        phoneOrEmail: identifier,
        ticketNo: profileData.ticketNo || meta.ticketNo || localSaved?.ticketNo || `NO. ${Math.floor(Math.random() * 8999 + 1000)}`,
        boardedAt: Date.now(),
        homeStop: profileData.homeStop || meta.homeStop || localSaved?.homeStop || 'Chandigarh ISBT-43',
        preferredClass: profileData.preferredClass || meta.preferredClass || localSaved?.preferredClass || 'All Types',
        totalSearches: profileData.totalSearches ?? localSaved?.totalSearches ?? 0,
        avatarUrl: profileData.avatarUrl || meta.avatarUrl || localSaved?.avatarUrl || undefined,
      };

      syncUserSessionToLocalDb(sessionUser);
      return { success: true, user: sessionUser };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'OTP verification error';
      return { success: false, error: formatSupabaseError(msg) };
    }
  }

  // Pure demo fallback when Supabase is not configured
  const existing = getLocalProfile(identifier);
  const who = existing?.name || (identifier.includes('@') ? identifier.split('@')[0] : 'Passenger');
  const sessionUser: UserSession = {
    ...(existing || {}),
    name: who,
    phoneOrEmail: identifier,
    ticketNo: existing?.ticketNo || `NO. ${Math.floor(Math.random() * 4000) + 1000}`,
    boardedAt: Date.now(),
    homeStop: existing?.homeStop || 'Chandigarh ISBT-43',
    preferredClass: existing?.preferredClass || 'All Types',
    totalSearches: existing?.totalSearches ?? 0,
  };
  saveLocalProfile(identifier, sessionUser);
  return { success: true, user: sessionUser };
}

/**
 * Registers a new passenger using verified OTP and creates their profile.
 */
export async function signUpWithOtp(
  name: string,
  identifier: string,
  token: string,
  ticketNo?: string,
  phoneParam?: string
): Promise<AuthResult> {
  const assignedTicket = ticketNo || `NO. ${Math.floor(Math.random() * 4000) + 5000}`;
  const finalPhone = phoneParam ? phoneParam.replace(/\D/g, '') : undefined;

  if (isSupabaseConfigured() && supabase) {
    const verifyRes = await verifyOtpWithSupabase(identifier, token);
    if (!verifyRes.success) return verifyRes;

    const updatedUser: UserSession = {
      ...verifyRes.user!,
      name,
      ticketNo: assignedTicket,
    };

    if (verifyRes.user?.id) {
      try {
        await supabase.from('profiles').upsert({
          id: verifyRes.user.id,
          name,
          email: identifier.includes('@') ? identifier : undefined,
          phone: finalPhone,
          ticket_no: assignedTicket,
          home_stop: 'Chandigarh ISBT-43',
          preferred_class: 'All Types',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      } catch (e) {
        console.warn('Profile table upsert fallback warning:', e);
      }
    } else {
      saveLocalProfile(identifier, updatedUser);
      if (finalPhone) saveLocalProfile(finalPhone, updatedUser);
    }

    return {
      success: true,
      user: updatedUser,
    };
  }

  // Demo fallback
  const sessionUser: UserSession = {
    name,
    phoneOrEmail: identifier,
    ticketNo: assignedTicket,
    boardedAt: Date.now(),
    homeStop: 'Chandigarh ISBT-43',
    preferredClass: 'All Types',
    totalSearches: 0,
  };
  saveLocalProfile(identifier, sessionUser);
  if (finalPhone) saveLocalProfile(finalPhone, sessionUser);
  return { success: true, user: sessionUser };
}

/**
 * Translates raw Supabase API errors into clear, commuter-friendly messages.
 */
function formatSupabaseError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes('user already registered') || msg.includes('already exists')) {
    return 'This email or mobile number is already registered. Please log in instead.';
  }
  if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
    return 'Incorrect email/mobile or password. Please check and try again.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password is too short. Please choose a password with at least 6 characters.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address or disable email confirmation in your Supabase dashboard.';
  }
  if (msg.includes('rate limit')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (
    msg.includes('token has expired') ||
    msg.includes('token is invalid') ||
    msg.includes('invalid token') ||
    msg.includes('expired or is invalid') ||
    msg.includes('otp has expired') ||
    msg.includes('invalid otp')
  ) {
    return 'Incorrect or expired OTP code. Please check the 6-digit code or request a new one.';
  }
  if (isNetworkFailureMessage(msg)) {
    return 'Authentication server is unreachable right now. Request a fresh Demo OTP or continue as guest.';
  }
  return rawMessage;
}
