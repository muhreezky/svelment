import type { PageServerLoad } from "./$types";

// The (auth) layout redirects authenticated+authorized users to /admin.
export const load: PageServerLoad = async () => {
  return {};
};
