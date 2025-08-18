const mongoose= require("mongoose");
const Schema= mongoose.Schema;
const hotelUrl= "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const Review = require("./review.js");
const User = require("./user.js");
const listingSchema = new Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    price: Number,
    image:{
        url:String,
        filename:String,    
    },
    location:String,
    country:String,
    review: [{
        type: Schema.Types.ObjectId,
        ref: "Review",
    }],
    owner:{
          type: Schema.Types.ObjectId,
        ref: "User", 
    }
});


listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
       await Review.deleteMany({_id: {$in: listing.review}});
    }
});
const listing = mongoose.model("listing",listingSchema);
module.exports=listing;






