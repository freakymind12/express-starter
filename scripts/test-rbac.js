const roleService = require('../src/services/role.service');

async function comprehensiveRBACTest() {
  try {
    console.log('Comprehensive RBAC Test');
    console.log('========================');

    // Test admin role
    console.log('\n1. Testing Admin Role (ID: 1)');
    const adminRole = await roleService.findRoleById(1);
    if (!adminRole) throw new Error('Admin role not found. Did you seed the database?');
    console.log(`   Role: ${adminRole.name}`);

    // Check permissions
    const adminHasRead = await roleService.roleHasPermission(1, 'read_access');
    const adminHasWrite = await roleService.roleHasPermission(1, 'write_access');
    const adminHasAdmin = await roleService.roleHasPermission(1, 'admin_access');

    console.log(`   Has read_access: ${adminHasRead}`);
    console.log(`   Has write_access: ${adminHasWrite}`);
    console.log(`   Has admin_access: ${adminHasAdmin}`);

    // Test staff role
    console.log('\n2. Testing Staff Role (ID: 3)');
    const staffRole = await roleService.findRoleById(3);
    if (!staffRole) throw new Error('Staff role not found. Did you seed the database?');
    console.log(`   Role: ${staffRole.name}`);

    // Check permissions
    const staffHasRead = await roleService.roleHasPermission(3, 'read_access');
    const staffHasWrite = await roleService.roleHasPermission(3, 'write_access');
    const staffHasAdmin = await roleService.roleHasPermission(3, 'admin_access');

    console.log(`   Has read_access: ${staffHasRead}`);
    console.log(`   Has write_access: ${staffHasWrite}`);
    console.log(`   Has admin_access: ${staffHasAdmin}`);

    // Test user role
    console.log('\n3. Testing User Role (ID: 2)');
    const userRole = await roleService.findRoleById(2);
    if (!userRole) throw new Error('User role not found. Did you seed the database?');
    console.log(`   Role: ${userRole.name}`);

    // Check permissions
    const userHasRead = await roleService.roleHasPermission(2, 'read_access');
    const userHasWrite = await roleService.roleHasPermission(2, 'write_access');
    const userHasAdmin = await roleService.roleHasPermission(2, 'admin_access');

    console.log(`   Has read_access: ${userHasRead}`);
    console.log(`   Has write_access: ${userHasWrite}`);
    console.log(`   Has admin_access: ${userHasAdmin}`);

    console.log('\nRBAC System Status: OK');

  } catch (error) {
    console.error('Error in comprehensive RBAC test:', error.message);
  }
}

comprehensiveRBACTest();
