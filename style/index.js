// ===== 1. Login kiye hue candidate ka data =====
fetch("/api/user", {
  method: "GET",
  credentials: "include"
})
  .then(res => {
    if (!res.ok) throw new Error("Not logged in");
    return res.json();
  })
  .then(user => {
    document.getElementById("username").innerText = user.name;
    document.getElementById("useremail").innerText = user.email;
  })
  .catch(err => {
    console.error(err);
    window.location.href = "/login.html";
  });

// ===== 2. My Registered Babies table (sirf 5 recent) =====
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function fmtDob(v) {
  const s = String(v ?? "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.split("-").reverse().join("-") : s;
}

async function loadBabies(justSaved) {
  let babies = [];
  try {
    const res = await fetch("/my-babies");
    if (res.ok) babies = await res.json();
  } catch (err) {
    console.error(err);
  }
  if (!Array.isArray(babies)) babies = [];

  // Sabse naya baby sabse upar
  babies = babies.every(b => b._id)
    ? [...babies].sort((a, b) => String(b._id).localeCompare(String(a._id)))
    : [...babies].reverse();

  // Abhi save hua baby server ki list mein na aaye to bhi upar dikha do
  if (justSaved && !babies.some(b => String(b.phone) === String(justSaved.phone))) {
    babies.unshift(justSaved);
  }

  const rows = babies.slice(0, 5).map(b => `<tr>
      <td>${esc(b.name)}</td>
      <td>${esc(fmtDob(b.dob))}</td>
      <td>${esc(b.Fname)}</td>
      <td>${esc(b.Mname)}</td>
      <td>${esc(b.phone)}</td>
      <td>${esc(b.email)}</td>
    </tr>`).join("");

  const tbody = document.getElementById("babyList");
  tbody.innerHTML = rows;
  if (justSaved && tbody.firstElementChild) tbody.firstElementChild.classList.add("new-row");
}

window.addEventListener("load", () => loadBabies());

// ===== 3. Baby form: same page par save, success message, form reset =====
(function () {
  const form = document.querySelector('form[action="/save"]');
  if (!form) return;

  // Success / error message ka design (same theme)
  const style = document.createElement("style");
  style.textContent = `
    .toast{position:fixed;top:20px;left:50%;z-index:100;display:flex;align-items:center;gap:10px;
      padding:14px 24px;border-radius:999px;font:600 .95rem Figtree,system-ui,sans-serif;color:#E9FAF6;
      background:#0C4048;border:1.5px solid #7BE8D0;box-shadow:0 18px 40px -12px rgba(0,0,0,.6),0 0 0 4px rgba(123,232,208,.12);
      transform:translate(-50%,-160%);opacity:0;pointer-events:none;transition:transform .4s cubic-bezier(.3,1.3,.5,1),opacity .3s}
    .toast.show{transform:translate(-50%,0);opacity:1}
    .toast::before{content:"\\2713";display:grid;place-items:center;width:22px;height:22px;border-radius:50%;
      font-size:.8rem;color:#05302B;background:linear-gradient(135deg,#7BE8D0,#12B5A0)}
    .toast.error{border-color:#FF6B6B}
    .toast.error::before{content:"!";background:#FF6B6B;color:#fff}
    @keyframes rowIn{from{background:rgba(123,232,208,.3)}to{background:transparent}}
    .new-row{animation:rowIn 2s ease-out}
  `;
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);

  let timer;
  function showToast(message, isError) {
    toast.textContent = message;
    toast.classList.toggle("error", !!isError);
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 3500);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // naya page nahi khulega

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    const d = Object.fromEntries(new FormData(form)); // reset se pehle data le lo

    try {
      const res = await fetch("/save", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(d),
      });
      const text = await res.text();
      // Backend error par bhi 200 bhej sakta hai, isliye text bhi check karte hain
      if (!res.ok || /error saving data/i.test(text)) throw new Error("Save failed");

      form.reset(); // form khali ho gaya
      showToast("Baby data saved successfully!");
      loadBabies({ name: d.name, dob: d.dob, Fname: d.fname, Mname: d.Mname, phone: d.phone, email: d.email });
    } catch (err) {
      console.error(err);
      showToast("Could not save. Please try again.", true);
    } finally {
      btn.disabled = false;
    }
  });
})();