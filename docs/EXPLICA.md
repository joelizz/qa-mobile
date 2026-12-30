# Explicação do projeto

## O que este projeto prova

- Que sei montar teste mobile com Appium: servidor, driver, emulador, Chromedriver e CI.
- Que sei dizer o que muda entre emular um celular no navegador, usar um emulador Android e usar um aparelho.
- Que testo fluxo assíncrono em ambiente lento sem `sleep`.

O que ele **não** prova está em [Limites](#limites-deste-projeto).

## O caminho de um comando

```
teste (WebdriverIO) → servidor Appium → driver UiAutomator2 ┬→ Chromedriver → Chrome (a página)
                                                            └→ servidor UiAutomator2 no aparelho (teclado, rotação)
```

Um clique num `data-testid` vai pelo Chromedriver. Girar a tela e perguntar se o teclado está aberto vão pelo UiAutomator2, porque são coisas do sistema. O driver decide o caminho sozinho.

## Emulação do navegador, emulador e aparelho real

| | Emulação no navegador (`qa-web-e2e`) | Emulador Android (este projeto) | Aparelho real |
|---|---|---|---|
| O que é | Chrome do computador com tela pequena, toque e user agent trocados | Android de verdade numa máquina virtual, com o Chrome do Android | O telefone |
| Pega | Layout estreito, ponto de quebra do CSS, lógica da tela | O anterior, mais teclado do sistema, rotação, diálogos do Android e versão do Chrome no aparelho | O anterior, mais desempenho, bateria, rede móvel, câmera, biometria e mudanças do fabricante |
| Não pega | Teclado, rotação, sistema operacional | Desempenho real, sensores, particularidades de marca (Samsung, Xiaomi) | Só cobre os modelos que você tem |
| Custo | Segundos | Minutos para ligar | Compra e manutenção, ou nuvem de aparelhos |

Uso assim: a maior parte na emulação, que é barata; poucos fluxos no emulador; aparelho real para o que depende de hardware e antes de uma versão importante.

## Web mobile, nativo e híbrido

| Tipo | O que é | Como se localiza |
|---|---|---|
| Web mobile (este projeto) | Site aberto no Chrome | CSS, `data-testid` |
| Nativo | App com componentes do Android ou iOS | `accessibility id`, `resource-id`, UiAutomator; XPath em último caso |
| Híbrido | App nativo com páginas web dentro (WebView) | Os dois, trocando de contexto |

**Contexto** é onde o Appium procura os elementos: `NATIVE_APP` ou `WEBVIEW_<pacote>` (no Chrome, `CHROMIUM`). Com `browserName: 'Chrome'` a sessão já começa no contexto web.

Para testar um app nativo eu mudaria:

- **Capabilities**: sai `browserName`; entra `appium:app` (caminho do APK) ou `appium:appPackage` com `appium:appActivity`.
- **Localizadores**: `$('~login-submit')` (`accessibility id`) no lugar de `[data-testid=...]`. O desenvolvimento precisa preencher esse identificador, como faz com o `data-testid`.
- **Preparação**: instalar o app e limpar os dados dele, em vez de abrir uma URL e limpar o `localStorage`.
- **Chromedriver**: some, a não ser que haja WebView. Num híbrido, `driver.switchContext(...)` antes de mexer na parte web.

A estrutura (Page Objects, esperas, CI) continuaria igual.

## Por que cada ferramenta

| Ferramenta | Motivo |
|---|---|
| Appium | Usa o protocolo WebDriver e serve para web, nativo e híbrido, em Android e iOS. |
| UiAutomator2 | Driver oficial do Appium para Android. |
| WebdriverIO | Cliente em TypeScript com suporte próprio ao Appium: o `@wdio/appium-service` liga e desliga o servidor, e as asserções já tentam de novo. O Playwright não usa Appium. |
| Appium 3, e não o 4 | O WebdriverIO 10 declara suporte ao 3. O driver UiAutomator2 9 ou mais novo exige o 4, por isso o driver fica na linha 8. |
| `android-emulator-runner` | Instala a imagem, cria o aparelho, espera o boot e desliga no fim. |

**E Maestro ou Detox?** O Maestro usa YAML e é rápido de começar: bom para poucos fluxos de um app nativo e time sem programador de teste. O Detox é para React Native: sabe quando o app está ocioso e por isso é mais estável, mas só serve para esse caso. Para um site no Chrome do Android, em TypeScript, o Appium é o que encaixa.

## Por que cada padrão

- **`10.0.2.2`** (`wdio.conf.ts`): dentro do emulador, `localhost` é o próprio emulador. `10.0.2.2` é a máquina que o hospeda. Fica em `BASE_URL` porque num aparelho real seria o IP da máquina na rede.
- **`maxInstances: 1`** (`wdio.conf.ts`): há um aparelho só. Duas sessões ao mesmo tempo disputariam a tela.
- **`allowInsecure: 'uiautomator2:chromedriver_autodownload'`** (`wdio.conf.ts`): o Chromedriver tem de ser da mesma versão principal do Chrome do aparelho. O Appium baixa o certo sozinho. É recurso "inseguro" porque um cliente faz o servidor baixar arquivo; por isso libero só este, em vez de `relaxedSecurity`, e o servidor escuta só em `127.0.0.1`.
- **`chromedriverGrantPermissions`** (`wdio.conf.ts`): do Android 13 em diante o Chrome pede permissão de notificação, num diálogo do sistema que cobriria a página.
- **Tempos limite altos** (`wdio.conf.ts`): o padrão de 20 a 30 s é curto para um emulador recém-ligado no CI. Limite alto não deixa o teste lento: a espera termina assim que a condição é verdadeira.
- **`afterTest`** (`wdio.conf.ts`): hook do executor que grava a captura só quando o teste falha.
- **Page Object** (`test/pages/`): localizadores e ações num lugar só. São `get`, então o elemento é procurado de novo a cada uso e não fica velho quando o React redesenha. As asserções ficam nos testes.
- **`open` limpa o `localStorage`** (`login.page.ts`): o token fica lá, e sem isso o segundo teste começaria logado.
- **`waitUntilLoaded`** (`shop.page.ts`): espera produtos e pedidos. Sem isso, um pedido antigo que carregasse tarde seria confundido com o novo.
- **`placeOrder` compara antes e depois** (`shop.page.ts`): o id do pedido novo é o que não estava na lista. Não dependo da ordem nem de lista vazia. No `qa-web-e2e` leio o id da resposta da API; pelo Appium isso não é simples.
- **`toHaveText` com `wait`** (`orders.spec.ts`): repete a leitura até bater ou estourar o tempo.
- **"Continua cancelado"** (`orders.spec.ts`): para provar que algo *não* aconteceu, faço outro pedido depois e espero ele confirmar. Se o primeiro fosse confirmar, já teria confirmado.
- **`browser.execute` para medir as colunas** (`hasTwoColumns`, `shop.page.ts`): lê as duas posições na mesma hora, dentro da página. Em duas chamadas, a tela poderia girar no meio.
- **`visualViewport`** (`device.spec.ts`): o teclado não muda `window.innerHeight` no Chrome atual; muda a parte visível da página.
- **`afterEach` com `PORTRAIT`** (`device.spec.ts`): a rotação é do aparelho, não da página. Se não desfizer, vaza para o teste seguinte.
- **App mais lento** (`scripts/app-dir.mjs`): 8 s em `PROCESSING` dão tempo de chegar ao botão de cancelar num emulador.

### No CI (`.github/workflows/ci.yml`)

- **KVM**: aceleração por hardware da máquina virtual. Sem ela o boot leva muitos minutos.
- **Imagem `google_apis`**: vem com Chrome. A `default` e a `atd` não vêm.
- **Cache do aparelho virtual**: a primeira execução liga o emulador e salva o estado; as seguintes partem dele. O cache só é gravado se o job inteiro passar.
- **App antes do emulador**: a compilação da tela não disputa processador com o boot.
- **Versão do Chrome no log**: se o Chromedriver não casar, é a primeira coisa que vou querer saber.
- **Limite de tempo no passo, menor que o do job**: se o emulador travar, só o passo falha, e os relatórios ainda são publicados (`if: always()`).
- **Sem repetição automática de teste**: repetir até passar esconde instabilidade.

## Limites deste projeto

- É um site no Chrome, não um app nativo. Mostra Appium, emulador e CI, não localizadores nativos.
- Um aparelho, uma versão do Android. Nada de iOS.
- Emulador não mede desempenho e não tem as mudanças dos fabricantes.
- Escrevi os testes numa máquina sem emulador. Lá só dava para conferir tipos, configuração e a lógica contra uma página simulada no Chrome do computador. Quem valida de verdade é o CI.
- O login é feito pela tela em todos os testes. São poucos, então o custo é aceitável.

## O que eu faria diferente num projeto real

- Só levaria ao emulador o que a emulação do navegador não pega. Login e pedido ficariam no Playwright; aqui eles existem para mostrar a ferramenta.
- Aparelhos reais numa nuvem (BrowserStack, Sauce Labs, Firebase Test Lab), escolhidos pelos dados de uso dos clientes.
- Duas ou três versões do Android numa matriz, à noite, e uma só em cada pull request.
- Login pela API, com o token colocado no navegador, e um usuário por execução.
- Versão fixa da imagem e do emulador, para uma atualização não quebrar o CI sem aviso.

## Perguntas de entrevista que ele responde

**Emulação do navegador é teste mobile?** É teste web em tela pequena. Não tem teclado do sistema, rotação nem Android.

**Quando usar aparelho real?** Quando importa desempenho, hardware, rede móvel ou marca. Para regra de tela, a emulação basta.

**Como o Appium funciona?** É um servidor que recebe comandos WebDriver e repassa a um driver. No Android, o UiAutomator2 mexe no sistema e o Chromedriver mexe na página.

**O que é contexto?** Onde o Appium procura os elementos: nativo ou web. Num app híbrido, troco de contexto antes de mexer em cada parte.

**O que mais quebra em mobile web?** Chromedriver de versão diferente da do Chrome. Resolvo com o download automático.

**Como lida com lentidão do emulador?** Espera por condição com limite alto, nunca pausa fixa, e poucos testes nessa camada.

**Qual localizador usar em app nativo?** `accessibility id` primeiro: serve para Android e iOS e ajuda a acessibilidade. XPath por último, porque é lento e quebra fácil.

**Por que não Maestro ou Detox?** São para app nativo ou React Native. Aqui é site, em TypeScript.

**Como investiga uma falha que só acontece no CI?** Pelo artefato: captura de tela, log do Appium e log do app. A versão do Chrome sai no log do passo.
