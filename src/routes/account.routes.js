const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const accountController = require("../controllers/account.controller");
const router = express.Router();

/**
 * - POST /api/accounts/
 * - create a new account
 * - protected route
 */
router.post("/",authMiddleware.verifyToken,accountController.createAccountController);

/**
 * - GET /api/accounts/
 * - Get all accounts of the logged-in user
 * - Protected Route
 */

router.get("/",authMiddleware.verifyToken,accountController.getUserAccountController);

/**
 * - GET /api/accounts/balance/:accountId
 * - get account BALANCE
 */

router.get("/balance/:accountId",authMiddleware.verifyToken,accountController.getUserBalanceController);


module.exports = router;