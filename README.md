# Teacher Keoma — site

Site estático (sem build) do professor de inglês Teacher Keoma: cursos gravados
e aulas ao vivo, individuais ou em grupos de até 3 pessoas, 20 minutos por dia,
100% online. Site por [Clandestino](https://instagram.com/byclandestino).

## Arquivos

```
index.html        Home: abertura, hero, a trava, método, cursos, aulas ao vivo,
                  manifesto em arco, dúvidas, contato
cursos.html       Catálogo dos cursos gravados (cada curso terá sua LP de venda)
aulas-ao-vivo.html Aulas ao vivo: método, formatos, lista de espera e dúvidas
sobre.html        Página Sobre, com o ícone que vira a foto do Teacher ao rolar
styles.css        Identidade visual, layout e responsividade das duas páginas
script.js         Configuração (objeto SITE), menu, formulário e animações
assets/           Fontes, logotipos, favicon e foto
_backup-v1/       Versão anterior do site, para consulta
revisao/          Relatório de revisão (design, copy e funções)
```

## O que editar no dia a dia: objeto `SITE` em `script.js`

```js
const SITE = {
  whatsappNumber: "5531999999999",   // trocar pelo número real (55 + DDD + número)
  phoneDisplay: "(31) 99999-9999",
  email: "contato@joaokeoma.com.br",
  vagasAbertas: false,               // false = "Vagas esgotadas" | true = "Agendar aula"
  links: {
    cursoIngles: "",                 // link de venda do Curso de Inglês
    presentPerfect: "",              // link de venda do Present Perfect
    viagens: "",                     // link de venda do Inglês para Viagens
    areaAluno: "",                   // link de login da área de membros
  },
};
```

- **Vagas:** os botões `data-agendar` do cabeçalho, do hero e da página Sobre
  mostram "Vagas esgotadas" e não clicam. Na seção de aulas ao vivo há um só
  botão (`data-waitlist`), que vira "Entrar na lista de espera" e abre o
  WhatsApp. Ao mudar `vagasAbertas` para `true`, todos viram "Agendar aula";
  o bloco "0 vagas abertas" (`data-when-closed`) some e entra o texto
  `data-when-open`.
- **Links dos cursos:** botões com `data-link`. Enquanto um link estiver vazio,
  o botão leva à página de cursos. O site não cita a plataforma de venda.
- **Contatos ainda são de exemplo.** Trocar antes de publicar.

## Animações

- GSAP 3.12.5 e ScrollTrigger vêm do cdnjs. Sem eles, ou com "reduzir
  movimento" ligado no sistema, o site aparece completo e estático.
- Scroll suave com inércia: Lenis 1.1.13 (unpkg). No celular o toque continua
  nativo.
- Cursos: a seção trava e os cards andam da direita para a esquerda com o
  scroll; no fim aparece "Entrar na área do aluno" e a página segue.
- Abertura (primeira visita da sessão, em qualquer página): o ícone se preenche,
  vira uma janela e dá zoom até revelar a página. Para ver de novo, abra uma aba
  anônima.
- Transição entre páginas: ao clicar num link interno, quadradinhos nas cores da
  marca cobrem a tela da direita para a esquerda; na página seguinte eles se
  desfazem no mesmo sentido. Tamanho do quadradinho: `--pixel` no `styles.css`
  (32 px; 24 px no celular). As cores ficam em `PIXEL_COLORS` no `transition.js`
  (carregado no início do `<body>`, sem defer, para a revelação começar no primeiro quadro);
  o padrão `PIXEL_TABLE` precisa ser o mesmo da imagem `--pixel-pattern` do CSS.
- Se o script falhar, o véu some sozinho em 6 s.

## Tipografia

- Inter Tight (marca), local em `assets/fonts`.
- Playfair Display itálico (Google Fonts) nos acentos. Dentro de títulos em
  negrito ele acompanha o peso do título. Para remover, apague o `<link>` do Google Fonts e a
  variável `--serif` passa a usar Georgia.

## Cache

Ao publicar mudanças no CSS ou JS, aumente o `?v=` nos links de `index.html`
e `sobre.html` para o navegador buscar a versão nova.

## Testar localmente

```powershell
python -m http.server 8080
```

Depois acesse `http://localhost:8080`.

## Observações

- Não há depoimentos, preços ou credenciais inventados.
- Os três cursos estão no site para ilustrar o layout; os textos de cada card
  são propostas e devem ser revisados quando os cursos forem publicados.

## Menu

O menu só leva a páginas (Cursos, Aulas ao vivo, Sobre), sem âncoras da home.
Ao criar uma página nova, copie o cabeçalho e o rodapé de uma página existente
e acrescente o link nos três menus (desktop, mobile e rodapé) de todas as páginas.

### Movimento nas páginas internas
`innerMotion()` no `script.js` anima Cursos, Aulas ao vivo e Sobre: títulos sobem
palavra por palavra e deslizam de leve com o scroll, textos e cards entram em
sequência e números/ícones seguem o scroll (parallax). Para animar um elemento
novo, inclua o seletor dele na lista `items` (entrada) ou `parallax`.

### Celular e tablet (até 860 px)
A página rola normalmente, só com as animações de entrada dos elementos.
Ficam só no computador (`isDesktop` no `script.js`): scroll suave (Lenis), seção
de cursos travada com cards na horizontal, parallax e a revelação da foto na
página Sobre. O texto em arco gira com o scroll também no celular. No celular, os cursos viram um carrossel de
arrastar com o dedo (com o aviso "Arraste para ver os cursos"), os cards
"Let's meet / practice / talk" ficam um embaixo do outro, títulos e textos fora
de cards ficam centralizados e, ao tocar num item do menu, a transição cobre o
menu aberto.
