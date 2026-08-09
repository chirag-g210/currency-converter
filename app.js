const PRIMARY_API =
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const FALLBACK_API =
  "https://latest.currency-api.pages.dev/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");

const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");

const amountInput = document.querySelector(".amount input");
const msg = document.querySelector(".msg");

const swapBtn = document.querySelector(".fa-arrow-right-arrow-left");


for (let select of dropdowns) {
  for (let currCode in countryList) {

    const newOption = document.createElement("option");

    newOption.innerText = currCode;
    newOption.value = currCode;

    if (select.name === "from" && currCode === "USD") {
      newOption.selected = true;
    }

    if (select.name === "to" && currCode === "INR") {
      newOption.selected = true;
    }

    select.append(newOption);
  }

  select.addEventListener("change", (event) => {
    updateFlag(event.target);
    updateExchangeRate();
  });
}


function updateFlag(element) {
  const currCode = element.value;
  const countryCode = countryList[currCode];

  const img = element.parentElement.querySelector("img");

  if (!countryCode || !img) {
    return;
  }

  img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
}


async function getExchangeRate(from, to) {
  const fromLower = from.toLowerCase();
  const toLower = to.toLowerCase();

  try {
    const url = `${PRIMARY_API}/${fromLower}.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("API failed");
    }

    const data = await response.json();

    if (data[fromLower] && data[fromLower][toLower]) {
      return data[fromLower][toLower];
    }

    throw new Error("Rate not found");

  } catch (error) {
    console.log("Trying fallback API...");
  }

  try {
    const url = `${FALLBACK_API}/${fromLower}.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Fallback API failed");
    }

    const data = await response.json();

    if (data[fromLower] && data[fromLower][toLower]) {
      return data[fromLower][toLower];
    }

    throw new Error("Rate not found");

  } catch (error) {
    console.log("Both APIs failed");
    return null;
  }
}


async function updateExchangeRate() {
  let amount = parseFloat(amountInput.value);

  if (isNaN(amount) || amount <= 0) {
    amount = 1;
    amountInput.value = "1";
  }

  const from = fromCurr.value;
  const to = toCurr.value;

  if (from === to) {
    msg.innerText = `${amount} ${from} = ${amount} ${to}`;
    return;
  }

  msg.innerText = "Getting exchange rate...";

  const rate = await getExchangeRate(from, to);

  if (rate === null) {
    msg.innerText = "Unable to get exchange rate. Please try again.";
    return;
  }

  const finalAmount = amount * rate;

  msg.innerText =
    `${amount} ${from} = ${finalAmount.toFixed(2)} ${to}`;
}


btn.addEventListener("click", (event) => {
  event.preventDefault();
  updateExchangeRate();
});


swapBtn.addEventListener("click", () => {
  const temp = fromCurr.value;

  fromCurr.value = toCurr.value;
  toCurr.value = temp;

  updateFlag(fromCurr);
  updateFlag(toCurr);

  updateExchangeRate();
});


amountInput.addEventListener("input", () => {
  if (amountInput.value === "") {
    return;
  }

  const value = parseFloat(amountInput.value);

  if (isNaN(value) || value < 0) {
    amountInput.value = "1";
  }
});


window.addEventListener("load", () => {
  updateFlag(fromCurr);
  updateFlag(toCurr);
  updateExchangeRate();
});