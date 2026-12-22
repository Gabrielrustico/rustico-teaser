"""Aplica en Fudo los movimientos que registra el equipo en rusti-co.cl/equipo (pestaña Cocina y barra).

1. Copia a Supabase (tabla `stock_items`) los insumos de Fudo y los productos con receta,
   con sus recetas, para que el formulario los liste. No toca la marca de "crítico".
2. Toma los movimientos `pendiente` de `movimientos_stock` y, en Fudo:
   - produccion: suma la cantidad al elaborado y descuenta sus ingredientes (cantidad x receta).
   - merma: descuenta el insumo, o los ingredientes de la receta si es un plato o trago.
   - conteo: no cambia Fudo; guarda la diferencia contra el stock de Fudo y su valor.
   Luego lo marca `aplicado` (o `error`) y guarda el valor en $ al costo de Fudo.
3. Guarda en `stock_items` el stock actual de Fudo (para "Disponible hoy", "Mise en place" y "Compras")
   y, una vez al día (primera corrida desde las 5:00), el stock de inicio de la jornada y el consumo
   promedio por día de la semana de las últimas 8 semanas (scripts/proyeccion_cocina.py).
   PLAN=1 fuerza recalcular la proyección.

La API de Fudo no tiene "producción" ni "merma": se hace ajustando el stock de cada ingrediente.
Variables de entorno (secretos del repositorio): FUDO_API_KEY, FUDO_API_SECRET, SUPABASE_SERVICE_ROLE_KEY.
PROBAR=1 muestra cuántos movimientos haría, sin cambiar Fudo ni Supabase.
El repositorio y los registros de Actions son públicos: el script no imprime cantidades, stock ni montos.
"""
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

import proyeccion_cocina as proy

AUTH_URL = "https://auth.fu.do/api"
API = "https://api.fu.do/v1alpha1"
LEGACY = "https://api.fu.do"
SUPABASE_URL = "https://elohxbypbkxlszmjhyff.supabase.co"
UNIDADES = {1: "unid", 2: "kg", 3: "L"}


def http_json(url, data=None, token=None, headers=None, method=None):
    h = {"Accept": "application/json"}
    body = None
    if data is not None:
        body = json.dumps(data).encode()
        h["Content-Type"] = "application/json"
    if token:
        h["Authorization"] = f"Bearer {token}"
    h.update(headers or {})
    req = urllib.request.Request(url, data=body, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        txt = r.read().decode()
        return json.loads(txt) if txt else None


def supa(clave, path, data=None, method=None, prefer=None):
    h = {"apikey": clave, "Authorization": f"Bearer {clave}"}
    if prefer:
        h["Prefer"] = prefer
    return http_json(f"{SUPABASE_URL}/rest/v1/{path}", data=data, headers=h, method=method)


def como_dict(x):
    if isinstance(x, dict):
        return {int(k): v for k, v in x.items()}
    return {int(i["id"]): i for i in x}


def fetch_all(path, token):
    out, page = [], 1
    while True:
        data = http_json(f"{API}{path}?page[size]=500&page[number]={page}", token=token)["data"]
        out += data
        if len(data) < 500:
            return out
        page += 1


def num(x):
    try:
        return round(float(x), 4) if x is not None else None
    except (TypeError, ValueError):
        return None


def stock_actual(token, ing_id):
    d = http_json(f"{API}/ingredients/{ing_id}", token=token)["data"]["attributes"]
    return float(d.get("stock") or 0)


def fijar_stock(token, ing_id, nuevo):
    http_json(f"{API}/ingredients/{ing_id}", token=token, method="PATCH",
              data={"data": {"type": "Ingredient", "id": str(ing_id), "attributes": {"stock": round(nuevo, 4)}}})


def stock_producto(token, prod_id):
    d = http_json(f"{API}/products/{prod_id}", token=token)["data"]["attributes"]
    return float(d.get("stock") or 0)


def fijar_stock_producto(token, prod_id, nuevo):
    http_json(f"{API}/products/{prod_id}", token=token, method="PATCH",
              data={"data": {"type": "Product", "id": str(prod_id), "attributes": {"stock": round(nuevo, 4)}}})


def inventarios(clave, token, items, probar):
    """Inventario: al enviarlo se toma el stock de Fudo de cada línea; con el visto bueno del administrador
    se ajusta Fudo en la diferencia contado − stock al enviar (así no se pierde lo vendido entre medio)."""
    def leer(it):
        return stock_producto(token, it["fudo_id"]) if it["tipo"] == "producto" else stock_actual(token, it["fudo_id"])

    def fijar(it, nuevo):
        if probar:
            return
        if it["tipo"] == "producto":
            fijar_stock_producto(token, it["fudo_id"], nuevo)
        else:
            fijar_stock(token, it["fudo_id"], nuevo)

    ahora = lambda: datetime.now(timezone.utc).isoformat()
    for inv in supa(clave, "inventarios?estado=in.(enviado,aprobado)&order=id&select=id,estado,foto"):
        lineas = supa(clave, f"inventario_lineas?inventario_id=eq.{inv['id']}&select=item,cantidad,stock_fudo,aplicado_delta")
        sin_foto = [l for l in lineas if l["stock_fudo"] is None and l["item"] in items]
        for l in sin_foto:
            try:
                st = leer(items[l["item"]])
            except urllib.error.HTTPError as e:
                print(f"Inventario {inv['id']}: no se pudo leer {l['item']} ({e.code})")
                continue
            l["stock_fudo"] = st
            if not probar:
                supa(clave, f"inventario_lineas?inventario_id=eq.{inv['id']}&item=eq.{l['item']}",
                     data={"stock_fudo": round(st, 4)}, method="PATCH", prefer="return=minimal")
        if sin_foto and not inv.get("foto") and not probar:
            supa(clave, f"inventarios?id=eq.{inv['id']}", data={"foto": ahora()}, method="PATCH", prefer="return=minimal")
        print(f"Inventario {inv['id']} ({inv['estado']}): {len(lineas)} líneas, {len(sin_foto)} con stock de Fudo tomado ahora")
        if inv["estado"] != "aprobado":
            continue
        errores = 0
        for l in lineas:
            it = items.get(l["item"])
            if l.get("aplicado_delta") is not None:
                continue
            if not it or l["stock_fudo"] is None:
                errores += 1
                continue
            delta = float(l["cantidad"]) - float(l["stock_fudo"])
            try:
                if abs(delta) > 1e-9:
                    fijar(it, leer(it) + delta)
                datos = {"aplicado_delta": round(delta, 4), "error": None}
            except urllib.error.HTTPError as e:
                errores += 1
                datos = {"error": f"Fudo respondió {e.code}"}
            if not probar:
                supa(clave, f"inventario_lineas?inventario_id=eq.{inv['id']}&item=eq.{l['item']}",
                     data=datos, method="PATCH", prefer="return=minimal")
        if not probar:
            supa(clave, f"inventarios?id=eq.{inv['id']}", method="PATCH", prefer="return=minimal",
                 data={"estado": "aplicado", "aplicado": ahora()} if not errores else
                      {"error": f"{errores} línea(s) no se pudieron cargar; se reintenta en la próxima corrida"})
        print(f"Inventario {inv['id']}: aplicado ({errores} errores)")


def main():
    key, secret = os.environ.get("FUDO_API_KEY"), os.environ.get("FUDO_API_SECRET")
    clave = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    probar = os.environ.get("PROBAR") == "1"
    if not key or not secret or not clave:
        print("Faltan FUDO_API_KEY, FUDO_API_SECRET o SUPABASE_SERVICE_ROLE_KEY. No se hizo nada.")
        return 0
    token = http_json(AUTH_URL, {"apiKey": key, "apiSecret": secret})["token"]
    ahora = datetime.now(timezone.utc).isoformat()

    # ---- 1. Catálogo ----
    ings = como_dict(http_json(f"{LEGACY}/ingredients", token=token))
    prods = como_dict(http_json(f"{LEGACY}/products", token=token))
    cat_ing = {int(c["id"]): c["attributes"]["name"] for c in fetch_all("/ingredient-categories", token)}
    cats_p = fetch_all("/product-categories", token)
    cat_prod = {int(c["id"]): c["attributes"]["name"] for c in cats_p}
    cat_oculta = {int(c["id"]) for c in cats_p if c["attributes"].get("enableQrMenu") is False}

    memo = {}

    def costo(i, prof=0):
        """Costo por unidad del ingrediente; si no tiene (elaborado), el de su receta."""
        if i in memo:
            return memo[i]
        x = ings.get(i) or {}
        c = float(x.get("cost") or 0)
        if not c and prof < 5:
            c = sum(costo(r["subingredientId"], prof + 1) * bruto(r["subingredientId"], r["amount"]) for r in x.get("ingredientProportions") or [])
        memo[i] = c
        return c

    def bruto(i, neto):
        """Fudo guarda la cantidad neta; con merma del ingrediente (shrinkage %) descuenta la bruta."""
        m = float((ings.get(i) or {}).get("shrinkage") or 0)
        return float(neto) / (1 - m / 100) if 0 < m < 100 else float(neto)

    def receta(lista, id_key):
        return [{"id": r[id_key], "nombre": (ings.get(r[id_key]) or {}).get("name", "?").strip(),
                 "cantidad": round(bruto(r[id_key], r["amount"]), 6), "neto": r["amount"],
                 "unidad": UNIDADES.get((ings.get(r[id_key]) or {}).get("unitId"), "unid")}
                for r in lista or []]

    # Área (cocina o barra): elaborados y bebidas por su categoría; el resto según qué productos los usan
    # (área de impresión del producto en Fudo: 1 Barra, 2 Cocina), contando lo que va dentro de subrecetas.
    usos = {}

    def marcar_area(i, area, prof=0):
        ya = area in usos.setdefault(i, set())
        usos[i].add(area)
        if not ya and prof < 6:
            for r in (ings.get(i) or {}).get("ingredientProportions") or []:
                marcar_area(r["subingredientId"], area, prof + 1)

    for p in prods.values():
        area = {1: "barra", 2: "cocina"}.get(p.get("kitchenId"))
        if p.get("active") and area:
            for r in p.get("proportions") or []:
                marcar_area(r["ingredientId"], area)
    cats_barra = {n for n in cat_ing.values() if any(k in n.lower() for k in
                  ("barra", "destilado", "bebida", "coctel", "vino", "cerveza", "café, té"))}

    def area_insumo(i, x):
        cat = cat_ing.get(x.get("ingredientCategoryId")) or ""
        if cat in cats_barra:
            return "barra"
        if "cocina" in cat.lower():
            return "cocina"
        u = usos.get(i) or set()
        return "ambas" if len(u) == 2 else (next(iter(u)) if u else "cocina")

    filas = []
    for i, x in ings.items():
        filas.append({"clave": f"i{i}", "tipo": "insumo", "fudo_id": i, "nombre": x["name"].strip(),
                      "unidad": UNIDADES.get(x.get("unitId"), "unid"), "categoria": cat_ing.get(x.get("ingredientCategoryId")),
                      "receta": receta(x.get("ingredientProportions"), "subingredientId"), "activo": True, "actualizado": ahora,
                      "stock": num(x.get("stock")), "minimo_fudo": num(x.get("minStock")), "en_carta": False,
                      "area_auto": area_insumo(i, x)})
    for i, p in prods.items():
        propio = p.get("stockControl") and p.get("stock") is not None  # latas y botellas con stock propio
        if not p.get("active") or p.get("sellAlone") is False or not (p.get("proportions") or propio):
            continue
        cat = cat_prod.get(p.get("productCategoryId")) or ""
        filas.append({"clave": f"p{i}", "tipo": "producto", "fudo_id": i, "nombre": p["name"].strip(),
                      "unidad": "unid", "categoria": cat,
                      "receta": receta(p.get("proportions"), "ingredientId"), "activo": True, "actualizado": ahora,
                      "stock": num(p.get("stock")) if propio else None, "minimo_fudo": num(p.get("minStock")) if propio else None,
                      "en_carta": p.get("enableQrMenu") is not False and p.get("productCategoryId") not in cat_oculta
                      and "uber" not in cat.lower(),
                      # latas y botellas con stock propio se compran y guardan en la barra
                      "area_auto": "barra" if not p.get("proportions") else {1: "barra", 2: "cocina"}.get(p.get("kitchenId"), "cocina")})
    print(f"Catálogo: {sum(f['tipo'] == 'insumo' for f in filas)} insumos, {sum(f['tipo'] == 'producto' for f in filas)} productos con receta")
    items = {f["clave"]: f for f in filas}

    # Una vez por jornada: consumo promedio por día de la semana y stock de inicio del día.
    hoy = proy.jornada(datetime.now(timezone.utc))
    prev = [] if probar else (supa(clave, "cocina_proyeccion?id=eq.1&select=jornada") or [])
    if os.environ.get("PLAN") == "1" or not prev or prev[0].get("jornada") != hoy.isoformat():
        try:
            cons_ing, cons_prod, factores, n = proy.calcular(token, ings, prods, bruto, hoy)
            for f in filas:
                f["consumo"] = (cons_ing if f["tipo"] == "insumo" else cons_prod).get(f["fudo_id"])
                f["stock_inicio"] = f["stock"]
            proyeccion = {"id": 1, "jornada": hoy.isoformat(), "factores": factores, "dias": n, "calculado": ahora}
            print(f"Proyección: {n} días con ventas")
        except urllib.error.HTTPError as e:
            proyeccion = None
            print(f"Proyección: Fudo respondió {e.code}; se intenta en la próxima corrida")
    else:
        proyeccion = None
    if not probar:
        supa(clave, "stock_items?on_conflict=clave", data=filas, method="POST",
             prefer="resolution=merge-duplicates,return=minimal")
        vivas = ",".join(f'"{c}"' for c in items)
        supa(clave, f"stock_items?clave=not.in.({vivas})", data={"activo": False}, method="PATCH", prefer="return=minimal")
        if proyeccion:
            supa(clave, "cocina_proyeccion?on_conflict=id", data=proyeccion, method="POST",
                 prefer="resolution=merge-duplicates,return=minimal")

    # ---- 2. Movimientos pendientes ----
    pend = supa(clave, "movimientos_stock?estado=eq.pendiente&order=id&limit=300&select=id,tipo,item,cantidad,insumos,revertir")
    print(f"Movimientos pendientes: {len(pend)}")
    for m in pend:
        mid, tipo, cant = m["id"], m["tipo"], float(m["cantidad"])
        it = items.get(m["item"])

        def marcar(datos):
            if not probar:
                supa(clave, f"movimientos_stock?id=eq.{mid}", data=datos, method="PATCH", prefer="return=minimal")

        if not it:
            marcar({"estado": "error", "error": "Ya no existe en Fudo"})
            print(f"#{mid}: no existe")
            continue
        rec = it["receta"]
        if tipo == "produccion":
            if it["tipo"] != "insumo" or not rec:
                marcar({"estado": "error", "error": "No tiene receta en Fudo"})
                continue
            reales = {int(x["id"]): float(x.get("cantidad") or 0) for x in (m.get("insumos") or []) if x.get("id") is not None}
            if reales:
                # Pesos reales que anotó el equipo; un ingrediente de la receta que no venga se descuenta según receta.
                movs = [(it["fudo_id"], cant)] + [(i, -c) for i, c in reales.items() if c > 0]
                movs += [(r["id"], -cant * float(r["cantidad"])) for r in rec if int(r["id"]) not in reales]
                valor = sum(-d * costo(i) for i, d in movs[1:])
            else:
                movs = [(it["fudo_id"], cant)] + [(r["id"], -cant * float(r["cantidad"])) for r in rec]
                valor = cant * costo(it["fudo_id"])
        elif tipo == "merma":
            if it["tipo"] == "producto" and not rec:
                marcar({"estado": "error", "error": "Producto sin receta: descuéntalo a mano en Fudo"})
                continue
            if it["tipo"] == "producto":
                movs = [(r["id"], -cant * float(r["cantidad"])) for r in rec]
                valor = sum(-d * costo(i) for i, d in movs)
            else:
                movs = [(it["fudo_id"], -cant)]
                valor = cant * costo(it["fudo_id"])
        elif tipo == "conteo":
            if it["tipo"] != "insumo":
                marcar({"estado": "error", "error": "Solo se cuentan insumos"})
                continue
            try:
                stock = stock_actual(token, it["fudo_id"])
            except urllib.error.HTTPError as e:
                marcar({"estado": "error", "error": f"Fudo respondió {e.code}"})
                continue
            dif = cant - stock
            marcar({"estado": "aplicado", "aplicado": datetime.now(timezone.utc).isoformat(),
                    "diferencia": round(dif, 4), "valor": round(dif * costo(it["fudo_id"])),
                    "detalle": {"stock_fudo": round(stock, 4)}})
            print(f"#{mid}: conteo guardado")
            continue
        else:
            marcar({"estado": "error", "error": "Tipo desconocido"})
            continue

        hechos = []
        try:
            # Corrección: primero se deshacen los ajustes que este registro ya había hecho en Fudo.
            for r in m.get("revertir") or []:
                antes = stock_actual(token, int(r["id"]))
                if not probar:
                    fijar_stock(token, int(r["id"]), antes - float(r["delta"]))
            if m.get("revertir"):
                marcar({"revertir": None})
                print(f"#{mid}: deshechos {len(m['revertir'])} ajustes anteriores")
            for ing_id, delta in movs:
                antes = stock_actual(token, ing_id)
                if not probar:
                    fijar_stock(token, ing_id, antes + delta)
                hechos.append({"id": ing_id, "delta": round(delta, 4), "antes": round(antes, 4)})
            marcar({"estado": "aplicado", "aplicado": datetime.now(timezone.utc).isoformat(),
                    "valor": round(valor), "detalle": hechos})
            print(f"#{mid}: {tipo} aplicado ({len(hechos)} ajustes)")
        except urllib.error.HTTPError as e:
            marcar({"estado": "error", "detalle": hechos,
                    "error": f"Fudo respondió {e.code}. Ajustes hechos antes del error: {len(hechos)} de {len(movs)}"})
            print(f"#{mid}: error {e.code}")

    # ---- 3. Inventarios ----
    try:
        inventarios(clave, token, items, probar)
    except urllib.error.HTTPError as e:
        print(f"Inventarios: no disponible ({e.code}); ¿falta correr la migración 2026-12-22-inventario.sql?")
    return 0


if __name__ == "__main__":
    sys.exit(main())
