document
  .getElementById("loginForm")
  .addEventListener("submit", function (e) {

    e.preventDefault();

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (email === "admin@motoparts.com" && password === "admin123") {

      // Set role admin ke localStorage
      localStorage.setItem("motoparts_role", "admin");
      localStorage.setItem("motoparts_user", JSON.stringify({
        name: "Admin Utama",
        email: email
      }));

      window.location.href = "dashboard.html";

    } else {

      // Semua login lain dianggap user biasa
      localStorage.setItem("motoparts_role", "user");
      localStorage.setItem("motoparts_user", JSON.stringify({
        name: "User",
        email: email
      }));

      window.location.href = "home-user.html";

    }

  });