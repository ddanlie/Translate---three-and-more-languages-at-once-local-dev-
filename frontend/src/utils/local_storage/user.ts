export type UserInfo = {
  user_id: string;
};

const USER_INFO_KEY = "user_info";

export const setUserInfo = (userInfo: UserInfo): void => {
  try {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
  } catch {
    // Storage full or unavailable.
  }
};

export const getUserInfo = (): UserInfo | null => {
  try {
    const raw = localStorage.getItem(USER_INFO_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as UserInfo).user_id === "string"
    ) {
      return parsed as UserInfo;
    }
    return null;
  } catch {
    return null;
  }
};