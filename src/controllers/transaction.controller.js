const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const emailService = require("../services/email.service");
const userModel = require("../models/user.model");


async function createTransaction(req,res){
    const { fromAccount,toAccount,amount,idempotencyKey} = req.body;

    //validate request
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"Missing required fields"
        })
    }

    const fromUserAccount = await userModel.findOne({_id:fromAccount});
    const toUserAccount = await userModel.findOne({_id:toAccount});

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:"Invalid details"
        });
    }

    //validate idempotencyKey

    const isExisitingTransaction = await transactionModel.findOne({idempotencyKey:idempotencyKey});

    if(isExisitingTransaction){
        if(isExisitingTransaction.status = "COMPLETED"){
            return res.status(200).json({
                message:"Transaction already processed",
                transaction: isExisitingTransaction
            });
        }
        else if(isExisitingTransaction.status = "PENDING"){
            return res.status(200).json({
                message:"Transaction is still being processed",
            });
        }
        else if(isExisitingTransaction.status = "FAILED"){
            return res.status(500).json({
                message:"Transaction was failed,retry",
            });
        }
        else if(isExisitingTransaction.status = "FAILED"){
           return  res.status(500).json({
                message:"Transaction was reversed,retry",
                });
        }
    }

    //check account status

    if(fromUserAccount.status!=="ACTIVE" || toUserAccount.status!=="ACTIVE"){
        return res.status(400).json({
            message:"Account must be ACTIVE to process transaction"
        });
    }

}