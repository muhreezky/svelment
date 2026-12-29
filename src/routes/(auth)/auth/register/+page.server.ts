import type { PageServerLoad } from "./$types";
import { AUTH_REGISTER_ENABLED } from '$app/env/private';
import { redirect } from "@sveltejs/kit";

export const load: PageServerLoad = async () => {
  const enabled = AUTH_REGISTER_ENABLED ?? false;
  if (!enabled)
    return redirect(302, '/auth/login');
  return {
    enabled,
  };
};
