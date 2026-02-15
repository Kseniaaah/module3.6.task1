const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../constants");

function requireOperatorPage(req, res, next) {
    const token = req.cookies.operator_token;

    try {
        const operator = jwt.verify(token, JWT_SECRET);
        req.operator = operator;
        next();
    } catch (e) {
        res.redirect("/operator/login");
    }
}

module.exports = {
    requireOperatorPage,
};
