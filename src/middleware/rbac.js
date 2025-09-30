const roleService = require('../services/role.service');

const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      const user = req.user;

      // Check if user has admin role - admin has all permissions
      const role = await roleService.findRoleById(user.roleId);
      if (role && role.name === 'admin') {
        return next();
      }

      const hasPermission = await roleService.roleHasPermission(user.roleId, permissionName);

      if (!hasPermission) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Insufficient permissions to access this resource',
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Permission check failed',
      });
    }
  };
};

const requireRole = (...roles) => {
  return async (req, res, next) => {
    try {
      const user = req.user;

      const userRole = await roleService.findRoleById(user.roleId);
      if (userRole && userRole.name === 'admin') {
        // Admin can access any role-protected routes
        return next();
      }

      if (!userRole || !roles.includes(userRole.name)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Insufficient role permissions to access this resource',
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Role check failed',
      });
    }
  };
};

const requireReadPermission = () => {
  return checkPermission('read_access');
};

const requireWritePermission = () => {
  return checkPermission('write_access');
};

module.exports = {
  checkPermission,
  requireRole,
  requireReadPermission,
  requireWritePermission,
};
