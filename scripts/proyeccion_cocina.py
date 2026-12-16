"""Proyección de consumo para la Cocina y barra (rusti-co.cl/equipo).

Lo usa scripts/movimientos_stock.py una vez al día. Con las ventas de Fudo de las últimas semanas calcula:
- por cada insumo (sobre todo los elaborados: masa, pomodoro, pesto…), cuánto se consume en promedio
  cada día de la semana, en cantidad BRUTA. Incluye lo que se usa dentro de otros elaborados
  (ej. el ajo asado que va en la lactonesa) y lo que descuentan los modificadores (sabores, agregados);
- por cada producto, cuántas unidades se venden en promedio cada día de la semana;
- un factor por parte del mes (1-7, 8-14, 15-21, 22-fin): cuánto más o menos se vende que un día normal.

La "jornada" empieza a las 5:00: una venta a la 1:00 del sábado cuenta para el viernes.
Los días se indexan de lunes (0) a domingo (6).
"""
import json
import urllib.error
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

API = "https://api.fu.do/v1alpha1"
TZ = ZoneInfo("America/Santiago")
SEMANAS = 8
TRAMOS = [(1, 7), (8, 14), (15, 21), (22, 31)]


def jornada(dt):
    """Fecha de la jornada (Chile) a la que pertenece un momento: el día parte a las 5:00."""
    return (dt.astimezone(TZ) - timedelta(hours=5)).date()


def tramo(d):
    return next(i for i, (a, b) in enumerate(TRAMOS) if a <= d.day <= b)


def _get(url, token):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def bajar_ventas(token, desde):
    """Ventas desde `desde`, con ítems y modificadores (subitems)."""
    ventas, incl, page = [], {}, 1
    while True:
        j = _get(f"{API}/sales?sort=-createdAt&page[size]=100&page[number]={page}&include=items.product,items.subitems", token)
        data = j.get("data") or []
        for x in j.get("included") or []:
            incl[(x["type"], x["id"])] = x
        for v in data:
            if datetime.fromisoformat(v["attributes"]["createdAt"].replace("Z", "+00:00")) < desde:
                return ventas, incl
            ventas.append(v)
        if len(data) < 100:
            return ventas, incl
        page += 1


def calcular(token, ings, prods, bruto, hoy=None):
    """Devuelve (consumo_insumo, consumo_producto, factores, dias_con_venta).
    consumo_*: {id: [promedio lun..dom]}; factores: [f tramo 1..4]."""
    hoy = hoy or jornada(datetime.now(timezone.utc))
    ini = hoy - timedelta(days=SEMANAS * 7)
    desde = datetime(ini.year, ini.month, ini.day, 5, tzinfo=TZ).astimezone(timezone.utc)
    ventas, incl = bajar_ventas(token, desde)

    directo = defaultdict(lambda: defaultdict(float))   # insumo -> jornada -> cantidad bruta
    unidades = defaultdict(lambda: defaultdict(float))  # producto -> jornada -> unidades
    plata = defaultdict(float)                          # jornada -> $ vendidos

    def descontar(pid, q, j):
        for pr in (prods.get(pid) or {}).get("proportions") or []:
            directo[pr["ingredientId"]][j] += q * bruto(pr["ingredientId"], pr["amount"])

    for v in ventas:
        a = v["attributes"]
        if (a.get("saleState") or "").upper() == "CANCELED":
            continue
        j = jornada(datetime.fromisoformat(a["createdAt"].replace("Z", "+00:00")))
        if not (ini <= j < hoy):
            continue
        for r in ((v.get("relationships") or {}).get("items") or {}).get("data") or []:
            it = incl.get(("Item", r["id"]))
            if not it or it["attributes"].get("canceled"):
                continue
            q = float(it["attributes"].get("quantity") or 0)
            pid = int(it["relationships"]["product"]["data"]["id"])
            unidades[pid][j] += q
            plata[j] += q * float(it["attributes"].get("price") or 0)
            descontar(pid, q, j)
            for s in (it["relationships"].get("subitems") or {}).get("data") or []:
                sub = incl.get(("Subitem", s["id"]))
                sp = ((sub or {}).get("relationships", {}).get("product") or {}).get("data")
                if sp:
                    descontar(int(sp["id"]), q * float(sub["attributes"].get("quantity") or 1), j)

    # Lo que se usa dentro de otros elaborados: total(i) = directo(i) + Σ total(padre) × bruto en la receta del padre.
    padres = defaultdict(list)
    for e, x in ings.items():
        for r in x.get("ingredientProportions") or []:
            padres[r["subingredientId"]].append((e, r["amount"]))
    memo = {}

    def total(i, prof=0):
        if i in memo:
            return memo[i]
        t = defaultdict(float, directo.get(i, {}))
        if prof < 6:
            for e, amt in padres.get(i, []):
                for j, c in total(e, prof + 1).items():
                    t[j] += c * bruto(i, amt)
        memo[i] = t
        return t

    dias = sorted(j for j in plata if plata[j] > 0)  # días con ventas (un día cerrado no baja el promedio)
    por_dow = defaultdict(list)
    for j in dias:
        por_dow[j.weekday()].append(j)

    def promedio(serie):
        return [round(sum(serie.get(j, 0) for j in por_dow[w]) / len(por_dow[w]), 4) if por_dow[w] else 0 for w in range(7)]

    cons_ing = {}
    for i in ings:
        p = promedio(total(i))
        if any(p):
            cons_ing[i] = p
    cons_prod = {pid: promedio(s) for pid, s in unidades.items()}

    plata_dow = promedio(plata)
    factores = []
    for k in range(len(TRAMOS)):
        ds = [j for j in dias if tramo(j) == k]
        esperado = sum(plata_dow[j.weekday()] for j in ds)
        f = sum(plata[j] for j in ds) / esperado if esperado else 1
        factores.append(round(min(1.25, max(0.8, f)), 3))
    return cons_ing, cons_prod, factores, len(dias)
