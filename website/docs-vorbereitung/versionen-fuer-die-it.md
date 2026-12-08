---
title: "Versionen für die IT"
sidebar_label: "Versionen für die IT"
slug: versionen-fuer-die-it
displayed_sidebar: null
---

import useBaseUrl from '@docusaurus/useBaseUrl';

# Versionen für die IT

Diese Seite ist für Auszubildende, deren Rechner von der Firma verwaltet werden und bei denen die IT Software und Pakete freigeben muss. Sie nennt alles, was der Kurs **Lernfeld 10 (Angular mit TypeScript)** braucht, mit festen Versionen. Gib sie deiner IT weiter.

**Stand: 02.12.2026**, Angular 22.3.0.

## Die Dateien zum Herunterladen

<a href={useBaseUrl('/downloads/lf10-versionen-fuer-die-it.zip')} download>lf10-versionen-fuer-die-it.zip</a> enthält vier Dateien:

| Datei | Inhalt |
|---|---|
| `package.json` | alle **direkten** Pakete aller Kursprojekte mit festen Versionen (21 Pakete) |
| `package-lock.json` | alle **450** Pakete einschließlich der indirekten, mit Adresse und Prüfsumme |
| `alle-pakete.txt` | dieselben Pakete als einfache Liste, eine Zeile je `name@version` |
| `LIESMICH.txt` | Hinweise für die IT |

Die Dateien gibt es auch einzeln: <a href={useBaseUrl('/downloads/it/package.json')} download>package.json</a>, <a href={useBaseUrl('/downloads/it/package-lock.json')} download>package-lock.json</a> und <a href={useBaseUrl('/downloads/it/alle-pakete.txt')} download>alle-pakete.txt</a>.

## Software auf dem Rechner

| Programm | Version | Wofür |
|---|---|---|
| **Node.js** | LTS-Version 26 (getestet mit 26.13.1). Angular 22 verlangt Node ^22.22.3, ^24.15.0 oder ≥ 26 | führt die Programme aus und baut die Anwendung |
| **npm** | kommt mit Node.js (getestet mit 11.20.0) | holt die Pakete |
| **WebStorm** | aktuelle Version | Entwicklungsumgebung |
| **Webbrowser** | aktueller Edge oder Chrome | die Anwendung ansehen, Entwicklerwerkzeuge (F12) |
| **Git** | optional | nur zum Klonen der Starter-Projekte. Es gibt sie auch als [Zip-Datei](/vorbereitung/einrichten) |
| **Docker** | aktuelle Version (getestet mit Docker 27.5.1 und Docker Compose v2) | nur für das Projekt am Ende des Lernfelds: führt den Employee-Service und den Anmeldeserver aus |

## Pakete

Alle Pakete kommen aus der **npm-Registry**. Die direkten Pakete und ihre Versionen:

| Paket | Version | Gebraucht in |
|---|---|---|
| `typescript` | 6.0.3 | alle Tutorials |
| `vitest` | 5.1.0 | TypeScript-Werkstatt (Tests), Projekt-Starter |
| `jsdom` | 31.0.1 | Projekt-Starter (Tests der Angular-Komponenten) |
| `angular-oauth2-oidc` | 22.0.2 | Projekt (Anmeldung bei Authentik). Die Auszubildenden wählen eine der beiden Bibliotheken |
| `angular-auth-oidc-client` | 22.0.3 | Projekt (Anmeldung bei Authentik), Alternative zur vorigen |
| `tsx` | 4.23.15 | TypeScript-Werkstatt |
| `@types/node` | 26.6.6 | TypeScript-Werkstatt |
| `@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `router` | 22.3.0 | Ticket-Board, TV-Serien |
| `@angular/build`, `cli`, `compiler-cli` | 22.3.0 | Ticket-Board, TV-Serien |
| `rxjs` | 7.8.2 | Ticket-Board, TV-Serien |
| `tslib` | 2.9.1 | Ticket-Board, TV-Serien |
| `prettier` | 3.10.1 | Ticket-Board, TV-Serien |
| `bootstrap` | 5.3.9 | TV-Serien |
| `bootstrap-icons` | 1.13.2 | TV-Serien |

Zusammen mit den indirekten Paketen sind es **450 Pakete**. Etwa 144 davon sind **plattformspezifisch** (zum Beispiel `@esbuild/*`, `@rolldown/*`, `@parcel/watcher-*`): Sie stehen für mehrere Betriebssysteme in der Liste, geladen wird auf einem Rechner nur das passende, etwa `win32-x64`.

## So prüft die IT die Dateien

1. In einem leeren Ordner `package.json` und `package-lock.json` ablegen.
2. `npm ci` ausführen. Das holt genau die Versionen aus `package-lock.json` (oder übernimmt sie in einen internen Paketspeicher).
3. Mit `npx ng version` und `npx vitest --version` prüfen, dass die Werkzeuge laufen.

## Netzwerk

Diese Adressen braucht der Kurs:

| Adresse | Wofür |
|---|---|
| `registry.npmjs.org` | alle Pakete (auch beim Anlegen eines Projekts mit `npx @angular/cli`) |
| `nodejs.org` | Installer von Node.js |
| `soeren2208.github.io` | die Arbeitsblätter und die Zip-Dateien der Starter-Projekte |
| `github.com` | nur zum Klonen der Starter-Projekte, wenn Git erlaubt ist |
| `api.tvmaze.com`, `static.tvmaze.com` | Daten und Bilder in Tutorial 03, Arbeitsblatt 5 (öffentliche Serien-Datenbank) |
| `openlibrary.org`, `covers.openlibrary.org`, `archive.org`, `*.us.archive.org` | Suche, Beschreibungen und Titelbilder in der freien Übung „Fachbuchregal“ (öffentliche Buchdatenbank; die Titelbilder werden zu `archive.org` weitergeleitet) |
| `registry-1.docker.io`, `auth.docker.io`, `production.cloudflare.docker.com` | Docker Hub: Images für das Projekt (siehe unten) |
| `ghcr.io`, `pkg-containers.githubusercontent.com` | GitHub Container Registry: das Image von Authentik |

Die Server und die Anwendungen laufen **auf dem eigenen Rechner** (`localhost`, Ports 3000 und 4200, im Projekt zusätzlich 5432, 8089, 9000 und 9443). Dafür braucht es keine Freigabe im Firmennetz, aber der Browser darf auf `localhost` zugreifen.

## Docker-Images für das Projekt

Im Projekt am Ende des Lernfelds startet ein Starter-Projekt mit `docker compose up -d` vier Images. Sie müssen aus der jeweiligen Registry geladen werden können, oder die IT stellt sie in einer eigenen Registry bereit:

| Image | Größe (entpackt) | Registry | Wofür |
|---|---|---|---|
| `postgres:13.3` | ca. 315 MB | Docker Hub (`docker.io`) | Datenbank des Employee-Service und von Authentik (läuft zweimal) |
| `redis:alpine` | ca. 120 MB | Docker Hub (`docker.io`) | Zwischenspeicher von Authentik |
| `berndheidemann/employee-management-service-authentik:1.0.1` | ca. 200 MB | Docker Hub (`docker.io`) | der Employee-Service, mit dem das Projekt arbeitet |
| `ghcr.io/goauthentik/server:2024.2.2` | ca. 715 MB | GitHub Container Registry (`ghcr.io`) | Authentik, der Anmeldeserver (läuft als Server und als Worker) |

Zusammen sind das etwa 1,4 GB. Beim Betrieb brauchen die sechs Container etwa 1,5 GB Arbeitsspeicher.

## Wichtig bei festen Versionen

Legen die Auszubildenden ein Projekt mit `npx @angular/cli new` an, installiert npm die **aktuellen** Versionen innerhalb der Bereiche (`^22.3.0` und ähnlich). Heute sind die direkten Versionen dieselben wie in der Liste. Erscheint später ein Update, weichen sie ab, und bei den indirekten Paketen können schon Patch-Versionen abweichen. Verlangt die IT **ausschließlich** die Versionen dieser Liste, sprich bitte mit deiner Lehrkraft: Die Projekte lassen sich dann mit der Lock-Datei exakt so installieren.
