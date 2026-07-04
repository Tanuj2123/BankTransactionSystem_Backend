const dns = require("node:dns/promises");
dns.setServers(["1.1.1.1","8.8.8.8"]);

const mongoose = require("mongoose");


async function connnectDB(){

    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to Database babu successfully");
    } catch (error) {
        console.log(error);
        process.exit(1); 
    }
}

module.exports = connnectDB;  