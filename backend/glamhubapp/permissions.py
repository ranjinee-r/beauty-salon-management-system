from rest_framework import permissions

class IsAdminUserType(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.usertype == "ADMIN")

class IsBranchUserType(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.usertype == "BRANCH")

class IsStaffUserType(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.usertype == "STAFF")

class IsPublicUserType(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.usertype == "PUBLIC")
