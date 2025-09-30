const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const findPermissionByName = async (name) => {
  return await prisma.permission.findUnique({
    where: { name },
  });
};

module.exports = {
  findPermissionByName,
};
