const User = require("../models/user.js");

 module.exports.login=async(req,res)=>{
      
          req.flash("success","Welcome to the Wanderlust");
          if(res.locals.redirectUrl){
          res.redirect(res.locals.redirectUrl);
          }else{
            res.redirect("/listing");
          }
            //req.flash("failure","user not exist");
         // res.redirect("/login");          
        };

module.exports.signup=async(req,res)=>{
     try{
     let {username,password,email}=req.body;
   const data=new User({email:email,username:username});
    const registerdata= await User.register(data,password);
      req.login(registerdata,(err)=>{
         if(err){
             return next(err);
         }
     req.flash("success","User Login successfully");
     res.redirect("/listing");
      })
     }catch(err){
         console.log(req.originalUrl);
         req.flash("failure","user alreay exists");
         res.redirect("/listing");
     }
 };

 module.exports.logout= (req,res,next)=>{ req.logOut((err)=>{
        if(err){
            next(err);
        }
         req.flash("success","Logout successfully");
         res.redirect("/listing");
 }) };
