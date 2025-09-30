const express = require('express');
const { specs } = require('../../config/swagger');

/**
 * @swagger
 * /docs-json:
 *   get:
 *     summary: Get OpenAPI specification JSON
 *     description: Returns the OpenAPI specification in JSON format
 *     responses:
 *       200:
 *         description: OpenAPI specification
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */

const router = express.Router();

router.get('/', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(specs);
});

module.exports = router;