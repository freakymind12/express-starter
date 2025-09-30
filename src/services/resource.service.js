const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getAllResources = async () => {
  const resources = await prisma.resource.findMany();
  return resources;
};

const getResourceById = async (id) => {
  const resource = await prisma.resource.findUnique({
    where: { id },
  });
  return resource;
};

const createResource = async (name) => {
  const newResource = await prisma.resource.create({
    data: { name },
  });
  return newResource;
};

const updateResource = async (id, name) => {
  const updatedResource = await prisma.resource.update({
    where: { id },
    data: { name },
  });
  return updatedResource;
};

const deleteResource = async (id) => {
  await prisma.resource.delete({
    where: { id },
  });
};

module.exports = {
  getAllResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
};
