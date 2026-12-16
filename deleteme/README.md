# Built internal apps (served by Express)

| Pasta | URL | Fonte |
|---|---|---|
| `ws/` | `/ws` (canônico) + `/cmq` (espelho legado) | `cmq-workstations/` |
| `life/` | `/life` | assets estáticos do life |
| `inventario/` | `/inventario` | `inventario-florestal/` |
| `invest/` | `/invest` | `invest-app.js` + assets |
| `feira/` | `/feira` | assets estáticos da feira |

Não linkados na landing pública. Autenticação via Basic Auth (`WS_PASSWORD` / `LIFE_PASSWORD` / etc.).
