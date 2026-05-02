export const ADMIN_ROLES = ["SuperAdmin", "Admin"];
export const ORG_ADMIN_ROLES = ["AssociationAdmin", "UnitAdmin", "OrgAdmin", "Admin", "SuperAdmin"];

export const hasAnyRole = (user, roles = []) => {
    const userRoles = user?.roles || [];
    return roles.some((role) => userRoles.includes(role));
};

export const isDriver = (user) => hasAnyRole(user, ["Driver"]);
export const isAdmin = (user) => hasAnyRole(user, ADMIN_ROLES);
export const isOrgAdmin = (user) => hasAnyRole(user, ORG_ADMIN_ROLES);
export const isCustomer = (user) => hasAnyRole(user, ["Customer"]);

export const getDashboardRoute = (user) => {
    if (isDriver(user)) {
        return "/driver";
    }

    if (isAdmin(user) || isOrgAdmin(user)) {
        return "/super-admin";
    }

    if (isCustomer(user)) {
        return "/customer";
    }

    return "/";
};
