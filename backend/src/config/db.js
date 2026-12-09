const mysql = require('mysql2/promise');
require('dotenv').config();

const connection = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DB,

  // Produção: conecte via TLS (MYSQL_SSL=true).
  ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,

  // Apenas para desenvolvimento local sem TLS. O mysql2 3.x bloqueia por
  // padrão a busca da chave RSA do `caching_sha2_password` (padrão do MySQL 8)
  // em conexões sem TLS, pois ela pode ser interceptada na rede.
  allowPublicKeyRetrieval: process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
});

module.exports = connection;
