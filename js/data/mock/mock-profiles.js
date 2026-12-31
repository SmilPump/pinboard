import { DEFAULT_AVATAR_URL, USERS_KEY } from "./mock-auth-repository.js";
import { MockStorage } from "./mock-storage.js";
import { SAMPLE_PROFILES } from "./sample-data.js";

const storage = new MockStorage();

// Профиль демо-автора или пользователя, зарегистрированного в заглушке
export function findMockProfile(userId) {
  const sampleProfile = SAMPLE_PROFILES.find((profile) => profile.id === userId);
  if (sampleProfile) {
    return sampleProfile;
  }

  const user = storage.read(USERS_KEY, []).find((item) => item.id === userId);
  return {
    id: userId,
    username: user ? user.username : "deleted",
    avatarUrl: DEFAULT_AVATAR_URL,
  };
}
