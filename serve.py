#!/usr/bin/env python3
# Test en local : python3 serve.py (port 8000), ou python3 serve.py 8080 ; puis ouvrir http://localhost:8000
# Sert le site comme GitHub Pages, mais fabrique index.json à chaque chargement de la page (genindex.py, rien n'est écrit sur le disque) :
# un cours, un PDF ou un programme ajouté ou modifié apparaît en rechargeant la page, sans rien relancer.
# Pour voir les versions des cours : pip install pypdf
# Suivi des réponses : /mes-stats renvoie (GET) ou complète (POST) le fichier mes-stats.json, à côté de ce script (jamais dans Git).
# Sur GitHub Pages, cette adresse n'existe pas : le site n'enregistre rien et tire les questions au hasard.
# Notions comprises : /mes-notions renvoie (GET) ou complète (POST) le fichier mes-notions.json, de la même façon (en ligne : notions en lecture seule).
import http.server, json, os, sys, threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))   # marche lancé depuis n'importe quel dossier
from genindex import construire_tout, avertissements

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
cache = {}   # versions déjà lues : seuls les PDF modifiés sont relus
STATS = "mes-stats.json"
SUIVIS = {"/mes-stats": ("mes-stats.json", "questions"), "/mes-notions": ("mes-notions.json", "notions")}   # adresse → (fichier local, clé des entrées)
verrou = threading.Lock()   # deux onglets ouverts : les écritures passent l'une après l'autre

def lire_stats(fichier=STATS, cle="questions"):
    try:
        with open(fichier, encoding="utf-8") as f:
            d = json.load(f)
    except FileNotFoundError:
        d = {}
    if not isinstance(d, dict) or not isinstance(d.get(cle), dict):
        d = {cle: {}}
    d["version"] = 1
    return d

class Site(http.server.SimpleHTTPRequestHandler):
    def envoyer(self, code, donnees):
        corps = json.dumps(donnees, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)

    def do_GET(self):
        chemin = self.path.split("?")[0]
        if chemin in SUIVIS:
            fichier, cle = SUIVIS[chemin]
            with verrou:
                try:
                    return self.envoyer(200, lire_stats(fichier, cle))
                except json.JSONDecodeError as e:   # fichier abîmé : on ne l'écrase pas, le site affiche l'erreur
                    return self.envoyer(500, {"erreur": fichier + " illisible (" + str(e) + ")"})
        if chemin != "/index.json":
            return super().do_GET()
        index = construire_tout(cache)
        for a in avertissements(index):
            print(a)
        corps = json.dumps(index, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)

    def do_POST(self):   # corps : { "id de question": { niveau, prochaine, vue, ratee, derniere, props }, … } ; remplace ces questions dans mes-stats.json (/mes-notions : { "id de notion": { ok, date } } dans mes-notions.json)
        chemin = self.path.split("?")[0]
        if chemin not in SUIVIS:
            return self.envoyer(404, {"erreur": "adresse inconnue"})
        fichier, cle = SUIVIS[chemin]
        try:
            maj = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
            if not isinstance(maj, dict) or not all(isinstance(v, dict) for v in maj.values()):
                raise ValueError("objet { id: suivi } attendu")
            with verrou:
                d = lire_stats(fichier, cle)
                d[cle].update(maj)
                with open(fichier + ".tmp", "w", encoding="utf-8") as f:   # écrit à côté puis remplace : jamais de fichier à moitié écrit
                    json.dump(d, f, ensure_ascii=False, indent=1, sort_keys=True)
                os.replace(fichier + ".tmp", fichier)
            self.envoyer(200, {"ok": True})
        except Exception as e:
            self.envoyer(400 if isinstance(e, ValueError) else 500, {"erreur": str(e)})

    def end_headers(self):   # pas de cache du navigateur : on voit toujours les fichiers tels qu'ils sont sur le disque
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):   # n'affiche que les erreurs (fichier introuvable…)
        if len(args) > 2 and str(args[2])[:1] in "45":
            super().log_message(*args)

if __name__ == "__main__":
    for a in avertissements(construire_tout(cache)):
        print(a)
    print(f"QuizzMed : http://localhost:{PORT}  (Ctrl+C pour arrêter)")
    try:
        http.server.ThreadingHTTPServer(("", PORT), Site).serve_forever()
    except KeyboardInterrupt:
        pass
