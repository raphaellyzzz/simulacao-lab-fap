const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(403).json({ error: 'Acesso negado: nenhum token fornecido.' });
    }

    const token = authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : authHeader;

    if (!token) {
        return res.status(403).json({ error: 'Acesso negado: nenhum token fornecido.' });
    }

    try {
        const payload = jwt.verify(token, 'chave_secreta_laboratorio');
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
};