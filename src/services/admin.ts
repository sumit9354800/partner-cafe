import { api } from "@/services/api";
import {
  adminCouponsStore,
  adminCustomersStore,
  adminMeStore,
  adminOrdersStore,
  resetAdminOrders,
  shopStore,
} from "@/services/stores";
import type { AdminAccount, Result, ShopSettings } from "@/types/shop";

export type PublicAdmin = AdminAccount;

function signedIn(admin: AdminAccount) {
  adminMeStore.setData((m) => ({ ...m, admin, hasOwner: true }));
  resetAdminOrders();
  void adminOrdersStore.refresh();
}

/** Creates the owner account. Needs the ADMIN_SETUP_KEY from the server settings. */
export async function setupOwner(input: {
  name: string;
  email: string;
  password: string;
  setupKey: string;
}): Promise<Result<PublicAdmin>> {
  const res = await api<AdminAccount>("POST", "/api/admin/setup", input);
  if (res.ok) signedIn(res.data);
  return res;
}

export async function adminLogin(input: { email: string; password: string }): Promise<Result<PublicAdmin>> {
  const res = await api<AdminAccount>("POST", "/api/admin/login", input);
  if (res.ok) signedIn(res.data);
  return res;
}

export async function adminLogout() {
  await api("POST", "/api/admin/logout");
  adminMeStore.setData((m) => ({ ...m, admin: null }));
  resetAdminOrders();
  adminCustomersStore.reset();
  adminCouponsStore.reset();
}

export async function changeAdminPassword(_adminId: string, current: string, next: string): Promise<Result<true>> {
  return api<true>("POST", "/api/admin/password", { current, next });
}

/** Saves fees / open outlets. Updates the screen straight away and puts it back if saving fails. */
export async function saveSettings(patch: Partial<ShopSettings>): Promise<Result<Partial<ShopSettings>>> {
  const before = shopStore.get().data.settings;
  shopStore.setData((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const res = await api<Partial<ShopSettings>>("PUT", "/api/admin/settings", patch);
  if (res.ok) shopStore.setData((s) => ({ ...s, settings: res.data }));
  else shopStore.setData((s) => ({ ...s, settings: before }));
  return res;
}
