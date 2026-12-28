// Banco do jogo. `faixa` é o ID da música no catálogo do Deezer; nenhum áudio fica neste repositório.
// `grupo` escolhe alternativas parecidas. `serie` impede que duas alternativas sejam da mesma franquia.
export const DESENHOS = [
  { nome: 'Os Cavaleiros do Zodíaco', faixa: 1730869587, grupo: 'anime' },
  { nome: 'Dragon Ball', faixa: 2909307181, grupo: 'anime', serie: 'db' },
  { nome: 'Dragon Ball Z', faixa: 603361612, grupo: 'anime', serie: 'db' },
  { nome: 'Pokémon', faixa: 1721021937, grupo: 'anime' },
  { nome: 'Digimon', faixa: 1659465022, grupo: 'anime' },
  { nome: 'InuYasha', faixa: 1730869567, grupo: 'anime' },
  { nome: 'ThunderCats', faixa: 563655032, grupo: 'acao' },
  { nome: 'He-Man', faixa: 566424852, grupo: 'acao' },
  { nome: 'Capitão Planeta', faixa: 452351942, grupo: 'acao' },
  { nome: 'As Tartarugas Ninja', faixa: 452352012, grupo: 'acao' },
  { nome: 'Os Flintstones', faixa: 41532311, grupo: 'classico' },
  { nome: 'Scooby-Doo', faixa: 2693986652, grupo: 'classico' },
  { nome: 'A Pantera Cor-de-Rosa', faixa: 41532321, grupo: 'classico' },
  { nome: 'Os Smurfs', faixa: 2693986792, grupo: 'classico' },
  { nome: 'Popeye', faixa: 2693986842, grupo: 'classico' },
  { nome: 'Inspetor Bugiganga', faixa: 452351932, grupo: 'tv' },
  { nome: 'DuckTales', faixa: 452351882, grupo: 'tv' },
  { nome: 'Ursinhos Gummy', faixa: 452351892, grupo: 'tv' },
  { nome: 'Os Simpsons', faixa: 41532531, grupo: 'tv' },
  { nome: 'As Meninas Superpoderosas', faixa: 6795927, grupo: 'tv' },
];

// Entram no lugar de uma faixa que saia do catálogo.
export const RESERVAS = [
  { nome: 'Os Jetsons', faixa: 6795938, grupo: 'classico' },
  { nome: 'Pica-Pau', faixa: 2693986832, grupo: 'classico' },
  { nome: 'Speed Racer', faixa: 1349108, grupo: 'acao' },
  { nome: 'Tico e Teco e os Defensores da Lei', faixa: 452351912, grupo: 'tv' },
  { nome: 'Beyblade', faixa: 2544168771, grupo: 'anime' },
  { nome: 'Ursinhos Carinhosos', faixa: 1349126, grupo: 'tv' },
  { nome: 'Animaniacs', faixa: 452352002, grupo: 'tv' },
  { nome: 'O Laboratório de Dexter', faixa: 6795932, grupo: 'tv' },
];

// Só aparecem como alternativa errada.
export const EXTRAS = [
  { nome: 'Yu Yu Hakusho', grupo: 'anime' }, { nome: 'Sailor Moon', grupo: 'anime' },
  { nome: 'Sakura Card Captors', grupo: 'anime' }, { nome: 'Super Campeões', grupo: 'anime' },
  { nome: 'Caverna do Dragão', grupo: 'acao' }, { nome: 'SilverHawks', grupo: 'acao' },
  { nome: 'She-Ra', grupo: 'acao' }, { nome: 'Comandos em Ação', grupo: 'acao' },
  { nome: 'Corrida Maluca', grupo: 'classico' }, { nome: 'Zé Colmeia', grupo: 'classico' },
  { nome: 'Doug', grupo: 'tv' }, { nome: 'Cavalo de Fogo', grupo: 'tv' },
  { nome: 'Tiny Toon', grupo: 'tv' },
];
