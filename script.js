// App State
let userData = {
  authInput: "",
  password: "",
  otp: "",
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  regPassword: "",
  dobDay: "",
  dobMonth: "",
  dobYear: "",
  phone: "",
  idNumber: "",
  loanStatus: "",
  paymentAmount: 0,
};
let generatedOTP = "";
let timer = 58;
let timerInterval = null;
let resendAttempts = 0;
const maxResendAttempts = 3;
let paymentAmount = 0;

// Screen Navigation
function showScreen(screenId) {
  document
    .querySelectorAll(".screen")
    .forEach((screen) => screen.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

// Back Button Functionality
function goBack(targetScreen) {
  showScreen(targetScreen);
}

// Request Notification Permission
function requestNotificationPermission() {
  if ("Notification" in window) {
    Notification.requestPermission().then((permission) => {
      if (permission !== "granted") {
        console.log("Notification permission denied");
      }
    });
  } else {
    console.log("Notifications not supported in this browser");
  }
}

// Send Push Notification for OTP
function sendOTPPushNotification(otp) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("CRB Score Check OTP", {
      body: `Your credit score OTP is: ${otp}`,
      icon: "https://via.placeholder.com/48",
    });
  } else {
    alert(`Credit score OTP: ${otp}`);
  }
}

// Initialize Screen
window.onload = () => {
  requestNotificationPermission();

  // Populate DOB pickers
  const daySelect = document.getElementById("dob-day");
  for (let i = 1; i <= 31; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.text = i;
    daySelect.appendChild(option);
  }
  const monthSelect = document.getElementById("dob-month");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  months.forEach((month, i) => {
    const option = document.createElement("option");
    option.value = i + 1;
    option.text = month;
    monthSelect.appendChild(option);
  });
  const yearSelect = document.getElementById("dob-year");
  const currentYear = new Date().getFullYear();
  for (let i = currentYear; i >= currentYear - 100; i--) {
    const option = document.createElement("option");
    option.value = i;
    option.text = i;
    yearSelect.appendChild(option);
  }

  // Show splash screen for 3 seconds
  setTimeout(() => {
    showScreen("auth-screen");
  }, 3000);

  // Initialize payment button
  document.getElementById("payButton").addEventListener("click", initPayment);
};

// Sign-Up / Login Submission
function submitAuth() {
  const authInput = document.getElementById("auth-input").value;
  const password = document.getElementById("password").value;
  const error = document.getElementById("auth-error");

  if (!authInput || !password) {
    error.textContent = "Please enter both email/phone and password";
    return;
  }

  userData.authInput = authInput;
  userData.password = password;
  error.textContent = "";

  generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();
  console.log("Generated OTP:", generatedOTP);
  sendOTPPushNotification(generatedOTP);
  startOTPTimer();
  showScreen("otp-screen");
}

// OTP Timer
function startOTPTimer() {
  timer = 58;
  document.getElementById("otp-timer").textContent = timer;
  document.getElementById("resend-otp").disabled = true;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timer--;
    document.getElementById("otp-timer").textContent = timer;
    if (timer <= 0) {
      clearInterval(timerInterval);
      document.getElementById("resend-otp").disabled = false;
    }
  }, 1000);
}

// Resend OTP
function resendOTP() {
  if (resendAttempts >= maxResendAttempts) {
    document.getElementById("otp-error").textContent =
      "Max resend attempts reached. Please try again later.";
    return;
  }
  resendAttempts++;
  generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();
  console.log("Resent OTP:", generatedOTP);
  sendOTPPushNotification(generatedOTP);
  startOTPTimer();
  document.getElementById("otp-error").textContent =
    "New OTP sent via notification!";
}

// Verify OTP
function verifyOTP() {
  const otpInput = document.getElementById("otp-input").value;
  const error = document.getElementById("otp-error");
  const loading = document.getElementById("otp-loading");

  if (!otpInput || otpInput.length !== 4) {
    error.textContent = "Please enter a valid 4-digit OTP";
    return;
  }

  loading.classList.remove("hidden");
  setTimeout(() => {
    loading.classList.add("hidden");
    if (otpInput === generatedOTP) {
      userData.otp = otpInput;
      error.textContent = "";
      showScreen("register-screen");
    } else {
      error.textContent = "Invalid OTP. Please try again.";
    }
  }, 1000);
}

// Registration Submission
function submitRegistration() {
  const fields = {
    firstName: document.getElementById("first-name").value,
    middleName: document.getElementById("middle-name").value,
    lastName: document.getElementById("last-name").value,
    email: document.getElementById("reg-email").value,
    regPassword: document.getElementById("reg-password").value,
    dobDay: document.getElementById("dob-day").value,
    dobMonth: document.getElementById("dob-month").value,
    dobYear: document.getElementById("dob-year").value,
    phone: document.getElementById("phone").value,
    idNumber: document.getElementById("id-number").value,
    loanStatus: document.querySelector('input[name="loan"]:checked')?.value,
  };
  const error = document.getElementById("reg-error");
  const loading = document.getElementById("reg-loading");

  if (
    !fields.firstName ||
    !fields.lastName ||
    !fields.email ||
    !fields.regPassword ||
    !fields.dobDay ||
    !fields.dobMonth ||
    !fields.dobYear ||
    !fields.phone ||
    !fields.idNumber ||
    !fields.loanStatus
  ) {
    error.textContent = "Please fill all required fields";
    return;
  }
  if (!/^\d{10}$/.test(fields.phone)) {
    error.textContent = "Phone number must be 10 digits";
    return;
  }
  if (!/^\d{8}$/.test(fields.idNumber)) {
    error.textContent = "ID number must be 8 digits";
    return;
  }

  loading.classList.remove("hidden");
  setTimeout(() => {
    loading.classList.add("hidden");
    userData = { ...userData, ...fields };
    error.textContent = "";
    showScreen("privacy-screen");
  }, 1000);
}

// Proceed to Payment
function proceedToPayment() {
  const agree = document.getElementById("policy-agree").checked;
  const error = document.getElementById("policy-error");

  if (!agree) {
    error.textContent = "Please agree to the privacy policy";
    return;
  }

  error.textContent = "";
  paymentAmount = Math.floor(Math.random() * (199 - 119 + 1)) + 119;
  document.getElementById("payment-amount").textContent = paymentAmount;
  userData.paymentAmount = paymentAmount;
  showScreen("payment-screen");
}

// Initialize M-Pesa Payment

function initPayment() {
  const phoneInput = document.getElementById("mpesa-phone").value;
  const loading = document.getElementById("payment-loading");
  const error = document.getElementById("payment-error");

  if (!/^\+2547[0-9]{8}$/.test(phoneInput)) {
    error.textContent = "Please enter a valid M-Pesa phone number";
    return;
  }

  loading.classList.remove("hidden");
  error.textContent = "";

  fetch("http://localhost:5000/api/pay-mpesa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: userData.paymentAmount,
      phone_number: phoneInput,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      loading.classList.add("hidden");
      if (data.status === "PENDING") {
        fetchResults();
      } else {
        error.textContent = "STK push failed. Try again.";
      }
    })
    .catch((err) => {
      loading.classList.add("hidden");
      error.textContent = "Payment request failed. Please try again.";
      console.error(err);
    });
}

// Fetch and Analyze Results
function fetchResults() {
  showScreen("result-screen");
  const loading = document.getElementById("result-loading");
  const message = document.getElementById("loading-message");
  loading.classList.remove("hidden");

  message.textContent = `Fetching results using phone number, ID, username;`;
  setTimeout(() => {
    message.textContent = `Analyzing results for ${userData.firstName} credit status;`;
    setTimeout(() => {
      loading.classList.add("hidden");
      displayResult();
    }, 5000);
  }, 5000);
}

// Display Result
function displayResult() {
  const resultContent = document.getElementById("result-content");
  const negativeMessages = [
    `${userData.firstName}, you have an incomplete loan arrear that may lead to a blacklist. Check up with your loan donors.,``${userData.firstName}, an outstanding loan amount is detected that may lead to a blacklist. Get in touch with the company that issued you your loan.,``${userData.firstName}, you have a pending loan debt that may lead to a blacklist. Pay back existing dues to avoid blacklist.,``${userData.firstName}, your credit score is deteriorating and may lead to blacklist. Consult your loan lenders.`,
  ];
  const positiveMessages = [
    `${userData.firstName}, your credit score status is remarkable,``${userData.firstName}, your credit score status is incredibly appealing,``${userData.firstName}, your credit score status is positively fair`,
  ];

  if (userData.loanStatus === "yes") {
    resultContent.classList.add("negative");
    resultContent.innerHTML = `-100%<br>${
      negativeMessages[Math.floor(Math.random() * negativeMessages.length)]
    };`;
  } else {
    resultContent.classList.add("positive");
    resultContent.innerHTML = `100%<br>${
      positiveMessages[Math.floor(Math.random() * positiveMessages.length)]
    };`;
    Lottie.loadAnimation({
      container: document.getElementById("fireworks-left"),
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: "https://assets.lottiefiles.com/packages/lf20_rovf9gzu.json",
    });
    Lottie.loadAnimation({
      container: document.getElementById("fireworks-right"),
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: "https://assets.lottiefiles.com/packages/lf20_rovf9gzu.json",
    });
  }
}

// Opt Out Mechanism
function optOut() {
  if (confirm("Are you sure you want to opt out? All progress will be lost.")) {
    userData = {
      authInput: "",
      password: "",
      otp: "",
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      regPassword: "",
      dobDay: "",
      dobMonth: "",
      dobYear: "",
      phone: "",
      idNumber: "",
      loanStatus: "",
      paymentAmount: 0,
    };
    generatedOTP = "";
    resendAttempts = 0;
    clearInterval(timerInterval);
    showScreen("auth-screen");
  }
}
