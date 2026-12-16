# The Avengers Green Tower – Frontend Dashboard

Eenvoudige, modulaire (SOLID) en SMART opgezette **React + Vite** frontend-webapplicatie voor **The Avengers Green Tower**, gebaseerd op de frontend user stories (**US-01 t/m US-07**) en het schermontwerp (`2a.2 Schermontwerp Frontend`).

## Tech Stack
- **React 18 + Vite** (JavaScript ESM)
- **Material UI (`@mui/material` & `@mui/icons-material`)**
- **Chart.js (`chart.js`, `react-chartjs-2`, `chartjs-plugin-annotation`)**
- **React Router (`react-router-dom`)**
- **Keycloak OIDC (`keycloak-js`)** – optioneel via `.env`
---

## SOLID-structuur in `src/`

- **`src/domain/sensorDomain.js`:** Alle sensorconfiguraties, drempelwaarden, status-evaluatie en statistieken staan op één plek. Een extra sensor toevoegen vereist geen aanpassing in de UI-componenten.
- **`src/services/`:** Gescheiden hulplagen voor seed-data (`seedGenerator.js`), opslag (`storageRepository.js`), optionele TTS Storage API (`ttsStorageAdapter.js`), CSV-export (`csvExporter.js`) en opmaak (`formatters.js`).
- **`src/auth/`:** Wissel via `.env` (`VITE_AUTH_MODE=demo` of `keycloak`) tussen directe demo-modus en OCI Keycloak OIDC zonder componentcode te wijzigen.
- **`src/context/TowerContext.jsx`:** Centrale state- en actielaag tussen het domein en de React-pagina's.
- **`src/components/` & `src/pages/`:** Kleine, herbruikbare UI-componenten en overzichtelijke pagina's.
