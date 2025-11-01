if(process.env.NODE_ENV !="production"){
require("dotenv").config();
}

const express= require("express");
const app = express();
const port=8080;
const path=require("path");
const session = require("express-session");
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const Review = require("./models/review.js");
const User = require("./models/user.js");
const methodOverride= require("method-override");
const ejsMate= require("ejs-mate");
const ExpressError = require("../utils/Expresserror.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema, reviewSchema} = require("../schema.js");
const cookieParser = require("cookie-parser");
const flash= require("connect-flash");
const passport= require("passport");
const {isLoggedin} = require("./middleware.js")
const LocalStrategy= require("passport-local");
const listingController = require("./controller/listing.js");
const UserController = require("./controller/user.js");
const ReviewController = require("./controller/review.js");
const multer=require("multer");
const {storage}=require("./cloudConfig.js");
const upload =multer({storage});
const MongoStore=require("connect-mongo");
const dbUrl=process.env.ATLASDB_URL;
const hotelUrl= "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.use(cookieParser("secretCode"));
app.engine("ejs",ejsMate);

app.use(express.static(path.join(__dirname,"/public")));

main().then(()=>{
    console.log("mongoose connection");
}).catch((err)=>{
    console.log(err);
});

async function main() {
    await mongoose.connect(dbUrl);
}

app.use(flash());
const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:"mysupersecretstrings",
    },
    touchAfter:24*3600,
});


app.use(session({store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now()+ 1000*60*60*24*7,
        maxAge: 1000*60*60*24*7,
        httpOnly:true,
    }
 }));

 store.on("error",()=>{
    console.log("error is =>",err
    )
 })
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


const validateListing = (req,res,next)=>{
    let {err} =listingSchema.validate(req.body);
    if(err){
        let errMsg= err.details.map((el)=> {
            el.message.join(",");
           throw new ExpressError(399,err);
         })
        }else{
        next();
    }}


const validateReview = (req,res,next)=>{
    let {err} = reviewSchema.validate(req.body);
    if(err){
        let errMsg= err.details.map((el)=> {
            el.message.join(",");
         });
            throw new ExpressError(399,errMsg);
         }
    else{
        next();
}}
app.use((req,res,next)=>{
     res.locals.success = req.flash("success");
    res.locals.failure= req.flash("failure");
     res.locals.currUser= req.user;
    res.locals.redirectUrl= req.session.redirectUrl;
    next();
});

app.get("/signup",async(req,res)=>{
      res.render("listing/signup.ejs");
});

app.post("/signup",wrapAsync(UserController.signup));


app.get("/login",(req,res)=>{
    res.render("listing/login.ejs");
});
app.post("/login",
    passport.authenticate("local",
    {failureRedirect: "/login", failureFlash: true}),
    wrapAsync(UserController.login
));
app.get("/listing",wrapAsync(listingController.index
));
//.post(upload.single("listing[image]"),(req,res)=>{
 //   res.send(req.file);}
 // ));


app.get("/listing/new",wrapAsync(listingController.new));

app.get("/listing/:id",wrapAsync(listingController.id));

app.put("/listing/:id",validateListing, upload.single("listing[image]"),wrapAsync(listingController.putid));

app.get("/listing/:id/edit",wrapAsync(listingController.getedit));

app.delete("/listing/:id/delete",wrapAsync(listingController.deleted));
app.post("/listing",validateListing,upload.single("listing[image]"), wrapAsync(listingController.postlisting));
//app.post("/listing",upload.single("listing[image]"),(req,res)=>{
   // res.send(req.file);});


app.post("/listing/:id/review",validateReview,wrapAsync(ReviewController.postreview));
app.delete("/listing/:id/reviews/:reviewsId", wrapAsync(ReviewController.deletereview));
app.get("/logout",UserController.logout);
/*
app.all("*",(req,res,next)=>{
    throw new ExpressError(500,"path not found");
})
*/
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something wrong"}= err;
    res.status(statusCode).send(message);
});
app.listen(port,(req,res)=>{
    console.log("connection successful");
});
