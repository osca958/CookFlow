const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization || '').split(' ');
    if (tipo === 'Bearer' && token) {
        try {
            const p = jwt.verify(token, process.env.JWT_SECRET);
            req.usuario = { USid: p.USid, rol: p.rol };
        } catch (e) { /* token inválido: se trata como anónimo */ }
    }
    next();
};