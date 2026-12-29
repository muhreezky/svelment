/** Pure role check: true when the user has at least one of the allowed roles. */
export function hasRole(user: { roles?: string[] } | undefined, roles: string[]): boolean {
	const userRoles = user?.roles;
	if (!userRoles) return false;
	return roles.some((role) => userRoles.includes(role));
}
