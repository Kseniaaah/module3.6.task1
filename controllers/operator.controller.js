const jwt = require("jsonwebtoken");
const { JWT_SECRET, OPERATOR_EMAIL, OPERATOR_PASSWORD } = require("../constants");

function loginOperator(req, res) {
    const email = (req.body.email || "").trim();
    const password = req.body.password || "";

    if (email !== OPERATOR_EMAIL || password !== OPERATOR_PASSWORD) {
        return res.render("operator-login", {
            title: "Вход оператора",
            error: "Неверная электронная почта или пароль",
        });
    }

    const token = jwt.sign({ email: OPERATOR_EMAIL }, JWT_SECRET, { expiresIn: "12h" });

    res.cookie("operator_token", token, {
        httpOnly: true,
    });

    res.redirect("/operator/requests");
}

function logoutOperator(req, res) {
    res.clearCookie("operator_token");
    res.redirect("/operator/login");
}

module.exports = {
    loginOperator,
    logoutOperator,
};
