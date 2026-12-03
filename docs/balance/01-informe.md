# Departamento de Balance y pruebas · Informe 01

3 de diciembre de 2026 · medido con `npm run balance` (un "jugador razonable" juega campañas completas en 10 escenarios) y `npm test` (256 partidas de humo).

## Hallazgo principal: la facilidad de ganar se había perdido (corregido)

El ajuste de balance anterior dejó la tasa de victoria en **62%**. Después se sumó la era "Elecciones hoy" (`js/hoy.js`), que es la era por defecto, y la tasa cayó a **33%** sin que nadie lo notara.

| Escenario (era hoy, 200 partidas c/u) | Antes de "hoy" | Con "hoy" | Ahora |
|---|---|---|---|
| Presidente, sumarse MNJ (PASO) | 71% | 75% | 84% |
| Presidente, sumarse UR (cerrada) | 70% | 32% | 56% |
| Presidente, sumarse FC (dedo) | 54% | 3% | 25% |
| Presidente, partido nuevo | 62% | 38% | 43% |
| Gobernador, sumarse | 62% | 2% | 60% |
| Gobernador, partido nuevo | 47% | 1% | 43% |
| Intendente, sumarse | 58% | 5% | 43% |
| Intendente, partido nuevo | 44% | 41% | 50% |
| Diputado, sumarse | 100% | 68% | 100% |
| Senador, partido nuevo | 56% | 70% | 57% |
| **Total** | **62%** | **33%** | **56%** |

**Causa.** El clima político de hoy (oficialismo +1,5 de intención, conocido en el 75% del país) se aplicaba igual en una ciudad o una provincia que en la presidencial. En las locales el oficialismo sacaba 55-60% y el jugador ganaba 1-5% de las gobernaciones e intendencias. Además el jugador cargaba con el desgaste de su partido (FC −0,5, UR −0,3).

**Arreglo** (`HOY_BAL` en `js/hoy.js`):
- En elecciones no nacionales el clima pesa 20% y el oficialismo arranca con 30% de conocimiento (no 75%).
- El candidato del jugador no hereda el desgaste de su partido: es una cara nueva.
- El viento a favor del oficialismo se modera un 15%: sigue arrancando primero en las encuestas (~30% contra ~29% del MNJ).

**Guardia nueva:** `BAL_MIN=45 npm run balance` falla si la tasa cae debajo de 45%. `ERA=1983 npm run balance` mide otra era.

## Otros hallazgos (propuestas, sin tocar todavía)

1. **Diputado es demasiado fácil (100%).** Con reparto proporcional, cualquier lista con ~15% entra. Propuesta: que el objetivo sea encabezar la lista o sacar un mínimo de bancas para ser jefe de bloque.
2. **Sumarse a FC con "dedo" sigue difícil (25%).** Es a propósito de la era hoy (la centroderecha quedó absorbida por el oficialismo), pero conviene avisarlo en la pantalla de elección de partido.
3. **Las etiquetas de dificultad no coinciden con lo medido.** 1983 dice "Difícil" y 2001 también, pero ahí el jugador gana 76%, más que en "hoy" (56%), que dice "Normal". Propuesta: endurecer 1983/2001 o cambiar las etiquetas.
4. **La imagen del jugador termina casi siempre negativa** (−2 a −20 al final de la campaña). Hipótesis: las carpetas de la IA y los escándalos por aportes restan más de lo que suman las acciones. Para revisar en el informe 02.
5. **Interna por PASO en el MNJ:** se pierde 17-24% de las veces. Está bien como desafío.

## Qué puedo sumar al juego
- Correr el balance después de cada cambio grande de otro departamento, para que no se repita una caída silenciosa como esta.
- Medir el gobierno (cuántos mandatos se terminan, en qué escala se cae más) además de la campaña.
- Un bot "agresivo" que busque estrategias rotas (por ejemplo, solo redes o solo aportes) y no solo el jugador razonable.
