const express = require('express');
const v1Routes = require('./v1');

const router = express.Router();

// Mount all v1 routes under /v1
router.use('/v1', v1Routes);

module.exports = router;