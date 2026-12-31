'use strict';

const $ = id => document.getElementById(id);

const escena = $('escena');
const acta = $('acta');
const acciones = $('acciones');
const solapa = $('solapa');
const giro = solapa.querySelector('.giro');
const fondo = $('fondo');
const abrir = $('abrir');
const tocar = $('tocar');

const reducir = matchMedia('(prefers-reduced-motion: reduce)');

// CONFIGURACIÓN DE LAS IMÁGENES

const medidas = {
    celular: {
        src: 'imagenes/celular.png',
        ancho: 941,
        alto: 1672,
        x: 110,
        y: 625,
        w: 714,
        h: 416
    },

    portada: {
        src: 'imagenes/portada.png',
        ancho: 1536,
        alto: 1024,
        x: 463,
        y: 337,
        w: 600,
        h: 351
    }
};

let estado = 'cerrada';
let geometria;
let progreso = 0;

const px = n => n + 'px';

const limitar = (x, a, b) => {
    return Math.max(a, Math.min(b, x));
};

const mezclar = (a, b, t) => {
    return a + (b - a) * t;
};

// AJUSTAR LA PÁGINA AL TAMAÑO DE LA PANTALLA

function ajustar() {

    const W = escena.clientWidth;
    const H = escena.clientHeight;

    const vertical = W / H < 0.94;

    const m = vertical
        ? medidas.celular
        : medidas.portada;

    const fw = vertical
        ? limitar(H * m.ancho / m.alto, W, 1.227 * W)
        : Math.max(W, 1.5 * H);

    const fh = vertical
        ? H
        : limitar(fw / 1.5, H, 1.16 * H);

    const fx = (W - fw) / 2;
    const fy = (H - fh) / 2;

    const w = fw * m.w / m.ancho;
    const h = fh * m.h / m.alto;

    const x = fx + fw * m.x / m.ancho;
    const y = fy + fh * m.y / m.alto;

    const anchoActa = Math.min(
        W * 0.916,
        (Math.max(555, H) - 86) * 360 / 560,
        505
    );

    const centro = H / 2 - 22;

    const saludo = y - Math.min(
        H * (vertical ? 0.123 : 0.143),
        y * 0.46
    );

    const boton = (y + h + H) / 2 - Math.min(
        H * 0.07,
        (H - y - h) * 0.21
    );

    const titulo = Math.min(
        W * (vertical ? 0.72 : 0.57),
        H * (vertical ? 0.36 : 0.416),
        515
    );

    const variables = {
        fw,
        fh,
        fx,
        fy,
        x,
        y,
        w,
        h,
        bx: fx - x,
        by: fy - y,
        saludo,
        boton,
        titulo,
        centro,
        acta: anchoActa,
        pie: centro + anchoActa * 560 / 720 + 10
    };

    for (const [k, v] of Object.entries(variables)) {
        escena.style.setProperty('--' + k, px(v));
    }

    geometria = {
        W,
        H,
        x,
        y,
        w,
        h,
        centro,
        altura: anchoActa * 560 / 360
    };

    if (fondo.getAttribute('src') !== m.src) {

        fondo.src = m.src;

        escena.style.setProperty(
            '--foto',
            'url("' + m.src + '")'
        );

        const textura = document.querySelector('image.textura');

        textura.setAttribute('href', m.src);

        textura.setAttribute(
            'x',
            -m.x * 714 / m.w - 96
        );

        textura.setAttribute(
            'y',
            -m.y * 416 / m.h - 320
        );

        textura.setAttribute(
            'width',
            m.ancho * 714 / m.w
        );

        textura.setAttribute(
            'height',
            m.alto * 416 / m.h
        );
    }

    dibujar(progreso);

    escena.classList.add('lista');
}

// SUAVIZAR LAS ANIMACIONES

function tramo(t, inicio, fin) {

    const p = limitar(
        (t - inicio) / (fin - inicio),
        0,
        1
    );

    return p * p * (3 - 2 * p);
}

// ANIMACIÓN DE APERTURA DEL SOBRE

function dibujar(t) {

    progreso = t;

    const {
        W,
        H,
        x,
        y,
        w,
        h,
        centro,
        altura
    } = geometria;

    const inicio = tramo(t, 0.002, 0.07);
    const despegue = tramo(t, 0.035, 0.224);
    const levantar = tramo(t, 0.19, 0.54);
    const salida = tramo(t, 0.42, 0.772);
    const caer = tramo(t, 0.53, 0.91);
    const ampliar = tramo(t, 0.728, 0.99);

    const opacidad = inicio * (
        1 - tramo(t, 0.725, 0.9)
    );

    const descenso = (H - y + h * 0.8) * caer;

    // Desaparecer la dedicatoria y el botón

    $('dedicatoria').style.opacity =
        1 - tramo(t, 0, 0.2);

    abrir.style.opacity =
        1 - tramo(t, 0, 0.11);

    $('seda').style.opacity =
        tramo(t, 0, 0.155);

    // Desprender el sello de corazón

    const sello = $('sello');

    sello.style.opacity =
        inicio * (1 - tramo(t, 0.15, 0.235));

    sello.style.transform =
        'translate(' +
        px(w * 0.127 * despegue) + ',' +
        px(h * (-0.14 * despegue + 0.44 * despegue ** 3)) +
        ') rotate(' +
        (-19 * despegue) +
        'deg) scale(' +
        (1 + 0.21 * despegue) +
        ')';

    // Movimiento del sobre

    for (const parte of [
        $('dorso'),
        $('anverso'),
        solapa
    ]) {

        parte.style.opacity = opacidad;

        parte.style.transform =
            'translateY(' + px(descenso) + ')';
    }

    // Apertura de la solapa

    giro.style.transform =
        'rotateX(' + (levantar * 176) + 'deg)';

    solapa.style.zIndex = levantar > 0.5 ? 1 : 4;

    solapa.style.filter = levantar < 0.05
        ? 'none'
        : 'brightness(' +
          (1 - 0.16 * Math.sin(Math.PI * levantar)) +
          ')';

    // Salida del acta de matrimonio

    const inicioY = y + h * 0.746;
    const arriba = y - h * 0.044;

    const escala = Math.min(
        1.29 * h / altura,
        0.62
    );

    const escalaFuera = Math.min(
        h * 1.65 / altura,
        0.795
    );

    const k = mezclar(
        mezclar(escala, escalaFuera, salida),
        1,
        ampliar
    );

    const posY = mezclar(
        mezclar(inicioY, arriba, salida),
        centro,
        ampliar
    );

    const posX = mezclar(
        x + w / 2,
        W / 2,
        salida
    );

    acta.style.visibility =
        t > 0.374 ? 'visible' : 'hidden';

    acta.style.opacity =
        tramo(t, 0.375, 0.465);

    acta.style.transform =
        'translate(' +
        px(posX - W / 2) + ',' +
        px(posY - centro) +
        ') scale(' + k + ')';

    const ocultar = Math.max(
        0,
        posY + altura * k / 2 -
        (y + h + descenso - 3)
    );

    acta.style.clipPath = ocultar > 0
        ? 'inset(0 0 ' + px(ocultar / k) + ' 0)'
        : 'none';

    acta.style.zIndex = t > 0.728 ? 5 : 2;

    acciones.style.visibility =
        t > 0.879 ? 'visible' : 'hidden';

    acciones.style.opacity =
        tramo(t, 0.879, 1);
}

// ABRIR Y CERRAR LA CARTA

function mostrar(abrirActa) {

    if (estado === 'animando') return;

    estado = 'animando';

    if (abrirActa && escena.clientHeight < 555) {

        escena.style.minHeight = '555px';

        ajustar();
    }

    $('dedicatoria').inert = abrirActa;

    abrir.inert = true;
    tocar.inert = true;
    acta.inert = true;
    acciones.inert = true;

    tocar.style.pointerEvents = 'none';
    abrir.style.pointerEvents = 'none';

    const duracion = reducir.matches
        ? 0
        : (abrirActa ? 2630 : 1380);

    const inicio = performance.now();

    function animar(ahora) {

        const p = duracion
            ? limitar((ahora - inicio) / duracion, 0, 1)
            : 1;

        dibujar(abrirActa ? p : 1 - p);

        if (p < 1) {

            requestAnimationFrame(animar);
            return;
        }

        estado = abrirActa ? 'abierta' : 'cerrada';

        abrir.inert = abrirActa;
        tocar.inert = abrirActa;

        acta.inert = !abrirActa;
        acciones.inert = !abrirActa;

        if (!abrirActa) {

            escena.style.minHeight = '';

            tocar.style.pointerEvents = '';
            abrir.style.pointerEvents = '';

            ajustar();
        }

        (abrirActa ? $('titulo') : abrir).focus({
            preventScroll: true
        });
    }

    requestAnimationFrame(animar);
}

// EVENTOS DE LA CARTA

abrir.onclick = () => mostrar(true);

tocar.onclick = () => mostrar(true);

$('volver').onclick = () => mostrar(false);

window.addEventListener('keydown', ev => {

    if (
        ev.key === 'Escape' &&
        !$('modal').open &&
        estado === 'abierta'
    ) {
        mostrar(false);
    }
});

window.addEventListener('resize', ajustar);

new ResizeObserver(ajustar).observe(escena);

ajustar();

// ==========================================
// FECHA DEL ACTA DE MATRIMONIO
// ==========================================

const fechaActa = '2027-01-01';

const dia = $('dia');

dia.dateTime = fechaActa;

dia.textContent = new Date(
    fechaActa + 'T12:00:00'
).toLocaleDateString('es-CL', {

    day: '2-digit',
    month: 'long',
    year: 'numeric'

});

// Impedir que se modifique la fecha

$('calendario').remove();

// ==========================================
// FIRMA ESTÁTICA DE GABRIEL
// ==========================================

const rubrica = document.createElement('span');

rubrica.style.width = '32cqw';

rubrica.innerHTML = `

    <span class="linea">

        <svg
            viewBox="0 0 250 96"
            style="width:100%;height:100%;overflow:visible"
            role="img"
            aria-label="Firma de Gabriel">

            <g
                transform="rotate(-5 125 49)"
                fill="none"
                stroke="#352f46"
                stroke-linejoin="round"
                stroke-linecap="round">

                <path
                    stroke-width="3.05"
                    d="M70 36
                    C96 6 57 2 31 26
                    C12 43 7 69 27 68
                    C47 68 76 37 68 43
                    C56 54 42 97 27 86
                    C14 75 72 49 90 51
                    Q67 51 54 54"
                />

                <path
                    stroke-width="2.9"
                    d="M68 60
                    C77 51 91 38 95 45
                    C88 37 69 62 76 65
                    C82 69 97 47 99 44
                    C96 51 85 70 99 62
                    C113 54 137 14 127 15
                    C117 16 97 65 106 66
                    C116 67 135 42 124 43
                    C113 43 110 69 137 48
                    Q147 37 141 39
                    C134 43 137 48 148 44
                    C144 50 130 72 147 61
                    L162 46
                    C157 53 147 72 164 61
                    C183 50 186 39 174 46
                    C165 51 156 69 175 63
                    C193 57 220 8 208 15
                    C198 20 181 62 190 65
                    Q195 69 213 55"
                />

                <path
                    stroke-width="3.7"
                    d="M168 34 170 31"
                />

                <path
                    stroke-width="2.1"
                    d="M57 80
                    C104 68 182 68 232 72
                    Q210 72 149 80"
                />

            </g>

        </svg>

    </span>

    <span class="nombre">Gabriel</span>

`;

// Reemplazar el botón de Gabriel por su firma fija

document.querySelector(
    '[data-nombre="Gabriel"]'
).replaceWith(rubrica);

// ==========================================
// FIRMA INTERACTIVA DE VALENTINA
// ==========================================

const campo = document.querySelector(
    '[data-nombre="Valentina"]'
);

const modal = $('modal');

const lienzo = $('lienzo');

const ctx = lienzo.getContext('2d');

let punto = null;
let puntero = null;

// Limpiar el espacio de la firma

function borrar() {

    ctx.clearRect(
        0,
        0,
        lienzo.width,
        lienzo.height
    );

    $('confirmar').disabled = true;

    punto = null;
    puntero = null;
}

// Abrir la ventana para firmar

campo.setAttribute(
    'aria-label',
    'Firma de Valentina'
);

campo.onclick = () => {

    $('nombreFirma').textContent =
        'Firma de Valentina';

    borrar();

    modal.showModal();
};

// Obtener coordenadas del dedo o mouse

function coordenadas(e) {

    const r = lienzo.getBoundingClientRect();

    return [
        (e.clientX - r.left) * lienzo.width / r.width,
        (e.clientY - r.top) * lienzo.height / r.height
    ];
}

// Configuración del lápiz

ctx.strokeStyle = '#4c2832';
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.lineWidth = 5.7;

// Comenzar a dibujar

lienzo.onpointerdown = e => {

    if (!e.isPrimary || e.button !== 0) return;

    puntero = e.pointerId;

    lienzo.setPointerCapture(puntero);

    punto = coordenadas(e);
};

// Dibujar la firma

lienzo.onpointermove = e => {

    if (e.pointerId !== puntero || !punto) return;

    const siguiente = coordenadas(e);

    ctx.beginPath();

    ctx.moveTo(...punto);

    ctx.lineTo(...siguiente);

    ctx.stroke();

    punto = siguiente;

    $('confirmar').disabled = false;
};

// Terminar el trazo

lienzo.onpointerup =
lienzo.onpointercancel =
lienzo.onlostpointercapture = e => {

    if (e.pointerId === puntero) {

        punto = null;
        puntero = null;
    }
};

// Botón borrar

$('limpiar').onclick = borrar;

// Botón cancelar

$('cancelar').onclick = () => {

    modal.close();
};

// Confirmar la firma de Valentina

$('confirmar').onclick = () => {

    const imagen = new Image();

    imagen.src = lienzo.toDataURL('image/png');

    imagen.alt = 'Firma de Valentina';

    campo.querySelector('.linea').replaceChildren(imagen);

    campo.setAttribute(
        'aria-label',
        'Cambiar firma de Valentina'
    );

    // Mostrar el botón para guardar el acta

    $('guardar').hidden = false;

    modal.close();
};

modal.onclose = borrar;

// ==========================================
// GUARDAR EL ACTA COMO PDF
// ==========================================

$('guardar').onclick = () => {

    window.print();

};