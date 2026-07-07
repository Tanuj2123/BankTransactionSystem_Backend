const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();


/**
 * - POST /api/transactions/
 * - create new transaction
 */

router.post("/",authMiddleware.verifyToken);



module.exports = router;