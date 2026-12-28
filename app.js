// Elementos de las pantallas
const pantallaPrincipal = document.getElementById('pantallaPrincipal');
const pantallaOperacion = document.getElementById('pantallaOperacion');

// Elementos Pantalla Principal
const saldoDisplay = document.getElementById('saldoDisplay');
const listaMovimientos = document.getElementById('listaMovimientos');
const btnAbrirSumar = document.getElementById('btnAbrirSumar');
const btnAbrirRestar = document.getElementById('btnAbrirRestar');
const btnReiniciar = document.getElementById('btnReiniciar');

// Elementos Pantalla Operación
const headerOperacion = document.getElementById('headerOperacion');
const tituloOperacion = document.getElementById('tituloOperacion');
const btnVolver = document.getElementById('btnVolver');
const inputMonto = document.getElementById('inputMonto');
const inputConcepto = document.getElementById('inputConcepto');
const mensajeError = document.getElementById('mensajeError');
const btnConfirmar = document.getElementById('btnConfirmar');

// Estado guardado en la memoria del dispositivo
let saldo = parseFloat(localStorage.getItem('billetera_saldo')) || 0;
let movimientos = JSON.parse(localStorage.getItem('billetera_movimientos')) || [];
let tipoOperacionActual = 'sumar'; // 'sumar' o 'restar'

function formatearDinero(numero) {
  return '$' + numero.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function guardarEnMemoria() {
  localStorage.setItem('billetera_saldo', saldo.toString());
  localStorage.setItem('billetera_movimientos', JSON.stringify(movimientos));
}

function actualizarVistaPrincipal() {
  saldoDisplay.textContent = formatearDinero(saldo);
  listaMovimientos.innerHTML = '';

  if (movimientos.length === 0) {
    listaMovimientos.innerHTML = '<li class="item-movimiento"><span class="fecha-mov">Aún no hay movimientos registrados.</span></li>';
    return;
  }

  movimientos.forEach((mov) => {
    const li = document.createElement('li');
    li.className = 'item-movimiento';

    const esSuma = mov.tipo === 'sumar';
    const signo = esSuma ? '+' : '-';
    const claseColor = esSuma ? 'positivo' : 'negativo';

    li.innerHTML = `
      <div class="info-mov">
        <span class="concepto-mov">${mov.concepto}</span>
        <span class="fecha-mov">${mov.fecha}</span>
      </div>
      <span class="monto-mov ${claseColor}">${signo}${formatearDinero(mov.monto)}</span>
    `;

    listaMovimientos.appendChild(li);
  });
}

function abrirPantallaOperacion(tipo) {
  tipoOperacionActual = tipo;
  inputMonto.value = '';
  inputConcepto.value = '';
  mensajeError.classList.add('oculto');

  if (tipo === 'sumar') {
    tituloOperacion.textContent = 'Sumar dinero';
    headerOperacion.style.backgroundColor = '#16a34a';
    btnConfirmar.style.backgroundColor = '#16a34a';
    btnConfirmar.textContent = 'Confirmar ingreso';
  } else {
    tituloOperacion.textContent = 'Restar dinero';
    headerOperacion.style.backgroundColor = '#dc2626';
    btnConfirmar.style.backgroundColor = '#dc2626';
    btnConfirmar.textContent = 'Confirmar gasto';
  }

  pantallaPrincipal.classList.add('oculto');
  pantallaOperacion.classList.remove('oculto');
  inputMonto.focus();
}

function volverAPrincipal() {
  pantallaOperacion.classList.add('oculto');
  pantallaPrincipal.classList.remove('oculto');
}

// Eventos
btnAbrirSumar.addEventListener('click', () => abrirPantallaOperacion('sumar'));
btnAbrirRestar.addEventListener('click', () => abrirPantallaOperacion('restar'));
btnVolver.addEventListener('click', volverAPrincipal);

btnConfirmar.addEventListener('click', () => {
  const monto = parseFloat(inputMonto.value);
  const concepto = inputConcepto.value.trim() || (tipoOperacionActual === 'sumar' ? 'Ingreso' : 'Gasto');

  if (isNaN(monto) || monto <= 0) {
    mensajeError.textContent = 'Escribe un monto válido mayor a 0.';
    mensajeError.classList.remove('oculto');
    return;
  }

  if (tipoOperacionActual === 'sumar') {
    saldo += monto;
  } else {
    saldo -= monto;
  }

  const ahora = new Date();
  const fechaTexto = ahora.toLocaleDateString() + ' ' + ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  movimientos.unshift({
    tipo: tipoOperacionActual,
    monto: monto,
    concepto: concepto,
    fecha: fechaTexto
  });

  guardarEnMemoria();
  actualizarVistaPrincipal();
  volverAPrincipal();
});

btnReiniciar.addEventListener('click', () => {
  if (confirm('¿Seguro que quieres borrar el historial y poner el saldo en $0.00?')) {
    saldo = 0;
    movimientos = [];
    guardarEnMemoria();
    actualizarVistaPrincipal();
  }
});

// Iniciar app
actualizarVistaPrincipal();