// script.js: Frontend logic for login, signup, dashboard, compose, payments
let currentUser = null;

// Show/hide forms
function showSignup(){ document.getElementById('loginForm').style.display='none'; document.getElementById('signupForm').style.display='block'; }
function showLogin(){ document.getElementById('loginForm').style.display='block'; document.getElementById('signupForm').style.display='none'; }

// Login
function login(){
    let email = document.getElementById('email').value;
    let password = document.getElementById('password').value;
    fetch('/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password})})
    .then(res=>res.json())
    .then(data=>{
        if(data.success){ window.location.href='dashboard.html'; } else { alert(data.message); }
    });
}

// Signup
function signup(){
    let name=document.getElementById('name').value;
    let email=document.getElementById('signupEmail').value;
    let password=document.getElementById('signupPassword').value;
    let phone=document.getElementById('phone').value;
    fetch('/signup',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name,email,password,phone})})
    .then(res=>res.json())
    .then(data=>{ alert(data.message); if(data.success) window.location.href='index.html'; });
}

// Logout
function logout(){ fetch('/logout').then(()=>window.location.href='index.html'); }

// Submit payment reference
function submitPayment(){
    let reference = document.getElementById('reference').value;
    fetch('/submit-payment',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({reference})})
    .then(res=>res.json())
    .then(data=>{ alert(data.message); });
}

// Compose email
function sendEmail(){
    let subject=document.getElementById('subject').value;
    let message=document.getElementById('message').value;
    let receivers=document.getElementById('receivers').value.split(',');
    fetch('/send-email',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({subject,message,receivers})})
    .then(res=>res.json())
    .then(data=>{ document.getElementById('sendStatus').innerText=data.message; });
}