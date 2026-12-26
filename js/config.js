/* ------------------------------------------------------------------
   EVERYTHING PERSONAL LIVES HERE. Change it freely, then refresh.
------------------------------------------------------------------- */
const FAMILY = {
  mamaName: 'Rina',

  giftFrom: 'Love, Christopher, Mardig and Hagop', // on the tag of the gift wrap that covers the home screen

  dogName: 'Hershey',

  consoleName: '3DS',       // what Mama collects on school nights
  soccerTries: 3,           // misses allowed in the shoot-out before it starts over
  soccerColor: '#2f6fd0',   // Mardig and Hagop's team shirts
  carColor: '#b9c4d0',      // the family car

  drivingLives: 3,          // bumps allowed before the driving level starts over
  drivingSpeed: 1,          // the whole drive: 0.8 = gentler, 1.2 = wild

  dinoLives: 3,             // lives in the dinosaur level

  helpAfter: 3,             // after losing a game this many times, one of the boys asks: "Want help, Mama?"

  // The song at the concert: a file in this folder, next to index.html. No file = the built-in tune.
  // The numbers fit this recording. All times are in seconds; measure them again if you use another file.
  concertSong: 'concertSong.mp3',
  concertSongStart: 11.9,       // skip the quiet beginning
  concertSongEnd: 201,          // from here it goes back to the start
  concertSongFirstBeat: 12.02,  // the moment of any beat. Everybody jumps too early? Make it a little bigger
  concertSongBpm: 125,          // beats per minute

  finalTitle: 'Happy Birthday, Mama!',
  finalMessage: 'Thank you for every poster, every book, and every adventure. We love you.',

  // What everyone looks like. hairStyle: 'long', 'short' or 'curly'. size: 1 = grown-up. glasses: true adds glasses.
  looks: {
    mama:        { name: 'Mama',        size: 1,    skin: '#f0c09a', hair: '#4a2c20', hairStyle: 'long',  shirt: '#e0457f', pants: '#3f4f86' },
    baba:        { name: 'Baba',        size: 1.06, skin: '#e8b48c', hair: '#33241f', hairStyle: 'short', shirt: '#5b8fb9', pants: '#5a4a42' },
    christopher: { name: 'Christopher', size: .84,  skin: '#f0c09a', hair: '#3f2a20', hairStyle: 'short', glasses: true, shirt: '#e2503f', pants: '#3d4a63' },
    mardig:      { name: 'Mardig',      size: .76,  skin: '#f0c09a', hair: '#3a261d', hairStyle: 'short', shirt: '#3b8ede', pants: '#6b5744' },
    hagop:       { name: 'Hagop',       size: .76,  skin: '#f0c09a', hair: '#b8935a', hairStyle: 'curly', shirt: '#f5b52e', pants: '#3d4a63' },
    coach:       { name: 'Coach Kris', whistle: true,       size: 1.05, skin: '#d9a27a', hair: '#2b2220', hairStyle: 'short', shirt: '#2f8f55', pants: '#2a2a38' },
    worker:      { name: 'Drive-through', size: 1,  skin: '#e8b48c', hair: '#7a3b22', hairStyle: 'short', shirt: '#d8342c', pants: '#2a2a38' }
  },
  shawlColor: '#2fa866', // the green shawl from the concert
  dogColor: '#cf9f68'
};
