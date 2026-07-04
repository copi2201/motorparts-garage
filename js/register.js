document
.getElementById("registerForm")
.addEventListener("submit",function(e){

    e.preventDefault();

    const password=document.getElementById("password").value;

    const confirm=document.getElementById("confirm").value;

    if(password!==confirm){

        alert("Konfirmasi password tidak sama!");

        return;

    }

    alert("Registrasi berhasil!");

    window.location.href="login.html";

});