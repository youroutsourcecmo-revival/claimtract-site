# Roadmap statuses update themselves

assets/roadmap.json feeds the Roadmap screen in the Back office. Statuses can be set by hand in roadmap.json (deployed, in_progress, coming); the bot only ever moves an item forward, never back.

When you build a roadmap feature, put the marker on the feature's element in the app:
- data-wip="<id>" while it is being built (shows In progress)
- data-built="<id>" once it is live (shows a green Built check)

A GitHub Action runs on every push and every hour and updates roadmap.json. The ids are in assets/roadmap.json.
