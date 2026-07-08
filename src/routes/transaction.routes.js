const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();
const transactionController = require("../controllers/transaction.controller");

/**
 * - POST /api/transactions/
 * - create new transaction
 */

router.post("/",authMiddleware.verifyToken,transactionController.createTransaction);



module.exports = router;