const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const createUser = async (userData) => {
  return await prisma.user.create({
    data: userData,
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
    },
  });
};

const findUserByEmail = async (email) => {
  return await prisma.user.findUnique({
    where: { email },
  });
};

const findUserById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
    },
  });
};

const findAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
      role: {
        select: {
          name: true,
        },
      },
    },
  });
};

const updateUserRole = async (id, roleId) => {
  return await prisma.user.update({
    where: { id },
    data: { roleId },
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
      role: {
        select: {
          name: true,
        },
      },
    },
  });
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  findAllUsers,
  updateUserRole,
};
