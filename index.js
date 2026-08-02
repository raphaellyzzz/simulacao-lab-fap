const express = require('express');
const cors = require('cors');
const authMiddleware = require('./auth');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/login', (req, res) => {
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ role: 'monitor' }, 'chave_secreta_laboratorio', { expiresIn: '1h' });
    res.json({ token });
});

// Rota protegida
app.get('/relatorios', authMiddleware, (req, res) => {
    res.json({ message: "Acesso liberado aos relatórios do laboratório." });
});

app.listen(3000, () => console.log('Servidor do Laboratório rodando na porta 3000'));