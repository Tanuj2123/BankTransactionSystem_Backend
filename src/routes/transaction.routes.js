const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();
const transactionController = require("../controllers/transaction.controller");

/**
 * - POST /api/transactions/
 * - create new transaction
 */

router.post("/",authMiddleware.verifyToken,transactionController.createTransaction);

/**
 * - POST /api/transactions/system/initial-funds
 * - create initial funds transaction from the system user 
 */

router.post("/system/initial-funds",authMiddleware.checkSystemUser,transactionController.createInitialFundTransaction);

module.exports = router;