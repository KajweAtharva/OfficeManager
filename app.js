require("dotenv").config();

const express = require("express");
const path = require("path");
const logger = require("morgan");
const cookieParser = require("cookie-parser");
const createError = require("http-errors");

const expressLayouts = require("express-ejs-layouts");
const methodOverride = require("method-override");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const connectDB = require("./db");

// Routes
const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
const departmentsRouter = require("./routes/departments");
const employeesRouter = require("./routes/employees");
const authRouter = require("./routes/auth");

const app = express();



//  DATABASE
connectDB();



//  BODY PARSERS (CRITICAL)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());



//  SESSION
app.use(
  session({
    secret: process.env.SESSION_SECRET || "officehub_secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);



//  GLOBAL LOCALS
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});



//  VIEW ENGINE
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(expressLayouts);



//  MIDDLEWARE
app.use(logger("dev"));
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));



//  ROUTES
app.use("/", indexRouter);
app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/departments", departmentsRouter);
app.use("/employees", employeesRouter);


  
//  ERROR HANDLING
app.use(function (req, res, next) {
  next(createError(404));
});

app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
