require("dotenv").config();
const express = require("express");

const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const path = require("path");
const bcrypt = require("bcryptjs");
const session = require("express-session");
require("dotenv").config();
              



const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

//ye .env file se export kiya ja rha hai
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URL;

// Schema + Model
const User = require("./models/user");//baaby resistration schema
const Admin = require("./models/admin");// admin schema hai ye


//sessiom setup
app.use(session({
  secret: "mySecretKey123",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,       // localhost http pe ho to false hi rakho
    httpOnly: true,
    sameSite: "lax"
  }
}));

// ===== NAYA: login check =====
// Jo route login ke bina nahi khulna chahiye, usme requireLogin lagao
function requireLogin(req, res, next) {
  if (req.session && req.session.user) return next();
  res.status(401).send("Please login first");
}

//signup to health care


app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "style", "signup.html"));
});

app.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exist = await Admin.findOne({ email });
    //if (exist) return res.send(" User already exists! <br><a href='/signup.html'>Try Again</a>");
    if(exist) return res.json({ success: false, message: "User already exists!" });

    const hashedPass = await bcrypt.hash(password, 10);//10 leght password

    const newAdmin = new Admin({ name, email, password: hashedPass });
    await newAdmin.save();

    //res.send(" Signup successful! <br><a href='/login.html'>Login Now</a>");
    res.json({ success: true, message: "Signup successful!" });
  } catch (err) {
    //res.send(" Error in Signup: " + err);
     res.json({ success: false, message: "Error in Signup: " + err });
  }
});




app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("All fields are required");
    }

    const user = await Admin.findOne({ email });
    if (!user) {
      return res.status(400).send("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send("Invalid credentials");
    }

    //  session ab available hoga
    req.session.user = {
      name: user.name,
      email: user.email
    };

    res.redirect("/index.html");
  } catch (err) {
    console.error("Error in Login:", err);
    res.status(500).send("Error in Login: " + err.message);
  }
});
// Logged in user ka data bhejne ke liye API
app.get("/api/user", (req, res) => {
  if (req.session && req.session.user) {
    res.json(req.session.user);   // session se data bhej rahe hain
  } else {
    res.status(401).json({ error: "Not logged in" });
  }
});







app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.send(" Logged out successfully! <br><a href='/login.html'>Login Again</a>");
  });
});



// home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname,"style", "front.html"));//serer ka home page jha signup and login button 
});


// static files (CSS) 
app.use(express.static(path.join(__dirname, "style")));//ye file export krta hai like css
app.use(express.static(path.join(__dirname, "search")));


// MongoDB Connection
mongoose.connect(MONGO_URI,{
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log(" MongoDB Connected"))
  .catch(err => console.log(err));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());






// Serve HTML Page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname,"style", "index.html"));
});

// Save User  (baby) -- ab har baby ke saath login user ka email "owner" mein save hota hai
app.post("/save", requireLogin, async (req, res) => {
  try {
    
    
    const newUser = new User({  
      name: req.body.name,
      phone: req.body.phone,
      Fname: req.body.fname,
      Mname: req.body.Mname,
      dob: req.body.dob,
      email: req.body.email,
      date: req.body.date,
      id: req.body.phone,
      owner: req.session.user.email   // NAYA: kis login user ne ye baby register kiya
    });
    await newUser.save();
    res.send(" Data Saved Successfully! <br><a href='/'>Go Back</a>");
  } catch (err) {
    res.status(500).send(" Error saving data: " + err);
  }
});


// NAYA: Login user ke apne recent 5 babies (sabse naya pehle)
app.get("/my-babies", requireLogin, async (req, res) => {
  try {
    const babies = await User.find({ owner: req.session.user.email })
      .sort({ _id: -1 })
      .limit(5);
    res.json(babies);
  } catch (err) {
    res.status(500).json({ error: "Could not load babies" });
  }
});


// Search User by Phone (sirf login user ke apne babies mein)

app.get("/search", async (req, res) => {
  try {
    if (!req.session || !req.session.user) return res.redirect("/login.html");

    const phone = req.query.phone;
    const user = await User.findOne({ phone: phone, owner: req.session.user.email });

    if (!user) {
      return res.send(" No user found <br><a href='/'>Go Back</a>");
    }

    // Redirect to searchResult.html with query params
    const params = new URLSearchParams({
      name: user.name ?? "",
      id: user.phone ?? "",
      dob: user.dob ?? "",
      father: user.Fname ?? "",
      mother: user.Mname ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
      date: user.date ?? ""
    });
    res.redirect(`./search.html?${params.toString()}`);
  } catch (err) {
    res.send("Error searching: " + err);
  }
});

//cheackauth
app.get("/checkAuth", (req, res) => {
  if (req.session.user) {
    res.json({ loggedIn: true });
  } else {
    res.json({ loggedIn: false });
  }
});


app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});




