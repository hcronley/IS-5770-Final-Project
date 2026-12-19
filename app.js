require("dotenv").config();
require("reflect-metadata");
require("./auth/Google");
const express = require("express");
const session = require("express-session")
const helmet = require("helmet");
const path = require("path");
const passport = require("passport");
const Home = require("./controllers/Home");
const gearRoutes = require("./routes/Gear");
const memberRoutes = require("./routes/Member");
const checkoutRoutes = require("./routes/Checkout");
const apiGearRoutes = require("./routes/api/Gear");
const { requestLogger } = require("./middleware/logger");
const { runServer, mongoosePromise } = require("./startApp");  
const { MongoStore } = require("connect-mongo")


const app = express();
app.use(helmet());
const PORT = process.env.PORT || 3000;

app.use(session({
  secret: process.env.SECRET,
  saveUninitialized: false,
  resave: false,
  store: MongoStore.create({ clientPromise: mongoosePromise.then(m => m.connection.getClient()) }),
  rolling: true,
  cookie: { maxAge: 10 * 60 * 1000 }
}))

app.set("trust proxy", 1);
app.use(passport.authenticate("session"));
app.use((req, res, next) => {
  res.locals.user = req.user?.name || null;
  next();
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(requestLogger);

// Dashboard
app.get("/", Home.index);

app.get("/auth/google", passport.authenticate("google", {
  successRedirect: "/",
  failureRedirect: "/",
  keepSessionInfo: true,
}));

app.get("/logout", (req, res, next) => {
  req.logout(err => (err ? next(err) : res.redirect("/")));
});

app.use("/gear", gearRoutes);
app.use("/members", memberRoutes);
app.use("/checkouts", checkoutRoutes);
app.use("/api/gear", apiGearRoutes);

// Anything that didn't match a route above
app.use((req, res) => {
  res.status(404).render("404", { title: "Not Found", message: "That page doesn't exist." });
});

runServer(app, PORT).catch(e => console.log(e));
