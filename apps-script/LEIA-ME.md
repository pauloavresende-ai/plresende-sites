# Pedidos do Site Certo na folha Google

Cada questionário enviado em sites.plresende.pt fica numa linha da folha Google **Site Certo · Pedidos de site** (Drive › PL RESENDE › Site Certo), com estado «Novo». O email para info@plresende.com e a confirmação ao cliente continuam iguais.

Como funciona: o `enviar.php` recebe o questionário, grava-o na folha através de um pequeno programa do Google (Apps Script, `pedidos.gs`) e depois envia os emails. Basta uma das duas coisas correr bem para o cliente ver «Pedido recebido».

## Instalar (uma vez)

1. Abrir a folha **Site Certo · Pedidos de site**.
2. **Extensões › Apps Script**. Apagar o que lá estiver e colar todo o `pedidos.gs`. Guardar.
3. **Implementar › Nova implementação**. Em tipo, escolher **Aplicação Web**.
   - Executar como: **Eu**.
   - Quem tem acesso: **Qualquer pessoa**.
4. **Implementar** e autorizar com a conta Google (o aviso «a Google não verificou esta app» é normal: **Avançadas › Aceder**).
5. Copiar o **URL da aplicação Web** (acaba em `/exec`). Abrir no browser deve mostrar `{"ok":true,...}`.
6. No cPanel, **Gestor de ficheiros**, na pasta da conta (a mesma do `sites-smtp.php`, fora do `public_html`), criar o ficheiro `sites-folha.php` com uma só linha:

   ```php
   <?php return 'https://script.google.com/macros/s/COLAR-AQUI/exec';
   ```

7. Confirmar em `https://sites.plresende.pt/enviar.php?diag=1`: deve aparecer `"folha":true`. Depois fazer um pedido de teste e ver a linha nova na folha.

O endereço não vai para o repositório porque o repositório é público: quem o tivesse podia escrever na folha.

## Mudar o script mais tarde

**Implementar › Gerir implementações › editar (lápis) › Versão: Nova versão › Implementar**. Assim o URL mantém-se e não é preciso mexer no servidor.

## Na folha

- A coluna **Estado** tem a lista Novo, Em análise, Proposta enviada, Fechado, Sem interesse.
- **Respondido em** e **Notas** são para preencher à mão.
- Pode mudar a ordem das colunas. Não mude o nome dos cabeçalhos, porque o script procura as colunas pelo nome.
- Se um pedido não aparecer, ver o fim do `~/envios-sites.log`: cada linha diz `folha=ok` ou o motivo da falha.
