// Firebase config
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCVe9PMvC6Yj1TmaVLeAffo_o8Qt6oB9_A",
  authDomain: "loantracker-59343.firebaseapp.com",
  databaseURL: "https://loantracker-59343-default-rtdb.firebaseio.com",
  projectId: "loantracker-59343",
  storageBucket: "loantracker-59343.firebasestorage.app",
  messagingSenderId: "363592491752",
  appId: "1:363592491752:web:86827f1bca2da690eb5f5d"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);


firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

// Elements
const loginSection = document.getElementById('login-section');
const loanSection = document.getElementById('loan-tracker');

const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const logoutBtn = document.getElementById('logout-btn');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

const borrowerName = document.getElementById('borrower-name');
const loanAmount = document.getElementById('loan-amount');
const loanDate = document.getElementById('loan-date');
const loanWeeks = document.getElementById('loan-weeks');
const addLoanBtn = document.getElementById('add-loan-btn');
const loanTable = document.getElementById('loan-table');

// -------- Authentication --------
signupBtn.addEventListener('click', () => {
  const email = emailInput.value;
  const password = passwordInput.value;
  auth.createUserWithEmailAndPassword(email, password)
      .then(() => alert('User created!'))
      .catch(err => alert(err.message));
});

loginBtn.addEventListener('click', () => {
  const email = emailInput.value;
  const password = passwordInput.value;
  auth.signInWithEmailAndPassword(email, password)
      .catch(err => alert(err.message));
});

logoutBtn.addEventListener('click', () => auth.signOut());

// -------- Auth state change --------
auth.onAuthStateChanged(user => {
  if(user){
    loginSection.style.display = 'none';
    loanSection.style.display = 'block';
    loadLoans();
  } else {
    loginSection.style.display = 'block';
    loanSection.style.display = 'none';
  }
});

// -------- Add Loan --------
addLoanBtn.addEventListener('click', () => {
  const name = borrowerName.value;
  const amount = loanAmount.value;
  const date = loanDate.value;
  const weeks = loanWeeks.value;

  if(!name || !amount || !date || !weeks) return alert("Fill all fields!");

  const dueDate = new Date(date);
  dueDate.setDate(dueDate.getDate() + weeks*7);

  const newLoanRef = db.ref('loans').push();
  newLoanRef.set({
    name,
    amount,
    date,
    dueDate: dueDate.toISOString().split('T')[0]
  });

  borrowerName.value = '';
  loanAmount.value = '';
  loanDate.value = '';
  loanWeeks.value = '';
});

// -------- Load Loans --------
function loadLoans(){
  db.ref('loans').on('value', snapshot => {
    loanTable.innerHTML = `
      <tr>
        <th>Name</th>
        <th>Amount</th>
        <th>Date</th>
        <th>Due Date</th>
        <th>Actions</th>
      </tr>`;
    snapshot.forEach(child => {
      const loan = child.val();
      const row = loanTable.insertRow();
      row.innerHTML = `
        <td>${loan.name}</td>
        <td>${loan.amount}</td>
        <td>${loan.date}</td>
        <td>${loan.dueDate}</td>
        <td><button onclick="deleteLoan('${child.key}')">Paid</button></td>
      `;
    });
  });
}

// -------- Delete Loan --------
function deleteLoan(id){
  db.ref('loans/' + id).remove();
}
