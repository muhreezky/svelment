import { redirect } from "@sveltejs/kit";
import { remult } from "remult";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async () => {
  // (auth) group: authenticated users have nothing to do here → send to root.
  // Unauthenticated users render the auth pages.
  if (remult.authenticated()) {
    throw redirect(303, "/");
  }
  return {};
};
