/*
     function seria passos com um nome.
                       Escrevemos uma vez e usamos (chamamos) várias vezes.
     addEventListener("click", ...) -> "quando clicarem aqui, faça isto".
     document.querySelector("#algo") -> "ache na página o elemento
                       que tem id='algo'". O "#" significa id.
     [ ] (array) "uma lista de coisas. Ex: os itens do carrinho.
     { } (objeto) uma "ficha" com campos. Ex: {name:"Bacon", price:29}
     localStorage uma gavetinha no navegador onde guardamos dados.
                       Eles continuam lá mesmo se fechar o site.
   IMPORTANTE: a ORDEM dos blocos importa! Um bloco usa caixinhas
   criadas nos blocos de cima. Por isso, evite trocar a ordem.
*/


/* 
TROCAR DE PÁGINA 
   
   O site tem 5 "páginas" dentro do mesmo arquivo só uma aparece de cada vez.
   Cada botão do menu tem no HTML um data-page="nome-da-página".
   O JavaScript lê esse nome e mostra a página certa.
 */

// Pega TODOS os botões do menu (as abas)
const navTabs = document.querySelectorAll("button.abas");

// Pega TODAS as páginas do site
const pages = document.querySelectorAll(".page");

// RECEITA "showPage": recebe o nome de uma página (ex: "sabores") e:
//   1) mostra só a página com esse nome (as outras ficam escondidas)
//   2) destaca só a aba correspondente no menu
//   3) volta ao topo da tela, para a página nova não abrir "no meio"
function showPage(id) {
    // Para cada página: se o id dela for igual ao pedido, liga "active"; senão, desliga
    pages.forEach(page => page.classList.toggle("active", page.id === id));

    // Para cada aba: mesma ideia (a aba "acesa" é a da página aberta)
    navTabs.forEach(tab => tab.classList.toggle("active", tab.dataset.page === id));

    // Rola a tela para o topo
    window.scrollTo(0, 0);
}

// Quando clicar numa aba, chama a receita com o nome da página dessa aba
navTabs.forEach(tab => {
    tab.addEventListener("click", () => showPage(tab.dataset.page));
});

// Botoes soltos pelo site (como "Ver sabores" e "Pedir agora")
// usam data-goto="nome-da-página" e fazem a mesma coisa
document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.goto));
});

// Ao abrir o site, a primeira página mostrada é a de Início
showPage("inicio");


/*
 MODO ESCURO
  
   O botão "Escuro/Claro" liga e desliga a classe "dark-mode" no
   corpo do site. O CSS cuida de trocar as cores. Aqui também
   guardamos a escolha na gavetinha (localStorage), para o site
   lembrar do tema na próxima visita.
 */

// O botão de tema e o corpo da página
const themeToggleButton = document.querySelector("#theme-toggle");
const bodyElement = document.body;

// Procura na gavetinha se o visitante já tinha escolhido o tema escuro
const savedTheme = localStorage.getItem("brasa_theme");

// Se tinha escolhido escuro: liga o modo escuro e muda o texto do botão
if (savedTheme === "dark") {
    bodyElement.classList.add("dark-mode");
    themeToggleButton.textContent = "☀️ Claro";
}

// A cada clique no botão:
themeToggleButton.addEventListener("click", () => {
    // Liga se estava desligado, desliga se estava ligado
    bodyElement.classList.toggle("dark-mode");

    // Pergunta: o modo escuro está ligado agora? (resposta: sim/não)
    const isDark = bodyElement.classList.contains("dark-mode");

    // Troca o texto do botão conforme o tema
    themeToggleButton.textContent = isDark ? "☀️ Claro" : "🌙 Escuro";

    // Guarda a escolha na gavetinha
    localStorage.setItem("brasa_theme", isDark ? "dark" : "light");
});

/* 
 CARRINHO DE COMPRAS

   Como funciona: o carrinho é uma LISTA (cartArray) de itens.
   Cada item é uma ficha: { name: "Bacon", price: 29 }.
   Toda vez que a lista muda, a gente:
     1) guarda a lista na gavetinha (localStorage)
     2) APAGA o carrinho da tela e DESENHA tudo de novo
 */

//a lista do carrinho 
// Pega a lista salva na gavetinha. Se não tiver nada salvo, começa vazia: []
let cartArray = JSON.parse(localStorage.getItem("brasa_cart")) || [];
// let   = a caixinha pode receber outro valor depois.
   // const / let "guardar uma informação numa caixinha com nome".
//  Passo 2: achar na página os elementos do carrinho 
const cartBtn = document.querySelector("#cartão-btn");                    // botão "Carrinho" do topo
const cartBadge = document.querySelector("#cart-badge");                // bolinha com o número de itens
const cartModal = document.querySelector("#cart-modal");                // a janela do carrinho
const cartClose = document.querySelector("#cart-close");                // o "×" da janela
const cartList = document.querySelector("#cart-list");                  // a lista de itens
const cartEmptyMsg = document.querySelector("#cart-empty-msg");         // texto "carrinho vazio"
const cartTotalRow = document.querySelector("#cart-total");             // a linha do total
const cartTotalValue = document.querySelector("#cart-total-value");     // o valor do total
const cartCheckoutBtn = document.querySelector("#cart-checkout-btn");   // botão "Finalizar pedido"
const modalCartSummary = document.querySelector("#modal-cart-summary"); // resumo dentro da janela de pedido

//  receita que SOMA os preços 
// reduce() percorre a lista: começa em 0 e vai somando o preço de cada item
function cartTotal() {
    return cartArray.reduce((sum, item) => sum + item.price, 0);
}

// receita que SALVA e REDESENHA
function saveCart() {
    // Transforma a lista em texto e guarda na gavetinha
    localStorage.setItem("brasa_cart", JSON.stringify(cartArray));
    // Redesenha o carrinho na tela
    renderCart();
}

//  receita que DESENHA o carrinho 
// Atualiza: a bolinha do topo, a lista de itens e o total.
function renderCart() {

    // Bolinha vermelha: só aparece se houver itens; mostra a quantidade
    cartBadge.style.display = cartArray.length > 0 ? "flex" : "none";
    cartBadge.textContent = cartArray.length;

    // Apaga a lista que estava na tela (vamos desenhar de novo)
    cartList.innerHTML = "";

    if (cartArray.length === 0) {
        // CARRINHO VAZIO: mostra o aviso e esconde o total
        cartEmptyMsg.style.display = "block";
        cartTotalRow.style.display = "none";

    } else {
        // CARRINHO COM ITENS: esconde o aviso e mostra o total
        cartEmptyMsg.style.display = "none";
        cartTotalRow.style.display = "flex";

        // Para cada item da lista, cria uma linha na tela
        cartArray.forEach((item, index) => {

            // A linha (<li>) do item
            const li = document.createElement("li");
            li.classList.add("cart-item");

            // O nome do item
            const nameSpan = document.createElement("span");
            nameSpan.textContent = item.name;

            // O lado direito da linha (preço + botão remover)
            const right = document.createElement("span");

            // O preço
            const priceSpan = document.createElement("span");
            priceSpan.classList.add("cart-item-price");
            priceSpan.textContent = `R$ ${item.price}`;

            // O botão "Remover"
            const removeBtn = document.createElement("button");
            removeBtn.classList.add("cart-remove");
            removeBtn.textContent = "Remover";

            // Ao clicar em Remover: tira ESTE item da lista (splice) e salva
            removeBtn.addEventListener("click", () => {
                cartArray.splice(index, 1);
                saveCart();
            });

            // Monta a linha: coloca as peças uma dentro da outra
            right.appendChild(priceSpan);
            right.appendChild(removeBtn);
            li.appendChild(nameSpan);
            li.appendChild(right);
            cartList.appendChild(li);
        });

        // Escreve o valor total
        cartTotalValue.textContent = `R$ ${cartTotal()}`;
    }
}


/* 
    MONTADOR DE PIZZA (TAMANHOS E SABORES)
  
   A pizza tem tamanho, e o tamanho define quantos sabores cabem:
     Brotinho = 1 sabor | Normal = 2 sabores | Grande = 4 sabores
   Os sabores escolhidos ficam numa lista TEMPORÁRIA (building).
   Quando a pizza é "fechada", ela vira UM item do carrinho.
 */

// Tabela de tamanhos 
// label  = nome do tamanho         slices = número de fatias
// max    = maximo de sabores       key    = qual preço usar no card
//          (pb = preço brotinho, pn = normal, pg = grande)
const SIZES = {
    b: { label: "Brotinho", slices: 4,  max: 1, key: "pb" },
    n: { label: "Normal",   slices: 8,  max: 2, key: "pn" },
    g: { label: "Grande",   slices: 16, max: 4, key: "pg" }
};

// O tamanho escolhido agora (começa no Brotinho, letra "b")
let currentSize = "b";

// A pizza em montagem: lista de sabores escolhidos. Ex: [{id, name, price}]
let building = [];

// Achar na página os elementos do montador 
const sizeButtons = document.querySelectorAll(".size-btn");              // os 3 botões de tamanho
const flavorCards = document.querySelectorAll(".flavors-grid .card");    // todos os cards de sabor
const builderTitle = document.querySelector("#builder-title");           // "Sua pizza: Brotinho"
const builderCount = document.querySelector("#builder-count");           // "0/1 sabor"
const builderList = document.querySelector("#builder-list");             // etiquetas dos sabores
const builderHint = document.querySelector("#builder-hint");             // frase de dica
const builderCloseBtn = document.querySelector("#builder-close");        // botão "Fechar pizza"
const builderClearBtn = document.querySelector("#builder-clear");        // botão "Limpar"

// Receita: descobrir o preço de um card no tamanho pedido 
// O preço fica escrito no HTML como texto ("62"); Number() transforma em número.
function priceOf(card, size) {
    return Number(card.dataset[SIZES[size].key]);
}

// Receita: mostrar em TODOS os cards o preço do tamanho atual 
function renderPrices() {
    flavorCards.forEach(card => {
        card.querySelector(".price").textContent = `R$ ${priceOf(card, currentSize)}`;
    });
}

// Receita: DESENHAR o quadro "Sua pizza"
// "message" é opcional: se vier uma mensagem, ela aparece como dica.
function renderBuilder(message) {
    const s = SIZES[currentSize];   // dados do tamanho atual

    // Título e contador (ex: "Sua pizza: Normal (8 fatias)" e "1/2 sabores")
    builderTitle.textContent = `Sua pizza: ${s.label} (${s.slices} fatias)`;
    builderCount.textContent = `${building.length}/${s.max} ${s.max === 1 ? "sabor" : "sabores"}`;

    // Apaga as etiquetas antigas e desenha as atuais
    builderList.innerHTML = "";
    building.forEach((flavor, index) => {

        // A etiqueta com o nome do sabor
        const li = document.createElement("li");
        li.classList.add("chip");
        li.textContent = flavor.name;

        // O botãozinho "×" para tirar o sabor
        const removeX = document.createElement("button");
        removeX.textContent = "×";
        removeX.setAttribute("aria-label", `Tirar ${flavor.name}`);   // texto para leitores de tela
        removeX.addEventListener("click", () => {
            building.splice(index, 1);   // tira este sabor da lista
            renderBuilder();             // redesenha o quadro
        });

        li.appendChild(removeX);
        builderList.appendChild(li);
    });

    // Os botões "Fechar" e "Limpar" só funcionam se houver sabor escolhido
    builderCloseBtn.disabled = building.length === 0;
    builderClearBtn.disabled = building.length === 0;

    // A dica: usa a mensagem recebida; se não veio, escolhe uma conforme a situação
    builderHint.textContent = message || (building.length === 0
        ? "Escolha os sabores abaixo."
        : `Faltam ${s.max - building.length} para completar. Ou feche a pizza com ${building.length === 1 ? "1 sabor" : building.length + " sabores"}.`);
}

//Receita: FECHAR a pizza e mandar para o carrinho 
// O preço da pizza é o do sabor MAIS CARO entre os escolhidos.
function closeBuilder() {
    // Se não há sabores, não faz nada
    if (building.length === 0) return;

    const s = SIZES[currentSize];

    // Math.max pega o maior preço da lista de sabores
    const price = Math.max(...building.map(flavor => flavor.price));

    // Cria UM item no carrinho. Ex: "Pizza Normal (8 fatias): Bacon + Calabresa"
    cartArray.push({
        name: `Pizza ${s.label} (${s.slices} fatias): ${building.map(flavor => flavor.name).join(" + ")}`,
        price: price
    });

    // Esvazia a montagem, salva o carrinho e avisa o cliente
    building = [];
    saveCart();
    renderBuilder("Pizza adicionada ao carrinho! Monte outra ou abra o carrinho.");
}

//  Clique nos botões de TAMANHO 
// Trocar de tamanho muda os preços e REINICIA a montagem.
sizeButtons.forEach(button => {
    button.addEventListener("click", () => {

        // Clicou no tamanho que já estava escolhido? Não faz nada
        if (button.dataset.size === currentSize) return;

        // Guarda o novo tamanho
        currentSize = button.dataset.size;

        // Deixa "ativo" (destacado) só o botão clicado
        sizeButtons.forEach(b => b.classList.toggle("active", b === button));

        // Lembra se havia sabores (para avisar que a montagem foi reiniciada)
        const tinhaSabores = building.length > 0;
        building = [];

        // Atualiza preços e quadro
        renderPrices();
        renderBuilder(tinhaSabores ? "Tamanho trocado: a montagem foi reiniciada." : undefined);
    });
});

//Clique em "Fechar pizza" e em "Limpar"
builderCloseBtn.addEventListener("click", closeBuilder);
builderClearBtn.addEventListener("click", () => {
    building = [];
    renderBuilder();
});


/* 
   BOTÕES "+ ADICIONAR" (SABORES E BEBIDAS)
  
   - Botão de SABOR   -> entra na pizza em montagem (bloco 04).
   - Botão de BEBIDA  -> vai direto para o carrinho.
 */

//a. Botões dos SABORES 
document.querySelectorAll(".card.flavor .add-cart-btn").forEach(button => {
    button.addEventListener("click", () => {

        // closest(".card") sobe do botão até o card que o contém
        const card = button.closest(".card");
        const id = Number(card.dataset.id);
        const s = SIZES[currentSize];

        // Se o sabor já está na pizza, avisa e para
        if (building.some(flavor => flavor.id === id)) {
            renderBuilder("Esse sabor já está na pizza. Escolha outro.");
            return;
        }

        // Coloca o sabor na lista da pizza em montagem
        building.push({
            id: id,
            name: card.dataset.name,
            price: priceOf(card, currentSize)
        });

        // O botão mostra "Adicionado ✓" por 1 segundo e volta ao normal
        button.textContent = "Adicionado ✓";
        setTimeout(() => { button.textContent = "+ Adicionar"; }, 1000);

        // Chegou ao limite de sabores do tamanho? A pizza fecha sozinha.
        if (building.length >= s.max) {
            closeBuilder();
        } else {
            renderBuilder();
        }
    });
});

//. Botões das BEBIDAS
document.querySelectorAll(".card.drink .add-cart-btn").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".card");

        // Coloca a bebida direto no carrinho e salva
        cartArray.push({
            name: card.dataset.name,
            price: Number(card.dataset.price)
        });
        saveCart();

        // O botão mostra "Adicionado ✓" por 1 segundo
        button.textContent = "Adicionado ✓";
        setTimeout(() => { button.textContent = "+ Adicionar"; }, 1000);
    });
});


/*
    abrir janela do carrinho de compra
 
   A janela aparece quando ganha a classe "active" e some quando
   a perde (o CSS cuida do visual).
*/

// Clicar em "Carrinho" no topo: abre a janela
cartBtn.addEventListener("click", () => cartModal.classList.add("active"));

// Clicar no "×": fecha a janela
cartClose.addEventListener("click", () => cartModal.classList.remove("active"));

// Clicar no fundo escuro (fora da caixa) também fecha
cartModal.addEventListener("click", (e) => {
    if (e.target === cartModal) cartModal.classList.remove("active");
});


/* 
   7 DESENHAR TUDO AO ABRIR O SITE

   Logo que a página carrega, desenhamos o carrinho (com o que já
   estava salvo), os preços e o quadro da pizza.
*/
renderCart();
renderPrices();
renderBuilder();


/* 
   8 JANELA DE FINALIZAR PEDIDO
  
   Aqui o cliente preenche nome, WhatsApp, endereço e pagamento.
   Ao enviar, conferimos os dados; se estiver tudo certo, o pedido
   é guardado e o carrinho é esvaziado.
*/

// Achar na página os elementos da janela
const checkoutModal = document.querySelector("#checkout-modal");     // a janela
const checkoutClose = document.querySelector("#checkout-close");     // o "×"
const checkoutForm = document.querySelector("#checkout-form");       // o formulário
const userNameInput = document.querySelector("#user-name");          // campo Nome
const userWhatsappInput = document.querySelector("#user-whatsapp");  // campo WhatsApp
const userAddressInput = document.querySelector("#user-address");    // campo Endereço
const userPaymentInput = document.querySelector("#user-payment");    // campo Pagamento
const modalFeedback = document.querySelector("#Modal-feedback");     // mensagem de resposta

//  Regra do número de WhatsApp (expressão regular)
// Aceita: (11) 91234-5678  11 91234-5678  11912345678
// Exige o DDD com 2 dígitos.
const whatsappRegex = /^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/;

// Receita: mostrar o resumo do carrinho dentro da janela de pedido
function renderModalCartSummary() {

    // Carrinho vazio: não mostra nada
    if (cartArray.length === 0) {
        modalCartSummary.innerHTML = "";
        return;
    }

    // map() transforma cada item numa linha de HTML
    const itemsHtml = cartArray.map(item =>
        `<li class="cart-item"><span>${item.name}</span><span class="cart-item-price">R$ ${item.price}</span></li>`
    ).join("");

    // Escreve a lista + a linha do total
    modalCartSummary.innerHTML =
        `<ul class="cart-list" style="margin:14px 0 0;">${itemsHtml}</ul>` +
        `<div class="cart-total"><span>Total</span><span>R$ ${cartTotal()}</span></div>`;
}

//abrir e fechar a janela de pedido 
function openCheckoutModal() {
    renderModalCartSummary();                     // atualiza o resumo
    checkoutModal.classList.add("active");        // mostra a janela
}

function closeCheckoutModal() {
    checkoutModal.classList.remove("active");     // esconde a janela
    modalFeedback.textContent = "";               // limpa a mensagem
    checkoutForm.reset();                         // limpa os campos
}

//Botão "Finalizar pedido" (dentro da janela do carrinho)
cartCheckoutBtn.addEventListener("click", () => {

    // Carrinho vazio: mostra o aviso em vermelho e não deixa avançar
    if (cartArray.length === 0) {
        cartEmptyMsg.style.display = "block";
        cartEmptyMsg.style.color = "var(--fire)";
        return;
    }

    // Tem itens: tira o vermelho do aviso, fecha o carrinho e abre o pedido
    cartEmptyMsg.style.color = "";
    cartModal.classList.remove("active");
    openCheckoutModal();
});

//Fechar a janela de pedido (pelo "×" ou clicando no fundo escuro)
checkoutClose.addEventListener("click", closeCheckoutModal);
checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
});

//Lista dos pedidos já feitos
// (É criada aqui porque o envio do formulário, logo abaixo, precisa dela.
//  O desenho da lista na tela fica no bloco [11].)
let ordersArray = JSON.parse(localStorage.getItem("brasa_pedidos")) || [];

//Quando o cliente clica em "Confirmar pedido"
checkoutForm.addEventListener("submit", async (e) => {

    // Impede o navegador de recarregar a página (comportamento padrão do formulário)
    e.preventDefault();

    // Pega o que o cliente digitou (trim() tira espaços sobrando nas pontas)
    const nome = userNameInput.value.trim();
    const whatsapp = userWhatsappInput.value.trim();
    const endereco = userAddressInput.value.trim();
    const pagamento = userPaymentInput.value;

    //Conferindo os dados. Se algo estiver errado: avisa e PARA (return)

    // Nome com menos de 3 letras
    if (nome.length < 3) {
        modalFeedback.style.color = "var(--fire)";
        modalFeedback.textContent = "Informe seu nome completo.";
        return;
    }

    // WhatsApp fora do formato aceito
    if (!whatsappRegex.test(whatsapp)) {
        modalFeedback.style.color = "var(--fire)";
        modalFeedback.textContent = "WhatsApp inválido. Inclua o DDD, ex: (11) 91234-5678.";
        return;
    }

    // Endereço muito curto
    if (endereco.length < 8) {
        modalFeedback.style.color = "var(--fire)";
        modalFeedback.textContent = "Informe o endereço de entrega completo.";
        return;
    }

    // Carrinho vazio
    if (cartArray.length === 0) {
        modalFeedback.style.color = "var(--fire)";
        modalFeedback.textContent = "Seu carrinho está vazio.";
        return;
    }

    //Tudo certo: enviando o pedido

    // Desativa o botão para o cliente não clicar duas vezes
    const submitBtn = checkoutForm.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    modalFeedback.style.color = "var(--muted)";
    modalFeedback.textContent = "Enviando pedido...";

    // try = "tente fazer isto". Se der erro, o "catch" cuida. O "finally" roda sempre.
    try {
        // Envia o pedido para o servidor (criar_pedido.php), que grava no banco
const resp = await fetch("criar_pedido.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, whatsapp, endereco, pagamento, itens: cartArray })
});
const resultado = await resp.json();
if (!resp.ok || !resultado.ok) throw new Error(resultado.erro || "Erro");

// Número do pedido: vem do banco
const numero = resultado.numero;
        // unshift() coloca o pedido novo no INÍCIO da lista
        ordersArray.unshift({
            numero: numero,
            data: new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
            nome, whatsapp, endereco, pagamento,
            itens: cartArray.map(item => item.name),
            total: cartTotal(),
            delivered: false      // "false" = ainda não foi entregue
        });

        // Salva a lista e desenha a página Pedidos bloco 11
        saveAndRenderOrders();

        // Mensagem verde de sucesso
        modalFeedback.style.color = "#3f8f5f";
        modalFeedback.textContent = `Recebido, ${nome}! Pedido nº ${numero} a caminho do forno. Entrega em até 1h.`;

        // Esvazia o carrinho (o pedido foi finalizado)
        cartArray = [];
        saveCart();

        // Fecha a janela sozinha depois de 3 segundos
        setTimeout(closeCheckoutModal, 3000);

    } catch (erro) {
        // Algo deu errado: avisa o cliente
        modalFeedback.style.color = "var(--fire)";
        modalFeedback.textContent = "Não foi possível enviar o pedido. Tente novamente.";

    } finally {
        // Acontecendo erro ou não, reativa o botão
        submitBtn.disabled = false;
    }
});


/*
   9 AVISO DE PROMOÇÃO
  
   Esta faixa vermelha NÃO está no HTML: o JavaScript cria ela do
   zero e coloca no topo da página Início, 1,2 segundo depois que o
   site abre. O cliente pode fechar clicando no "×".
*/

// O lugar onde o aviso será colocado (a faixa do título)
const heroSection = document.querySelector(".hero");

// RECEITA que cria o aviso
function criarAlertaDinamico() {

    // Se o aviso já existe, não cria outro
    if (document.querySelector(".dynamic-alert-banner")) return;

    // A faixa
    const alertBanner = document.createElement("div");
    alertBanner.classList.add("dynamic-alert-banner");

    // O texto da promoção
    const alertText = document.createElement("p");
    alertText.classList.add("dynamic-alert-text");
    alertText.innerHTML = "<strong>Promoção:</strong> às terças, refrigerante 2L grátis na pizza Grande!";

    // O botão "×" que fecha o aviso
    const alertCloseBtn = document.createElement("button");
    alertCloseBtn.classList.add("dynamic-alert-close");
    alertCloseBtn.textContent = "×";
    alertCloseBtn.setAttribute("aria-label", "Fechar alerta");
    alertCloseBtn.addEventListener("click", () => alertBanner.remove());   // remove o aviso da tela

    // Monta o aviso:botão dentro da faixa
    alertBanner.appendChild(alertText);
    alertBanner.appendChild(alertCloseBtn);

    // prepend() coloca o aviso no COMEÇO da faixa do título
    if (heroSection) heroSection.prepend(alertBanner);
}

// Chama a receita depois de 1200 milésimos de segundo (1,2 s)
setTimeout(criarAlertaDinamico, 1200);


/*
   10 BUSCA DE SABORES

   A cada letra digitada, olhamos todos os cards de sabor:
   se o nome ou a descrição tiver o que foi digitado, o card
   aparece; senão, some.
*/

// O campo de busca e a mensagem "Nenhum sabor encontrado"
const searchInput = document.querySelector("#feature-search");
const noResultsMsg = document.querySelector("#no-results");

// Só ativa a busca se o campo e os cards existirem
if (searchInput && flavorCards.length > 0) {

    // O evento "input" acontece a cada letra digitada
    searchInput.addEventListener("input", (e) => {

        // O que foi digitado, em minúsculas e sem espaços nas pontas
        // (minúsculas para "Queijo" e "queijo" serem tratados igual)
        const term = e.target.value.toLowerCase().trim();

        // Contador de quantos cards ficaram visíveis
        let visible = 0;

        flavorCards.forEach(card => {
            // Junta nome + descrição do card (o preço fica de fora de propósito
            const texto = (card.dataset.name + " " + card.querySelector("p").textContent).toLowerCase();

            // includes() responde: "o texto contém o que foi digitado?"
            const match = texto.includes(term);

            // Mostra o card se combinou; esconde se não
            card.style.display = match ? "flex" : "none";

            // Se combinou, soma 1 no contador
            if (match) visible++;
        });

        // Se nenhum card apareceu, mostra a mensagem "Nenhum sabor encontrado"
        noResultsMsg.style.display = (visible === 0) ? "block" : "none";
    });
}


/*
   11 pedidos

   Mesma ideia do carrinho: uma LISTA de pedidos
   criada no bloco 08 é guardada na gavetinha, e a tela é
   apagada e redesenhada a partir dela.
   - Clicar no pedido  -> marca/desmarca como entregue.
   - Clicar em Excluir -> apaga o pedido.
*/

// Onde a lista aparece e a mensagem "nenhum pedido"
const orderList = document.querySelector("#order-list");
const orderEmpty = document.querySelector("#order-empty");

//  guarda a lista na gavetinha e redesenha a tela
function saveAndRenderOrders() {
    localStorage.setItem("brasa_pedidos", JSON.stringify(ordersArray));
    renderOrders();
}

//desenha todos os pedidos na tela
function renderOrders() {

    // Segurança: se a lista não existir na página, não faz nada
    if (!orderList) return;

    // Apaga o que estava na tela
    orderList.innerHTML = "";

    // Mostra "Você ainda não fez nenhum pedido" só se a lista estiver vazia
    orderEmpty.style.display = ordersArray.length === 0 ? "block" : "none";

    // Para cada pedido, cria um bloco na tela
    ordersArray.forEach((order, index) => {

        // O bloco do pedido
        const li = document.createElement("li");
        li.classList.add("order-item");

        // Se já foi entregue, ganha a classe completed (fica apagado e riscado)
        if (order.delivered) li.classList.add("completed");

        //  A parte do texto do pedido 
        const info = document.createElement("div");
        info.classList.add("order-info");

        // Linha 1: número, data e (se for o caso) "entregue"
        const title = document.createElement("strong");
        title.textContent = `Pedido nº ${order.numero} · ${order.data}${order.delivered ? " · entregue" : ""}`;

        // Linha 2: os itens do pedido separados por  | 
        const itens = document.createElement("p");
        itens.textContent = order.itens.join(" | ");

        // Linha 3: total, forma de pagamento e endereço
        const meta = document.createElement("p");
        meta.textContent = `Total R$ ${order.total} · ${order.pagamento} · ${order.endereco}`;

        // Coloca as 3 linhas dentrodo texto
        info.appendChild(title);
        info.appendChild(itens);
        info.appendChild(meta);

        // Clicar no texto: inverte entregue  e desenha
        info.addEventListener("click", () => {
            ordersArray[index].delivered = !ordersArray[index].delivered;
            saveAndRenderOrders();
        });

        //O botão Excluir 
        const deleteBtn = document.createElement("button");
        deleteBtn.classList.add("task-delete-btn");
        deleteBtn.textContent = "Excluir";
        deleteBtn.addEventListener("click", () => {
            ordersArray.splice(index, 1);   // tira este pedido da lista
            saveAndRenderOrders();
        });

        // Monta o bloco e coloca na lista da tela
        li.appendChild(info);
        li.appendChild(deleteBtn);
        orderList.appendChild(li);
    });
}

// Desenha os pedidos já salvos assim que o site abre
renderOrders();


/*
   12 SORTEIO DO PIZZAIOLO

   Ao clicar no botão, o site "finge consultar" o pizzaiolo
   (espera 1,1 segundo) e depois sorteia uma frase da lista.
   Não há inteligência artificial: é só um sorteio.
*/

// Achar na página os elementos do sorteio
const aiGenerateBtn = document.querySelector("#ai-generate-btn");   // o botão
const aiResultBox = document.querySelector("#ai-result-box");       // a caixa do resultado
const aiOutputText = document.querySelector("#ai-output-text");     // o texto da sugestão

// A lista de sugestões possíveis (quer outra? É só adicionar uma linha entre aspas!)
const sugestoes = [
    "Hoje o dia pede Calabresa: clássica, de queijo bem derretido e cebola.",
    "Que tal Filé com fritas? É o carro-chefe da casa por um bom motivo.",
    "Quer algo cremoso? Frango com catupiry nunca decepciona.",
    "Dia de dividir: peça uma Grande e monte 4 sabores, 2 salgados e 2 doces.",
    "Para fechar bem, uma Prestígio de sobremesa: chocolate, coco e leite condensado.",
    "Queijo é sua praia? A 4 queijos tem mussarela, gorgonzola, parmesão e provolone."
];

// Só ativa se o botão existir
if (aiGenerateBtn) {

    aiGenerateBtn.addEventListener("click", async () => {

        // Desativa o botão e mostra mensagens de "espera"
        aiGenerateBtn.disabled = true;
        aiGenerateBtn.textContent = "Consultando o pizzaiolo...";
        aiResultBox.style.display = "block";
        aiOutputText.textContent = "Abrindo o forno...";

        try {
            // Espera 1,1 segundo (simulando uma consulta)
            await new Promise(resolve => setTimeout(resolve, 1100));

            // Sorteia um número de posição na lista:
            // Math.random() dá um número entre 0 e 1; multiplicando pelo tamanho da
            // lista e arredondando para baixo (Math.floor), sai uma posição válida.
            const i = Math.floor(Math.random() * sugestoes.length);

            // Mostra a sugestão sorteada
            aiOutputText.textContent = sugestoes[i];

        } catch (err) {
            // Se algo der errado, avisa
            aiOutputText.textContent = "Não foi possível sortear agora.";

        } finally {
            // Dando certo ou não, o botão volta ao normal
            aiGenerateBtn.disabled = false;
            aiGenerateBtn.textContent = "Sortear outra sugestão";
        }
    });
}
