const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Updating roles and permissions...');
  
  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: {
      name: 'user',
    },
  });

  // Create new staff role
  const staffRole = await prisma.role.upsert({
    where: { name: 'staff' },
    update: {},
    create: {
      name: 'staff',
    },
  });

  // Create permissions
  const adminAccess = await prisma.permission.upsert({
    where: { name: 'admin_access' },
    update: {},
    create: {
      name: 'admin_access',
    },
  });

  const userAccess = await prisma.permission.upsert({
    where: { name: 'user_access' },
    update: {},
    create: {
      name: 'user_access',
    },
  });

  // Create new permissions for staff
  const staffAccess = await prisma.permission.upsert({
    where: { name: 'staff_access' },
    update: {},
    create: {
      name: 'staff_access',
    },
  });

  const readAccess = await prisma.permission.upsert({
    where: { name: 'read_access' },
    update: {},
    create: {
      name: 'read_access',
    },
  });

  const writeAccess = await prisma.permission.upsert({
    where: { name: 'write_access' },
    update: {},
    create: {
      name: 'write_access',
    },
  });

  // Assign permissions to roles
  // Admin role - full access (admin_access + read_access + write_access)
  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: adminRole.id,
        permissionId: adminAccess.id,
      },
    },
    update: {},
    create: {
      roleId: adminRole.id,
      permissionId: adminAccess.id,
    },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: adminRole.id,
        permissionId: readAccess.id,
      },
    },
    update: {},
    create: {
      roleId: adminRole.id,
      permissionId: readAccess.id,
    },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: adminRole.id,
        permissionId: writeAccess.id,
      },
    },
    update: {},
    create: {
      roleId: adminRole.id,
      permissionId: writeAccess.id,
    },
  });

  // User role - read only access
  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: userRole.id,
        permissionId: userAccess.id,
      },
    },
    update: {},
    create: {
      roleId: userRole.id,
      permissionId: userAccess.id,
    },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: userRole.id,
        permissionId: readAccess.id,
      },
    },
    update: {},
    create: {
      roleId: userRole.id,
      permissionId: readAccess.id,
    },
  });

  // Staff role - read and write access
  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: staffRole.id,
        permissionId: staffAccess.id,
      },
    },
    update: {},
    create: {
      roleId: staffRole.id,
      permissionId: staffAccess.id,
    },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: staffRole.id,
        permissionId: readAccess.id,
      },
    },
    update: {},
    create: {
      roleId: staffRole.id,
      permissionId: readAccess.id,
    },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: {
        roleId: staffRole.id,
        permissionId: writeAccess.id,
      },
    },
    update: {},
    create: {
      roleId: staffRole.id,
      permissionId: writeAccess.id,
    },
  });

  console.log('Roles and permissions updated successfully!');
  console.log('Roles:');
  console.log('- Admin: Full access (admin_access, read_access, write_access)');
  console.log('- Staff: Read and write access (staff_access, read_access, write_access)');
  console.log('- User: Read-only access (user_access, read_access)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });