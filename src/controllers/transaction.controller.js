const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const emailService = require("../services/email.service");
const userModel = require("../models/user.model");
const mongoose = require("mongoose");
const accountModel = require("../models/account.model");

async function createTransaction(req,res){
    const { fromAccount,toAccount,amount,idempotencyKey} = req.body;

    //validate request
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"Missing required fields"
        })
    }

    const fromUserAccount = await accountModel.findOne({user:fromAccount});
    const toUserAccount = await accountModel.findOne({user:toAccount});

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:"Invalid details"
        });
    }

    //validate idempotencyKey

    const isExisitingTransaction = await transactionModel.findOne({idempotencyKey:idempotencyKey});

    if(isExisitingTransaction){
        if(isExisitingTransaction.status === "COMPLETED"){
            return res.status(200).json({
                message:"Transaction already processed",
                transaction: isExisitingTransaction
            });
        }
        else if(isExisitingTransaction.status === "PENDING"){
            return res.status(200).json({
                message:"Transaction is still being processed",
            });
        }
        else if(isExisitingTransaction.status === "FAILED"){
            return res.status(500).json({
                message:"Transaction was failed,retry",
            });
        }
        else if(isExisitingTransaction.status === "FAILED"){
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

    //derive sender balance from ledger

    const balance = await fromUserAccount.getBalance();

    if(balance < amount){
       return  res.status(400).json({
            message:`Insufficient balance. Current Balance ${balance}`
        });
    }

    // create Transaction

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    });

    const debitLedgerEntry = await ledgerModel.create([{
        account:fromUserAccount._id,
        amount:amount,
        transaction:transaction._id,
        type:"DEBIT"
    }],{session});

    const creditLedgerEntry = await ledgerModel.create([{
        account:toUserAccount._id,
        amount:amount,
        transaction:transaction._id,
        type:"CREDIT"
    }],{session});

    transaction.status = "COMPLETED";



    await transaction.save({session});

    await session.commitTransaction();
    session.endSession();

    //send Transaction Email

    await emailService.sendTransactionSuccessEmail(req.user.email,req.user.name,amount,toAccount);
    
    return res.status(201).json({
        message:"Transaction completed successfully",
        transaction: transaction
    });

}

async function createInitialFundTransaction(req,res){
    const {toAccount,amount,idempotencyKey} = req.body;

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"toAccount,amount,idempotencyKey are required"
        });
    }

    const toUserAccount = await accountModel.findOne({_id:toAccount});

    if(!toUserAccount){
        return res.status(400).json({
            message:"Ivalid account"
        });
    }

    const fromUserAccount = await accountModel.findOne({user:req.user._id});
    if(!fromUserAccount){
        return res.status(400).json({
            message:"System user not found"
        });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    });

    const debitLedgerEntry = await ledgerModel.create([{
        account:fromUserAccount._id,
        amount:amount,
        transaction:transaction._id,
        type:"DEBIT"
    }],{session});

    const creditLedgerEntry = await ledgerModel.create([{
        account:toAccount,
        amount:amount,
        transaction:transaction._id,
        type:"CREDIT"
    }],{session});

    transaction.status = "COMPLETED";
    await transaction.save({session});

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
        message:"Intial funds transaction completed Successfully",
        transaction
    });
}

module.exports = {createTransaction,createInitialFundTransaction};