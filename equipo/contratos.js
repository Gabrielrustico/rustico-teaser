/* Contratos de trabajo: plantillas por cargo, envío a firma, firma electrónica simple y PDF.
   Sin datos de personas: los textos y las firmas viven en Supabase (ver supabase/migraciones/2026-12-21-contratos.sql).
   Usa las variables globales de index.html (sb, S, $, q, esc, toast, say, pintar, cargar, trabPor). */
const CONTRATOS = (() => {
  const MODALIDAD = { indefinido: "Indefinido", plazo_fijo: "Plazo fijo", obra: "Obra o faena" };
  const ESTADO = { borrador: ["Borrador", "off"], enviado: ["Por firmar", "warn"], firmado: ["Firmado", ""], anulado: ["Anulado", "bad"] };
  const LISTA = "id,trabajador_id,plantilla_id,empleador_id,tipo,modalidad,termino,titulo,estado,creado,enviado,firmado,anulado,huella";
  const DISTRIBUCION = "en cinco días a la semana, de lunes a domingo, según el turno que el Empleador informe por escrito con al menos una semana de anticipación";
  const DIA_PAGO = "a más tardar el último día hábil de cada mes";

  /* ---------- Plantillas sugeridas ----------
     Texto base común + funciones por cargo. Son un punto de partida: conviene que las revise un abogado o el contador. */
  const CUERPO = `CONTRATO DE TRABAJO

En {{ciudad}}, a {{fecha_contrato}}, entre {{empresa}}, RUT {{rut_empresa}}, representada legalmente por {{representante}}, cédula de identidad N° {{rut_representante}}, ambos con domicilio en {{domicilio_empresa}}, en adelante "el Empleador"; y {{nombre}}, cédula de identidad N° {{rut}}, de nacionalidad {{nacionalidad}}, nacido(a) el {{fecha_nacimiento}}, con domicilio en {{direccion}}, comuna de {{comuna}}, correo electrónico {{email}}, en adelante "el Trabajador", se ha convenido el siguiente contrato de trabajo:

PRIMERO. Cargo y funciones. El Trabajador se contrata como {{cargo}}. Sus funciones principales son:
{{funciones}}
Como el local funciona con un equipo pequeño que se apoya entre cocina, barra y salón, las partes acuerdan, conforme al artículo 10 N° 3 del Código del Trabajo, que el Trabajador también realizará, de forma alternativa o complementaria y según las necesidades del servicio, las siguientes funciones:
1) Atención de clientes en salón, mesón, barra y teléfono: toma de pedidos, entrega y retiro de platos, y venta de productos para llevar.
2) Apoyo en caja: cobro, emisión de comprobantes y cuadratura, cuando se le asigne.
3) Apoyo en cocina: mise en place básica, montaje de platos, ensaladas y postres.
4) Apoyo en barra: bebidas simples, cafés, helado soft, hielo y cristalería.
5) Lavado y sanitización de loza, utensilios, cristalería y equipos.
6) Aseo y sanitización del local, cámaras, bodegas y baños, y reposición de insumos.
7) Recepción, almacenamiento y rotación de mercadería (primero en vencer, primero en salir), y manejo de residuos y reciclaje.
8) Montaje y cierre del salón, y registro de ventas, producción, merma y asistencia en los sistemas del local.
Estas funciones no significan menoscabo ni cambian la remuneración pactada, y el Empleador entregará la capacitación y los elementos de protección que requieran.

SEGUNDO. Lugar de trabajo. Los servicios se prestarán en el local ubicado en {{lugar}}. Conforme al artículo 12 del Código del Trabajo, el Empleador podrá destinar al Trabajador a otro local dentro de la misma ciudad para labores similares, sin que ello le cause menoscabo.

TERCERO. Jornada. La jornada ordinaria será de {{jornada}} horas semanales, distribuida {{distribucion}}. La jornada diaria se interrumpirá por {{colacion_duracion}} para colación, tiempo que no se considera trabajado (artículo 34 del Código del Trabajo). Por tratarse de un establecimiento que atiende directamente al público, la jornada podrá incluir domingos y festivos conforme al artículo 38 del Código del Trabajo, con los descansos compensatorios que correspondan; al menos dos de los días de descanso de cada mes calendario serán domingo. El Empleador solo podrá modificar la hora de inicio o de término de la jornada en los casos y con los límites del artículo 12 del Código del Trabajo; cualquier otro cambio se acordará por escrito. Las horas extraordinarias solo podrán trabajarse cuando se pacten por escrito, hasta dos por día, y se pagarán con un recargo del 50% sobre el valor de la hora ordinaria (artículos 31 y 32 del Código del Trabajo). El Trabajador registrará su asistencia en el sistema que el Empleador disponga.

CUARTO. Remuneración. El Trabajador recibirá un sueldo base mensual de {{sueldo}} ({{sueldo_palabras}} pesos). {{gratificacion}}{{otros_haberes}} Además recibirá, como asignaciones no imponibles, {{colacion}} por colación y {{movilizacion}} por movilización al mes, en proporción a los días trabajados. La remuneración se pagará por mes vencido, {{dia_pago}}, mediante transferencia a la cuenta que indique el Trabajador.

QUINTO. Descuentos. De la remuneración se descontarán los impuestos, las cotizaciones previsionales y de salud, las cuotas sindicales y las retenciones judiciales que correspondan (artículo 58 del Código del Trabajo). También se descontará el tiempo no trabajado por atrasos, inasistencias o permisos sin goce de sueldo, según el valor de la hora ordinaria. Otros descuentos, como anticipos o préstamos, solo se harán con autorización escrita del Trabajador y con el límite del 15% de la remuneración total que fija la ley. Las multas solo podrán aplicarse en los casos y con el procedimiento del Reglamento Interno, hasta el 25% de la remuneración diaria (artículo 154 del Código del Trabajo).

SEXTO. Propinas. Las propinas que dejan los clientes, en efectivo o por medios electrónicos, pertenecen a los trabajadores que las reciben y no son remuneración: no son imponibles ni se consideran para calcular indemnizaciones. El Empleador no puede disponer de ellas, descontarlas ni repartirlas. Los propios trabajadores deciden cómo se reparten y le informan por escrito al Empleador el reparto acordado. Las propinas pagadas con tarjeta u otros medios electrónicos se transferirán una vez a la semana a cada trabajador según ese reparto, sin superar siete días hábiles desde que el Empleador recibe el pago, junto con un detalle del total de propinas y de los consumos del período.

SÉPTIMO. Previsión. El Trabajador declara estar afiliado a AFP {{afp}} y a {{salud}}.

OCTAVO. Obligaciones y prohibiciones. El Trabajador se obliga a cumplir las instrucciones de su jefatura, el Reglamento Interno de Orden, Higiene y Seguridad, las normas sanitarias de manipulación de alimentos, las normas de seguridad y el uso del uniforme y de los elementos de protección; a ser puntual; y a cuidar los equipos, insumos y dineros a su cargo. Si maneja caja, deberá cuadrarla al cierre de su turno. Le queda prohibido: a) realizar negocios dentro del giro del Empleador o que compitan con él, mientras dure el contrato; b) ausentarse del trabajo sin permiso; c) fumar o consumir alimentos fuera de las zonas destinadas a ello; d) usar bienes del Empleador para fines personales o de terceros sin autorización; y e) las demás prohibiciones del Reglamento Interno.

NOVENO. Confidencialidad. El Trabajador guardará reserva sobre recetas, métodos, costos, proveedores, clientes, sistemas, bases de datos, proyectos y demás información interna del Empleador, salvo que la ley le exija entregarla. Esta obligación se mantiene después de terminado el contrato.

DÉCIMO. Reglamento Interno y prevención del acoso. El Trabajador declara haber recibido un ejemplar del Reglamento Interno de Orden, Higiene y Seguridad, que forma parte de este contrato, y conocer el protocolo de prevención del acoso sexual, laboral y la violencia en el trabajo (Ley 21.643) y los canales para denunciar.

UNDÉCIMO. Capacitación y feriado. El Trabajador participará en las capacitaciones relacionadas con su trabajo que organice el Empleador. Si una capacitación obligatoria se realiza fuera de la jornada, ese tiempo se pagará como trabajado. El feriado anual se otorgará de común acuerdo, de preferencia en primavera o verano, considerando las necesidades del servicio (artículo 67 del Código del Trabajo).

DUODÉCIMO. Término del contrato. El contrato terminará por las causales de los artículos 159, 160 y 161 del Código del Trabajo. Las partes dejan constancia de que, entre otras, se considerarán incumplimiento grave de las obligaciones del contrato (artículo 160 N° 7): a) cinco o más atrasos injustificados en un mismo mes; b) la infracción grave o reiterada de las obligaciones y prohibiciones de este contrato o del Reglamento Interno; y c) más de tres amonestaciones escritas en un período de doce meses. Constituye falta de probidad (artículo 160 N° 1) el uso de bienes, dineros o productos del Empleador para fines personales o de terceros sin autorización. Si hay controversia, la calificación final corresponde a los tribunales.

DECIMOTERCERO. Duración e ingreso. {{clausula_duracion}} El Trabajador ingresó (o ingresará) a prestar servicios el {{fecha_ingreso}}.

DECIMOCUARTO. Comunicaciones y datos personales. El Trabajador autoriza que se le envíen por correo electrónico, o se pongan a su disposición en el apartado de empleados de Rusti-Co., sus liquidaciones de sueldo, comprobantes de feriado y permisos, horarios, registros de asistencia, anexos, el Reglamento Interno y la información sobre riesgos laborales. Se obliga a informar cualquier cambio de su correo. Sus datos personales se usarán solo para fines de la relación laboral y de las obligaciones legales del Empleador.

DECIMOQUINTO. Uso de imagen. El Trabajador autoriza, de forma gratuita, el uso de su imagen y voz en fotografías y videos para la difusión de Rusti-Co. en redes sociales, sitio web y publicidad, mientras dure la relación laboral. Puede revocar esta autorización por escrito en cualquier momento, sin consecuencia alguna para él; la revocación no afecta lo ya publicado.

DECIMOSEXTO. Firma y ejemplares. Las partes acuerdan firmar este contrato y sus anexos con firma electrónica, simple o avanzada, conforme a la Ley 19.799, salvo los actos para los que la ley exija otra formalidad. El Trabajador recibe su ejemplar en formato electrónico y puede descargarlo en cualquier momento desde el apartado de empleados de Rusti-Co. Para todos los efectos legales, las partes fijan domicilio en la ciudad de {{ciudad}}.`;

  const SUGERIDAS = [
    { nombre: "Chef pizzaiolo", cargo: "Chef pizzaiolo", funciones: `a) Preparar las masas y su mise en place: amasado, porcionado, fermentación, salsas y cortes.
b) Armar y hornear las pizzas en horno a leña o gas, cuidando rotación, temperatura y presentación.
c) Controlar la calidad de los insumos, las fechas de vencimiento y la merma de su estación.
d) Mantener limpia su estación, el horno y la cocina.
e) Preparar productos complementarios y para llevar.` },
    { nombre: "Bartender", cargo: "Bartender", funciones: `a) Preparar cócteles clásicos, de autor y sin alcohol, y demás bebidas de la carta.
b) Hacer la mise en place de barra y el control de stock, reposición, rotación y merma.
c) Atender a los clientes en barra y mesas, y orientarlos sobre la carta.
d) Mantener limpia la barra, la cristalería y los equipos.
e) Promover el consumo responsable de alcohol y cumplir la Ley 19.925.` },
    { nombre: "Garzón(a) cajero(a)", cargo: "Garzón(a) cajero(a)", funciones: `a) Atender a los clientes en mesas y mesón, y tomar pedidos presenciales y telefónicos.
b) Informar precios, promociones, carta y zonas de reparto.
c) Atender la caja: cobros, custodia del dinero y cuadratura al cierre del turno.
d) Montar, ordenar y limpiar el salón.
e) Repartir material promocional y preparar productos para llevar.` },
    { nombre: "Copero(a)", cargo: "Copero(a)", funciones: `a) Lavar y sanitizar loza, utensilios, cristalería y equipos.
b) Hacer la limpieza profunda de la cocina, las cámaras y las áreas comunes.
c) Apoyar la mise en place básica: lavado y corte de vegetales y porcionado.
d) Ordenar cámaras y bodegas, rotando la mercadería (primero en vencer, primero en salir).
e) Gestionar los residuos y el reciclaje.` },
  ];

  /* ---------- Llenado ---------- */
  const fechaLarga = d => d ? new Date(d + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) : "";
  const fechaHora = iso => iso ? new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) + " (hora de Chile)" : "—";
  const falta = k => `[FALTA: ${k}]`;

  // Devuelve el texto con los campos llenos. Los datos que falten quedan como [FALTA: campo].
  function llenar(plantilla, t, emp, op) {
    const v = x => (x === null || x === undefined || String(x).trim() === "") ? null : String(x).trim();
    const pesos = n => "$" + Math.round(+n || 0).toLocaleString("es-CL");
    const dur = op.modalidad === "plazo_fijo"
      ? (op.termino ? `El presente contrato es a plazo fijo y durará hasta el ${fechaLarga(op.termino)}. Si el Trabajador continúa prestando servicios después de esa fecha con conocimiento del Empleador, el contrato pasará a ser de duración indefinida, en los términos del artículo 159 N° 4 del Código del Trabajo.` : falta("fecha de término"))
      : op.modalidad === "obra"
      ? (v(op.obra) ? `El presente contrato durará hasta la conclusión de la siguiente obra o faena: ${op.obra.trim()}.` : falta("obra o faena"))
      : "El presente contrato es de duración indefinida.";
    const datos = {
      ciudad: v(emp.ciudad), fecha_contrato: fechaLarga(op.fecha), empresa: v(emp.razon), rut_empresa: v(emp.rut),
      representante: v(emp.representante), rut_representante: v(emp.rut_representante), domicilio_empresa: v(emp.domicilio),
      nombre: v(t.nombre), rut: v(t.rut), nacionalidad: v(t.nacionalidad), fecha_nacimiento: t.fecha_nacimiento ? fechaLarga(t.fecha_nacimiento) : null,
      direccion: v(t.direccion), comuna: v(t.comuna), email: v(t.email), cargo: v(op.cargo || t.cargo || plantilla.cargo),
      funciones: v(plantilla.funciones), lugar: v(t.lugar), jornada: v(t.jornada), distribucion: v(op.distribucion),
      sueldo: +t.sueldo ? pesos(t.sueldo) : null, sueldo_palabras: +t.sueldo ? RRHH.palabras(t.sueldo) : null,
      gratificacion: t.grat === "no" ? "La gratificación legal se pagará anualmente conforme al artículo 47 del Código del Trabajo." : "Además recibirá mensualmente la gratificación legal del artículo 50 del Código del Trabajo: el 25% de lo devengado en el mes por remuneraciones, con el tope de 4,75 ingresos mínimos mensuales al año.",
      colacion: pesos(t.colacion), movilizacion: pesos(t.movilizacion), afp: v(t.afp),
      salud: t.salud === "isapre" ? `Isapre, con un plan de ${(+t.plan_uf || 0).toLocaleString("es-CL")} UF` : "Fonasa",
      clausula_duracion: dur, fecha_ingreso: t.ingreso ? fechaLarga(t.ingreso) : null,
      colacion_duracion: duracion(+op.colacionMin || 60),
      otros_haberes: v(op.otros) ? ` También recibirá ${op.otros.trim().replace(/\.$/, "")}.` : "",
      dia_pago: v(op.diaPago) || "a más tardar el último día hábil de cada mes",
    };
    return plantilla.cuerpo.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, k) => k in datos ? (datos[k] ?? falta(k.replace(/_/g, " "))) : m);
  }
  const duracion = min => { const h = Math.floor(min / 60), m = min % 60;
    const hs = h === 1 ? "una hora" : h === 2 ? "dos horas" : h ? h + " horas" : "";
    return m === 30 && h ? hs + " y media" : [hs, m ? m + " minutos" : ""].filter(Boolean).join(" y "); };
  const faltantes = txt => [...new Set((txt.match(/\[FALTA: [^\]]+\]|\{\{[^}]+\}\}/g) || []))];

  async function huella(txt) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  /* ---------- Texto en pantalla ---------- */
  // Títulos de cláusula ("PRIMERO. Cargo y funciones.") en negrita.
  const CLAUSULA = /^([A-ZÁÉÍÓÚÑ]{4,}(?: [A-ZÁÉÍÓÚÑ]+)?\.(?: [^.\n]{1,60}\.)?)([\s\S]*)$/;
  function textoHTML(c) {
    return c.contenido.split(/\n{2,}/).map((p, i) => {
      if (i === 0 && p === p.toUpperCase()) return `<div class="doc-title" style="text-align:center;margin-bottom:14px">${esc(p)}</div>`;
      const m = p.match(CLAUSULA);
      const html = m ? `<b>${esc(m[1])}</b>${esc(m[2])}` : esc(p);
      return `<p style="margin:0 0 10px;white-space:pre-line;text-align:justify">${html}</p>`;
    }).join("");
  }
  function firmasHTML(c) {
    const col = (img, nombre, rut, rol) => `<section><span style="display:flex;height:70px;align-items:flex-end;justify-content:center">${img ? `<img src="${img}" alt="Firma" style="max-height:66px;width:auto">` : ""}</span><span style="display:block;border-top:1px solid #1b1714;padding-top:4px">${esc(nombre || "")}${rut ? `<br>RUT ${esc(rut)}` : ""}<br>${rol}</span></section>`;
    return `<div class="firmas" style="margin-top:36px">${col(c.empleador_firma, c.empleador_nombre, c.empleador_rut, "p.p. " + (c.empleador_razon || "Empleador"))}${col(c.firma_imagen, c.firma_nombre || trabPor(c.trabajador_id)?.nombre, c.firma_rut, "Trabajador")}</div>
      ${c.estado === "firmado" ? `<p style="font-size:.72rem;color:#5c534b;margin-top:16px">Firmado electrónicamente por ${esc(c.firma_nombre)} el ${fechaHora(c.firmado)} desde la cuenta ${esc(c.firma_email)}. Huella SHA-256 del texto: <span style="font-family:var(--mono);word-break:break-all">${esc(c.huella)}</span></p>` : ""}`;
  }

  /* ---------- PDF ---------- */
  async function cargarJsPDF() {
    if (window.jspdf) return window.jspdf.jsPDF;
    await new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"; s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar el generador de PDF")); document.head.appendChild(s); });
    return window.jspdf.jsPDF;
  }
  async function pdf(c) {
    const jsPDF = await cargarJsPDF();
    const doc = new jsPDF({ unit: "mm", format: "letter" });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 22, ancho = W - 2 * M;
    let y = M;
    const salto = h => { if (y + h > H - 20) { doc.addPage(); y = M; } };
    const parrafos = c.contenido.split(/\n{2,}/);
    parrafos.forEach((p, i) => {
      if (i === 0 && p === p.toUpperCase()) {
        doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text(p, W / 2, y, { align: "center" }); y += 10; return;
      }
      doc.setFontSize(10.5);
      const m = p.match(CLAUSULA);
      p.split("\n").forEach((linea, j) => {
        // Primera línea de una cláusula: título en negrita y el resto normal en el mismo párrafo.
        if (j === 0 && m) {
          doc.setFont("helvetica", "bold");
          const tw = doc.getTextWidth(m[1]) + 1.6;
          doc.setFont("helvetica", "normal");
          const resto = m[2].split("\n")[0].trimStart();
          const primera = doc.splitTextToSize(resto, ancho - tw);
          salto(5);
          doc.setFont("helvetica", "bold"); doc.text(m[1], M, y);
          doc.setFont("helvetica", "normal"); doc.text(primera[0] || "", M + tw, y); y += 5;
          const sig = doc.splitTextToSize(primera.slice(1).join(" "), ancho);
          if (primera.length > 1) sig.forEach(l => { salto(5); doc.text(l, M, y); y += 5; });
          return;
        }
        doc.setFont("helvetica", "normal");
        doc.splitTextToSize(linea, ancho).forEach(l => { salto(5); doc.text(l, M, y); y += 5; });
      });
      y += 3;
    });
    // Firmas
    salto(48); y += 22;
    const col = (x, img, nombre, rut, rol) => {
      if (img) try { doc.addImage(img, "PNG", x + 5, y - 22, 60, 20); } catch (e) {}
      doc.setDrawColor(27, 23, 20); doc.line(x, y, x + 70, y);
      doc.setFontSize(9); doc.setFont("helvetica", "normal");
      doc.text([nombre || "", rut ? "RUT " + rut : "", rol].filter(Boolean), x + 35, y + 5, { align: "center" });
    };
    col(M, c.empleador_firma, c.empleador_nombre, c.empleador_rut, "p.p. " + (c.empleador_razon || "Empleador"));
    col(W - M - 70, c.firma_imagen, c.firma_nombre || trabPor(c.trabajador_id)?.nombre, c.firma_rut, "Trabajador");
    y += 22;
    // Registro de la firma electrónica
    if (c.estado === "firmado" || c.estado === "anulado") {
      salto(70);
      doc.setFillColor(246, 242, 234); doc.rect(M, y, ancho, 6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.text("REGISTRO DE FIRMA ELECTRÓNICA SIMPLE (LEY 19.799)", M + 2, y + 4.2); y += 10;
      const filas = [
        ["Documento", c.id], ["Huella SHA-256 del texto", c.huella], ["Enviado a firma", fechaHora(c.enviado)],
        ["Firmado por", `${c.firma_nombre || "—"}, RUT ${c.firma_rut || "—"}`], ["Fecha y hora de firma", fechaHora(c.firmado)],
        ["Cuenta que firmó", (c.firma_email || "—") + " (ingreso con enlace enviado a ese correo)"], ["Dirección IP", c.firma_ip || "—"], ["Navegador", c.firma_navegador || "—"],
        ...(c.estado === "anulado" ? [["ANULADO", `${fechaHora(c.anulado)}${c.motivo_anulacion ? " · " + c.motivo_anulacion : ""}`]] : []),
      ];
      doc.setFontSize(8.5);
      filas.forEach(([k, v]) => {
        const ls = doc.splitTextToSize(String(v), ancho - 52);
        salto(ls.length * 4 + 1);
        doc.setFont("helvetica", "bold"); doc.text(k, M, y);
        doc.setFont("helvetica", "normal"); doc.text(ls, M + 52, y); y += ls.length * 4 + 1.5;
      });
      y += 2; doc.setFontSize(8); doc.setTextColor(110);
      doc.text(doc.splitTextToSize("Para comprobar que este PDF corresponde al contrato firmado, el administrador puede abrirlo en el apartado de empleados y comparar la huella: si el texto se hubiera cambiado, la huella sería distinta.", ancho), M, y);
      doc.setTextColor(0);
    }
    // Pie en todas las páginas
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(130); doc.setFont("helvetica", "normal");
      doc.text(`${c.titulo} · ${ESTADO[c.estado][0]} · Huella ${(c.huella || "sin enviar").slice(0, 16)}… · Página ${i} de ${n}`, W / 2, H - 10, { align: "center" });
      if (c.estado === "anulado") { doc.setTextColor(200, 60, 40); doc.setFontSize(48); doc.text("ANULADO", W / 2, H / 2, { align: "center", angle: 30 }); }
      doc.setTextColor(0);
    }
    const nombre = (trabPor(c.trabajador_id)?.nombre || c.firma_nombre || "trabajador").replace(/[^\wÁÉÍÓÚÑáéíóúñ ]+/g, "");
    const archivo = `${c.titulo} - ${nombre}${c.firmado ? " - " + c.firmado.slice(0, 10) : ""}.pdf`.replace(/[·/\\:*?"<>|]+/g, "-").replace(/\s+/g, " ");
    const url = URL.createObjectURL(doc.output("blob"));
    const a = document.createElement("a"); a.href = url; a.download = archivo; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  /* ---------- Firma dibujada ---------- */
  function lienzo(canvas) {
    const ctx = canvas.getContext("2d");
    const r = window.devicePixelRatio || 1;
    const ajustar = () => { const w = canvas.clientWidth, h = canvas.clientHeight; canvas.width = w * r; canvas.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); ctx.lineWidth = 2.2; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = "#111"; };
    ajustar();
    let dibujando = false, trazos = 0, ultimo = null;
    const pos = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    canvas.addEventListener("pointerdown", e => { dibujando = true; ultimo = pos(e); canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
    canvas.addEventListener("pointermove", e => { if (!dibujando) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(...ultimo); ctx.lineTo(...p); ctx.stroke(); ultimo = p; trazos++; e.preventDefault(); });
    const fin = () => { dibujando = false; };
    canvas.addEventListener("pointerup", fin); canvas.addEventListener("pointercancel", fin);
    return {
      vacio: () => trazos < 8,
      limpiar: () => { ctx.clearRect(0, 0, canvas.width, canvas.height); trazos = 0; },
      // PNG de tamaño fijo, fondo transparente.
      png: () => { const o = document.createElement("canvas"); o.width = 600; o.height = 200; o.getContext("2d").drawImage(canvas, 0, 0, 600, 200); return o.toDataURL("image/png"); },
    };
  }

  /* ---------- Datos ---------- */
  async function cargarLista() {
    const { data, error } = await sb.from("contratos").select(LISTA).order("creado", { ascending: false });
    S.contratosOk = !error; S.contratos = error ? [] : data;
  }
  const completo = id => q(sb.from("contratos").select("*").eq("id", id).single());
  const pendientes = () => (S.contratos || []).filter(c => c.estado === "enviado" && S.yo && c.trabajador_id === S.yo.id);

  const sinMigracion = () => `<div class="box stack"><p>Falta activar los contratos en la base de datos.</p><p class="small muted">En Supabase → SQL Editor, pega y ejecuta <b>supabase/migraciones/2026-12-21-contratos.sql</b> y vuelve a entrar.</p></div>`;
  const pill = c => `<span class="pill ${ESTADO[c.estado][1]}">${ESTADO[c.estado][0]}</span>`;

  /* ======================= TRABAJADOR ======================= */
  async function vistaTrabajador() {
    if (!S.contratosOk) return $("vista").innerHTML = `<div class="box"><div class="empty">Todavía no hay contratos.</div></div>`;
    const mios = S.contratos.filter(c => c.trabajador_id === S.yo.id);
    $("vista").innerHTML = `<div class="stack">
      <div class="box">${mios.length ? mios.map(c => `<div class="row"><div><div class="name">${esc(c.titulo)}</div><div class="meta">${c.firmado ? "Firmado el " + fechaHora(c.firmado) : c.enviado ? "Enviado el " + fechaHora(c.enviado) : ""}</div></div>
        <div style="display:flex;gap:12px;align-items:center">${pill(c)}<button class="linkbtn" data-ver="${c.id}">${c.estado === "enviado" ? "Leer y firmar" : "Ver"}</button></div></div>`).join("") : `<div class="empty">No tienes contratos en la app.</div>`}</div>
      <div id="ct-doc"></div></div>`;
    $("vista").onclick = async e => { const id = e.target.dataset.ver; if (id) abrirTrabajador(id); };
    const p = pendientes(); if (p.length === 1) abrirTrabajador(p[0].id);
  }
  async function abrirTrabajador(id) {
    const c = await completo(id).catch(err => { toast("No se pudo abrir: " + err.message); });
    if (!c) return;
    const t = S.yo;
    $("ct-doc").innerHTML = `<div class="paper">${textoHTML(c)}${firmasHTML(c)}</div>
      ${c.estado === "enviado" ? `<form class="box" id="fFirma" style="margin-top:14px"><h2>Firmar</h2>
        <p class="small muted">Lee el contrato completo. Al firmar quedan registrados tu nombre, tu RUT, tu firma, la fecha y hora, tu correo y el equipo desde donde firmas.</p>
        <div class="fields" style="margin-top:10px">
          <div class="field full"><label for="f-nombre">Nombre completo</label><input id="f-nombre" required value="${esc(t.nombre)}" autocomplete="name"></div>
          <div class="field full"><label for="f-rut">RUT</label><input id="f-rut" required placeholder="12.345.678-9" inputmode="text"></div>
          <div class="field full"><label>Tu firma (dibújala con el dedo o el mouse)</label>
            <canvas id="f-lienzo" style="width:100%;height:160px;background:#fff;border-radius:10px;touch-action:none;cursor:crosshair"></canvas>
            <div><button type="button" class="linkbtn" id="f-limpiar">Borrar y volver a firmar</button></div></div>
          <label class="check full"><input id="f-acepto" type="checkbox"> Leí el contrato completo y estoy de acuerdo con su contenido.</label>
        </div>
        <div class="actions"><button class="btn btn-gold btn-block" id="f-btn">Firmar contrato</button></div><div class="status" id="f-status"></div>
      </form>` : `<div class="actions"><button class="btn btn-line" id="ct-pdf">Descargar PDF</button></div>`}`;
    $("ct-doc").scrollIntoView({ behavior: "smooth" });
    if (c.estado !== "enviado") { $("ct-pdf").onclick = () => pdf(c).catch(err => toast(err.message)); return; }
    const L = lienzo($("f-lienzo"));
    $("f-limpiar").onclick = () => L.limpiar();
    $("fFirma").onsubmit = async e => {
      e.preventDefault();
      if (!$("f-acepto").checked) return say("f-status", "Marca que leíste el contrato.", true);
      if (L.vacio()) return say("f-status", "Dibuja tu firma en el recuadro blanco.", true);
      $("f-btn").disabled = true; say("f-status", "Firmando…");
      try {
        const h = await huella(c.contenido);
        await q(sb.rpc("firmar_contrato", { p_id: c.id, p_nombre: $("f-nombre").value.trim(), p_rut: $("f-rut").value.trim(), p_imagen: L.png(), p_huella: h, p_navegador: navigator.userAgent }));
        await cargar(); pintar(); toast("Contrato firmado. Ya puedes descargarlo.");
        abrirTrabajador(c.id);
      } catch (err) { say("f-status", "No se pudo firmar: " + err.message, true); $("f-btn").disabled = false; }
    };
  }

  /* ======================= ADMINISTRACIÓN ======================= */
  const A = { sub: "lista", plantillas: null, emp: null, borrador: null, filtro: "" };
  async function datosAdmin() {
    const [pl, emps] = await Promise.all([
      q(sb.from("plantillas_contrato").select("*").order("nombre")),
      q(sb.from("empleadores").select("*").order("razon")),
    ]);
    A.plantillas = pl; A.emps = emps;
  }
  async function vistaAdmin() {
    if (!S.contratosOk) return $("vista").innerHTML = sinMigracion();
    try { await datosAdmin(); } catch (err) { return $("vista").innerHTML = `<div class="box">No se pudo cargar: ${esc(err.message)}</div>`; }
    const pend = S.contratos.filter(c => c.estado === "enviado").length;
    $("vista").innerHTML = `<div class="ind-modos">${[["lista", "Contratos" + (pend ? ` (${pend} por firmar)` : "")], ["nuevo", "Nuevo contrato"], ["plantillas", "Plantillas por cargo"], ["empleador", "Empleadores"]]
      .map(([k, n]) => `<button data-sub="${k}" ${A.sub === k ? "aria-current" : ""}>${n}</button>`).join("")}</div><div id="ct-sub"></div>`;
    $("vista").querySelector(".ind-modos").onclick = e => { const k = e.target.dataset.sub; if (k) { A.sub = k; vistaAdmin(); } };
    ({ lista: adminLista, nuevo: adminNuevo, plantillas: adminPlantillas, empleador: adminEmpleador })[A.sub]();
  }

  function adminLista() {
    const cs = S.contratos.filter(c => !A.filtro || c.trabajador_id === A.filtro);
    $("ct-sub").innerHTML = `<div class="grid2"><div class="box">
        <div class="field" style="margin-bottom:8px"><label for="ct-filtro">Mostrar</label><select id="ct-filtro"><option value="">Todos</option>${opcionesTrab(A.filtro, false)}</select></div>
        ${cs.map(c => `<div class="row"><div><div class="name">${esc(trabPor(c.trabajador_id)?.nombre || "")}</div><div class="meta">${esc(c.titulo)} · ${c.firmado ? "firmado " + fechaHora(c.firmado).slice(0, 10) : c.enviado ? "enviado " + fechaHora(c.enviado).slice(0, 10) : "creado " + fechaHora(c.creado).slice(0, 10)}</div></div>
          <div style="display:flex;gap:10px;align-items:center">${pill(c)}<button class="linkbtn" data-ver="${c.id}">Abrir</button></div></div>`).join("") || `<div class="empty">Aún no hay contratos. Crea uno en "Nuevo contrato".</div>`}
        <p class="small muted" style="margin-top:12px">Recuerda registrar cada contrato nuevo en el portal Mi DT (dt.gob.cl) dentro de los 15 días siguientes a su firma.</p>
      </div><div id="ct-doc"></div></div>`;
    $("ct-filtro").onchange = e => { A.filtro = e.target.value; adminLista(); };
    $("ct-sub").querySelector(".box").onclick = e => { const id = e.target.dataset.ver; if (id) adminAbrir(id); };
  }
  async function adminAbrir(id) {
    const c = await completo(id).catch(err => { toast("No se pudo abrir: " + err.message); });
    if (!c) return;
    let ok = null;
    if (c.huella) ok = (await huella(c.contenido)) === c.huella;
    $("ct-doc").innerHTML = `<div class="stack">
      <div class="box"><div class="row" style="padding-top:0"><h2 style="margin:0">${esc(c.titulo)}</h2>${pill(c)}</div>
        <div class="small muted">${esc(trabPor(c.trabajador_id)?.nombre || "")}${c.modalidad ? " · " + MODALIDAD[c.modalidad] : ""}${c.enviado ? " · enviado " + fechaHora(c.enviado) : ""}${c.firmado ? " · firmado " + fechaHora(c.firmado) + (c.firma_ip ? " · IP " + esc(c.firma_ip) : "") : ""}</div>
        ${ok === false ? `<p class="status err">La huella no coincide con el texto guardado.</p>` : ok ? `<p class="small muted" style="margin-top:6px">Huella verificada: el texto es el mismo que se envió a firma.</p>` : ""}
        <div class="actions">
          <button class="btn btn-line btn-sm" id="ca-pdf">Descargar PDF</button>
          ${c.estado === "borrador" ? `<button class="btn btn-gold btn-sm" id="ca-enviar">Enviar a firma</button><button class="btn btn-line btn-sm" id="ca-editar">Editar texto</button><button class="linkbtn bad" id="ca-borrar">Borrar borrador</button>` : ""}
          ${c.estado === "enviado" ? `<button class="linkbtn bad" id="ca-borrar">Retirar (borrar)</button>` : ""}
          ${c.estado === "firmado" ? `<button class="linkbtn bad" id="ca-anular">Anular</button>` : ""}
        </div><div class="status" id="ca-status"></div></div>
      <div class="paper">${textoHTML(c)}${firmasHTML(c)}</div></div>`;
    $("ct-doc").scrollIntoView({ behavior: "smooth", block: "start" });
    $("ca-pdf").onclick = () => pdf(c).catch(err => toast(err.message));
    const recargar = async msg => { await cargarLista(); toast(msg); A.sub = "lista"; await vistaAdmin(); };
    if ($("ca-enviar")) $("ca-enviar").onclick = async () => {
      const f = faltantes(c.contenido); if (f.length) return say("ca-status", "Faltan datos: " + f.join(", "), true);
      const em = A.emps.find(x => x.id === c.empleador_id);
      if (!em) return say("ca-status", "Este borrador no tiene empleador. Edítalo y elige uno.", true);
      if (!em.firma) return say("ca-status", "Falta la firma del representante de " + em.razon + " en Empleadores.", true);
      try { await q(sb.from("contratos").update({ estado: "enviado" }).eq("id", c.id)); await recargar("Enviado. El trabajador lo verá al entrar a la app."); }
      catch (err) { say("ca-status", err.message, true); }
    };
    if ($("ca-editar")) $("ca-editar").onclick = () => { A.borrador = c; A.sub = "nuevo"; vistaAdmin(); };
    if ($("ca-borrar")) $("ca-borrar").onclick = async e => {
      if (e.target.dataset.ok !== "1") { e.target.dataset.ok = "1"; e.target.textContent = "¿Seguro? Toca de nuevo"; return; }
      try { await q(sb.from("contratos").delete().eq("id", c.id)); await recargar("Contrato borrado"); } catch (err) { say("ca-status", err.message, true); }
    };
    if ($("ca-anular")) $("ca-anular").onclick = async e => {
      if (e.target.dataset.ok !== "1") { e.target.dataset.ok = "1"; e.target.textContent = "¿Anular? Toca de nuevo"; return; }
      const motivo = (prompt("Motivo de la anulación (queda registrado):") || "").trim();
      if (!motivo) return;
      try { await q(sb.from("contratos").update({ estado: "anulado", motivo_anulacion: motivo }).eq("id", c.id)); await recargar("Contrato anulado"); } catch (err) { say("ca-status", err.message, true); }
    };
  }

  function adminNuevo() {
    const b = A.borrador; // si viene de "Editar texto"
    if (!A.emps.length) {
      $("ct-sub").innerHTML = `<div class="box stack"><p>Primero agrega el empleador (la sociedad que contrata) en <b>Empleadores</b>.</p></div>`; return;
    }
    if (!A.plantillas.length) {
      $("ct-sub").innerHTML = `<div class="box stack"><p>Primero crea las plantillas por cargo.</p><div><button class="btn btn-gold" id="cn-sug">Crear las plantillas sugeridas</button></div></div>`;
      $("cn-sug").onclick = crearSugeridas; return;
    }
    const tr = b ? trabPor(b.trabajador_id) : null;
    const plOpt = A.plantillas.filter(p => p.activa).map(p => `<option value="${p.id}" ${b?.plantilla_id === p.id ? "selected" : ""}>${esc(p.nombre)}</option>`).join("");
    $("ct-sub").innerHTML = `<div class="grid2">
      <form class="box" id="fCt"><h2>${b ? "Editar borrador" : "Nuevo contrato"}</h2>
        <div class="fields">
          <div class="field full"><label for="cn-trab">Trabajador</label><select id="cn-trab" ${b ? "disabled" : ""}>${opcionesTrab(b?.trabajador_id)}</select></div>
          <div class="field full"><label for="cn-emp">Empleador</label><select id="cn-emp">${A.emps.filter(e => e.activo || e.id === b?.empleador_id).map(e => `<option value="${e.id}" ${b?.empleador_id === e.id ? "selected" : ""}>${esc(e.razon)}</option>`).join("")}</select></div>
          <div class="field full"><label for="cn-pl">Plantilla (cargo)</label><select id="cn-pl">${plOpt}</select></div>
          <div class="field"><label for="cn-tipo">Documento</label><select id="cn-tipo"><option value="contrato">Contrato</option><option value="anexo" ${b?.tipo === "anexo" ? "selected" : ""}>Anexo de contrato</option></select></div>
          <div class="field"><label for="cn-mod">Duración</label><select id="cn-mod">${Object.entries(MODALIDAD).map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></div>
          <div class="field"><label for="cn-fecha">Fecha del contrato</label><input id="cn-fecha" type="date"></div>
          <div class="field" id="cn-termino-f"><label for="cn-termino">Fecha de término</label><input id="cn-termino" type="date"></div>
          <div class="field full" id="cn-obra-f"><label for="cn-obra">Obra o faena</label><input id="cn-obra" placeholder="Ej: temporada de verano 2027"></div>
          <div class="field full"><label for="cn-cargo">Cargo (como saldrá en el contrato)</label><input id="cn-cargo"></div>
          <div class="field full"><label for="cn-dist">Distribución de la jornada</label><textarea id="cn-dist" rows="3">${esc(DISTRIBUCION)}</textarea></div>
          <div class="field"><label for="cn-col">Colación (minutos, no se paga)</label><input id="cn-col" type="number" min="30" step="15" value="60"></div>
          <div class="field"><label for="cn-pago">Fecha de pago</label><input id="cn-pago" value="${esc(DIA_PAGO)}"></div>
          <div class="field full"><label for="cn-otros">Bonos u otros haberes (opcional)</label><input id="cn-otros" placeholder="Ej: un bono de producción imponible de $200.000 mensuales"></div>
          <div class="status full" id="cn-aviso" style="color:var(--gold)"></div>
        </div>
        <div class="actions"><button type="button" class="btn btn-line" id="cn-gen">${b ? "Volver a generar desde la ficha" : "Generar texto"}</button></div>
        <p class="small muted" style="margin-top:8px">El texto toma los datos de la ficha del trabajador y del empleador elegido. Lo que falte aparece como [FALTA: …].</p>
      </form>
      <div class="box" id="cn-res" ${b ? "" : "hidden"}><h2>Texto del contrato</h2>
        <div class="field"><label for="cn-titulo">Título</label><input id="cn-titulo"></div>
        <div class="field" style="margin-top:10px"><label for="cn-texto">Puedes ajustar el texto antes de enviarlo. Después de enviarlo ya no se puede cambiar.</label><textarea id="cn-texto" rows="26" style="font-size:.85rem;line-height:1.45"></textarea></div>
        <div class="status err" id="cn-faltan"></div>
        <div class="actions"><button type="button" class="btn btn-line" id="cn-guardar">Guardar borrador</button><button type="button" class="btn btn-gold" id="cn-enviar">Guardar y enviar a firma</button>${b ? `<button type="button" class="linkbtn" id="cn-cancelar">Cancelar</button>` : ""}</div>
        <div class="status" id="cn-status"></div></div></div>`;
    const t0 = () => trabPor($("cn-trab").value);
    const pl = () => A.plantillas.find(p => p.id === $("cn-pl").value);
    const modDe = t => t && MODALIDAD[t.contrato] ? t.contrato : "indefinido";
    const visibles = () => { $("cn-termino-f").hidden = $("cn-mod").value !== "plazo_fijo"; $("cn-obra-f").hidden = $("cn-mod").value !== "obra"; };
    const sugerir = () => { // plantilla, cargo y empleador según la ficha y el último contrato
      const t = t0(); if (!t) return;
      const previo = !b && S.contratos.find(c => c.trabajador_id === t.id && c.empleador_id);
      if (previo) $("cn-emp").value = previo.empleador_id;
      const aviso = [];
      if (+t.jornada > 42) aviso.push(`La ficha dice ${t.jornada} horas: desde el 26 de abril de 2026 la jornada máxima es de 42 horas semanales.`);
      const minimo = +t.jornada <= 30 ? S.par.imm * t.jornada / 42 : S.par.imm;
      if (+t.sueldo && +t.sueldo < minimo) aviso.push(`El sueldo base de la ficha (${clp(t.sueldo)}) es menor que el ingreso mínimo de Parámetros (${clp(minimo)}).`);
      $("cn-aviso").textContent = aviso.join(" ");
      if (!b) { const m = A.plantillas.find(p => p.activa && p.cargo && t.cargo && norm(p.cargo).includes(norm(t.cargo).slice(0, 5))); if (m) $("cn-pl").value = m.id; $("cn-mod").value = modDe(t); }
      $("cn-cargo").value = t.cargo || pl()?.cargo || ""; visibles();
    };
    const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    $("cn-fecha").value = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
    if (b) { $("cn-mod").value = b.modalidad || "indefinido"; $("cn-termino").value = b.termino || ""; $("cn-titulo").value = b.titulo; $("cn-texto").value = b.contenido; }
    sugerir();
    if (b) $("cn-cargo").value = tr?.cargo || "";
    $("cn-trab").onchange = sugerir; $("cn-mod").onchange = visibles;
    $("cn-pl").onchange = () => { if (!t0()?.cargo) $("cn-cargo").value = pl()?.cargo || ""; };
    const revisar = () => { const f = faltantes($("cn-texto").value); $("cn-faltan").textContent = f.length ? "Faltan datos: " + f.join(", ") + ". Complétalos en la ficha o en Empleadores y vuelve a generar, o escríbelos en el texto." : ""; return f; };
    $("cn-texto").oninput = revisar;
    $("cn-gen").onclick = () => {
      const t = t0(), p = pl(); if (!t || !p) return;
      const em = A.emps.find(x => x.id === $("cn-emp").value) || {};
      const op = { modalidad: $("cn-mod").value, termino: $("cn-termino").value, obra: $("cn-obra").value, fecha: $("cn-fecha").value, cargo: $("cn-cargo").value.trim(), distribucion: $("cn-dist").value.trim(),
        colacionMin: num("cn-col"), diaPago: $("cn-pago").value.trim(), otros: $("cn-otros").value.trim() };
      $("cn-texto").value = llenar(p, t, em, op);
      if ($("cn-tipo").value === "anexo") $("cn-texto").value = $("cn-texto").value.replace(/^CONTRATO DE TRABAJO/, "ANEXO DE CONTRATO DE TRABAJO");
      $("cn-titulo").value = ($("cn-tipo").value === "anexo" ? "Anexo de contrato" : "Contrato de trabajo") + " " + MODALIDAD[op.modalidad].toLowerCase() + " · " + (op.cargo || p.cargo);
      $("cn-res").hidden = false; revisar(); $("cn-res").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (b) { revisar(); $("cn-cancelar").onclick = () => { A.borrador = null; A.sub = "lista"; vistaAdmin(); }; }
    const guardar = async enviar => {
      const texto = $("cn-texto").value.trim();
      if (!texto) return say("cn-status", "Primero genera el texto.", true);
      if (enviar) {
        if (revisar().length) return say("cn-status", "Completa los datos que faltan antes de enviar.", true);
        const em = A.emps.find(x => x.id === $("cn-emp").value);
        if (!em?.firma) return say("cn-status", "Falta la firma del representante de este empleador: agrégala en Empleadores.", true);
      }
      const body = { plantilla_id: $("cn-pl").value || null, empleador_id: $("cn-emp").value || null, tipo: $("cn-tipo").value, modalidad: $("cn-mod").value, termino: $("cn-mod").value === "plazo_fijo" ? ($("cn-termino").value || null) : null,
        titulo: $("cn-titulo").value.trim() || "Contrato de trabajo", contenido: texto, estado: enviar ? "enviado" : "borrador" };
      say("cn-status", "Guardando…");
      try {
        if (b) await q(sb.from("contratos").update(body).eq("id", b.id));
        else await q(sb.from("contratos").insert({ ...body, trabajador_id: $("cn-trab").value }));
        A.borrador = null; A.sub = "lista"; await cargarLista(); await vistaAdmin();
        toast(enviar ? "Enviado. El trabajador lo verá al entrar a la app." : "Borrador guardado");
      } catch (err) { say("cn-status", "No se pudo guardar: " + err.message, true); }
    };
    $("cn-guardar").onclick = () => guardar(false);
    $("cn-enviar").onclick = () => guardar(true);
  }

  async function crearSugeridas() {
    try { await q(sb.from("plantillas_contrato").insert(SUGERIDAS.map(s => ({ ...s, cuerpo: CUERPO, activa: true })))); toast("Plantillas creadas"); await vistaAdmin(); }
    catch (err) { toast("No se pudo: " + err.message); }
  }

  function adminPlantillas() {
    const sel = A.plantillas.find(p => p.id === A.plantilla) || null;
    $("ct-sub").innerHTML = `<div class="grid2">
      <div class="box"><div class="row" style="padding-top:0"><h2 style="margin:0">Plantillas</h2><button class="btn btn-gold btn-sm" id="pl-nueva">Agregar</button></div>
        ${A.plantillas.map(p => `<div class="row"><div><div class="name">${esc(p.nombre)}</div><div class="meta">${esc(p.cargo || "")}</div></div><div style="display:flex;gap:10px;align-items:center">${p.activa ? "" : `<span class="pill off">Inactiva</span>`}<button class="linkbtn" data-pl="${p.id}">Editar</button></div></div>`).join("") || `<div class="empty">Sin plantillas.</div>`}
        ${A.plantillas.length ? "" : `<div class="actions"><button class="btn btn-line" id="pl-sug">Crear las plantillas sugeridas</button></div>`}
        <h3>Campos que se llenan solos</h3>
        <p class="small muted" style="font-family:var(--mono);font-size:.72rem;line-height:1.7">{{nombre}} {{rut}} {{nacionalidad}} {{fecha_nacimiento}} {{direccion}} {{comuna}} {{email}} {{cargo}} {{funciones}} {{lugar}} {{jornada}} {{distribucion}} {{sueldo}} {{sueldo_palabras}} {{gratificacion}} {{colacion}} {{movilizacion}} {{afp}} {{salud}} {{fecha_ingreso}} {{clausula_duracion}} {{colacion_duracion}} {{otros_haberes}} {{dia_pago}} {{fecha_contrato}} {{ciudad}} {{empresa}} {{rut_empresa}} {{representante}} {{rut_representante}} {{domicilio_empresa}}</p>
      </div>
      <form class="box" id="fPl"><h2>${sel ? "Editar plantilla" : "Nueva plantilla"}</h2>
        <div class="fields">
          <div class="field"><label for="pl-nombre">Nombre</label><input id="pl-nombre" required value="${esc(sel?.nombre)}"></div>
          <div class="field"><label for="pl-cargo">Cargo</label><input id="pl-cargo" value="${esc(sel?.cargo)}"></div>
          <div class="field full"><label for="pl-fun">Funciones del cargo ({{funciones}})</label><textarea id="pl-fun" rows="6">${esc(sel?.funciones)}</textarea></div>
          <div class="field full"><label for="pl-cuerpo">Texto del contrato</label><textarea id="pl-cuerpo" rows="22" style="font-size:.82rem">${esc(sel?.cuerpo || CUERPO)}</textarea></div>
          <label class="check full"><input id="pl-activa" type="checkbox" ${!sel || sel.activa ? "checked" : ""}> Activa</label>
        </div>
        <div class="actions"><button class="btn btn-gold">Guardar plantilla</button>${sel ? `<button type="button" class="linkbtn" id="pl-base">Restaurar texto sugerido</button>` : ""}</div>
        <div class="status" id="pl-status"></div>
        <p class="small muted" style="margin-top:8px">Cambiar una plantilla no cambia los contratos ya enviados o firmados.</p>
      </form></div>`;
    $("pl-nueva").onclick = () => { A.plantilla = null; adminPlantillas(); };
    if ($("pl-sug")) $("pl-sug").onclick = crearSugeridas;
    if ($("pl-base")) $("pl-base").onclick = () => { $("pl-cuerpo").value = CUERPO; };
    $("ct-sub").querySelector(".box").addEventListener("click", e => { if (e.target.dataset.pl) { A.plantilla = e.target.dataset.pl; adminPlantillas(); $("fPl").scrollIntoView({ behavior: "smooth" }); } });
    $("fPl").onsubmit = async e => {
      e.preventDefault();
      const body = { nombre: $("pl-nombre").value.trim(), cargo: $("pl-cargo").value.trim(), funciones: $("pl-fun").value.trim(), cuerpo: $("pl-cuerpo").value.trim(), activa: $("pl-activa").checked, actualizada: new Date().toISOString() };
      try {
        const fila = sel ? await q(sb.from("plantillas_contrato").update(body).eq("id", sel.id).select().single()) : await q(sb.from("plantillas_contrato").insert(body).select().single());
        A.plantilla = fila.id; await datosAdmin(); adminPlantillas(); toast("Plantilla guardada");
      } catch (err) { say("pl-status", "No se pudo guardar: " + err.message, true); }
    };
  }

  function adminEmpleador() {
    const e0 = A.emps.find(e => e.id === A.empSel) || (A.empSel === "nuevo" || !A.emps.length ? null : A.emps[0]);
    const val = k => esc(e0 ? e0[k] : k === "ciudad" ? "Concepción" : "");
    const inp = (id, k, lab, ph = "") => `<div class="field"><label for="${id}">${lab}</label><input id="${id}" value="${val(k)}" placeholder="${ph}"></div>`;
    $("ct-sub").innerHTML = `<div class="grid2">
      <div class="box"><div class="row" style="padding-top:0"><h2 style="margin:0">Empleadores</h2><button class="btn btn-gold btn-sm" id="em-nuevo">Agregar</button></div>
        ${A.emps.map(e => `<div class="row"><div><div class="name">${esc(e.razon)}</div><div class="meta">RUT ${esc(e.rut || "—")}${e.firma ? "" : " · falta firma"}</div></div><div style="display:flex;gap:10px;align-items:center">${e.activo ? "" : `<span class="pill off">Inactivo</span>`}<button class="linkbtn" data-em="${e.id}">Editar</button></div></div>`).join("") || `<div class="empty">Agrega la sociedad que contrata.</div>`}
        <p class="small muted" style="margin-top:10px">Solo los administradores ven estos datos. La firma del representante se copia en cada contrato al enviarlo.</p></div>
      <form class="box" id="fEmp"><h2>${e0 ? "Editar empleador" : "Nuevo empleador"}</h2>
      <div class="fields">
        <div class="field full"><label for="em-razon">Razón social</label><input id="em-razon" required value="${val("razon")}"></div>
        ${inp("em-rut", "rut", "RUT empresa")}${inp("em-ciudad", "ciudad", "Ciudad donde se firma")}
        ${inp("em-rep", "representante", "Representante legal")}${inp("em-reprut", "rut_representante", "Cédula del representante")}
        <div class="field full"><label for="em-dom">Domicilio</label><input id="em-dom" value="${val("domicilio")}" placeholder="Calle, número, local, comuna"></div>
        <div class="field full"><label>Firma del representante</label>
          ${e0?.firma ? `<img src="${e0.firma}" alt="Firma guardada" style="background:#fff;border-radius:10px;height:90px;width:auto" id="em-actual">` : ""}
          <canvas id="em-lienzo" style="width:100%;height:160px;background:#fff;border-radius:10px;touch-action:none;cursor:crosshair" ${e0?.firma ? "hidden" : ""}></canvas>
          <div><button type="button" class="linkbtn" id="em-limpiar">${e0?.firma ? "Cambiar firma" : "Borrar y volver a firmar"}</button></div></div>
        <label class="check full"><input id="em-activo" type="checkbox" ${!e0 || e0.activo ? "checked" : ""}> Activo</label>
      </div>
      <div class="actions"><button class="btn btn-gold">Guardar</button></div><div class="status" id="em-status"></div></form></div>`;
    $("em-nuevo").onclick = () => { A.empSel = "nuevo"; adminEmpleador(); };
    $("ct-sub").querySelector(".box").addEventListener("click", e => { if (e.target.dataset.em) { A.empSel = e.target.dataset.em; adminEmpleador(); } });
    let L = e0?.firma ? null : lienzo($("em-lienzo"));
    $("em-limpiar").onclick = () => { if (!L) { $("em-actual")?.remove(); $("em-lienzo").hidden = false; L = lienzo($("em-lienzo")); } else L.limpiar(); };
    $("fEmp").onsubmit = async ev => {
      ev.preventDefault();
      if (!$("em-razon").value.trim()) return say("em-status", "Falta la razón social.", true);
      const body = { razon: $("em-razon").value.trim(), rut: $("em-rut").value.trim(), representante: $("em-rep").value.trim(), rut_representante: $("em-reprut").value.trim(),
        domicilio: $("em-dom").value.trim(), ciudad: $("em-ciudad").value.trim(), activo: $("em-activo").checked, actualizado: new Date().toISOString() };
      if (L && !L.vacio()) body.firma = L.png();
      try {
        const fila = e0 ? await q(sb.from("empleadores").update(body).eq("id", e0.id).select().single()) : await q(sb.from("empleadores").insert(body).select().single());
        A.empSel = fila.id; await datosAdmin(); adminEmpleador(); toast("Empleador guardado");
      } catch (err) { say("em-status", "No se pudo guardar: " + err.message, true); }
    };
  }

  return { vistaAdmin, vistaTrabajador, cargarLista, pendientes, llenar, faltantes, huella, pdf, CUERPO, SUGERIDAS };
})();
