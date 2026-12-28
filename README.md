# Nostalgiando

Jogo de adivinhar o desenho animado pela música de abertura, em homenagem ao antigo site de mesmo nome. São 50 desenhos que passaram na TV brasileira, cada um numa TV de tubo: ligue uma, ouça a prévia e escolha entre 5 desenhos.

Endereço previsto: **https://nostalgiando.fabricioguimaraes.com.br**

## Regras

- Rodada completa (50) ou rápida (10 sorteadas), 5 alternativas cada, só 1 certa e uma tentativa por TV.
- Depois da resposta aparecem a gravação usada e um atalho para ver a abertura no YouTube.
- O progresso fica salvo no navegador.

## De onde vem o som

Não há áudio neste repositório. O navegador pede ao Deezer a prévia oficial de até 30 segundos (`public/js/audio.js`), o que os termos do Deezer permitem só para uso **não comercial**: não coloque anúncios no jogo. Várias faixas são regravações.

O YouTube entra só depois da resposta porque os termos dele exigem o vídeo visível, e a imagem entregaria o desenho.

## Trocar ou adicionar desenhos

Edite `public/js/desenhos.js`. O número em `faixa` é o final do endereço da música no Deezer (`deezer.com/track/603361612`). As animações da página ficam em `public/js/vitrine.js`. `RESERVAS` cobre faixas que saírem do catálogo.

## Rodar localmente

```bash
npx wrangler dev        # ou: cd public && python3 -m http.server
```

## Publicar no Cloudflare

1. Workers & Pages › Create › Import a repository › `nostalgiando` (nome do Worker: `nostalgiando`, build vazio, deploy `npx wrangler deploy`).
2. Settings › Domains & Routes › Custom domain › `nostalgiando.fabricioguimaraes.com.br`.
3. Cada push na `main` publica sozinho.

Fontes: Titan One, VT323 e Rubik (SIL Open Font License).

## Ao publicar mudanças

Aumente o número `?v=` em `index.html`, `404.html` e nos imports de `public/js/main.js`. Sem isso, quem já jogou pode receber a página nova com o estilo antigo guardado em cache.
