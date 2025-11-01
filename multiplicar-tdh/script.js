// === Elementos del DOM ===
const divRegistro = document.getElementById("registro");
const inputNombre = document.getElementById("nombre-usuario");
const btnGuardarNombre = document.getElementById("guardar-nombre");

const divConfig = document.getElementById("config");
const btnEmpezar = document.getElementById("empezar");
const btnPracticar = document.getElementById("practicar");
const selectTabla = document.getElementById("tabla");

const divJuego = document.getElementById("juego");
const pregunta = document.getElementById("pregunta");
const inputRespuesta = document.getElementById("respuesta");
const btnVerificar = document.getElementById("verificar");
const feedback = document.getElementById("feedback");
const btnSiguiente = document.getElementById("siguiente");

const divPractica = document.getElementById("practica");
const preguntaPractica = document.getElementById("pregunta-practica");
const inputRespuestaPractica = document.getElementById("respuesta-practica");
const btnVerificarPractica = document.getElementById("verificar-practica");
const feedbackPractica = document.getElementById("feedback-practica");
const btnSiguientePractica = document.getElementById("siguiente-practica");
const btnVolverMenuPractica = document.getElementById("volver-menu-practica");

const divProgreso = document.getElementById("progreso");
const aciertosSpan = document.getElementById("aciertos");
const totalSpan = document.getElementById("total");
const recompensa = document.getElementById("recompensa");

const cuerpoTablaPromedios = document.getElementById("cuerpo-tabla-promedios");

const sonidoCorrecto = document.getElementById("sonido-correcto");
const sonidoError = document.getElementById("sonido-error");

const confetiCanvas = document.getElementById("confeti");
const ctx = confetiCanvas.getContext("2d");
confetiCanvas.width = window.innerWidth;
confetiCanvas.height = window.innerHeight;

// === Estado ===
let confetis = [];
let nombreUsuario = "";
let numero, multiplicador, resultado;
let numeroPractica, multiplicadorPractica, resultadoPractica;
let aciertos = 0, total = 0;
const LIMITE_PREGUNTAS = 10;

// === Desbloquear audio ===
function unlockAudio() {
  const promises = [];
  if (sonidoCorrecto) promises.push(sonidoCorrecto.play().then(() => sonidoCorrecto.pause()).catch(() => {}));
  if (sonidoError) promises.push(sonidoError.play().then(() => sonidoError.pause()).catch(() => {}));
  if (promises.length === 0) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      ctx.resume().then(() => ctx.close());
    }
  }
}
document.body.addEventListener('click', unlockAudio, { once: true });
document.body.addEventListener('touchstart', unlockAudio, { once: true });

// === Registro de nombre ===
btnGuardarNombre.addEventListener("click", () => {
  const nombre = inputNombre.value.trim();
  if (nombre === "") {
    alert("Por favor, ingresa tu nombre.");
    return;
  }
  nombreUsuario = nombre;
  divRegistro.classList.add("oculto");
  divConfig.classList.remove("oculto");
  mostrarMejoresPromedios();
});

// === Juego ===
function nuevaPregunta(tablaSeleccionada) {
  multiplicador = Math.floor(Math.random() * 10) + 1;
  numero = tablaSeleccionada === "random" ? Math.floor(Math.random() * 10) + 1 : parseInt(tablaSeleccionada, 10);
  resultado = numero * multiplicador;
  pregunta.textContent = `${numero} × ${multiplicador} = ?`;
  inputRespuesta.value = "";
  feedback.textContent = "";
  feedback.className = "";
  btnSiguiente.classList.add("oculto");
}

function nuevaPreguntaPractica(tablaSeleccionada) {
  multiplicadorPractica = Math.floor(Math.random() * 10) + 1;
  numeroPractica = tablaSeleccionada === "random" ? Math.floor(Math.random() * 10) + 1 : parseInt(tablaSeleccionada, 10);
  resultadoPractica = numeroPractica * multiplicadorPractica;
  preguntaPractica.textContent = `${numeroPractica} × ${multiplicadorPractica} = ?`;
  inputRespuestaPractica.value = "";
  feedbackPractica.textContent = "";
  feedbackPractica.className = "";
}

// === Guardar resultado con nombre ===
function guardarResultado() {
  const promedio = Math.round((aciertos / LIMITE_PREGUNTAS) * 100);
  const entrada = {
    nombre: nombreUsuario,
    tabla: selectTabla.value === "random" ? "Aleatoria" : `Tabla del ${selectTabla.value}`,
    promedio,
    fecha: new Date().toISOString()
  };

  let historial = JSON.parse(localStorage.getItem("mejoresPromedios")) || [];
  historial.push(entrada);
  historial.sort((a, b) => b.promedio - a.promedio);
  historial = historial.slice(0, 5);
  localStorage.setItem("mejoresPromedios", JSON.stringify(historial));
}

function mostrarMejoresPromedios() {
  const historial = JSON.parse(localStorage.getItem("mejoresPromedios")) || [];
  cuerpoTablaPromedios.innerHTML = "";
  historial.forEach((item, index) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${index + 1}</td>
      <td>${item.nombre}</td>
      <td>${item.tabla}</td>
      <td>${item.promedio}%</td>
    `;
    cuerpoTablaPromedios.appendChild(fila);
  });
}

// === Modo examen ===
btnEmpezar.addEventListener("click", () => {
  divConfig.classList.add("oculto");
  divJuego.classList.remove("oculto");
  divProgreso.classList.remove("oculto");
  recompensa.classList.add("oculto");
  aciertos = 0;
  total = 0;
  aciertosSpan.textContent = aciertos;
  totalSpan.textContent = total;
  nuevaPregunta(selectTabla.value);
  // Enfocar al empezar
  setTimeout(() => inputRespuesta.focus(), 100);
});

btnVerificar.addEventListener("click", () => {
  const valor = parseInt(inputRespuesta.value, 10);
  total++;
  totalSpan.textContent = total;

  if (!isNaN(valor) && valor === resultado) {
    feedback.textContent = "✅ ¡Muy bien!";
    feedback.className = "correcto";
    sonidoCorrecto?.play().catch(e => console.warn("No se reprodujo el sonido correcto:", e));
    aciertos++;
    aciertosSpan.textContent = aciertos;
    if (aciertos % 5 === 0 && total <= LIMITE_PREGUNTAS) {
      recompensa.classList.remove("oculto");
      lanzarConfeti();
    }
  } else {
    feedback.textContent = `❌ No. La respuesta era ${resultado}.`;
    feedback.className = "incorrecto";
    sonidoError?.play().catch(e => console.warn("No se reprodujo el sonido de error:", e));
  }

  if (total >= LIMITE_PREGUNTAS) {
    guardarResultado();
    setTimeout(() => {
      const promedio = Math.round((aciertos / LIMITE_PREGUNTAS) * 100);
      alert(`🎉 ¡Examen terminado, ${nombreUsuario}!\nAciertos: ${aciertos}/${LIMITE_PREGUNTAS}\nPromedio: ${promedio}%`);
      divJuego.classList.add("oculto");
      divProgreso.classList.add("oculto");
      recompensa.classList.add("oculto");
      divConfig.classList.remove("oculto");
      mostrarMejoresPromedios();
    }, 600);
  } else {
    btnSiguiente.classList.remove("oculto");
    setTimeout(() => btnSiguiente.focus(), 50);
  }
});

// 👇 ACTUALIZADO: enfocar input después de "Siguiente"
btnSiguiente.addEventListener("click", () => {
  nuevaPregunta(selectTabla.value);
  setTimeout(() => inputRespuesta.focus(), 50);
});

// === Modo práctica ===
btnPracticar.addEventListener("click", () => {
  divConfig.classList.add("oculto");
  divPractica.classList.remove("oculto");
  nuevaPreguntaPractica(selectTabla.value);
  setTimeout(() => inputRespuestaPractica.focus(), 100);
});

btnVerificarPractica.addEventListener("click", () => {
  const valor = parseInt(inputRespuestaPractica.value, 10);
  if (!isNaN(valor) && valor === resultadoPractica) {
    feedbackPractica.textContent = "✅ ¡Correcto!";
    feedbackPractica.className = "correcto";
  } else {
    feedbackPractica.textContent = `❌ La respuesta correcta era ${resultadoPractica}.`;
    feedbackPractica.className = "incorrecto";
  }
  btnSiguientePractica.style.display = "inline-block";
  setTimeout(() => btnSiguientePractica.focus(), 50);
});

// 👇 ACTUALIZADO: enfocar input después de "Siguiente" en práctica
btnSiguientePractica.addEventListener("click", () => {
  nuevaPreguntaPractica(selectTabla.value);
  btnSiguientePractica.style.display = "none";
  setTimeout(() => inputRespuestaPractica.focus(), 50);
});

btnVolverMenuPractica.addEventListener("click", () => {
  divPractica.classList.add("oculto");
  divConfig.classList.remove("oculto");
});

// === Enviar con tecla Enter ===
inputRespuesta.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    btnVerificar.click();
  }
});

inputRespuestaPractica.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    btnVerificarPractica.click();
  }
});

// === Confeti ===
function lanzarConfeti() {
  confetis = [];
  for (let i = 0; i < 150; i++) {
    confetis.push({
      x: Math.random() * confetiCanvas.width,
      y: Math.random() * confetiCanvas.height - confetiCanvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 100,
      color: `hsl(${Math.random() * 360}, 100%, 50%)`,
      tilt: Math.floor(Math.random() * 10) - 10
    });
  }
  requestAnimationFrame(animarConfeti);
}

function animarConfeti() {
  ctx.clearRect(0, 0, confetiCanvas.width, confetiCanvas.height);
  confetis.forEach(c => {
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, c.y, c.r, c.r);
    c.y += Math.cos(c.d) + 1 + c.r / 2;
    c.x += Math.sin(c.d);
  });
  confetis = confetis.filter(c => c.y < confetiCanvas.height);
  if (confetis.length > 0) {
    requestAnimationFrame(animarConfeti);
  }
}

// === Redimensionar ===
window.addEventListener("resize", () => {
  confetiCanvas.width = window.innerWidth;
  confetiCanvas.height = window.innerHeight;
});

// === Inicializar ===
mostrarMejoresPromedios();