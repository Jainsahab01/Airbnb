module.exports.isLoggedin =(req,res,next)=>{
    if(!req.isAuthenticated()){
    req.flash("success","please logged in before accessing");
    return res.redirect("/login");
    }     
}