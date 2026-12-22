/**
 * Site Certo · grava os pedidos de site de sites.plresende.pt na folha «Pedidos».
 *
 * Onde fica: na folha Google «Site Certo · Pedidos de site» (Drive › PL RESENDE › Site Certo),
 * em Extensões › Apps Script. Instruções em apps-script/LEIA-ME.md.
 * Quem chama este script é o enviar.php no servidor (não o browser do cliente).
 * O email à PL Resende e a confirmação ao cliente continuam a ser enviados pelo enviar.php.
 * Este ficheiro não vai para o cPanel.
 */

const FOLHA = 'Pedidos';

// Cabeçalho da coluna na folha → valor que vem do site.
// Pode mudar a ordem das colunas na folha: o script procura-as pelo nome.
const COLUNAS = {
  'Data do pedido': d => new Date(),
  'Estado': d => 'Novo',
  'Campanha': d => d.campanha === 'loja' ? 'Loja online' : 'Site novo',
  'Nome': d => d.nome,
  'Telemóvel': d => d.telefone,
  'Email': d => d.email,
  'Empresa': d => d.empresa,
  'NIF': d => d.nif,
  'Onde trabalha': d => d.zona,
  'Atividade': d => d.atividade,
  'Serviços ou produtos': d => d.servicos,
  'O que faz a empresa': d => d.descricao,
  'Já tem domínio': d => d.dominio_tem,
  'Domínio': d => d.dominio,
  'Site ou redes atuais': d => d.site_atual,
  'Logótipo': d => d.logotipo,
  'Fotografias': d => d.fotos,
  'Plano': d => d.plano,
  'Contacto preferido': d => d.contacto,
  'Observações': d => d.observacoes
};

const OBRIGATORIOS = ['nome', 'telefone', 'empresa'];
const TEXTO = ['Telemóvel', 'NIF']; // colunas guardadas como texto (não perdem o zero nem viram número)

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return resposta({ ok: false, erro: 'dados inválidos' });
  }
  if (d.website) return resposta({ ok: true }); // campo anti-spam preenchido: ignora

  Object.keys(d).forEach(k => {
    if (typeof d[k] === 'string') d[k] = d[k].trim().slice(0, 1500);
  });
  for (const k of OBRIGATORIOS) {
    if (!d[k]) return resposta({ ok: false, erro: 'falta ' + k });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(FOLHA);
    const cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());
    const valores = cab.map(h => {
      const f = COLUNAS[h];
      const v = f ? f(d) : '';
      // Evita que um texto comece por = + - @ e seja lido como fórmula.
      return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : (v == null ? '' : v);
    });
    const linha = sh.getLastRow() + 1;
    TEXTO.forEach(h => {
      const i = cab.indexOf(h);
      if (i >= 0) sh.getRange(linha, i + 1).setNumberFormat('@');
    });
    sh.getRange(linha, 1, 1, valores.length).setValues([valores]);
  } finally {
    lock.releaseLock();
  }
  return resposta({ ok: true });
}

// Abrir o endereço da app no browser mostra se está a funcionar.
function doGet() {
  return resposta({ ok: true, servico: 'Site Certo · pedidos' });
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
