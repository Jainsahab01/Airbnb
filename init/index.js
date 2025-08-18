const mongoose = require("mongoose");
const listing = require("../models/listing.js");
const initData = require("./data.js");

main().then(()=>{
    console.log("mongoose connection");
}).catch((err)=>{
    console.log(err);
});

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDB = async ()=>{
    await listing.deleteMany({});
    console.log("data is deleted");
    initData.data =
    initData.data.map((obj)=>({
        ...obj,owner:'689edb10a9472f4d49731d66',
    }));
    await listing.insertMany(initData.data);
    console.log("data is inserted");
}
initDB();