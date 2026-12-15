/* Carta de Rusti-Co.: la usan la portada (index.html) y la carta de las mesas (carta/).
   Para cambiar platos, descripciones o fotos, edita solo este archivo.
   Los precios se actualizan solos varias veces al día desde Fudo (menu.json). */
const MENU_UPDATED = "25 de octubre de 2026";
const FUDO_MENU_URL = "https://menu.fu.do/rusti-co/qr-menu";
const MENU = {
  "Pizzas": {type:"pizzas", items:[
    ["Margarita",9900,"Pomodoro, fior di latte, albahaca y aceite de oliva.","margarita"],
    ["Pepperoni",13990,"Pomodoro, fior di latte y pepperoni.","pepperoni"],
    ["Napolitana",12990,"Pomodoro, fior di latte, cherrys horneados y jamón.","napolitana"],
    ["Hawaiana",13500,"Pomodoro, fior di latte, jamón y piña asada.","hawaiana"],
    ["Burrata",18990,"Pomodoro, fior di latte, mortadela de pistacho, burrata, pesto y pistacho.","burrata","Favorita"],
    ["Brisket",19900,"Pomodoro, fior di latte, brisket, pimentón asado, mermelada de brisket, ají verde, cebolla caramelizada y albahaca.","brisket","Premiada, Favorita"],
    ["Pesto",16990,"Base de pesto, fior di latte, cherrys horneados, prosciutto y grana padano.","pesto"],
    ["Capricciosa",16990,"Pomodoro, fior di latte, jamón, aceitunas sevillanas, champiñones, alcachofa y parmesano.","capricciosa","Nueva"],
    ["Rúcula",15900,"Pomodoro, fior di latte, rúcula, prosciutto, aceto balsámico reducido y grana padano.","rucula"],
    ["4 Quesos",15990,"Mascarpone, queso azul, fior di latte, ricotta y albahaca.","cuatroquesos"],
    ["Salmón",17900,"Fior di latte, mascarpone, salmón, cebolla morada, eneldo, limón y alcaparras.","salmon","Nueva"],
    ["Camarón",18500,"Bisque de camarón y bechamel, fior di latte, camarones, cebolla morada, perejil, limón y cherry.","camaron"],
    ["Vegetariana",13990,"Pomodoro, fior di latte, champiñones marinados, cherrys horneados, aceto reducido y albahaca.","vegetariana"],
    ["Mexicana",13990,"Pomodoro, fior di latte, carne molida, cebolla frita y ají verde.","mexicana"],
    ["Burger",13990,"Pomodoro, cheddar, carne molida, pepinillo, cebolla morada y tocino.","burger"],
    ["Árabe",13990,"Pomodoro, fior di latte, carne molida macerada en limón, cebolla morada y salsa labán.","arabe"],
  ]},
  "Para compartir": {type:"photos", items:[
    ["Palitos de queso",6990,"Siete palitos con salsa de ajo.","palitos"],
    ["Camembert al sartén",9900,"Camembert fundido en sartén de hierro, mermelada de pimentón y pan baguette con romero.","camembert"],
    ["Provoleta rústica",9900,"Provoleta a las finas hierbas, cherrys horneados y pan baguette al horno.","provoleta"],
    ["Prosciutto, mango y crema",10900,"Prosciutto o serrano, queso crema, rúcula, mango, miel y aceto reducido."],
    ["Burrata al horno",11500,"Pan baguette horneado con burrata, cherrys deshidratados, miel y albahaca."],
    ["Tártar de salmón",13500,"Salmón, palta, cebolla morada, alcaparras y limón.","tartar"],
    ["Crudo",15900,"200 g de carne de res con cebolla morada, pepinillos, ají verde, alcaparras, mayonesa y tostadas."],
  ]},
  "Panuozzos y ensaladas": {type:"photos", items:[
    ["Panuozzo Barros Luco",11990,"Masa de pizza, carne y queso mantecoso.","barrosluco"],
    ["Panuozzo pollo césar",11990,"Pollo, lechuga, salsa césar, parmesano y tomate cherry.","panuozzocesar"],
    ["Panuozzo italiano",11990,"Masa de pizza, carne, tomate, palta y mayonesa casera."],
    ["César rústica",10900,"Lechuga, cherrys, crutones, aceitunas, salsa césar, queso rallado y pollo.","cesar"],
    ["Palta burrata",12490,"Palta, tomate cherry, pesto, burrata y ralladura de limón."],
  ]},
  "Postres": {type:"photos", items:[
    ["Pizza Nutella",10900,"Nutella, plátano, frutilla y galleta Oreo.","nutella"],
    ["Tiramisú",5500,"Receta clásica de la casa.","tiramisu"],
    ["Panna cotta",4900,"Con salsa y tierra de galleta.","pannacotta"],
    ["Manjarate",4900,"El de siempre, al estilo Rusti-Co."],
  ]},
  "Coctelería": {type:"list", items:[
    ["Mojito N°7",9900,"De autor. Jack Daniel's, limón, syrup de romero, naranja, pomelo, albahaca y soda.",null,"De autor"],
    ["Rusti-Co Stout",9900,"De autor. Malibú, triple sec, limón y maracuyá, coronado con Kross Stout.",null,"De autor"],
    ["14 de Febrero",8900,"De autor. Malibú, cassis, frutilla, limón, marrasquino y espumante.",null,"De autor"],
    ["Pisco sour tradicional",6490,"Alto del Carmen reservado."],
    ["Pisco sour Catedral",7500,""],
    ["Mojito tradicional",6500,""],
    ["Aperol spritz",6900,"Aperol, espumante y soda."],
    ["Gin tonic",6900,"Beefeater London Dry. De pepino o frutos rojos."],
    ["Espresso martini",6900,"Café espresso, Kahlúa y vodka."],
    ["Moscow mule",9900,"Vodka, limón, menta y Fentimans ginger beer."],
    ["Amaretto sour",7900,"Amaretto, limón, goma y albúmina."],
    ["Piña colada",7900,"Piña, ron, crema de leche y crema de coco."],
    ["Negroni",6500,"Gin, vermouth y Campari."],
    ["Caipiriña",6500,""],
  ]},
  "Cervezas": {type:"list", items:[
    ["Cocholgue Calafate",6500,"Schop 470 cc."],
    ["Cocholgue Ámbar",6500,"Schop 470 cc."],
    ["Fuzz Distorsión",6500,"Hazy IPA 6°, schop 470 cc."],
    ["Fuzz White Rabbit",6500,"Light ale 4°, schop 470 cc."],
    ["Porteña Flora Nativa",6500,"Calafate 5,5°, schop 470 cc."],
    ["Chiflón del Diablo",6500,"Scottish ámbar, schop 470 cc."],
    ["Pröcer Not Juice",7500,"Hazy IPA, schop 470 cc."],
    ["Mure La Gringa",5900,"American lager 4,6°, schop 470 cc."],
    ["Delirium Tremens",6900,""],
    ["Guinness Stout",5900,"440 cc."],
    ["Kunstmann Torobayo",4500,""],
    ["Austral Calafate",4900,""],
  ]},
  "Sin alcohol": {type:"list", items:[
    ["Limonada",3900,""],
    ["Jugos naturales",3900,"Frambuesa, frutilla, piña, mango o maracuyá."],
    ["Mojito sin alcohol",4900,""],
    ["Piña colada 0°",6500,""],
    ["Café espresso",2000,""],
  ]},
};

/* Carta de las mesas (carta/): orden de las pizzas y frases de sabor */
const PIZZAS_FAVORITAS = ["Burrata","Brisket","Camarón","Salmón"];   // van primero, con foto grande
const PIZZAS_CLASICAS = ["Margarita","Pepperoni","Napolitana","Hawaiana","4 Quesos","Capricciosa","Vegetariana","Mexicana","Burger","Árabe"];
// Las pizzas que no están en ninguna de las dos listas quedan en "De la casa".
const SABOR = {
  "Burrata":"Cremosa y fresca, con el crocante del pistacho.",
  "Brisket":"Carne ahumada por 14 horas, tierna y jugosa. Ganadora como la mejor pizza de Concepción en The Top Chile.",
  "Camarón":"Sabor a mar: base de bisque, cremosa, con limón que la refresca.",
  "Salmón":"Suave y cremosa, con el toque ácido del limón y las alcaparras.",
};
const ACOMPANAR = "Un Pisco sour Catedral o un schop Cocholgue bien helado.";

/* Nombre en la web -> nombre del producto en Fudo, cuando no coinciden */
const FUDO_ALIASES = {
  "Prosciutto, mango y crema":"Prosciuttos Mango y Crema",
  "Mojito N°7":"Mojito N°7 – Número de la Suerte",
  "Chiflón del Diablo":"Cerveza Scottish Ambar Chiflón del diablo",
  "Mure La Gringa":"Cerveza Mure la gringa",
  "Pisco sour tradicional":"Pisco Sour",
  "Mojito tradicional":"Mojito",
  "Gin tonic":"Gin Tonic Tradicional",
  "Café espresso":"Cafe expresso",
  "Jugos naturales":"Jugo natural",
  "Guinness Stout":"Guinness Stout 4.2°",
};
const normName = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^pizza (de )?/,"").replace(/[^a-z0-9]/g,"");

/* Aplica precios de menu.json: cambia el precio y saca lo que en Fudo está inactivo.
   Devuelve las claves de Fudo que ya aparecen en la carta. */
function aplicarPreciosFudo(data){
  const usadas = new Set();
  if (!data || !data.products) return usadas;
  for (const cat of Object.values(MENU)) {
    cat.items = cat.items.filter(it => {
      const k = normName(FUDO_ALIASES[it[0]] || it[0]), f = data.products[k];
      if (!f) return true;
      usadas.add(k);
      if (f.active === false) return false;
      it[1] = f.price; return true;
    });
  }
  return usadas;
}


/* ===== Carta completa desde Fudo =====
   La carta de las mesas (carta/) muestra TODO lo que está activo y con precio en Fudo.
   Lo escrito arriba en MENU solo agrega fotos, descripciones, etiquetas y el orden de lo
   destacado. Un producto nuevo en Fudo aparece solo en la web; uno desactivado desaparece. */

// Categorías de Fudo que nunca van a la carta (internas, modificadores, insumos, Uber...)
const FUDO_EXCLUIR_CATEGORIAS = ["Agregados","Bebidas acompañante (sin precio adicional para SOLO LICORES)",
  "Bodega Barra","Bodega Garzoneria","Bodega coperia/limpieza","Envases Cocina","FIESTAS PATRIAS",
  "Insumo Almuerzo","Opciones 2do trago","Opciones agregados","PIZZAS UBER","PIZZAS UBER ","PROMO MUNDIAL 2026",
  "Para tu cerveza","Pulpa sabores","Sabores salsa y helados","THE TOP CHILE"];
// Productos sueltos que no van (variantes internas de promos, cobros de servicio)
const FUDO_EXCLUIR_NOMBRES = /\(promo ?2\)|2do trago|delivery|men[uú] ejecutivo|\buber\b|^adicional|vaso helado|individual|promo cumple/i;
// Textos para productos que solo existen en Fudo (sin foto ni descripción en MENU)
const FUDO_TEXTOS = {
  "Promo para 2": "1 entrada para compartir, 1 pizza, 2 tragos, 1 postre y 2 cafés. Con pizza premium: $44.900. No acumulable con otras promociones ni descuentos bancarios.",
};
// En qué sección de la web va cada categoría de Fudo (las que no están aquí salen con su propio nombre)
const FUDO_SECCION = {
  "Pizzas":"Pizzas", "Para compartir":"Para compartir", "Panuozzos":"Panuozzos y ensaladas", "Ensaladas":"Panuozzos y ensaladas",
  "Postres":"Postres", "Promoción":"Promociones", "Promo Cumpleaños":"Promociones",
  "Tragos de autor":"Coctelería", "Coctelería":"Coctelería", "Pisco Sour":"Coctelería", "Mojitos":"Coctelería",
  "Clásicos":"Coctelería", "Cócteles de verano":"Coctelería",
  "Schop artesanal 470 cc":"Cervezas", "Botella y lata":"Cervezas",
  "Vinos":"Vinos", "Pisco":"Destilados", "Whisky":"Destilados", "Gin":"Destilados", "Ron":"Destilados", "Vodka":"Destilados", "Otros":"Destilados",
  "Cocteles Sin alcohol":"Sin alcohol", "Mojito sin alcohol":"Sin alcohol", "Cervezas 0°":"Sin alcohol", "Jugo":"Sin alcohol",
  "Bebidas":"Sin alcohol", "Agua mineral":"Sin alcohol", "Energéticas":"Sin alcohol", "Sin alcohol":"Sin alcohol",
  "Café y té":"Café y té", "Mocktails de café":"Café y té",
};
const SECCIONES_ORDEN = ["Pizzas","Promociones","Para compartir","Panuozzos y ensaladas","Postres","Coctelería","Cervezas","Vinos","Destilados","Sin alcohol","Café y té"];
// Título que se muestra sobre los productos de cada categoría de Fudo dentro de su sección
const FUDO_SUBTITULO = {"Clásicos":"Clásicos","Cócteles de verano":"Cócteles de verano","Mojitos":"Mojitos","Pisco Sour":"Pisco sour",
  "Schop artesanal 470 cc":"Schop artesanal 470 cc","Botella y lata":"Botella y lata","Pisco":"Pisco","Whisky":"Whisky","Gin":"Gin",
  "Ron":"Ron","Vodka":"Vodka","Otros":"Otros","Cocteles Sin alcohol":"Cócteles sin alcohol","Mojito sin alcohol":"Mojitos sin alcohol",
  "Cervezas 0°":"Cervezas 0°","Jugo":"Jugos y limonadas","Bebidas":"Bebidas","Agua mineral":"Agua mineral","Energéticas":"Energéticas",
  "Mocktails de café":"Mocktails de café","Ensaladas":"Ensaladas","Panuozzos":"Panuozzos",
  "Promoción":"","Promo Cumpleaños":""};

/* Foto de un producto: nombre de archivo propio (img/xxx.jpg) o la foto de Fudo (URL) */
function fotoSrc(img, base = "../"){ return !img ? "" : /^https?:/.test(img) ? img : `${base}img/${img}.jpg`; }

/* Arma la carta desde menu.json. Devuelve [[sección, destacados, [[subtítulo, productos], ...]], ...]
   o null si no hay datos de Fudo (en ese caso se usa MENU tal cual). */
function cartaDesdeFudo(data){
  if (!data || !data.products || !Object.keys(data.products).length) return null;
  const curada = {};
  Object.entries(MENU).forEach(([sec, {items}]) => items.forEach((row, idx) => {
    curada[normName(FUDO_ALIASES[row[0]] || row[0])] = {sec, idx, row};
  }));
  const secs = {};
  for (const [k, f] of Object.entries(data.products)) {
    if (f.active === false || !(f.price > 0)) continue;
    const cat = (f.category || "").trim();
    if (FUDO_EXCLUIR_CATEGORIAS.some(c => c.trim() === cat) || FUDO_EXCLUIR_NOMBRES.test(f.name)) continue;
    const c = curada[k];
    const sec = FUDO_SECCION[cat] || (c ? c.sec : cat || "Otros");
    const S = secs[sec] ||= {dest: [], grupos: {}};
    if (c) {
      const r = [...c.row]; r[1] = f.price;
      if (!r[3] && f.image) r[3] = f.image;
      S.dest.push([c.idx, r]);
    } else {
      const sub = FUDO_SECCION[cat] === sec && cat !== sec ? (FUDO_SUBTITULO[cat] ?? cat) : "";
      const nombre = f.name.replace(/\s+/g, " ").trim();
      (S.grupos[sub] ||= {pos: f.catPos ?? 999, items: []}).items.push([f.pos ?? 99999, [nombre, f.price, FUDO_TEXTOS[nombre] || f.desc || "", f.image || null]]);
    }
  }
  const orden = s => { const i = SECCIONES_ORDEN.indexOf(s); return i < 0 ? 100 : i; };
  return Object.keys(secs).sort((a, b) => orden(a) - orden(b) || a.localeCompare(b, "es")).map(sec => {
    const S = secs[sec];
    const dest = S.dest.sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const grupos = Object.entries(S.grupos).sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0) || a[1].pos - b[1].pos || a[0].localeCompare(b[0], "es"))
      .map(([sub, g]) => [sub, g.items.sort((a, b) => a[0] - b[0] || a[1][0].localeCompare(b[1][0], "es")).map(x => x[1])]);
    return [sec, dest, grupos];
  });
}
