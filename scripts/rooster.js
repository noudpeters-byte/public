import {
  getFirestore,
  collection,
  getDocs,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

const firebaseConfig = {
  apiKey: "AIzaSyBCIHtI991IGUd166An1_K23078RbRyD5w",
  authDomain: "freefood-93e8f.firebaseapp.com",
  projectId: "freefood-93e8f",
  storageBucket: "freefood-93e8f.appspot.com",
  messagingSenderId: "1054647459880",
  appId: "1:1054647459880:web:94bd56153251cb1671d51d",
  measurementId: "G-K0JRX6GRQS",
};

const weekdays = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"];

const months = [
  "januari",
  "februari",
  "maart",
  "april",
  "mei",
  "juni",
  "juli",
  "augustus",
  "september",
  "oktober",
  "november",
  "december",
];

function pad(number) {
  return number.toString().padStart(2, "0");
}

function getWeekNumber(date) {
  const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tempDate.getUTCDay() || 7; // Sunday = 7
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((tempDate - yearStart) / 86400000 + 1) / 7);
}

function formatRoosterTime(start, stop) {
  const startDate = new Date(start.seconds * 1000);
  const stopDate = new Date(stop.seconds * 1000);

  const dag = weekdays[startDate.getDay()];

  const formattedDate = `${startDate.getDate()} ${months[startDate.getMonth()]} ${startDate.getFullYear()}`;

  const startStr = `${pad(startDate.getHours())}:${pad(startDate.getMinutes())}`;
  const stopStr = `${pad(stopDate.getHours())}:${pad(stopDate.getMinutes())}`;
  const time = `${startStr} - ${stopStr}`;

  const weekNumber = getWeekNumber(startDate);

  return { dag, formattedDate, time, weekNumber };
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const roosterRef = collection(db, "rooster");

function deleteRooster() {
  const container = document.getElementById("rooster-container");
  container.replaceChildren();
}

function getOrCreateRoosterWeek(weekNumber) {
  const existingWeek = document.getElementById(`week-${weekNumber}`);
  if (existingWeek) return existingWeek;

  const container = document.getElementById("rooster-container");
  const template = document.getElementById("rooster-week-template");

  const weekContainer = template.content.cloneNode(true);

  const weekElement = weekContainer.querySelector(".rooster-week");
  weekElement.id = `week-${weekNumber}`;

  const titleEl = weekContainer.querySelector(".week-title");
  if (titleEl) {
    titleEl.textContent = `Week ${weekNumber}`;
  }

  container.appendChild(weekContainer);

  return document.getElementById(`week-${weekNumber}`);
}

function addDienstToWeek(weekNumber, { dag, datum, taak, tijd }) {
  const weekContainer = getOrCreateRoosterWeek(weekNumber);
  if (!weekContainer) return;

  const dagContainer = weekContainer.querySelector(".rooster-dag");
  if (!dagContainer) {
    console.error("Week container must have an element with class 'rooster-dag'");
    return;
  }

  const dienstTemplate = document.getElementById("rooster-dienst-template");
  if (!dienstTemplate) {
    console.error("Template with ID 'rooster-dienst-template' not found");
    return;
  }

  const dienstClone = dienstTemplate.content.cloneNode(true);

  const dagEl = dienstClone.querySelector(".dienst-dag");
  if (dagEl) dagEl.textContent = dag;

  const datumEl = dienstClone.querySelector(".dienst-datum");
  if (datumEl) datumEl.textContent = datum;

  const taakEl = dienstClone.querySelector(".dienst-task");
  if (taakEl) taakEl.textContent = taak;

  const tijdEl = dienstClone.querySelector(".dienst-uur");
  if (tijdEl) tijdEl.textContent = tijd;

  dagContainer.appendChild(dienstClone);

  return dienstClone;
}

async function getRooster(uid) {
  const q = query(roosterRef, where("uid", "==", uid));
  const querySnapshot = await getDocs(q);

  const rooster = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  rooster.sort((a, b) => a.start.seconds - b.start.seconds);

  return rooster;
}

async function initRooster(uid) {
  const rooster = await getRooster(uid);

  console.log(rooster);

  rooster.forEach(({ id, start, stop, taak, uid }) => {
    const { dag, formattedDate, time, weekNumber } = formatRoosterTime(start, stop);

    addDienstToWeek(weekNumber, {
      dag,
      datum: formattedDate,
      taak,
      tijd: time,
    });
  });
}

onAuthStateChanged(auth, async (user) => {
  if (user) {
    document.body.style.display = "none";
    deleteRooster();
    await initRooster(user.uid);
    document.body.style.display = "block";
  } else {
    window.location.href = "index.html";
  }
});