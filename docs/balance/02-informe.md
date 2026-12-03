# Departamento de Balance y pruebas · Informe 02

3 de diciembre de 2026 · herramientas nuevas: `npm run tramposo` (bot que repite una sola táctica), `npm run mandatos` (gobierno completo por cargo) y la corrida automática **Balance** en GitHub en cada cambio a main.

## 1. Estrategias rotas en la campaña (corregido, cambio fuerte)

El bot tramposo juega campañas enteras repitiendo una sola acción. Antes del arreglo, varias tácticas monótonas ganaban mucho más que jugar variado (el jugador razonable gana ~56%):

| Táctica (40 partidas por celda) | Presidente nuevo | Presidente MNJ | Gobernador nuevo | Intendente nuevo | Diputado FC |
|---|---|---|---|---|---|
| Solo redes, **antes** | 93% | 83% | 100% | 93% | 80% |
| Solo redes, **ahora** | 40% | 58% | 63% | 53% | 58% |
| Solo entrevistas, **antes** | 100% | 73% | 100% | 100% | 63% |
| Solo entrevistas, **ahora** | 43% | 75% | 33% | 38% | 45% |
| Solo recorridas en la más poblada, **antes** | 100% | 100% | 10% | 13% | 70% |
| Solo recorridas en la más poblada, **ahora** | 68% | 78% | 10% | 10% | 73% |

**Causa.** Las acciones no tenían rendimiento decreciente: cada campaña en redes sumaba la misma simpatía joven, sin techo.

**Arreglo** (`js/rendimiento.js`): repetir la misma táctica rinde cada vez menos (factor 1 / (1 + 0,3 × usos recientes)). La fatiga se recupera semana a semana (queda el 35%). Recorrer la misma provincia en la presidencial cansa el doble, y redes y entrevistas 1,5 veces. Solo se recortan las ganancias; los golpes en contra quedan completos. Cuando rinde poco, el mensaje de la acción le avisa al jugador: "ya te vieron mucho en lo mismo, probá otra cosa".

**Compensación.** Para que jugar variado siga ganando ~56%, el sello partidario (`BAL.marcaPartido`) sube de 0,15 a 0,35.

## 2. Diputado ya no se gana siempre (corregido)

En Entre Ríos se reparten 5 bancas por D'Hondt: cualquier lista con ~15% entra, así que diputado se ganaba el 100% de las veces.

**Arreglo** (`js/legislador.js`): si te sumás a un partido, el partido arma la lista según cómo medís cuando se define la interna. Con 30% o más encabezás. Si no, vas segundo y tu lista tiene que sacar 2 bancas. Ahora diputado sumándose se gana el **85%**.

**Pendiente:** diputado con partido nuevo sigue en 95% (encabezás tu propia lista y con ~17% entrás). Propuesta: que las elecciones de Entre Ríos alternen 5 y 4 bancas como en la realidad, o que el partido nuevo necesite fiscales para no perder votos en el conteo.

## 3. Tasa de victoria por escenario (150 partidas c/u, era hoy)

| Escenario | Informe 01 | Ahora |
|---|---|---|
| Presidente, sumarse MNJ (PASO) | 84% | 73% |
| Presidente, sumarse UR (cerrada) | 56% | 41% |
| Presidente, sumarse FC (dedo) | 25% | 13% |
| Presidente, partido nuevo | 43% | 46% |
| Gobernador, sumarse | 60% | 33% |
| Gobernador, partido nuevo | 43% | 43% |
| Intendente, sumarse | 43% | 63% |
| Intendente, partido nuevo | 50% | 59% |
| Diputado, sumarse | 100% | 85% |
| Diputado, partido nuevo | (nuevo) | 95% |
| Senador, partido nuevo | 57% | 68% |
| **Total** | **56%** | **56%** |

El total se mantiene, pero se redistribuye: los escenarios que el bot jugaba repitiendo la misma provincia (gobernador sumándose, presidente UR y FC) bajaron. Un jugador humano que varía debería andar mejor que el bot.

## 4. Mandatos (nuevo: `npm run mandatos`, 30 por celda)

| Cargo | Prudente | Al azar | Siempre la primera opción | Siempre la última |
|---|---|---|---|---|
| Presidente | 97% | 80% | 83% | 90% |
| Gobernador | 80% | 37% | 23% | 40% |
| Intendente | 63% | 77% | 37% | 97% |
| Diputado | 63% | 50% | 77% | 57% |
| Senador | 67% | 67% | 60% | 63% |

Los que caen lo hacen tarde (mes 30 a 46 de 48). Hallazgos:
- **Gobernador e intendente caen casi siempre por lo mismo:** "nueve meses sin pagar los sueldos en término" (104 de 212 caídas). La caja local es el cuello de botella. Propuesta: avisar antes (al tercer mes de atraso) y ofrecer salidas como un adelanto de coparticipación, un bono provincial o un recorte.
- **Presidente es el cargo más seguro** (97% con un estilo prudente), aunque debería ser el más difícil. Propuesta: que el estallido social pegue más fuerte con tensión alta sostenida.
- **Legisladores caen por "un sector del bloque te desafió"** sin mucha relación con cómo jugás. Para revisar si el desafío depende demasiado del azar.

## 5. Otras rarezas que encontró el bot tramposo
- **MNJ sin hacer nada gana 30% de la presidencial.** El partido arrastra solo. Propuesta: bajar el voto cautivo del MNJ cuando el candidato no hace campaña.
- **Operaciones de prensa nunca sirven** (0% como táctica única). Está bien que no alcancen solas, pero conviene revisar si alguna vez convienen.

## 6. Corrida automática
`.github/workflows/balance.yml` corre en cada cambio a main: campañas (falla si se gana menos del 45%), bot tramposo y mandatos. Deja las tablas en el resumen de la corrida, en la pestaña Actions de GitHub. No frena la publicación: es un aviso.
