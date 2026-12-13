export type UserRole = 'guest' | 'user' | 'admin' | 'developer';

export interface RolePermissions {
  canViewPosts: boolean;
  canLikePosts: boolean;
  canComment: boolean;
  canManagePosts: boolean;
  canModerateComments: boolean;
  canAccessDeveloperTools: boolean;
}

const ROLE_PERMISSIONS_MAP: Record<UserRole, RolePermissions> = {
  guest: {
    canViewPosts: true,
    canLikePosts: true,
    canComment: false,
    canManagePosts: false,
    canModerateComments: false,
    canAccessDeveloperTools: false,
  },
  user: {
    canViewPosts: true,
    canLikePosts: true,
    canComment: true,
    canManagePosts: false,
    canModerateComments: false,
    canAccessDeveloperTools: false,
  },
  admin: {
    canViewPosts: true,
    canLikePosts: true,
    canComment: true,
    canManagePosts: true,
    canModerateComments: true,
    canAccessDeveloperTools: false,
  },
  developer: {
    canViewPosts: true,
    canLikePosts: true,
    canComment: true,
    canManagePosts: true,
    canModerateComments: true,
    canAccessDeveloperTools: true,
  },
};

export function getPermissionsForRole(role: UserRole): RolePermissions {
  return ROLE_PERMISSIONS_MAP[role];
}