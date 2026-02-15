const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const { PORT } = require("./constants");
const { requireOperatorPage } = require("./middlewares/operatorAuth");
const {
    createRequest,
    renderOperatorRequestsPage,
} = require("./controllers/requests.controller");
const { loginOperator, logoutOperator } = require("./controllers/operator.controller");

const app = express();

app.set("view engine", "ejs");
app.set("views", "pages");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
    res.render("form", {
        title: "Запись в клинику",
        message: "",
        isError: false,
        values: {
            fullName: "",
            phone: "",
            problem: "",
        },
    });
});

app.post("/", createRequest);

app.get("/operator/login", (req, res) => {
    res.render("operator-login", {
        title: "Вход оператора",
        error: undefined,
    });
});

app.post("/operator/login", loginOperator);

app.post("/operator/logout", logoutOperator);

app.get("/operator/requests", requireOperatorPage, renderOperatorRequestsPage);

mongoose
    .connect(
        "mongodb+srv://ksenia:Melman24@cluster0.kbrjcfd.mongodb.net/clinic_requests?appName=Cluster0",
    )
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server started on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
        process.exit(1);
    });
