const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const findRoleByName = async (name) => {
  return await prisma.role.findUnique({
    where: { name },
  });
};

const findRoleById = async (id) => {
  return await prisma.role.findUnique({
    where: { id },
  });
};

const roleHasPermission = async (roleId, permissionName) => {
  const rolePermission = await prisma.rolePermission.findFirst({
    where: {
      roleId: roleId,
      permission: {
        name: permissionName,
      },
    },
  });
  return !!rolePermission;
};

module.exports = {
  findRoleByName,
  findRoleById,
  roleHasPermission,
};
