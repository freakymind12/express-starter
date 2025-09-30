const express = require('express');
const authRoutes = require('./auth.routes');
const docsRoutes = require('./docs.routes');
const healthRoutes = require('./health.routes');
const resourceRoutes = require('./resource.routes');
const userRoutes = require('./user.routes');

const router = express.Router();

// Mount all v1 routes under their respective paths
router.use('/auth', authRoutes);
router.use('/docs', docsRoutes);
router.use('/health', healthRoutes);
router.use('/resources', resourceRoutes);
router.use('/users', userRoutes);

module.exports = router;