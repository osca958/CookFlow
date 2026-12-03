const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env.test'), quiet: true });

if (!/_test$/i.test(process.env.DB_NAME || '')) {
  throw new Error('Los tests solo pueden ejecutarse contra una base que acabe en _test. DB_NAME=' + process.env.DB_NAME);
}

