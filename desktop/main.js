// Enveloppe Windows : charge les fichiers de l'application depuis ./app, sans réseau.
const { app, BrowserWindow, Menu, protocol, net, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// Schéma dédié : fetch() des fichiers data/*.json et stockage local fonctionnent comme sur le web.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

const RACINE = path.join(__dirname, 'app');
let fenetre;

function ouvre(page) { fenetre.loadURL('app://local/' + page); }

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Applications', submenu: [
      { label: 'Étude HTA/BT', click: () => ouvre('index.html') },
      { label: 'Bureau de contrôle', click: () => ouvre('controle-atex.html') },
      { type: 'separator' }, { role: 'quit', label: 'Quitter' }] },
    { label: 'Navigation', submenu: [
      { label: 'Page précédente', accelerator: 'Alt+Left', click: () => fenetre.webContents.navigationHistory.canGoBack() && fenetre.webContents.navigationHistory.goBack() },
      { role: 'reload', label: 'Actualiser' }, { role: 'togglefullscreen', label: 'Plein écran' }] },
    { label: 'Affichage', submenu: [{ role: 'zoomIn', label: 'Agrandir' }, { role: 'zoomOut', label: 'Réduire' }, { role: 'resetZoom', label: 'Taille normale' }] }
  ]));
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const chemin = path.normalize(path.join(RACINE, decodeURIComponent(new URL(req.url).pathname)));
    if (!chemin.startsWith(RACINE)) return new Response('Refusé', { status: 403 });
    return net.fetch(pathToFileURL(chemin).toString());
  });
  fenetre = new BrowserWindow({ width: 1280, height: 860, backgroundColor: '#ffffff', title: 'ArcSafe', icon: path.join(RACINE, 'icone-512.png') });
  // Les liens externes s'ouvrent dans le navigateur, jamais dans l'application.
  fenetre.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  menu();
  ouvre('index.html');
});
app.on('window-all-closed', () => app.quit());
