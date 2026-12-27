import { AppError } from "../../core/errors/app-error.js";
import { getSupabaseClient } from "./supabase-client.js";
import { mapProfile } from "./supabase-mappers.js";

// Вход через Supabase Auth, методы как у MockAuthRepository
export class SupabaseAuthRepository {
  // Сессия читается из браузера, запрос к серверу не нужен
  async getCurrentUser() {
    const client = await getSupabaseClient();
    const { data, error } = await client.auth.getSession();

    if (error) {
      throw error;
    }
    return this.#loadProfile(client, data.session);
  }

  // В шаблоне ilike символ _ значит «любой символ», поэтому он экранируется
  async isUsernameAvailable(username) {
    const client = await getSupabaseClient();
    const { count, error } = await client
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .ilike("username", username.replace(/_/g, "\\_"));

    if (error) {
      throw error;
    }
    return count === 0;
  }

  // Профиль создаёт триггер в базе, имя берётся из options.data.username.
  // Возвращает null, если нужно подтвердить почту: сессии ещё нет
  async signUp({ email, username, password }) {
    const client = await getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    if (error) {
      throw error;
    }

    // При включённом подтверждении почты занятый адрес приходит без ошибки, но без identities
    if (data.user?.identities?.length === 0) {
      throw new AppError("EMAIL_TAKEN");
    }
    return this.#loadProfile(client, data.session);
  }

  async signIn({ email, password }) {
    const client = await getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });

    if (error) {
      throw error;
    }
    return this.#loadProfile(client, data.session);
  }

  async signOut() {
    const client = await getSupabaseClient();
    const { error } = await client.auth.signOut();

    if (error) {
      throw error;
    }
  }

  // Профиль вошедшего из таблицы profiles; без сессии null
  async #loadProfile(client, session) {
    if (!session) {
      return null;
    }

    const { data, error } = await client
      .from("profiles")
      .select("id, username, avatar_url")
      .eq("id", session.user.id)
      .maybeSingle();

    if (error) {
      throw error;
    }
    return data ? mapProfile(data) : null;
  }
}
