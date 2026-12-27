import { APP_CONFIG } from "../../config/app-config.js";

// Адрес библиотеки на CDN, версия из настроек
const LIBRARY_URL = `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@${APP_CONFIG.supabase.libraryVersion}/+esm`;

let clientPromise = null;

// Общее подключение к базе, создаётся при первом вызове
export function getSupabaseClient() {
  if (!clientPromise) {
    clientPromise = connect().catch((error) => {
      // После сбоя следующий вызов создаёт подключение заново
      clientPromise = null;
      throw error;
    });
  }
  return clientPromise;
}

async function connect() {
  const { url, publishableKey } = APP_CONFIG.supabase;
  if (!url || !publishableKey) {
    throw new Error("Set supabase.url and supabase.publishableKey in app-config.js");
  }

  const { createClient } = await import(LIBRARY_URL);
  return createClient(url, publishableKey);
}
