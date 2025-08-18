const listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.postreview=async(req,res)=>{
    let listings =  await listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author=req.user._id;
    listings.review.push(newReview);
    await newReview.save();
    await listings.save();
    req.flash("success","review created successfully");
    res.redirect(`/listing/${listings.id}`);
};


module.exports.deletereview=async(req,res)=>{
    let {id,reviewsId} = req.params;
         if(!req.isAuthenticated()){
       req.session.redirectUrl= req.originalUrl;
        if( req.session.redirectUrl){
            res.locals.redirectUrl= req.session.redirectUrl;
        }
    req.flash("success","please logged in before accessing");
    return res.redirect("/login");
    }   
    await listing.findByIdAndUpdate(id,{pull: {review : reviewsId}});
    await Review.findByIdAndDelete(reviewsId);
    req.flash("success","review deleted successfully");
    res.redirect(`/listing/${id}`);
};
