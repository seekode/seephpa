import { CrudScenario } from '../types';

export const CRUD_SCENARIOS: CrudScenario[] = [
  {
    id: 'READ',
    label: 'READ',
    frenchLabel: 'Lire un élément',
    httpVerb: 'GET /book?id=5',
    sqlKeyword: 'SELECT … WHERE id = :id',
    accentColor: '#38bdf8', // sky-400
    description:
      'Récupérer un livre précis grâce à son identifiant ($this->id), valider avec le setter en try/catch et l’afficher.',
    steps: [
      {
        stepNumber: 1,
        title: 'Création de la classe dans le Model',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "On crée le fichier src/Models/Book.php dans le namespace Models. La classe hérite de Database (extends Database), ce qui lui donne immédiatement accès à la connexion PDO via $this->db.",
        keyTakeaway:
          '1 table SQL (books) = 1 classe dans src/Models/ (Book) qui fait extends Database.',
        codeExample: {
          filename: 'src/Models/Book.php',
          language: 'php',
          highlightLines: [8, 9, 10],
          code: `<?php

namespace Models;

use Exception;
use PDO;

class Book extends Database
{
}`,
        },
      },
      {
        stepNumber: 2,
        title: 'Ajout de la propriété id, du getter et du setter',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "Pour savoir quel livre récupérer, notre classe a besoin de la propriété private $id. On ajoute getId() pour la lire et setId($value) pour vérifier que l'identifiant est bien présent et numérique valide — sinon le setter lance une Exception !",
        keyTakeaway:
          'setId($value) protège $this->id et lève une Exception dès que la valeur reçue est invalide.',
        codeExample: {
          filename: 'src/Models/Book.php',
          language: 'php',
          highlightLines: [10, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24],
          code: `<?php

namespace Models;

use Exception;
use PDO;

class Book extends Database
{
    private $id;

    public function getId()
    {
        return $this->id;
    }

    public function setId($value)
    {
        if (empty($value)) throw new Exception("L'identifiant est requis");
        if (!is_numeric($value) || $value <= 0) {
            throw new Exception('Identifiant de livre invalide');
        }
        $this->id = (int) $value;
    }
}`,
        },
      },
      {
        stepNumber: 3,
        title: 'Ajout de la fonction get() utilisant $this->id',
        focusNode: 'model',
        involvedNodes: ['model', 'bdd'],
        activeEdges: ['model-bdd'],
        edgeDirection: 'both',
        explanation:
          "On ajoute la méthode get() dans la classe Book. Elle prépare une requête SELECT ... WHERE id = :id, associe le marqueur :id à $this->id avec bindValue(..., PDO::PARAM_INT), exécute la requête et retourne le livre sous forme d'objet avec fetch(PDO::FETCH_OBJ).",
        keyTakeaway:
          'prepare() + bindValue(\':id\', $this->id, PDO::PARAM_INT) + fetch(PDO::FETCH_OBJ) récupère le bon livre.',
        codeExample: {
          filename: 'src/Models/Book.php',
          language: 'php',
          highlightLines: [7, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19],
          code: `class Book extends Database
{
    private $id;

    // ... getId() et setId($value) ...

    public function get()
    {
        $queryExecute = $this->db->prepare(
            "SELECT \`id\`, \`title\`, \`author\`, \`summary\` 
             FROM \`books\` 
             WHERE \`id\` = :id"
        );

        $queryExecute->bindValue(':id', $this->id, PDO::PARAM_INT);
        $queryExecute->execute();

        return $queryExecute->fetch(PDO::FETCH_OBJ);
    }
}`,
        },
      },
      {
        stepNumber: 4,
        title: 'Création du Controller et instanciation du Model',
        focusNode: 'controller',
        involvedNodes: ['user', 'htaccess', 'router', 'utils', 'controller'],
        activeEdges: ['user-to-htaccess', 'htaccess-to-router', 'router-to-controller', 'utils-global-controller'],
        explanation:
          "L'utilisateur charge la route /book?id=5 (le flag [L,QSA] de .htaccess conserve $_GET['id']). router.php inclut src/controllers/bookController.php : on y prépare $error = [], $bookData = null, et on instancie new Models\\Book() (chargé par splAutoload.php).",
        keyTakeaway:
          'Le Controller prépare le tableau $error et instancie le Model.',
        codeExample: {
          filename: 'src/controllers/bookController.php',
          language: 'php',
          highlightLines: [3, 4, 7],
          code: `<?php

$error = [];
$bookData = null;

// Chargé automatiquement grâce à utils/splAutoload.php
$book = new Models\\Book();`,
        },
      },
      {
        stepNumber: 5,
        title: 'Passage de l’ID au setter dans un bloc try / catch',
        focusNode: 'controller',
        involvedNodes: ['controller', 'model'],
        activeEdges: ['controller-model'],
        edgeDirection: 'forward',
        explanation:
          "Dans le Controller, on transmet $_GET['id'] au setter $book->setId(...) à l'intérieur d'un bloc try / catch. Si l'ID est absent ou invalide dans l'URL (ex: ?id=abc), setId() lance une Exception et le catch enregistre le message dans $error['id'] sans faire planter la page !",
        keyTakeaway:
          'Toujours entourer l’appel d’un setter par try / catch dans le Controller pour capturer les erreurs.',
        codeExample: {
          filename: 'src/controllers/bookController.php',
          language: 'php',
          highlightLines: [7, 8, 9, 10, 11],
          code: `<?php

$error = [];
$bookData = null;
$book = new Models\\Book();

try {
    $book->setId($_GET['id'] ?? null);
} catch (\\Exception $e) {
    $error['id'] = $e->getMessage();
}`,
        },
      },
      {
        stepNumber: 6,
        title: 'Appel de $book->get() et envoi à la View via render()',
        focusNode: 'controller',
        involvedNodes: ['controller', 'model', 'bdd', 'views', 'utils'],
        activeEdges: ['controller-model', 'model-bdd', 'views-to-controller', 'utils-global-controller'],
        edgeDirection: 'both',
        explanation:
          "Si le tableau $error est vide (l'ID est donc valide !), on appelle $bookData = $book->get() pour récupérer le livre en BDD. Puis on appelle render('book', false, [...]) afin d'inclure src/views/book.php en lui passant $bookData et $error.",
        keyTakeaway:
          'On n’appelle $book->get() que si empty($error), puis render() charge la View avec les données.',
        codeExample: {
          filename: 'src/controllers/bookController.php',
          language: 'php',
          highlightLines: [13, 14, 15, 17, 18, 19, 20],
          code: `<?php

$error = [];
$bookData = null;
$book = new Models\\Book();

try {
    $book->setId($_GET['id'] ?? null);
} catch (\\Exception $e) {
    $error['id'] = $e->getMessage();
}

if (empty($error)) {
    $bookData = $book->get();
}

render('book', false, [
    'bookData' => $bookData,
    'error' => $error,
]);`,
        },
      },
      {
        stepNumber: 7,
        title: 'Préparation de la View avec son Template',
        focusNode: 'views',
        involvedNodes: ['templates', 'views', 'controller'],
        activeEdges: ['templates-to-views', 'views-to-controller'],
        explanation:
          "On crée src/views/book.php. On démarre la capture du contenu avec ob_start() et on termine par render('default', true, [...]) avec ob_get_clean() pour intégrer la page dans le gabarit src/templates/default.php.",
        keyTakeaway:
          'ob_start() + ob_get_clean() intègrent le gabarit templates/default.php dans la View.',
        codeExample: {
          filename: 'src/views/book.php',
          language: 'html-php',
          highlightLines: [1, 5, 6, 7, 8, 9, 10, 11],
          code: `<?php ob_start() ?>

<h1>Détail du livre</h1>

<?php
render('default', true, [
    'title' => 'Détail du livre',
    'css' => 'book',
    'content' => ob_get_clean(),
]);
?>`,
        },
      },
      {
        stepNumber: 8,
        title: 'Affichage du livre (ou de l’erreur) dans la View',
        focusNode: 'views',
        involvedNodes: ['templates', 'views', 'controller', 'user'],
        activeEdges: ['templates-to-views', 'views-to-controller', 'controller-to-user'],
        explanation:
          "Dans la View, on vérifie d'abord s'il y a une erreur dans $error['id'], sinon on affiche les propriétés de l'objet $bookData (<?= $bookData->title ?>, <?= $bookData->author ?>…). La page finale est renvoyée à l'utilisateur !",
        keyTakeaway:
          'La View gère proprement les 3 cas : erreur de saisie ($error), livre trouvé ($bookData), ou livre introuvable.',
        codeExample: {
          filename: 'src/views/book.php',
          language: 'html-php',
          highlightLines: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
          code: `<?php ob_start() ?>

<?php if (!empty($error['id'])) { ?>
    <p class="error"><?= $error['id'] ?></p>
<?php } elseif ($bookData) { ?>
    <article>
        <h1><?= $bookData->title ?></h1>
        <p>Auteur : <?= $bookData->author ?></p>
        <p><?= $bookData->summary ?></p>
    </article>
<?php } else { ?>
    <p>Aucun livre trouvé pour cet identifiant.</p>
<?php } ?>

<?php
render('default', true, [
    'title' => $bookData ? $bookData->title : 'Livre introuvable',
    'css' => 'book',
    'content' => ob_get_clean(),
]);
?>`,
        },
      },
    ],
  },
  {
    id: 'CREATE',
    label: 'CREATE',
    frenchLabel: 'Créer / Insérer',
    httpVerb: 'POST /register',
    sqlKeyword: 'INSERT INTO',
    accentColor: '#34d399', // emerald-400
    description:
      'Construire pas à pas l’insertion d’un nouvel enregistrement depuis un formulaire HTML jusqu’à MySQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Création de la classe dans le Model',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "Comme pour toute nouvelle table, on s'assure d'avoir notre classe dans src/Models/User.php qui hérite de Database afin de disposer de la connexion PDO $this->db.",
        keyTakeaway:
          'Point de départ côté données : class User extends Database.',
        codeExample: {
          filename: 'src/Models/User.php',
          language: 'php',
          highlightLines: [8, 9, 10],
          code: `<?php

namespace Models;

use Exception;
use PDO;

class User extends Database
{
}`,
        },
      },
      {
        stepNumber: 2,
        title: 'Ajout des propriétés, getters et setters avec validation',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "On déclare les colonnes à insérer en private ($username, $email, $password) et leurs setters. Chaque setter vérifie la saisie (champ vide, format email…) : en cas de problème il lance une Exception, sinon il nettoie ou hashe la valeur.",
        keyTakeaway:
          'Les setters du Model protègent la BDD : validation + htmlspecialchars() / password_hash().',
        codeExample: {
          filename: 'src/Models/User.php',
          language: 'php',
          highlightLines: [3, 4, 5, 12, 13, 14, 15, 16, 17],
          code: `class User extends Database
{
    private $username;
    private $email;
    private $password;

    public function getUsername()
    {
        return $this->username;
    }

    public function setUsername($value)
    {
        if (empty($value)) throw new Exception('Le pseudo est requis');
        $this->username = htmlspecialchars($value);
    }
    // Même logique pour setEmail() et setPassword()...
}`,
        },
      },
      {
        stepNumber: 3,
        title: 'Ajout de la fonction d’insertion SQL dans le Model',
        focusNode: 'model',
        involvedNodes: ['model', 'bdd'],
        activeEdges: ['model-bdd'],
        edgeDirection: 'forward',
        explanation:
          "On ajoute la méthode register() dans la classe User. Elle prépare une requête INSERT INTO avec des marqueurs nommés (:username, :email, :password), associe chaque propriété avec bindValue(), puis exécute l'insertion.",
        keyTakeaway:
          'Toujours prepare() + bindValue() pour insérer des données saisies sans risque d’injection SQL.',
        codeExample: {
          filename: 'src/Models/User.php (méthode register)',
          language: 'php',
          highlightLines: [3, 4, 5, 6, 8, 9, 10, 12],
          code: `    public function register()
    {
        $queryExecute = $this->db->prepare(
            "INSERT INTO \`users\`(\`username\`, \`email\`, \`password\`) 
             VALUES (:username, :email, :password)"
        );

        $queryExecute->bindValue(':username', $this->username, PDO::PARAM_STR);
        $queryExecute->bindValue(':email', $this->email, PDO::PARAM_STR);
        $queryExecute->bindValue(':password', $this->password, PDO::PARAM_STR);

        return $queryExecute->execute();
    }`,
        },
      },
      {
        stepNumber: 4,
        title: 'Création du formulaire HTML dans la View',
        focusNode: 'views',
        involvedNodes: ['templates', 'views'],
        activeEdges: ['templates-to-views'],
        explanation:
          "Dans la View (ex: src/views/index.php), on écrit un formulaire en method=\"POST\". Les attributs name=\"...\" des champs <input> détermineront les clés reçues dans $_POST côté Controller.",
        keyTakeaway:
          'method="POST" + attributs name="..." sur chaque <input> pour envoyer les données.',
        codeExample: {
          filename: 'src/views/index.php',
          language: 'html-php',
          highlightLines: [3, 4, 5, 6, 7, 8],
          code: `<?php ob_start() ?>

<form action="/" method="POST">
    <input type="text" name="username" placeholder="Pseudo">
    <input type="email" name="email" placeholder="Email">
    <input type="password" name="password" placeholder="Mot de passe">
    <button type="submit">Créer le compte</button>
</form>

<?php
render('default', true, [
    'title' => 'Inscription',
    'content' => ob_get_clean(),
]);
?>`,
        },
      },
      {
        stepNumber: 5,
        title: 'Détection de $_POST et hydratation try / catch dans le Controller',
        focusNode: 'controller',
        involvedNodes: ['user', 'htaccess', 'router', 'controller', 'model'],
        activeEdges: ['user-to-htaccess', 'htaccess-to-router', 'router-to-controller', 'controller-model'],
        edgeDirection: 'forward',
        explanation:
          "Quand l'utilisateur valide le formulaire, le Controller vérifie if (!empty($_POST)), instancie new Models\\User(), et appelle chaque setter dans un bloc try / catch pour ranger les éventuels messages d'erreur dans $error.",
        keyTakeaway:
          'Un bloc try / catch par setter permet d’attraper proprement les erreurs champ par champ.',
        codeExample: {
          filename: 'src/controllers/indexController.php',
          language: 'php',
          highlightLines: [3, 5, 6, 8, 9, 10, 11, 12],
          code: `<?php

$error = [];

if (!empty($_POST)) {
    $user = new Models\\User();

    try {
        $user->setUsername($_POST['username']);
    } catch (\\Exception $e) {
        $error['username'] = $e->getMessage();
    }
    // Idem pour setEmail() et setPassword()...
}`,
        },
      },
      {
        stepNumber: 6,
        title: 'Appel de register() et redirection ou retour d’erreurs',
        focusNode: 'controller',
        involvedNodes: ['controller', 'model', 'bdd', 'views', 'user'],
        activeEdges: ['controller-model', 'model-bdd', 'views-to-controller', 'controller-to-user'],
        edgeDirection: 'both',
        explanation:
          "Si le tableau $error est toujours vide, on déclenche $user->register() pour enregistrer en BDD puis on redirige avec redirectTo('/'). S'il y a des erreurs, render() inclut la View en lui passant $error pour les afficher à l'utilisateur.",
        keyTakeaway:
          'Aucune erreur → register() + redirectTo(). Erreur de saisie → render() avec $error.',
        codeExample: {
          filename: 'src/controllers/indexController.php (complet)',
          language: 'php',
          highlightLines: [15, 16, 17, 18, 19, 20, 21, 22, 25, 26, 27],
          code: `<?php

$error = [];

if (!empty($_POST)) {
    $user = new Models\\User();

    try {
        $user->setUsername($_POST['username']);
    } catch (\\Exception $e) {
        $error['username'] = $e->getMessage();
    }
    // Idem pour setEmail() et setPassword()...

    if (empty($error)) {
        if ($user->register()) {
            redirectTo('/');
            exit;
        } else {
            $error['global'] = "Échec de l'enregistrement";
        }
    }
}

render('index', false, [
    'error' => $error,
]);`,
        },
      },
    ],
  },
  {
    id: 'UPDATE',
    label: 'UPDATE',
    frenchLabel: 'Modifier / Éditer',
    httpVerb: 'GET + POST /editUser?id=3',
    sqlKeyword: 'UPDATE … WHERE',
    accentColor: '#fbbf24', // amber-400
    description:
      'Construire pas à pas la récupération d’un élément par son ID puis la sauvegarde de ses modifications.',
    steps: [
      {
        stepNumber: 1,
        title: 'Vérification des propriétés, getters et setters dans le Model',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "Dans src/Models/User.php, pour pouvoir modifier une ligne précise, il nous faut impérativement la propriété private $id (avec setId) ainsi que les propriétés des champs modifiables ($username, $email et leurs setters).",
        keyTakeaway:
          'Pour un UPDATE, le Model a besoin de $id (cible) ET des propriétés à modifier.',
        codeExample: {
          filename: 'src/Models/User.php',
          language: 'php',
          highlightLines: [3, 4, 5, 7, 8, 9, 10, 11],
          code: `class User extends Database
{
    private $id;
    private $username;
    private $email;

    public function setId($value)
    {
        if (empty($value)) throw new Exception('ID invalide');
        $this->id = (int) $value;
    }
    // + setUsername($value), setEmail($value)...
}`,
        },
      },
      {
        stepNumber: 2,
        title: 'Ajout de getById() dans le Model pour lire la ligne existante',
        focusNode: 'model',
        involvedNodes: ['model', 'bdd'],
        activeEdges: ['model-bdd'],
        edgeDirection: 'both',
        explanation:
          "Avant de modifier un élément, il faut afficher ses valeurs actuelles dans le formulaire ! On ajoute donc getById() dans le Model avec un SELECT ... WHERE id = :id et fetch(PDO::FETCH_OBJ) (une seule ligne).",
        keyTakeaway:
          'fetch() (et non fetchAll) récupère un seul objet correspondant à WHERE id = :id.',
        codeExample: {
          filename: 'src/Models/User.php (méthode getById)',
          language: 'php',
          highlightLines: [3, 4, 5, 7, 8, 10],
          code: `    public function getById()
    {
        $queryExecute = $this->db->prepare(
            "SELECT \`id\`, \`username\`, \`email\` FROM \`users\` WHERE \`id\` = :id"
        );

        $queryExecute->bindValue(':id', $this->id, PDO::PARAM_INT);
        $queryExecute->execute();

        return $queryExecute->fetch(PDO::FETCH_OBJ);
    }`,
        },
      },
      {
        stepNumber: 3,
        title: 'Ajout de la fonction update() dans le Model',
        focusNode: 'model',
        involvedNodes: ['model', 'bdd'],
        activeEdges: ['model-bdd'],
        edgeDirection: 'forward',
        explanation:
          "On ajoute maintenant la méthode update() dans le Model. Elle prépare la requête SQL UPDATE ... SET ... WHERE id = :id en reliant chaque marqueur avec bindValue(). Attention à ne jamais oublier le WHERE id = :id !",
        keyTakeaway:
          'Toujours terminer une requête UPDATE par WHERE id = :id pour ne modifier que la ligne voulue.',
        codeExample: {
          filename: 'src/Models/User.php (méthode update)',
          language: 'php',
          highlightLines: [3, 4, 5, 6, 8, 9, 10, 12],
          code: `    public function update()
    {
        $queryExecute = $this->db->prepare(
            "UPDATE \`users\` 
             SET \`username\` = :username, \`email\` = :email 
             WHERE \`id\` = :id"
        );

        $queryExecute->bindValue(':username', $this->username, PDO::PARAM_STR);
        $queryExecute->bindValue(':email', $this->email, PDO::PARAM_STR);
        $queryExecute->bindValue(':id', $this->id, PDO::PARAM_INT);

        return $queryExecute->execute();
    }`,
        },
      },
      {
        stepNumber: 4,
        title: 'Chargement de l’élément existant dans le Controller',
        focusNode: 'controller',
        involvedNodes: ['user', 'htaccess', 'router', 'controller', 'model'],
        activeEdges: ['htaccess-to-router', 'router-to-controller', 'controller-model'],
        edgeDirection: 'both',
        explanation:
          "L'utilisateur charge la route /editUser?id=3. Grâce au flag [L,QSA] de .htaccess, $_GET['id'] est conservé. Le Controller transmet cet ID à $user->setId(), récupère $currentUser = $user->getById(), et l'envoie à la View via render().",
        keyTakeaway:
          'On récupère $_GET[\'id\'] pour charger $currentUser et l’envoyer à la View.',
        codeExample: {
          filename: 'src/controllers/editUserController.php',
          language: 'php',
          highlightLines: [4, 5, 7, 9, 10, 11],
          code: `<?php

$error = [];
$user = new Models\\User();
$user->setId($_GET['id'] ?? 0);

$currentUser = $user->getById();

render('editUser', false, [
    'currentUser' => $currentUser,
    'error' => $error,
]);`,
        },
      },
      {
        stepNumber: 5,
        title: 'Pré-remplissage du formulaire dans la View',
        focusNode: 'views',
        involvedNodes: ['templates', 'views', 'controller'],
        activeEdges: ['templates-to-views', 'views-to-controller'],
        explanation:
          "Dans src/views/editUser.php, on place les données de $currentUser dans l'attribut value=\"...\" de chaque <input>. Ainsi l'utilisateur voit ses informations actuelles et peut simplement corriger ce qu'il souhaite.",
        keyTakeaway:
          'value="<?= $currentUser->username ?>" pré-remplit chaque champ du formulaire.',
        codeExample: {
          filename: 'src/views/editUser.php',
          language: 'html-php',
          highlightLines: [5, 6, 7],
          code: `<?php ob_start() ?>

<h1>Modifier le profil</h1>

<form action="/editUser?id=<?= $currentUser->id ?>" method="POST">
    <input type="text" name="username" value="<?= $currentUser->username ?>">
    <input type="email" name="email" value="<?= $currentUser->email ?>">
    <button type="submit">Enregistrer</button>
</form>

<?php
render('default', true, [
    'title' => 'Modifier',
    'content' => ob_get_clean(),
]);
?>`,
        },
      },
      {
        stepNumber: 6,
        title: 'Traitement du $_POST et appel de update() dans le Controller',
        focusNode: 'controller',
        involvedNodes: ['controller', 'model', 'bdd', 'user'],
        activeEdges: ['controller-model', 'model-bdd', 'controller-to-user'],
        edgeDirection: 'both',
        explanation:
          "On complète le Controller : lorsque le formulaire modifié est soumis (!empty($_POST)), on passe les nouvelles valeurs aux setters dans des try / catch, puis si $error est vide on appelle $user->update() avant de rediriger avec redirectTo('/users') !",
        keyTakeaway:
          'Validation par setters → $user->update() → redirectTo(\'/users\').',
        codeExample: {
          filename: 'src/controllers/editUserController.php (complet)',
          language: 'php',
          highlightLines: [6, 7, 8, 9, 10, 11, 14, 15, 16, 17],
          code: `<?php
$error = [];
$user = new Models\\User();
$user->setId($_GET['id'] ?? 0);

if (!empty($_POST)) {
    try {
        $user->setUsername($_POST['username']);
        $user->setEmail($_POST['email']);
    } catch (\\Exception $e) {
        $error['global'] = $e->getMessage();
    }

    if (empty($error) && $user->update()) {
        redirectTo('/users');
        exit;
    }
}

$currentUser = $user->getById();
render('editUser', false, ['currentUser' => $currentUser, 'error' => $error]);`,
        },
      },
    ],
  },
  {
    id: 'DELETE',
    label: 'DELETE',
    frenchLabel: 'Supprimer',
    httpVerb: 'POST /deleteUser',
    sqlKeyword: 'DELETE FROM … WHERE',
    accentColor: '#f87171', // red-400
    description:
      'Construire pas à pas la suppression sécurisée d’un élément à partir de son identifiant.',
    steps: [
      {
        stepNumber: 1,
        title: 'Propriété id, getter et setter dans la classe Model',
        focusNode: 'model',
        involvedNodes: ['model'],
        activeEdges: [],
        explanation:
          "Pour supprimer une ligne en base de données, notre classe Model n'a besoin que d'une seule information : l'identifiant $id de la ligne à supprimer, sécurisé en nombre entier via setId().",
        keyTakeaway:
          'Seul l’identifiant $id (validé par setId) est nécessaire pour cibler la suppression.',
        codeExample: {
          filename: 'src/Models/User.php',
          language: 'php',
          highlightLines: [3, 5, 6, 7, 8, 9],
          code: `class User extends Database
{
    private $id;

    public function setId($value)
    {
        if (empty($value)) throw new Exception('ID obligatoire');
        $this->id = (int) $value;
    }
}`,
        },
      },
      {
        stepNumber: 2,
        title: 'Ajout de la fonction delete() dans le Model',
        focusNode: 'model',
        involvedNodes: ['model', 'bdd'],
        activeEdges: ['model-bdd'],
        edgeDirection: 'both',
        explanation:
          "On ajoute la méthode delete() dans la classe User. Elle prépare la requête SQL DELETE FROM users WHERE id = :id et lie $this->id avec PDO::PARAM_INT pour supprimer uniquement cette entrée.",
        keyTakeaway:
          'DELETE FROM ... WHERE id = :id + PDO::PARAM_INT supprime la ligne ciblée en toute sécurité.',
        codeExample: {
          filename: 'src/Models/User.php (méthode delete)',
          language: 'php',
          highlightLines: [3, 4, 5, 7, 9],
          code: `    public function delete()
    {
        $queryExecute = $this->db->prepare(
            "DELETE FROM \`users\` WHERE \`id\` = :id"
        );

        $queryExecute->bindValue(':id', $this->id, PDO::PARAM_INT);

        return $queryExecute->execute();
    }`,
        },
      },
      {
        stepNumber: 3,
        title: 'Ajout du bouton Supprimer (formulaire caché) dans la View',
        focusNode: 'views',
        involvedNodes: ['views', 'templates'],
        activeEdges: ['templates-to-views'],
        explanation:
          "Dans la View qui liste les éléments (src/views/users.php), on ajoute un mini-formulaire POST vers /deleteUser contenant un <input type=\"hidden\" name=\"id\"> avec l'ID de l'élément.",
        keyTakeaway:
          'Un formulaire POST avec <input type="hidden" name="id"> transmet l’ID à supprimer proprement.',
        codeExample: {
          filename: 'src/views/users.php (extrait de la boucle)',
          language: 'html-php',
          highlightLines: [5, 6, 7, 8],
          code: `<?php foreach ($usersList as $item) { ?>
    <article>
        <h2><?= $item->username ?></h2>

        <form action="/deleteUser" method="POST">
            <input type="hidden" name="id" value="<?= $item->id ?>">
            <button type="submit">Supprimer</button>
        </form>
    </article>
<?php } ?>`,
        },
      },
      {
        stepNumber: 4,
        title: 'Création du Controller et réception de $_POST[\'id\']',
        focusNode: 'controller',
        involvedNodes: ['user', 'htaccess', 'router', 'controller', 'model'],
        activeEdges: ['user-to-htaccess', 'htaccess-to-router', 'router-to-controller', 'controller-model'],
        edgeDirection: 'forward',
        explanation:
          "Quand l'utilisateur clique sur « Supprimer », router.php charge src/controllers/deleteUserController.php. On vérifie que $_POST['id'] est présent, on instancie Models\\User, et on appelle setId() puis delete().",
        keyTakeaway:
          'Le Controller vérifie $_POST[\'id\'], hydrate $user->setId() et déclenche $user->delete().',
        codeExample: {
          filename: 'src/controllers/deleteUserController.php',
          language: 'php',
          highlightLines: [3, 4, 6, 7, 8],
          code: `<?php

if (!empty($_POST['id'])) {
    $user = new Models\\User();

    try {
        $user->setId($_POST['id']);
        $user->delete();
    } catch (\\Exception $e) {
        // ID manquant ou invalide
    }
}`,
        },
      },
      {
        stepNumber: 5,
        title: 'Redirection vers la liste mise à jour avec redirectTo()',
        focusNode: 'controller',
        involvedNodes: ['controller', 'utils', 'views', 'user'],
        activeEdges: ['utils-global-controller', 'views-to-controller', 'controller-to-user'],
        explanation:
          "Une page de suppression n'a pas de View dédiée : une fois $user->delete() exécuté, le Controller appelle redirectTo('/users') (depuis utils/utils.php) pour renvoyer aussitôt l'utilisateur sur la liste actualisée !",
        keyTakeaway:
          'Après un DELETE, redirectTo(\'/users\') recharge la liste fraîche sans l’élément supprimé.',
        codeExample: {
          filename: 'src/controllers/deleteUserController.php (complet)',
          language: 'php',
          highlightLines: [14, 15],
          code: `<?php

if (!empty($_POST['id'])) {
    $user = new Models\\User();

    try {
        $user->setId($_POST['id']);
        $user->delete();
    } catch (\\Exception $e) {
        // ID manquant ou invalide
    }
}

redirectTo('/users');
exit;`,
        },
      },
    ],
  },
];
