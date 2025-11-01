const listing = require("../models/listing.js");

module.exports.index = async (req, res) => {
    let lists = await listing.find({});
    res.render("listing/index.ejs", { lists });
};

module.exports.new = async (req, res) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        if (req.session.redirectUrl) {
            res.locals.redirectUrl = req.session.redirectUrl;
        }
        req.flash("success", "please logged in before accessing");
        return res.redirect("/login");
    }
    res.render("listing/new.ejs");
};

module.exports.id = async (req, res) => {
    let { id } = req.params;
    let lists = await listing.findById(id).populate({
        path: "review",
        populate: { path: "author", },
    }).populate("owner");
    res.render("listing/show2.ejs", { lists });
};

module.exports.putid = async (req, res) => {
    let { id } = req.params;
    if (!req.isAuthenticated()) {
        console.log(req.originalUrl);
        req.session.redirectUrl = req.originalUrl;
        if (req.session.redirectUrl) {
            res.locals.redirectUrl = req.session.redirectUrl;
        }
        req.flash("success", "please logged in before accessing");
        return res.redirect("/login");

    } let list = await listing.findById(id);
    if (!list.owner.equals(res.locals.currUser._id)) {
        req.flash("success", "Permisssion Denied to access");
        return res.redirect("/listing");
    }
    const imaging = await listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        imaging.image = { url, filename }
        await imaging.save();
    }
    req.flash("success", "updated successfully");
    res.redirect("/listing");
};

module.exports.getedit = async (req, res) => {
    let { id } = req.params;
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        if (req.session.redirectUrl) {
            res.locals.redirectUrl = req.session.redirectUrl;
        }
        req.flash("success", "please logged in before accessing");
        return res.redirect("/login");
    }
    const list = await listing.findById(id);
    const imageurl = list.image.url;
    imageurl.replace("/upload", "/upload/w_250")
    res.render("listing/edit.ejs", { list, imageurl });
};

module.exports.deleted = async (req, res) => {
    let { id } = req.params;
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        if (req.session.redirectUrl) {
            res.locals.redirectUrl = req.session.redirectUrl;
        }
        req.flash("success", "please logged in before accessing");
        return res.redirect("/login");
    }
    let deleted = await listing.findByIdAndDelete(id);
    req.flash("success", "deleted successfully");
    res.redirect("/listing");
};

module.exports.postlisting = async (req, res) => {
    if (!req.isAuthenticated()) {

        req.session.redirectUrl = req.originalUrl;
        if (req.session.redirectUrl) {
            res.locals.redirectUrl = req.session.redirectUrl;
        }
        req.flash("success", "please logged in before accessing");
        return res.redirect("/login");
    }
    let url = req.file.path;
    let filename = req.file.filename;

    let newlist = new listing(req.body.listing);

    newlist.owner = req.user._id;
    newlist.image = { url, filename };
    await newlist.save();

    req.flash("success", "data created successfully");
    res.redirect("/listing");
};



