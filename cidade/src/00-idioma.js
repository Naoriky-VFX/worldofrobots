// (Mundo dos Robôs · Claudinho) Idioma da cidade: pt-BR (original), en, es e fr.
// Arquivo novo e separado do código do GPT: não muda nenhum texto na origem. Traduz na hora de mostrar:
//   - placas, letreiros e textos desenhados no canvas (fillText/strokeText com o texto exato);
//   - textos e rótulos da página (botões, áreas, nomes dos lugares, ajuda, cenas, falas e atividades conhecidas).
// O idioma vem de ?lang=xx na URL (o aplicativo passa o dele), senão do idioma salvo pelo aplicativo
// (localStorage 'mundo-dos-robos:locale', mesma origem), senão pt-BR. Trocar depois: CidadePonte.idioma('en').
const IDIOMAS=['pt-BR','en','es','fr'];
function idiomaNormal(v){
 v=String(v||'').trim().toLowerCase();
 if(!v)return null;
 if(v.startsWith('pt'))return 'pt-BR';
 for(const l of ['en','es','fr'])if(v===l||v.startsWith(l+'-')||v.startsWith(l+'_'))return l;
 return null
}
let idiomaAtual=(()=>{
 if(typeof location==='undefined')return 'pt-BR';
 const q=idiomaNormal(new URLSearchParams(location.search).get('lang'));if(q)return q;
 try{const s=idiomaNormal(localStorage.getItem('mundo-dos-robos:locale'));if(s)return s}catch{}
 return 'pt-BR'
})();
// pt|en|es|fr, uma entrada por linha. A versão em MAIÚSCULAS (letreiros) é gerada sozinha.
const IDIOMA_TABELA=`
Cidade|City|Ciudad|Ville
Engenhocas|Gizmos|Artilugios|Bidules
Império do Geralt|Geralt's Empire|Imperio de Geralt|Empire de Geralt
Projetos|Projects|Proyectos|Projets
Robótica Aurora|Robótica Aurora|Robótica Aurora|Robótica Aurora
Comércio|Shops|Comercio|Commerces
Praça|Square|Plaza|Place
Parque|Park|Parque|Parc
Montanha-russa|Roller coaster|Montaña rusa|Montagnes russes
Esportes|Sports|Deportes|Sports
Golfe|Golf|Golf|Golf
Piscina|Pool|Piscina|Piscine
Neurônia IA|Neurônia IA|Neurônia IA|Neurônia IA
Sinapse Labs|Sinapse Labs|Sinapse Labs|Sinapse Labs
Roda-gigante|Ferris wheel|Noria|Grande roue
Bairros|Districts|Barrios|Quartiers
Centro|Downtown|Centro|Centre-ville
Aeroporto|Airport|Aeropuerto|Aéroport
Porto|Harbor|Puerto|Port
Pesca oeste|West fishing|Pesca oeste|Pêche ouest
Pesca leste|East fishing|Pesca este|Pêche est
AutoMente Automação|AutoMente Automação|AutoMente Automação|AutoMente Automação
Zoológico|Zoo|Zoológico|Zoo
Shopping|Mall|Centro comercial|Centre commercial
Padaria|Bakery|Panadería|Boulangerie
Fantasias|Costumes|Disfraces|Costumes
Dança|Dance|Baile|Danse
Apoio|Support|Apoyo|Soutien
Arena|Arena|Arena|Arène
Central|Central|Central|Centrale
Clube|Club|Club|Club
Estúdio|Studio|Estudio|Studio
Laboratório|Lab|Laboratorio|Laboratoire
Observatório|Observatory|Observatorio|Observatoire
Jokenpô|Rock-paper-scissors|Piedra-papel-tijera|Pierre-feuille-ciseaux
Praça do Jokenpô|RPS Square|Plaza del Jokenpô|Place du Jokenpô
Lounge|Lounge|Salón|Salon
Banheiros|Restrooms|Baños|Toilettes
Recepção|Reception|Recepción|Réception
Copa|Kitchen|Cocina|Cuisine
Projeto 01|Project 01|Proyecto 01|Projet 01
Projeto 02|Project 02|Proyecto 02|Projet 02
Sala de projeto 1|Project room 1|Sala de proyecto 1|Salle de projet 1
Sala de projeto 2|Project room 2|Sala de proyecto 2|Salle de projet 2
Sucos|Juices|Zumos|Jus
Cinema|Cinema|Cine|Cinéma
Doces|Sweets|Dulces|Bonbons
Pães|Bread|Pan|Pains
Moda|Fashion|Moda|Mode
Karaokê|Karaoke|Karaoke|Karaoké
Minigolfe|Mini golf|Minigolf|Minigolf
Mirante|Lookout|Mirador|Belvédère
Montagem de robôs|Robot assembly|Montaje de robots|Montage de robots
No ar|On air|Al aire|À l'antenne
Pista de drones|Drone track|Pista de drones|Piste de drones
Planetário|Planetarium|Planetario|Planétarium
Telescópios|Telescopes|Telescopios|Télescopes
Invenções|Inventions|Inventos|Inventions
Experimentos|Experiments|Experimentos|Expériences
Expedição espacial|Space expedition|Expedición espacial|Expédition spatiale
Fliperama|Pinball|Recreativas|Flipper
Banda ao vivo|Live band|Banda en vivo|Concert live
Academia|Gym|Gimnasio|Salle de sport
Oficina das Engenhocas|Gizmo Workshop|Taller de Artilugios|Atelier des Bidules
Arcade das Engenhocas|Gizmo Arcade|Arcade de Artilugios|Arcade des Bidules
Jokenpô nas Engenhocas|RPS at the Gizmos|Jokenpô en Artilugios|Jokenpô chez les Bidules
Corpo compacto|Compact body|Cuerpo compacto|Corps compact
Duas antenas|Two antennas|Dos antenas|Deux antennes
Visor frontal|Front visor|Visor frontal|Visière frontale
Antena suspensa|Hanging antenna|Antena colgante|Antenne suspendue
Líder|Leader|Líder|Chef
Estrela|Star|Estrella|Étoile
Aprender com a galera|Learning from the crew|Aprender con la banda|Apprendre avec la bande
Emoções|Emotions|Emociones|Émotions
Etnografia|Ethnography|Etnografía|Ethnographie
Fala|Speech|Habla|Parole
Geração|Generation|Generación|Génération
Iniciativa|Initiative|Iniciativa|Initiative
Interpretação|Interpretation|Interpretación|Interprétation
Juiz Horadrim|Horadrim Judge|Juez Horadrim|Juge Horadrim
Juiz da conversa|Conversation judge|Juez de la conversación|Juge de la conversation
Juiz de cena|Scene judge|Juez de escena|Juge de scène
Lições|Lessons|Lecciones|Leçons
Memória e estudo|Memory and study|Memoria y estudio|Mémoire et étude
Percepção|Perception|Percepción|Perception
Pesquisa|Research|Investigación|Recherche
Reflexão noturna|Night reflection|Reflexión nocturna|Réflexion nocturne
Regras e notas|Rules and notes|Reglas y notas|Règles et notes
Revisor universal|Universal reviewer|Revisor universal|Réviseur universel
Anfitrião da cidade|City host|Anfitrión de la ciudad|Hôte de la ville
Morador|Resident|Vecino|Habitant
Moradores|Residents|Vecinos|Habitants
Bot de IA|AI bot|Bot de IA|Bot d'IA
Robô|Robot|Robot|Robot
curioso|curious|curioso|curieux
brincalhão|playful|bromista|joueur
tranquilo|easygoing|tranquilo|calme
competitivo|competitive|competitivo|compétitif
Bar de sucos|Juice bar|Bar de zumos|Bar à jus
Carrossel|Carousel|Carrusel|Carrousel
Cartas|Cards|Cartas|Cartes
Circular|Shuttle|Circular|Navette
Compras|Shopping|Compras|Courses
Conversa no lounge|Lounge chat|Charla en el salón|Discussion au salon
Cães e gatos|Dogs and cats|Perros y gatos|Chiens et chats
Da copa ao juiz|From the kitchen to the judge|De la cocina al juez|De la cuisine au juge
Discoteca|Disco|Discoteca|Discothèque
Entrega ao juiz|Delivery to the judge|Entrega al juez|Livraison au juge
Espelhos|Mirrors|Espejos|Miroirs
Espreguiçadeiras|Sun loungers|Tumbonas|Transats
Futebol|Soccer|Fútbol|Football
Futebol 11 × 11|Soccer 11 × 11|Fútbol 11 × 11|Football 11 × 11
Golfe do Clube|Club golf|Golf del Club|Golf du Club
Hangares|Hangars|Hangares|Hangars
Jato particular|Private jet|Jet privado|Jet privé
Loja de roupas|Clothing store|Tienda de ropa|Boutique de vêtements
Luneta da galeria|Gallery spyglass|Catalejo de la galería|Longue-vue de la galerie
Oceano|Ocean|Océano|Océan
Passeio de iate|Yacht trip|Paseo en yate|Balade en yacht
Pesca em grupo|Group fishing|Pesca en grupo|Pêche en groupe
Petroleiro no cais|Tanker at the pier|Petrolero en el muelle|Pétrolier à quai
Pingue-pongue|Ping-pong|Ping-pong|Ping-pong
Pista da galeria|Gallery track|Pista de la galería|Piste de la galerie
Pista de dança|Dance floor|Pista de baile|Piste de danse
Arcade de dança|Dance arcade|Arcade de baile|Arcade de danse
Arena de jogos|Game arena|Arena de juegos|Arène de jeux
Projeto em equipe|Team project|Proyecto en equipo|Projet d'équipe
Pula-pula|Trampoline|Cama elástica|Trampoline
Pôquer a quatro|Four-player poker|Póquer a cuatro|Poker à quatre
Pôquer|Poker|Póquer|Poker
Revisão em dupla|Pair review|Revisión en pareja|Revue en binôme
Sala de apoio|Support room|Sala de apoyo|Salle de soutien
Série|Series|Serie|Série
Sinuca|Snooker|Billar|Billard
TV e videogame|TV and video games|TV y videojuegos|TV et jeux vidéo
Teclado da galeria|Gallery keyboard|Teclado de la galería|Clavier de la galerie
Toboágua|Water slide|Tobogán de agua|Toboggan aquatique
Tênis de mesa|Table tennis|Tenis de mesa|Tennis de table
Vestiário|Locker room|Vestuario|Vestiaire
Viagem de ônibus|Bus ride|Viaje en autobús|Trajet en bus
Videogame|Video game|Videojuego|Jeu vidéo
Voo comercial|Commercial flight|Vuelo comercial|Vol commercial
Vôlei|Volleyball|Voleibol|Volley
Vôlei 6 × 6|Volleyball 6 × 6|Voleibol 6 × 6|Volley 6 × 6
Clube aquático|Water club|Club acuático|Club nautique
Escritório BSPA|BSPA office|Oficina BSPA|Bureau BSPA
Cidade e parque|City and park|Ciudad y parque|Ville et parc
praça e central|square and central|plaza y central|place et centrale
Estúdio, laboratório e observatório|Studio, lab and observatory|Estudio, laboratorio y observatorio|Studio, labo et observatoire
Destaques da cidade|City highlights|Destacados de la ciudad|Temps forts de la ville
Cenas|Scenes|Escenas|Scènes
Cenas da cidade|City scenes|Escenas de la ciudad|Scènes de la ville
Acompanhe um passageiro, um voo ou uma partida. Os destaques podem reiniciar as atividades de lazer da demonstração.|Follow a passenger, a flight or a match. Highlights may restart the demo's leisure activities.|Sigue a un pasajero, un vuelo o un partido. Los destacados pueden reiniciar las actividades de ocio de la demostración.|Suivez un passager, un vol ou un match. Les temps forts peuvent relancer les loisirs de la démo.
+ Nódulo|+ Node|+ Nodo|+ Nœud
+ Projeto|+ Project|+ Proyecto|+ Projet
Passeio|Tour|Paseo|Visite
Encerrar|Stop|Terminar|Arrêter
Nomes|Names|Nombres|Noms
Falas|Chat|Diálogos|Bulles
Dia|Day|Día|Jour
Entardecer|Dusk|Atardecer|Crépuscule
Noite|Night|Noche|Nuit
Iluminação|Lighting|Iluminación|Éclairage
Retrô|Retro|Retro|Rétro
Simulação local|Local simulation|Simulación local|Simulation locale
Em pausa|Paused|En pausa|En pause
Conectado|Connected|Conectado|Connecté
Desconectado|Disconnected|Desconectado|Déconnecté
Aguardando aplicativo|Waiting for the app|Esperando la aplicación|En attente de l'application
Sem servidor|No server|Sin servidor|Pas de serveur
Conexão interrompida|Connection lost|Conexión interrumpida|Connexion interrompue
Dados incompatíveis|Incompatible data|Datos incompatibles|Données incompatibles
Seguir um robô|Follow a robot|Seguir a un robot|Suivre un robot
Nenhum morador encontrado.|No resident found.|No se encontró ningún vecino.|Aucun habitant trouvé.
Como explorar|How to explore|Cómo explorar|Comment explorer
Escolha um bairro para ver de perto. Clique em um personagem para acompanhar seus passos. Em Cenas você pode rever uma atividade desde o começo.|Pick a district to see it up close. Click a character to follow it around. In Scenes you can replay an activity from the start.|Elige un barrio para verlo de cerca. Haz clic en un personaje para seguir sus pasos. En Escenas puedes volver a ver una actividad desde el principio.|Choisissez un quartier pour le voir de près. Cliquez sur un personnage pour suivre ses pas. Dans Scènes, vous pouvez revoir une activité depuis le début.
Arraste|Drag|Arrastra|Glisser
Mover a câmera|Move the camera|Mover la cámara|Déplacer la caméra
Botão direito|Right button|Botón derecho|Clic droit
Girar e inclinar no modo 3D|Rotate and tilt in 3D mode|Girar e inclinar en modo 3D|Pivoter et incliner en 3D
Roda do mouse|Mouse wheel|Rueda del ratón|Molette
Aproximar e afastar|Zoom in and out|Acercar y alejar|Zoomer et dézoomer
Dois dedos|Two fingers|Dos dedos|Deux doigts
Mover ou dar zoom|Move or zoom|Mover o hacer zoom|Déplacer ou zoomer
Setas|Arrows|Flechas|Flèches
Mover e girar no modo 3D|Move and rotate in 3D mode|Mover y girar en modo 3D|Déplacer et pivoter en 3D
Espaço|Space|Espacio|Espace
Pausar e voltar ao mapa|Pause and back to the map|Pausar y volver al mapa|Pause et retour à la carte
Nomes, falas e modo sem menus|Names, chat and no-menu mode|Nombres, diálogos y modo sin menús|Noms, bulles et mode sans menus
Fechar ou sair do foco|Close or stop following|Cerrar o dejar de seguir|Fermer ou arrêter de suivre
O mapa funciona sem internet. As falas, tarefas e inclusões de teste ficam nesta sessão e são descartadas ao recarregar o arquivo.|The map works offline. Chats, tasks and test additions stay in this session and are discarded when you reload the file.|El mapa funciona sin internet. Los diálogos, tareas y altas de prueba quedan en esta sesión y se descartan al recargar el archivo.|La carte fonctionne hors ligne. Les bulles, tâches et ajouts de test restent dans cette session et disparaissent au rechargement du fichier.
As salas e os estados vêm do aplicativo. As falas e os deslocamentos são animações locais. As mudanças de roupa duram até recarregar a página.|Rooms and states come from the app. Chats and movements are local animations. Outfit changes last until you reload the page.|Las salas y los estados vienen de la aplicación. Los diálogos y desplazamientos son animaciones locales. Los cambios de ropa duran hasta recargar la página.|Les salles et les états viennent de l'application. Les bulles et déplacements sont des animations locales. Les changements de tenue durent jusqu'au rechargement de la page.
Preparando a cidade…|Getting the city ready…|Preparando la ciudad…|Préparation de la ville…
Ative o JavaScript para visitar a cidade.|Turn on JavaScript to visit the city.|Activa JavaScript para visitar la ciudad.|Activez JavaScript pour visiter la ville.
Trocar fantasia|Change costume|Cambiar disfraz|Changer de costume
Elenco|Cast|Elenco|Distribution
Robô em foco|Robot in focus|Robot en foco|Robot suivi
Ir para uma área|Go to an area|Ir a una zona|Aller à une zone
Afastar|Zoom out|Alejar|Dézoomer
Aproximar|Zoom in|Acercar|Zoomer
Girar para a esquerda|Rotate left|Girar a la izquierda|Pivoter à gauche
Girar para a direita|Rotate right|Girar a la derecha|Pivoter à droite
Voltar ao mapa|Back to the map|Volver al mapa|Retour à la carte
Voltar à cidade inteira|Back to the whole city|Volver a toda la ciudad|Retour à toute la ville
Alternar entre alta definição e pixel art|Switch between high definition and pixel art|Alternar entre alta definición y pixel art|Basculer entre haute définition et pixel art
Alternar entre Cartoon HD e Retrô|Switch between Cartoon HD and Retro|Alternar entre Cartoon HD y Retro|Basculer entre Cartoon HD et Rétro
Mudar iluminação|Change lighting|Cambiar iluminación|Changer l'éclairage
Ver todos os robôs|See all robots|Ver todos los robots|Voir tous les robots
Buscar por nome, equipe ou função|Search by name, team or role|Buscar por nombre, equipo o función|Chercher par nom, équipe ou rôle
Nome, equipe ou função|Name, team or role|Nombre, equipo o función|Nom, équipe ou rôle
Fechar lista|Close list|Cerrar lista|Fermer la liste
Fechar ajuda|Close help|Cerrar ayuda|Fermer l'aide
Fechar cenas|Close scenes|Cerrar escenas|Fermer les scènes
Parar de seguir|Stop following|Dejar de seguir|Arrêter de suivre
Trocar a fantasia deste robô|Change this robot's costume|Cambiar el disfraz de este robot|Changer le costume de ce robot
Pausar animações|Pause animations|Pausar animaciones|Mettre en pause
Retomar animações|Resume animations|Reanudar animaciones|Reprendre les animations
Pausar ou retomar|Pause or resume|Pausar o reanudar|Pause ou reprise
Passeio pelas áreas da cidade|Tour of the city's areas|Paseo por las zonas de la ciudad|Visite des zones de la ville
Mostrar nomes|Show names|Mostrar nombres|Afficher les noms
Mostrar conversas|Show chats|Mostrar diálogos|Afficher les bulles
Simular a chegada de uma equipe|Simulate a team arriving|Simular la llegada de un equipo|Simuler l'arrivée d'une équipe
Simular a chegada de um bot|Simulate a bot arriving|Simular la llegada de un bot|Simuler l'arrivée d'un bot
Atribuir uma função do Geralt a um morador|Give a resident one of Geralt's roles|Asignar una función de Geralt a un vecino|Confier un rôle de Geralt à un habitant
Ocultar controles|Hide controls|Ocultar controles|Masquer les commandes
Exibir controles|Show controls|Mostrar controles|Afficher les commandes
Tela cheia|Full screen|Pantalla completa|Plein écran
Mundo dos Robôs, início|World of Robots, home|Mundo de los Robots, inicio|Monde des Robots, accueil
Explore a cidade com as setas. Use mais e menos para o zoom e Q e E para girar.|Explore the city with the arrow keys. Use plus and minus to zoom and Q and E to rotate.|Explora la ciudad con las flechas. Usa más y menos para el zoom y Q y E para girar.|Explorez la ville avec les flèches. Plus et moins pour zoomer, Q et E pour pivoter.
Mundo dos Robôs|World of Robots|Mundo de los Robots|Monde des Robots
Cidade Viva|Living City|Ciudad Viva|Ville Vivante
BSPA e Geralt|BSPA and Geralt|BSPA y Geralt|BSPA et Geralt
Desenho em alta definição|High-definition drawing|Dibujo en alta definición|Dessin haute définition
Pixel art original|Original pixel art|Pixel art original|Pixel art d'origine
Tela cheia indisponível. Use H para ocultar os menus.|Full screen unavailable. Press H to hide the menus.|Pantalla completa no disponible. Usa H para ocultar los menús.|Plein écran indisponible. Appuyez sur H pour masquer les menus.
Use o mesmo servidor do aplicativo para receber dados.|Use the app's own server to receive data.|Usa el mismo servidor de la aplicación para recibir datos.|Utilisez le serveur de l'application pour recevoir les données.
O 2D não iniciou|The 2D view didn't start|El 2D no se inició|La 2D n'a pas démarré
O 3D não iniciou|The 3D view didn't start|El 3D no se inició|La 3D n'a pas démarré
Ônibus|Bus|Autobús|Bus
No circular|On the bus|En el autobús|Dans la navette
Azul|Blue|Azul|Bleus
Vermelho|Red|Rojo|Rouges
Ataque|Attack|Ataque|Attaque
Defesa|Defense|Defensa|Défense
Goleiro|Goalkeeper|Portero|Gardien
Meio-campo|Midfield|Mediocampo|Milieu
Lançamento|Long ball|Balón largo|Ballon long
Saída do Azul|Blue kick-off|Saque del Azul|Engagement des Bleus
Saída do Vermelho|Red kick-off|Saque del Rojo|Engagement des Rouges
Reserva|Substitute|Suplente|Remplaçant
Torcida do Azul|Blue fans|Afición del Azul|Supporters des Bleus
Torcida do Vermelho|Red fans|Afición del Rojo|Supporters des Rouges
Torcendo|Cheering|Animando|Encourage
Conduzindo a bola|Dribbling|Conduciendo el balón|Conduit le ballon
Correndo para receber|Running into space|Corriendo para recibir|Court pour recevoir
Saque|Serve|Saque|Service
Levantamento|Set|Colocación|Passe
Cortada|Spike|Remate|Smash
Bloqueio|Block|Bloqueo|Contre
Manchete|Dig|Antebrazo|Manchette
Ponto!|Point!|¡Punto!|Point !
Acenando lá do alto|Waving from up high|Saludando desde arriba|Salue de là-haut
Acertou o buraco!|Hole in one!|¡Al hoyo!|Dans le trou !
Acompanhando a jogada|Watching the play|Siguiendo la jugada|Suit l'action
Acompanhando a tacada|Watching the shot|Siguiendo el golpe|Suit le coup
Ajustando a mira|Taking aim|Afinando la puntería|Ajuste sa visée
Batendo o recorde do arcade|Beating the arcade record|Batiendo el récord del arcade|Bat le record de l'arcade
Bola na caçapa|Ball in the pocket|Bola en la tronera|Bille dans la poche
Brincando com o cachorro|Playing with the dog|Jugando con el perro|Joue avec le chien
Caindo na piscina|Falling into the pool|Cayendo a la piscina|Tombe dans la piscine
Comemorando a vitória|Celebrating the win|Celebrando la victoria|Fête la victoire
Curtindo a descida|Enjoying the ride down|Disfrutando la bajada|Profite de la descente
Dando folhas à girafa|Feeding leaves to the giraffe|Dando hojas a la jirafa|Donne des feuilles à la girafe
Dividindo o lanche|Sharing a snack|Compartiendo la merienda|Partage le goûter
Embarcando|Boarding|Embarcando|Embarque
Escolhendo um presente|Picking a gift|Eligiendo un regalo|Choisit un cadeau
Escorregando na curva|Sliding round the bend|Deslizando en la curva|Glisse dans le virage
Esperando o peixe morder|Waiting for a bite|Esperando que pique el pez|Attend que ça morde
Fazendo carinho no gatinho|Petting the kitten|Acariciando al gatito|Caresse le chaton
Guardando o peixe na caixa|Putting the fish in the box|Guardando el pez en la caja|Range le poisson
Indo para a parada|Heading to the bus stop|Yendo a la parada|Va à l'arrêt
Jogando fichas|Betting chips|Apostando fichas|Mise des jetons
Jogando água no amigo|Splashing a friend|Salpicando a un amigo|Éclabousse un ami
Jô… ken… pô!|Rock… paper… scissors!|¡Piedra… papel… tijera!|Pierre… feuille… ciseaux !
Lançando o anzol|Casting the line|Lanzando el anzuelo|Lance l'hameçon
Levando a sacola|Carrying the bag|Llevando la bolsa|Porte le sac
Mergulho de cabeça|Headfirst dive|Clavado de cabeza|Plongeon tête la première
Mostrando a captura|Showing off the catch|Mostrando la captura|Montre sa prise
Nadando em dupla|Swimming in pairs|Nadando en pareja|Nage à deux
Observando o jogo|Watching the game|Mirando el juego|Regarde le match
Oferecendo fruta ao elefante|Offering fruit to the elephant|Ofreciendo fruta al elefante|Offre un fruit à l'éléphant
Olhando as vitrines|Window shopping|Mirando escaparates|Lèche-vitrine
Pagando a compra|Paying at the till|Pagando la compra|Paie ses achats
Papel|Paper|Papel|Feuille
Pedra|Rock|Piedra|Pierre
Tesoura|Scissors|Tijera|Ciseaux
Pedindo revanche|Asking for a rematch|Pidiendo revancha|Demande une revanche
Perdeu a mão|Lost the hand|Perdió la mano|A perdu la main
Preparando a tacada|Lining up the shot|Preparando el golpe|Prépare son coup
Puxando a linha|Reeling in|Recogiendo el sedal|Remonte la ligne
Rebatendo a bolinha|Returning the ball|Devolviendo la pelota|Renvoie la balle
Recebendo cartas|Getting cards|Recibiendo cartas|Reçoit ses cartes
Revelando as mãos|Showing hands|Mostrando las manos|Abat les cartes
Saltando no pula-pula|Bouncing on the trampoline|Saltando en la cama elástica|Saute sur le trampoline
Se defendendo dos respingos|Dodging the splashes|Esquivando salpicaduras|Évite les éclaboussures
Seguindo a bolinha|Following the ball|Siguiendo la pelota|Suit la balle
Subindo a escada do toboágua|Climbing the slide stairs|Subiendo la escalera del tobogán|Monte l'escalier du toboggan
Subindo no trampolim|Climbing the diving board|Subiendo al trampolín|Monte sur le plongeoir
Trabalhando|Working|Trabajando|Au travail
Quatro na mesa|Four at the table|Cuatro en la mesa|Quatre à table
Partida em andamento|Match in progress|Partido en curso|Partie en cours
Achei a nossa sala!|Found our room!|¡Encontré nuestra sala!|J'ai trouvé notre salle !
Boa! Salvou minha ficha.|Nice! You saved my chip.|¡Bien! Salvaste mi ficha.|Super ! Tu as sauvé mon jeton.
E a piscina lá embaixo!|And the pool down there!|¡Y la piscina allá abajo!|Et la piscine là en bas !
Ela adora folhas!|She loves leaves!|¡Le encantan las hojas!|Elle adore les feuilles !
Espera o robô entrar em cena.|Wait for the robot to come on.|Espera a que el robot entre en escena.|Attends que le robot entre en scène.
Esse tá quentinho!|This one's still warm!|¡Este está calentito!|Celui-ci est tout chaud !
Foi! Marca o tempo!|Go! Start the clock!|¡Ya! ¡Marca el tiempo!|C'est parti ! Chrono !
Fui parar no estacionamento.|I ended up in the parking lot.|Acabé en el estacionamiento.|Je me suis retrouvé au parking.
Ganhei!|I won!|¡Gané!|J'ai gagné !
Hoje eu tô no baixo.|I'm on bass today.|Hoy toco el bajo.|Aujourd'hui je suis à la basse.
Já gostei do refrão.|Loving the chorus already.|Ya me gustó el estribillo.|J'aime déjà le refrain.
Manda que eu devolvo!|Send it, I'll send it back!|¡Mándala que la devuelvo!|Envoie, je renvoie !
Olha o bônus lá em cima!|Look at the bonus up there!|¡Mira el bonus allá arriba!|Regarde le bonus là-haut !
Olha onde a Lua foi parar!|Look where Lua ended up!|¡Mira dónde fue a parar Lua!|Regarde où Lua a atterri !
Pago!|Paid!|¡Pagado!|Payé !
Vou levar!|I'll take it!|¡Me lo llevo!|Je le prends !
Por que a nave voltou?|Why did the ship come back?|¿Por qué volvió la nave?|Pourquoi le vaisseau est revenu ?
Quem escolheu essas cores?|Who picked these colors?|¿Quién eligió estos colores?|Qui a choisi ces couleurs ?
Quero revanche!|I want a rematch!|¡Quiero revancha!|Je veux une revanche !
Se passar, vale!|If it goes in, it counts!|¡Si entra, vale!|Si ça passe, ça compte !
Sem cortar caminho, hein?|No shortcuts, okay?|Sin atajos, ¿eh?|Pas de raccourcis, hein ?
Tesoura!|Scissors!|¡Tijera!|Ciseaux !
Tô tentando desde o café.|Been trying since breakfast.|Lo intento desde el desayuno.|J'essaie depuis le petit-déj.
Vem, fofinho!|Come here, cutie!|¡Ven, lindo!|Viens, mon mignon !
Ônibus!|Bus!|¡Autobús!|Bus !
Lá vai!|Here it goes!|¡Allá va!|C'est parti !
Foi por pouco!|So close!|¡Por poco!|C'était moins une !
Caiu!|It went in!|¡Entró!|Elle est rentrée !
Eu abro!|I'll open!|¡Abro yo!|J'ouvre !
Eu pago.|I call.|Pago.|Je suis.
Aumento duas.|Raise two.|Subo dos.|Je relance de deux.
Quero ver!|Show me!|¡Quiero ver!|Je veux voir !
Empatamos!|It's a tie!|¡Empatamos!|Égalité !
Vencemos!|We won!|¡Ganamos!|On a gagné !
Gooool!|Gooool!|¡Gooool!|Buuut !
Puxa, perdemos…|Aw, we lost…|Vaya, perdimos…|Zut, on a perdu…
Ah, não…|Oh no…|Ay, no…|Oh non…
Boa sorte!|Good luck!|¡Buena suerte!|Bonne chance !
Campeões!|Champions!|¡Campeones!|Champions !
É gol!|Goal!|¡Es gol!|But !
Olha o tamanho desse peixe!|Look at the size of this fish!|¡Mira el tamaño de este pez!|Regarde la taille de ce poisson !
Peguei um!|Got one!|¡Pesqué uno!|J'en ai un !
Nossa, que peixão!|Wow, what a fish!|¡Vaya pez!|Waouh, quel poisson !
Esse vale uma foto!|This one's worth a photo!|¡Este merece una foto!|Celui-là mérite une photo !
Que cortada!|What a spike!|¡Qué remate!|Quel smash !
Aêêê!|Yaaay!|¡Bieeen!|Ouaaais !
`;
const IDIOMA_DIC={en:new Map,es:new Map,fr:new Map};
for(const linha of IDIOMA_TABELA.split('\n')){
 const c=linha.split('|');if(c.length<4)continue;
 const [pt,...tr]=c;
 ['en','es','fr'].forEach((l,i)=>{
  const v=tr[i];IDIOMA_DIC[l].set(pt,v);
  const P=pt.toLocaleUpperCase('pt-BR');if(P!==pt&&!IDIOMA_DIC[l].has(P))IDIOMA_DIC[l].set(P,v.toLocaleUpperCase(l))
 })
}
// Textos montados com partes variáveis (nomes de robôs, números, destinos).
const IDIOMA_REGRAS=[
 [/^(\d+) robôs$/,{en:'$1 robots',es:'$1 robots',fr:'$1 robots'}],
 [/^gosta de (.+)$/,{en:'likes $1',es:'le gusta $1',fr:'aime $1'}],
 [/^(.+) com a bola$/,{en:'$1 on the ball',es:'$1 con el balón',fr:'$1 a le ballon'}],
 [/^(.+) recuperou$/,{en:'$1 won it back',es:'$1 recuperó',fr:'$1 a récupéré'}],
 [/^Passe de (.+)$/,{en:'Pass from $1',es:'Pase de $1',fr:'Passe de $1'}],
 [/^(.+) venceu$/,{en:'$1 won',es:'$1 ganó',fr:'$1 a gagné'}],
 [/^(.+) na tacada$/,{en:'$1 to shoot',es:'$1 al golpe',fr:'$1 au tir'}],
 [/^Venceu com (.+)$/,{en:'Won with $1',es:'Ganó con $1',fr:'A gagné avec $1'}],
 [/^destino (.+)$/,{en:'to $1',es:'destino $1',fr:'vers $1'}],
 [/^Esperando o circular para (.+)$/,{en:'Waiting for the bus to $1',es:'Esperando el autobús a $1',fr:'Attend la navette pour $1'}],
 [/^Montando as miniaturas em (.+)$/,{en:'Building the miniatures in $1',es:'Montando las miniaturas en $1',fr:'Montage des miniatures en $1'}],
 [/^Mundo (2D|3D) interativo$/,{en:'Interactive $1 world',es:'Mundo $1 interactivo',fr:'Monde $1 interactif'}],
 [/^Mundo dos Robôs (2D|3D)$/,{en:'World of Robots $1',es:'Mundo de los Robots $1',fr:'Monde des Robots $1'}],
 [/^Olha quem voltou, (.+)!$/,{en:'Look who\'s back, $1!',es:'¡Mira quién volvió, $1!',fr:'Regarde qui est revenu, $1 !'}],
 [/^(.+) \(([^()]+)\)$/,null],
];
const idiomaMemo=new Map;
function idiomaTraduzir(s){
 if(idiomaAtual==='pt-BR'||typeof s!=='string'||!s)return s;
 let m=idiomaMemo.get(s);if(m!==undefined)return m;
 m=idiomaParte(s);
 if(idiomaMemo.size>6000)idiomaMemo.clear();
 idiomaMemo.set(s,m);return m
}
function idiomaParte(s){
 const dic=IDIOMA_DIC[idiomaAtual],l=idiomaAtual;
 const lado=s.match(/^(\s*)([\s\S]*?)(\s*)$/);
 if(lado[1]||lado[3])return lado[1]+idiomaParte(lado[2])+lado[3];
 if(dic.has(s))return dic.get(s);
 if(!/[A-Za-zÀ-ÿ]/.test(s))return s;
 // Partes separadas por ' · ' (família · função, Ônibus · Parque, Azul · Ataque · Passe de Luz...).
 for(const sep of ['   ·   ','  ·  ',' · ',' → ','  '])if(s.includes(sep))return s.split(sep).map(idiomaParte).join(sep);
 for(const [re,alvo] of IDIOMA_REGRAS){
  const r=s.match(re);if(!r)continue;
  if(!alvo)return idiomaParte(r[1])+' ('+idiomaParte(r[2])+')'; // "Aproximar (+)", "Pausar ou retomar (Espaço)"
  return alvo[l].replace(/\$(\d)/g,(_,i)=>idiomaParte(r[i]))
 }
 return s
}
// Placas e letreiros desenhados no canvas.
if(typeof CanvasRenderingContext2D!=='undefined'){
 for(const proto of [CanvasRenderingContext2D.prototype,typeof OffscreenCanvasRenderingContext2D!=='undefined'?OffscreenCanvasRenderingContext2D.prototype:null])if(proto)for(const k of ['fillText','strokeText']){
  const orig=proto[k];
  proto[k]=function(s,...resto){return orig.call(this,idiomaAtual==='pt-BR'?s:idiomaTraduzir(String(s)),...resto)}
 }
}
// Textos da página. Os elementos que o visor compara a cada quadro (balão, atividade, fantasia e placar) guardam o
// texto original e mostram a tradução, para o laço não reescrever o mesmo texto sem parar.
const idiomaFixos=new WeakSet,idiomaFeito=new WeakMap;
const idiomaTexto=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
function idiomaFixar(e){
 if(!e||idiomaFixos.has(e))return;idiomaFixos.add(e);
 let bruto=idiomaTexto.get.call(e);
 Object.defineProperty(e,'textContent',{configurable:true,get(){return bruto},set(v){bruto=v==null?'':String(v);idiomaTexto.set.call(e,idiomaTraduzir(bruto))}});
 if(bruto)idiomaTexto.set.call(e,idiomaTraduzir(bruto))
}
function idiomaNo(n){
 if(n.nodeType===3){
  const p=n.parentNode;if(!p||idiomaFixos.has(p)||p.closest?.('script,style,.tag,#who'))return;
  const v=n.nodeValue,cache=idiomaFeito.get(n);
  if(cache&&cache[1]===v)return;
  const t=idiomaTraduzir(v);idiomaFeito.set(n,[v,t]);if(t!==v)n.nodeValue=t;return
 }
 if(n.nodeType!==1)return;
 if(n.classList?.contains('bubble')||['doing','dress','now'].includes(n.id)){idiomaFixar(n);return}
 for(const a of ['title','aria-label','placeholder']){
  const v=n.getAttribute(a);if(!v)continue;
  const c=idiomaFeito.get(n)?.[a];if(c===v)continue;
  const t=idiomaTraduzir(v);(idiomaFeito.get(n)||idiomaFeito.set(n,{}).get(n))[a]=t;if(t!==v)n.setAttribute(a,t)
 }
 for(const f of [...n.childNodes])idiomaNo(f)
}
let idiomaObs=null;
function idiomaPagina(){
 if(typeof document==='undefined'||idiomaAtual==='pt-BR'||idiomaObs)return;
 document.documentElement.lang=idiomaAtual;
 document.title=idiomaTraduzir(document.title);
 idiomaNo(document.body);
 idiomaObs=new MutationObserver(lista=>{
  for(const m of lista){
   if(m.type==='attributes')idiomaNo(m.target);
   else if(m.type==='characterData')idiomaNo(m.target);
   else for(const n of m.addedNodes)idiomaNo(n)
  }
 });
 idiomaObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']})
}
idiomaPagina();
/** Troca o idioma. Placas já desenhadas guardam o idioma em que nasceram, então a página recarrega com ?lang=. */
function idiomaTrocar(codigo){
 const l=idiomaNormal(codigo);if(!l)return false;
 if(l===idiomaAtual)return true;
 if(typeof location==='undefined'){idiomaAtual=l;idiomaMemo.clear();return true}
 const u=new URL(location.href);u.searchParams.set('lang',l);location.replace(u.href);return true
}
