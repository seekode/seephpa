import { ArchEdge, ArchNode } from '../types';

export const ARCH_NODES: ArchNode[] = [
  {
    id: 'user',
    label: 'Utilisateur',
    subtitle: 'Interagit avec le site',
    badge: 'Humain',
    category: 'client',
    x: 145,
    y: 520,
    color: '#38bdf8', // sky-400
    analogy: 'La personne qui visite et utilise concrètement notre site au quotidien.',
    summary:
      "C'est un utilisateur qui interagit avec notre site web pour consulter du contenu ou effectuer des actions.",
    responsibilities: [
      'Charge une route de notre site web (peu importe l’action effectuée)',
    ],
    files: [],
  },
  {
    id: 'htaccess',
    label: '.htaccess',
    subtitle: 'Réécriture / Routage HTTP',
    badge: 'Apache',
    category: 'entry',
    x: 555,
    y: 520,
    color: '#fb923c', // orange-400
    analogy: 'Le réceptionniste à l’entrée du bâtiment qui oriente tous les visiteurs vers le guichet central.',
    summary:
      "Fichier de configuration du serveur Apache. Il intercepte toutes les URL propres (comme /users) pour les rediriger invisiblement vers un unique point d'entrée : router.php, tout en laissant passer les fichiers statiques (assets/).",
    responsibilities: [
      'Activer le moteur de réécriture Apache (RewriteEngine On)',
      'Laisser un accès direct aux images, CSS et JS du dossier assets/',
      'Rediriger toutes les autres URL vers router.php en conservant les paramètres ?id=... grâce au flag [L,QSA]',
    ],
    files: [
      {
        path: 'src/.htaccess',
        note: 'Configuration Apache à la racine du dossier src/',
      },
    ],
    codePreview: {
      filename: 'src/.htaccess',
      language: 'apache',
      code: `RewriteEngine On
# Laisse passer directement le CSS, les images et le JS
RewriteRule ^assets/ - [L]

# Envoie toutes les autres URL vers router.php
# QSA = Query String Append (conserve les ?id=3 dans $_GET)
RewriteRule ^(.*)$ router.php [L,QSA]`,
    },
  },
  {
    id: 'router',
    label: 'router.php',
    subtitle: 'Point d’entrée / Dispatch',
    badge: 'Entrée unique',
    category: 'entry',
    x: 975,
    y: 520,
    color: '#facc15', // yellow-400
    analogy: 'L’aiguilleur des trains : il lit la destination demandée et choisit la bonne voie (le bon Controller).',
    summary:
      "C'est le tout premier fichier PHP exécuté à chaque requête. Il importe d'abord la boîte à outils (Utils), puis analyse l'URL demandée pour inclure le Controller correspondant — ou la vue 404 si la route n'existe pas.",
    responsibilities: [
      'Importer utils/utils.php et utils/splAutoload.php dès le démarrage',
      'Lire l’URL demandée via $_SERVER[\'REDIRECT_URL\']',
      'Inclure controllers/<nom>Controller.php s’il existe, sinon afficher views/404.php',
    ],
    files: [
      {
        path: 'src/router.php',
        note: 'Point d’entrée unique de toutes les pages PHP',
      },
      {
        path: 'src/views/404.php',
        note: 'Page affichée quand aucun Controller ne correspond à l’URL',
      },
    ],
    codePreview: {
      filename: 'src/router.php',
      language: 'php',
      code: `<?php
require 'utils/utils.php';
require 'utils/splAutoload.php';

$path = $_SERVER['REDIRECT_URL'];

if ($path == '/') {
    require 'controllers/indexController.php';
} else {
    $path = explode('/', $path)[1];
    $controlleur = 'controllers/' . $path . 'Controller.php';

    if (file_exists($controlleur)) {
        require $controlleur;
    } else {
        require 'views/404.php';
    }
}`,
    },
  },
  {
    id: 'utils',
    label: 'Utils',
    subtitle: 'Helpers globaux & Autoload',
    badge: 'Global / Partout',
    category: 'helper',
    x: 975,
    y: 175,
    color: '#2dd4bf', // teal-400
    analogy: 'La ceinture à outils chargée dès le matin : disponible dans toutes les pièces du chantier sans la recharger.',
    summary:
      "Regroupe les fonctions utilitaires réutilisables (render, redirectTo) et le chargement automatique des classes (splAutoload). Comme ils sont importés dès router.php, ils sont accessibles partout dans l'application !",
    globalNote:
      'Importé une seule fois dans router.php → utilisable directement dans tous les Controllers, Models et Views.',
    responsibilities: [
      'render($path, $template, $data) : importe une View (views/) ou un Template (templates/) en lui passant ses variables',
      'redirectTo($path) : redirige proprement le navigateur vers une autre route',
      'splAutoload.php : charge automatiquement les classes du dossier Models/ dès qu’on écrit new Models\\User()',
    ],
    files: [
      {
        path: 'src/utils/utils.php',
        note: 'Contient les fonctions globales render() et redirectTo()',
      },
      {
        path: 'src/utils/splAutoload.php',
        note: 'Autoloader automatique des namespaces (ex: Models\\User → Models/User.php)',
      },
    ],
    codePreview: {
      filename: 'src/utils/utils.php & src/utils/splAutoload.php',
      language: 'php',
      code: `<?php
// src/utils/utils.php
function redirectTo($path)
{
    header('Location: ' . $path);
}

function render($path, $template = false, $data = [])
{
    extract($data); // Transforme ['usersList' => $list] en variable $usersList
    if ($template) {
        require "templates/$path.php";
    } else {
        require "views/$path.php";
    }
}

// src/utils/splAutoload.php
spl_autoload_register(function ($class) {
    $class = str_replace('\\\\', '/', $class);
    require "$class.php";
});`,
    },
  },
  {
    id: 'controller',
    label: 'Controller',
    subtitle: 'Orchestration métier',
    badge: 'Chef d’orchestre',
    category: 'mvc-control',
    x: 1395,
    y: 520,
    color: '#818cf8', // indigo-400
    analogy: 'Le chef de salle : il traite la commande, sollicite la cuisine (Model) et assemble la page finale en incluant la View.',
    summary:
      "Le Controller orchestre toute la logique de la page. Il traite les formulaires ($_POST / $_GET), sollicite le Model, gère les erreurs, puis intègre la View via render() (qui exécute require \"views/...\") afin de renvoyer la réponse HTTP au navigateur.",
    responsibilities: [
      'Récupérer les entrées utilisateur ($_POST, $_GET) et gérer la logique de la page',
      'Instancier le Model, appeler ses setters dans des blocs try/catch et ses méthodes SQL',
      'Inclure la View avec render(\'...\', false, $data) ou rediriger avec redirectTo()',
    ],
    files: [
      {
        path: 'src/controllers/indexController.php',
        note: 'Contrôleur de la page d’accueil / inscription dans training-skeleton',
      },
      {
        path: 'src/controllers/usersController.php',
        note: 'Exemple de contrôleur dédié à la route /users',
      },
    ],
    codePreview: {
      filename: 'src/controllers/indexController.php',
      language: 'php',
      code: `<?php

$error = [];

if (!empty($_POST)) {
    $user = new Models\\User();

    try {
        $user->setUsername($_POST['username']);
    } catch (\\Exception $e) {
        $error['username'] = $e->getMessage();
    }

    if (empty($error) && $user->register()) {
        redirectTo('/');
    }
}

// Intègre views/index.php dans le Controller via require
render('index', false, [
    'error' => $error,
]);`,
    },
  },
  {
    id: 'model',
    label: 'Model',
    subtitle: 'Entités, Setters & SQL',
    badge: 'Couche Données',
    category: 'mvc-data',
    x: 1395,
    y: 175,
    color: '#34d399', // emerald-400
    analogy: 'Le chef cuisinier : il vérifie la fraîcheur des ingrédients (setters) et prépare les données depuis la réserve (BDD).',
    summary:
      "Représente une table sous forme de classe PHP (qui hérite de Database). Il protège les données via des propriétés privées et des setters (validation, htmlspecialchars, hash), et exécute toutes les requêtes SQL préparées avec PDO.",
    responsibilities: [
      'Hériter de Models\\Database pour disposer de la connexion PDO ($this->db)',
      'Valider et nettoyer chaque donnée dans les setters (lever une Exception si invalide)',
      'Exécuter les requêtes SQL sécurisées (prepare, bindValue, execute, fetchAll)',
    ],
    files: [
      {
        path: 'src/Models/Database.php',
        note: 'Classe parente gérant l’ouverture et la fermeture de la connexion PDO MySQL',
      },
      {
        path: 'src/Models/User.php',
        note: 'Classe entité User avec propriétés privées, getters/setters et méthodes SQL',
      },
    ],
    codePreview: {
      filename: 'src/Models/User.php',
      language: 'php',
      code: `<?php
namespace Models;

use Exception;
use PDO;

class User extends Database
{
    private $id;
    private $username;
    private $email;

    public function setUsername($value)
    {
        if (empty($value)) throw new Exception('Username is required');
        $this->username = htmlspecialchars($value);
    }

    public function getAll()
    {
        $queryExecute = $this->db->prepare("SELECT id, username, email FROM users");
        $queryExecute->execute();
        return $queryExecute->fetchAll(PDO::FETCH_OBJ);
    }
}`,
    },
  },
  {
    id: 'bdd',
    label: 'BDD',
    subtitle: 'Base de données MySQL',
    badge: 'MySQL / PDO',
    category: 'mvc-data',
    x: 1815,
    y: 175,
    color: '#10b981', // emerald-500
    analogy: 'Le garde-manger organisé en étagères étiquetées (tables, colonnes, clés primaires).',
    summary:
      "Serveur MySQL (conteneur mysql-con dans Docker) qui stocke durablement les informations sous forme de tables relationnelles. Seul le Model a le droit de dialoguer avec la BDD via PDO.",
    responsibilities: [
      'Stocker durablement les lignes dans des tables typées (ex: table users)',
      'Garantir l’intégrité des données (clés primaires AUTO_INCREMENT, contraintes UNIQUE)',
      'Exécuter les ordres SQL (SELECT, INSERT, UPDATE, DELETE) envoyés par PDO',
    ],
    files: [
      {
        path: 'docker-compose.yml (service mysql)',
        note: 'Conteneur MySQL + phpMyAdmin accessible sur le port 8080',
      },
      {
        path: 'database/',
        note: 'Volume persistant contenant les tables SQL du projet',
      },
    ],
    codePreview: {
      filename: 'Structure SQL — Table users',
      language: 'sql',
      code: `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`,
    },
  },
  {
    id: 'views',
    label: 'Views',
    subtitle: 'Pages HTML / PHP',
    badge: 'src/views/',
    category: 'mvc-view',
    x: 1395,
    y: 865,
    color: '#f472b6', // pink-400
    analogy: 'Le contenu spécifique de la page qui intègre le gabarit commun (Template) avant d’être chargé par le Controller.',
    summary:
      "Contient le HTML propre à une page (accueil, liste, 404…). Dans training-skeleton, la View capture son contenu avec ob_start(), intègre le gabarit du dossier templates/ via render('default', true, ...), et l'ensemble est requis (require) par le Controller.",
    responsibilities: [
      'Préparer le HTML de la page avec les données transmises (aucune requête SQL ici !)',
      'Capturer son contenu avec ob_start() / ob_get_clean() et intégrer un Template (templates/default.php)',
      'Être incluse dans le Controller lorsque celui-ci appelle render($path, false, $data)',
    ],
    files: [
      {
        path: 'src/views/index.php',
        note: 'Vue de la page d’accueil requise par indexController.php',
      },
      {
        path: 'src/views/404.php',
        note: 'Vue d’erreur 404',
      },
    ],
    codePreview: {
      filename: 'src/views/index.php',
      language: 'html-php',
      code: `<?php ob_start() ?>

<h1>Accueil</h1>

<input id="user" type="text" name="username">
<small id="userError"><?= $error['username'] ?? '' ?></small>

<?php
// Intègre le gabarit src/templates/default.php dans cette View
render('default', true, [
    'title' => 'Accueil',
    'css' => 'index',
    'content' => ob_get_clean(),
]);
?>`,
    },
  },
  {
    id: 'templates',
    label: 'Template',
    subtitle: 'Gabarits réutilisables',
    badge: 'src/templates/',
    category: 'mvc-view',
    x: 1815,
    y: 865,
    color: '#c084fc', // purple-400
    analogy: 'Le cadre commun (<!DOCTYPE html>, <head>, CSS, menu) réutilisé et intégré dans chaque View.',
    summary:
      "Situés dans le dossier src/templates/ (comme default.php), les templates évitent de réécrire toute la structure HTML (<!DOCTYPE>, <head>, feuilles CSS, header/footer) dans chaque page : ils sont directement intégrés dans les Views via render('default', true, ...).",
    responsibilities: [
      'Centraliser dans src/templates/ la structure HTML globale et les éléments partagés',
      'Injecter dynamiquement le titre ($title), le fichier CSS ($css) et le contenu de la vue ($content)',
      'Être intégré dans les Views grâce à render($path, true, $data) → require "templates/$path.php"',
    ],
    files: [
      {
        path: 'src/templates/default.php',
        note: 'Gabarit HTML principal (<head>, CSS dynamique et <main><?= $content ?></main>)',
      },
    ],
    codePreview: {
      filename: 'src/templates/default.php',
      language: 'html-php',
      code: `<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="assets/css/style.css">
    <?php if (!empty($css)) { ?>
        <link rel="stylesheet" href="assets/css/<?= $css ?>.css">
    <?php } ?>
    <title>Document<?= isset($title) ? ' - ' . $title : '' ?></title>
</head>

<body>
    <main>
        <?= $content ?>
    </main>
</body>

</html>`,
    },
  },
];

export const ARCH_EDGES: ArchEdge[] = [
  {
    id: 'user-to-htaccess',
    from: 'user',
    to: 'htaccess',
    label: 'Requête HTTP',
    shortDetail: 'Le navigateur envoie une URL (GET /users) ou un formulaire (POST) au serveur Apache.',
  },
  {
    id: 'htaccess-to-router',
    from: 'htaccess',
    to: 'router',
    label: 'RewriteRule [L,QSA]',
    shortDetail: '.htaccess redirige toutes les routes (hors assets/) vers router.php en gardant $_GET.',
  },
  {
    id: 'utils-to-router',
    from: 'utils',
    to: 'router',
    label: 'require (global)',
    shortDetail: 'router.php importe utils.php & splAutoload.php : ils deviennent accessibles partout !',
  },
  {
    id: 'utils-global-controller',
    from: 'utils',
    to: 'controller',
    dashed: true,
    label: 'Accès global (render, autoload)',
    shortDetail: 'render(), redirectTo() et l’autoload des Models sont disponibles dans toute l’application.',
  },
  {
    id: 'router-to-controller',
    from: 'router',
    to: 'controller',
    label: 'require controller',
    shortDetail: 'router.php inclut le fichier controllers/<nom>Controller.php correspondant à la route.',
  },
  {
    id: 'controller-model',
    from: 'controller',
    to: 'model',
    bidirectional: true,
    label: 'Setters ↔ Données',
    shortDetail: 'Le Controller instancie le Model, appelle ses méthodes et récupère les résultats.',
  },
  {
    id: 'model-bdd',
    from: 'model',
    to: 'bdd',
    bidirectional: true,
    label: 'PDO SQL ↔ Résultats',
    shortDetail: 'Le Model exécute les requêtes préparées PDO sur MySQL et reçoit les données.',
  },
  {
    id: 'views-to-controller',
    from: 'views',
    to: 'controller',
    label: 'require "views/..." (render)',
    shortDetail: 'Le Controller appelle render() qui importe (require) la View dans le Controller.',
  },
  {
    id: 'templates-to-views',
    from: 'templates',
    to: 'views',
    label: 'require "templates/..."',
    shortDetail: 'Le gabarit du dossier templates/ (ex: default.php) est intégré dans la View.',
  },
  {
    id: 'controller-to-user',
    from: 'controller',
    to: 'user',
    isReturnHttp: true,
    label: 'Réponse HTTP (HTML final / Redirection)',
    shortDetail: 'Le HTML assemblé (ou une redirection HTTP) est renvoyé au navigateur de l’utilisateur.',
  },
];
