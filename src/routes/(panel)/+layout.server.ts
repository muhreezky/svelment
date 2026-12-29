import { redirect } from "@sveltejs/kit";
import { remult } from "remult";
import { hasRole } from "#lib/auth";
import { Roles } from "#lib/Roles";
import type { LayoutServerLoad } from "./$types";

/** Roles allowed to access the admin panel. */
const ADMIN_ROLES = [Roles.SuperAdmin, Roles.Editor];

export const load: LayoutServerLoad = async (event) => {
	const { pathname } = event.url;

	// (panel) group: unauthenticated → send to login (remembering where they wanted to go).
	if (!remult.authenticated()) {
		throw redirect(303, `/auth/login?callbackUrl=${encodeURIComponent(pathname)}`);
	}

	// Authenticated but lacks an admin role → send to login.
	if (!hasRole(remult.user, ADMIN_ROLES)) {
		throw redirect(303, "/");
	}

	return {};
};
