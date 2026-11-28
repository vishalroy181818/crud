// ===== Signup: message same page par dikhao, alert nahi; fields reset karo =====
// signup.html ke purane <script> ke andar ka poora code hata kar ye paste karo.
 document.getElementById("signupForm").addEventListener("submit", async (e) => {
          e.preventDefault(); // ❌ page reload hoga to alert nahi aayega, isliye preventDefault

          const formData = {
            name: e.target.name.value,
            email: e.target.email.value,
            password: e.target.password.value,
          };

          const res = await fetch("/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          });

          const data = await res.json();
          alert(data.message); // ✅ ab alert hamesha aayega

          // optional: agar success ho to login page par bhej do
          if (data.success) {
            window.location.href = "/login.html";
          }
        });
(function () {
  const form = document.getElementById("signupForm") || document.querySelector("form");
  if (!form) return;

  // Message ka design (same theme)
  const style = document.createElement("style");
  style.textContent = `
    .form-msg{display:flex;align-items:center;gap:10px;margin:2px 0 0;padding:12px 14px;border-radius:14px;
      font:600 .9rem Figtree,system-ui,sans-serif;color:#FFD9D9;background:rgba(255,107,107,.12);
      border:1px solid rgba(255,107,107,.5)}
    .form-msg::before{content:"!";flex-shrink:0;display:grid;place-items:center;width:20px;height:20px;
      border-radius:50%;font-size:.75rem;color:#fff;background:#FF6B6B}
    .form-msg.ok{color:#D9FFF6;background:rgba(123,232,208,.12);border-color:rgba(123,232,208,.5)}
    .form-msg.ok::before{content:"\\2713";color:#05302B;background:linear-gradient(135deg,#7BE8D0,#12B5A0)}
    @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(7px)}
      60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}
    .shake{animation:shake .45s ease-in-out}
  `;
  document.head.appendChild(style);

  const btn = form.querySelector('button[type="submit"]') || form.querySelector("button");
  const anchor = (btn && btn.closest(".input-box")) || btn;
  const card = form.closest("#contenor") || form;

  let msg = null;
  function showMsg(text, ok) {
    if (!msg) {
      msg = document.createElement("div");
      msg.setAttribute("role", ok ? "status" : "alert");
      anchor.before(msg);
    }
    msg.className = "form-msg" + (ok ? " ok" : "");
    msg.textContent = text;
    if (!ok) {
      card.classList.remove("shake");
      void card.offsetWidth; // animation dobara chalane ke liye
      card.classList.add("shake");
    }
  }
  function clearMsg() {
    if (msg) { msg.remove(); msg = null; }
  }

  // Dobara type karna shuru karo to message hat jaye
  form.addEventListener("input", clearMsg);

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // page reload nahi hoga
    clearMsg();
    btn.disabled = true;
    let done = false;

    try {
      const res = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))), // name, email, password
      });

      let data = null;
      try { data = await res.json(); } catch (_) {}

      form.reset(); // fields khali

      if (data && data.success) {
        done = true; // button disabled rahe, double signup na ho
        showMsg("Signup successful! Taking you to login…", true);
        setTimeout(() => { window.location.href = "/login.html"; }, 1500);
        return;
      }

      // Backend ka "User already exists!" jaisa message dikhao, server error ka detail nahi
      const m = data && data.message;
      showMsg(m && !/^error/i.test(m) ? m : "Could not sign up. Please try again.");
      const first = form.querySelector("input");
      if (first) first.focus();
    } catch (err) {
      console.error(err);
      showMsg("Could not reach the server. Please try again.");
    } finally {
      if (!done) btn.disabled = false;
    }
  });
})();