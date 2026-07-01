import { currentUser } from "../data/mockData";

export async function getCurrentSession() {
  return {
    user: currentUser,
    token: "mock-field-session-token",
    expiresAt: "prototype"
  };
}
