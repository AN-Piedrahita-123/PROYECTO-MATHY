
/* ==========================================
   JAD MATHY - JAVASCRIPT DEL PERFIL
========================================== */

// Esperar a que cargue el documento
document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. SELECCIONAR ELEMENTOS DEL HTML
    // ======================================

    const email = document.getElementById("email");

    const sendCodeButton = document.getElementById("send-code-button");

    const verifyButton = document.getElementById("verify-button");

    const verificationInput = document.getElementById("verification-code");

    const informationMessage = document.getElementById("information-message");

    const informationText = document.getElementById("information-text");

    const verificationMessage = document.getElementById("verification-message");

    const closeButton = document.getElementById("close-button");

    const securityCard = document.getElementById("security-card");

    const addButton = document.getElementById("add-button");

    const profileButton = document.getElementById("profile-button");

    const passwordInput = document.getElementById("password");

    const togglePassword = document.getElementById("toggle-password");


    // ======================================
    // 2. VARIABLES DEL SISTEMA
    // ======================================

    let verificationCode = "";

    let codeSent = false;

    let verified = false;


    // ======================================
    // 3. MOSTRAR MENSAJES
    // ======================================

    function showInformation(message) {

        informationText.textContent = message;

        informationMessage.hidden = false;

    }


    function showVerificationMessage(message, success = false) {

        verificationMessage.textContent = message;

        verificationMessage.style.color = success
            ? "#16803c"
            : "#d93025";

    }


    // ======================================
    // 4. ENVIAR CÓDIGO DE VERIFICACIÓN
    // ======================================

    sendCodeButton.addEventListener("click", () => {

        if (verified) {

            showInformation("Tu identidad ya fue verificada.");

            return;

        }

        // Generar código aleatorio de 6 dígitos
        verificationCode = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        codeSent = true;

        // Activar campo de verificación
        verificationInput.disabled = false;

        verifyButton.disabled = false;

        verificationInput.value = "";

        verificationInput.focus();

        showInformation(
            "Código de demostración: " + verificationCode +
            ". En una versión real se enviará a tu correo."
        );

        showVerificationMessage("");

    });


    // ======================================
    // 5. VERIFICAR CÓDIGO
    // ======================================

    verifyButton.addEventListener("click", () => {

        const enteredCode = verificationInput.value.trim();

        // Comprobar si se envió un código
        if (!codeSent) {

            showVerificationMessage(
                "Primero debes solicitar un código."
            );

            return;

        }

        // Validar que no esté vacío
        if (enteredCode === "") {

            showVerificationMessage(
                "Debes ingresar el código de verificación."
            );

            verificationInput.focus();

            return;

        }

        // Comparar códigos
        if (enteredCode === verificationCode) {

            verified = true;

            showVerificationMessage(
                "¡Identidad verificada correctamente!",
                true
            );

            showInformation(
                "Tu cuenta ha sido verificada correctamente."
            );

            verificationInput.disabled = true;

            verifyButton.disabled = true;

            sendCodeButton.disabled = true;

            sendCodeButton.textContent = "Identidad verificada";

        } else {

            showVerificationMessage(
                "Código incorrecto. Intenta nuevamente."
            );

            verificationInput.value = "";

            verificationInput.focus();

        }

    });


    // ======================================
    // 6. PERMITIR ENTER PARA VERIFICAR
    // ======================================

    verificationInput.addEventListener("keydown", (event) => {

        if (event.key === "Enter" && !verifyButton.disabled) {

            verifyButton.click();

        }

    });


    // ======================================
    // 7. MOSTRAR Y OCULTAR CONTRASEÑA
    // ======================================

    togglePassword.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? '<i class="fa-solid fa-eye-slash"></i>'
            : '<i class="fa-solid fa-eye"></i>';

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Ocultar contraseña" : "Mostrar contraseña"
        );

    });


    // ======================================
    // 8. CERRAR PANEL DE SEGURIDAD
    // ======================================

    closeButton.addEventListener("click", () => {

        securityCard.hidden = true;

    });


    // ======================================
    // 9. BOTÓN PARA AGREGAR AVATAR
    // ======================================

    addButton.addEventListener("click", () => {

        alert(
            "Próximamente podrás personalizar tu avatar de Mathy."
        );

    });


    // ======================================
    // 10. BOTÓN DE PERFIL
    // ======================================

    profileButton.addEventListener("click", () => {

        const studentName = document.getElementById("student-name");

        alert(studentName.textContent);

    });


    // ======================================
    // 11. RECUPERAR INFORMACIÓN DEL USUARIO
    // ======================================

    const savedName = localStorage.getItem("mathyUserName");

    const savedXP = localStorage.getItem("mathyXP");

    if (savedName) {

        document.getElementById("student-name").textContent =
            "¡Hola, " + savedName + "!";

        document.getElementById("avatar-name").textContent =
            savedName;

    }

    if (savedXP) {

        document.getElementById("user-xp").textContent =
            Number(savedXP).toLocaleString("es-CO") + " XP";

    }

});
