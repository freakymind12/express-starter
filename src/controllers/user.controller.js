const userService = require('../services/user.service');
const roleService = require('../services/role.service');
const { cacheInvalidateByPrefix } = require('../middleware/cache');

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.findAllUsers();
    return res.json({ users });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch users',
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.findUserById(parseInt(id));

    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'User not found',
      });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch user',
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { roleId } = req.body;

    // Check if role exists
    const role = await roleService.findRoleById(roleId);
    if (!role) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid role ID',
      });
    }

    // Check if user exists
    const existingUser = await userService.findUserById(parseInt(id));
    if (!existingUser) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'User not found',
      });
    }

    const user = await userService.updateUserRole(parseInt(id), roleId);

    const response = {
      message: 'User role updated successfully',
      user,
    };
    cacheInvalidateByPrefix('users:');
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update user role',
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
};
