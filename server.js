const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

const configPath = path.join(__dirname, 'config', 'empresa.json');
const empresaConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', (req, res) => {
  res.json({
    nome: empresaConfig.nome,
    cidade: empresaConfig.cidade,
    endereco: empresaConfig.endereco,
    horario: empresaConfig.horario,
    telefoneExibicao: empresaConfig.telefoneExibicao,
    whatsapp: empresaConfig.whatsapp,
    tema: empresaConfig.tema
  });
});

app.post('/api/contato', (req, res) => {
  try {
    const { nome, telefone, servico, mensagem } = req.body || {};

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      return res.status(400).json({
        ok: false,
        erro: 'Por favor, informe seu nome completo.'
      });
    }

    const digitos = telefone ? String(telefone).replace(/\D/g, '') : '';
    if (digitos.length < 10) {
      return res.status(400).json({
        ok: false,
        erro: 'Por favor, informe um WhatsApp válido com DDD.'
      });
    }

    if (!servico || typeof servico !== 'string' || servico.trim().length < 2) {
      return res.status(400).json({
        ok: false,
        erro: 'Selecione o serviço de interesse.'
      });
    }

    const registro = {
      id: `MM-${Date.now()}`,
      nome: nome.trim(),
      telefone: String(telefone).trim(),
      servico: servico.trim(),
      mensagem: mensagem ? String(mensagem).trim() : '',
      criadoEm: new Date().toISOString()
    };

    const linhas = [
      `Olá, equipe ${empresaConfig.nome}.`,
      `Nome: ${registro.nome}`,
      `Telefone: ${registro.telefone}`,
      `Serviço: ${registro.servico}`
    ];
    if (registro.mensagem) {
      linhas.push(`Detalhes: ${registro.mensagem}`);
    }

    const whatsappUrl = `https://wa.me/${empresaConfig.whatsapp}?text=${encodeURIComponent(linhas.join('\n'))}`;

    return res.status(200).json({
      ok: true,
      id: registro.id,
      mensagem: 'Solicitação pronta. Abrindo o WhatsApp...',
      whatsappUrl
    });
  } catch (err) {
    console.error('Erro em POST /api/contato:', err);
    return res.status(500).json({
      ok: false,
      erro: 'Falha ao processar a solicitação.'
    });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor ativo em http://localhost:${PORT}`);
  });
}

module.exports = app;
