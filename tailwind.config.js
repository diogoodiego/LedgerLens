// O tema continua em js/theme.js (mesmo formato do antigo CDN); aqui so o lemos e dizemos onde ha classes.
const fs = require('fs');
const tailwind = {};
new Function('tailwind', fs.readFileSync(`${__dirname}/js/theme.js`, 'utf8'))(tailwind);

module.exports = { ...tailwind.config, content: ['./*.html', './js/**/*.js'] };
