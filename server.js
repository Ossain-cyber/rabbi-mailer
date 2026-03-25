// server.js: Node.js + Express backend for Rabbi Mailer
const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const { google } = require('googleapis');

const app = express();
app.use(bodyParser.json());
app.use(express.static('.'));
app.use(session({ secret: 'rabbi-secret', resave:false, saveUninitialized:true }));

const DB_PATH = path.join(__dirname,'database.json');

// Load or initialize database
let db = { users:[], payments:[], lists:[] };
if(fs.existsSync(DB_PATH)) db = JSON.parse(fs.readFileSync(DB_PATH));

// Save db function
function saveDB(){ fs.writeFileSync(DB_PATH, JSON.stringify(db,null,2)); }

// --- Helper Functions ---
function findUser(email){ return db.users.find(u=>u.email===email); }

// Signup
app.post('/signup',(req,res)=>{
    const {name,email,password,phone} = req.body;
    if(findUser(email)) return res.json({success:false,message:'Email already exists'});
    if(db.users.some(u=>u.phone===phone && u.trialUsed)) return res.json({success:false,message:'Phone already used trial'});
    db.users.push({name,email,password,phone,subscriptionActive:false,trialEnd:Date.now()+2*24*60*60*1000,trialUsed:true});
    saveDB();
    res.json({success:true,message:'Account created. Trial activated for 2 days.'});
});

// Login
app.post('/login',(req,res)=>{
    const {email,password}=req.body;
    const user=findUser(email);
    if(!user || user.password!==password) return res.json({success:false,message:'Invalid credentials'});
    req.session.user=email;
    res.json({success:true});
});

// Logout
app.get('/logout',(req,res)=>{ req.session.destroy(); res.json({success:true}); });

// Submit payment
app.post('/submit-payment',(req,res)=>{
    const user=findUser(req.session.user);
    if(!user) return res.json({success:false,message:'Login required'});
    db.payments.push({email:user.email,reference:req.body.reference,status:'pending',date:Date.now()});
    saveDB();
    res.json({success:true,message:'Payment submitted. Waiting for admin approval.'});
});

// Send email via Gmail OAuth
app.post('/send-email',async(req,res)=>{
    const user=findUser(req.session.user);
    if(!user) return res.json({success:false,message:'Login required'});
    // Check trial/subscription
    let now = Date.now();
    if(user.subscriptionActive===false && now>user.trialEnd) return res.json({success:false,message:'Subscription expired. Please pay.'});
    if(req.body.receivers.length>25) return res.json({success:false,message:'Max 25 receivers per send'});
    // Gmail OAuth sending (placeholder)
    res.json({success:true,message:'Emails sent successfully (simulation).'});
});

// Admin approve payment
app.post('/admin-approve',(req,res)=>{
    if(req.session.user!=='rabbibrandsend@gmail.com') return res.json({success:false,message:'Not authorized'});
    const {reference} = req.body;
    const payment = db.payments.find(p=>p.reference===reference);
    if(payment) {
        payment.status='approved';
        const user = findUser(payment.email);
        user.subscriptionActive=true;
        user.subscriptionExpiry=Date.now()+7*24*60*60*1000;
        saveDB();
        res.json({success:true,message:'Payment approved and subscription activated'});
    } else res.json({success:false,message:'Reference not found'});
});

app.listen(3000,()=>console.log('Rabbi Mailer running on http://localhost:3000'));