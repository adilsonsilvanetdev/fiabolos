const menuButton = document.querySelector(".botao-menu");
const menu = document.querySelector("#menu-principal");
const janelaCarrinho = document.querySelector("[data-janela-carrinho]");
const botaoAbrirCarrinho = document.querySelector("[data-abrir-carrinho]");
const botaoFecharCarrinho = document.querySelector("[data-fechar-carrinho]");
const janelaFoto = document.querySelector("[data-janela-foto]");
const imagemAmpliada = document.querySelector("[data-foto-ampliada]");
const areaFotoAmpliada = document.querySelector("[data-area-foto-ampliada]");
const lupaFoto = document.querySelector("[data-lupa-foto]");
const botaoFecharFoto = document.querySelector("[data-fechar-foto]");

function abrirFoto(imagem) {
  if (!janelaFoto || !imagemAmpliada) return;
  imagemAmpliada.src = imagem.currentSrc || imagem.src;
  imagemAmpliada.alt = imagem.alt;
  if (typeof janelaFoto.showModal === "function") janelaFoto.showModal();
}

document.querySelectorAll(".produto > img").forEach((imagem) => {
  imagem.tabIndex = 0;
  imagem.setAttribute("role", "button");
  imagem.setAttribute("aria-label", `Ampliar foto: ${imagem.alt}`);
  imagem.addEventListener("click", () => abrirFoto(imagem));
  imagem.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      abrirFoto(imagem);
    }
  });
});

if (janelaFoto && botaoFecharFoto) {
  botaoFecharFoto.addEventListener("click", () => janelaFoto.close());
  janelaFoto.addEventListener("click", (evento) => {
    if (evento.target === janelaFoto) janelaFoto.close();
  });
  janelaFoto.addEventListener("close", () => lupaFoto?.classList.remove("visivel"));
}

if (imagemAmpliada && areaFotoAmpliada && lupaFoto) {
  imagemAmpliada.addEventListener("pointermove", (evento) => {
    const imagemRect = imagemAmpliada.getBoundingClientRect();
    const areaRect = areaFotoAmpliada.getBoundingClientRect();
    const x = evento.clientX - imagemRect.left;
    const y = evento.clientY - imagemRect.top;
    if (x < 0 || y < 0 || x > imagemRect.width || y > imagemRect.height) {
      lupaFoto.classList.remove("visivel");
      return;
    }

    lupaFoto.classList.add("visivel");
    const zoom = 2.5;
    const larguraLupa = lupaFoto.getBoundingClientRect().width;
    lupaFoto.style.left = `${evento.clientX - areaRect.left}px`;
    lupaFoto.style.top = `${evento.clientY - areaRect.top}px`;
    lupaFoto.style.backgroundImage = `url("${imagemAmpliada.currentSrc || imagemAmpliada.src}")`;
    lupaFoto.style.backgroundSize = `${imagemRect.width * zoom}px ${imagemRect.height * zoom}px`;
    lupaFoto.style.backgroundPosition = `${larguraLupa / 2 - x * zoom}px ${larguraLupa / 2 - y * zoom}px`;
  });

  imagemAmpliada.addEventListener("pointerleave", () => lupaFoto.classList.remove("visivel"));
}

if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    menuButton.setAttribute("aria-expanded", String(aberto));
  });

  menu.querySelectorAll("a, [data-abrir-carrinho]").forEach((item) => {
    item.addEventListener("click", () => {
      menu.classList.remove("aberto");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

const numeroWhatsApp = "5511994093043";

// Filtros locais: não dependem de servidor ou banco de dados.
const filtros = document.querySelectorAll("[data-filtro]");
const produtos = document.querySelectorAll(".produto");
const mensagemSemProdutos = document.querySelector(".sem-produtos");

filtros.forEach((filtro) => {
  filtro.addEventListener("click", () => {
    const categoriaSelecionada = filtro.dataset.filtro;
    let quantidadeVisivel = 0;

    filtros.forEach((item) => {
      const ativo = item === filtro;
      item.classList.toggle("ativo", ativo);
      item.setAttribute("aria-pressed", String(ativo));
    });

    produtos.forEach((produto) => {
      const corresponde = categoriaSelecionada === "todos"
        || produto.dataset.categoria === categoriaSelecionada;
      produto.hidden = !corresponde;
      if (corresponde) quantidadeVisivel += 1;
    });

    if (mensagemSemProdutos) {
      mensagemSemProdutos.hidden = quantidadeVisivel > 0;
    }
  });
});

// O carrinho existe apenas nesta página e prepara a mensagem do pedido.
const carrinho = new Map();
const listaCarrinho = document.querySelector("[data-itens-carrinho]");
const contadorCarrinho = document.querySelector("[data-contador-carrinho]");
const contadorMenuCarrinho = document.querySelector("[data-contador-menu-carrinho]");
const avisoCarrinhoVazio = document.querySelector("[data-carrinho-vazio]");
const enviarCarrinho = document.querySelector("[data-enviar-carrinho]");

function atualizarCarrinho() {
  if (!listaCarrinho || !contadorCarrinho || !enviarCarrinho) return;

  listaCarrinho.replaceChildren();
  let quantidadeTotal = 0;

  carrinho.forEach((item, nome) => {
    quantidadeTotal += item.quantidade;
    const linha = document.createElement("li");
    linha.className = "item-carrinho";

    const informacoes = document.createElement("div");
    informacoes.className = "item-carrinho-info";

    if (item.foto) {
      const foto = document.createElement("img");
      foto.className = "miniatura-carrinho";
      foto.src = item.foto;
      foto.alt = "";
      foto.setAttribute("aria-hidden", "true");
      informacoes.append(foto);
    }

    const texto = document.createElement("span");
    texto.className = "nome-item-carrinho";
    texto.textContent = nome;
    informacoes.append(texto);

    const controlesQuantidade = document.createElement("div");
    controlesQuantidade.className = "controles-quantidade";
    controlesQuantidade.setAttribute("aria-label", `Quantidade de ${nome}`);

    const diminuir = document.createElement("button");
    diminuir.className = "botao-quantidade";
    diminuir.type = "button";
    diminuir.textContent = "−";
    diminuir.setAttribute("aria-label", `Diminuir quantidade de ${nome}`);
    diminuir.addEventListener("click", () => {
      if (item.quantidade <= 1) {
        carrinho.delete(nome);
      } else {
        item.quantidade -= 1;
      }
      atualizarCarrinho();
    });

    const quantidade = document.createElement("span");
    quantidade.className = "quantidade-item-carrinho";
    quantidade.textContent = String(item.quantidade);
    quantidade.setAttribute("aria-live", "polite");

    const aumentar = document.createElement("button");
    aumentar.className = "botao-quantidade";
    aumentar.type = "button";
    aumentar.textContent = "+";
    aumentar.setAttribute("aria-label", `Aumentar quantidade de ${nome}`);
    aumentar.addEventListener("click", () => {
      item.quantidade += 1;
      atualizarCarrinho();
    });

    controlesQuantidade.append(diminuir, quantidade, aumentar);

    const remover = document.createElement("button");
    remover.className = "remover-item-carrinho";
    remover.type = "button";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${nome} do carrinho`);
    remover.addEventListener("click", () => {
      carrinho.delete(nome);
      atualizarCarrinho();
    });

    linha.append(informacoes, controlesQuantidade, remover);
    listaCarrinho.append(linha);
  });

  contadorCarrinho.textContent = String(quantidadeTotal);
  if (contadorMenuCarrinho) contadorMenuCarrinho.textContent = String(quantidadeTotal);
  if (botaoAbrirCarrinho) {
    botaoAbrirCarrinho.setAttribute("aria-label", `Abrir carrinho, ${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`);
  }
  if (avisoCarrinhoVazio) avisoCarrinhoVazio.hidden = quantidadeTotal > 0;
  enviarCarrinho.setAttribute("aria-disabled", String(quantidadeTotal === 0));
  enviarCarrinho.tabIndex = quantidadeTotal === 0 ? -1 : 0;

  if (quantidadeTotal === 0) {
    enviarCarrinho.href = "https://wa.me/" + numeroWhatsApp;
    return;
  }

  const linhasPedido = Array.from(carrinho, ([nome, item]) =>
    `• ${nome} (quantidade: ${item.quantidade})`
  );
  const mensagem = `Olá! Gostaria de fazer um pedido com estes produtos:\n${linhasPedido.join("\n")}\n\nPodem me passar os detalhes e a disponibilidade?`;
  enviarCarrinho.href = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
}

if (janelaCarrinho && botaoAbrirCarrinho) {
  botaoAbrirCarrinho.addEventListener("click", () => janelaCarrinho.showModal());
}

if (janelaCarrinho && botaoFecharCarrinho) {
  botaoFecharCarrinho.addEventListener("click", () => janelaCarrinho.close());
  janelaCarrinho.addEventListener("click", (evento) => {
    if (evento.target === janelaCarrinho) janelaCarrinho.close();
  });
}

document.querySelectorAll(".produto").forEach((card) => {
  const quantidadeEl = card.querySelector("[data-quantidade-produto]");
  let quantidadeSelecionada = 1;

  const atualizarQuantidadeSelecionada = () => {
    if (quantidadeEl) quantidadeEl.textContent = String(quantidadeSelecionada);
  };

  card.querySelector("[data-diminuir-produto]")?.addEventListener("click", () => {
    quantidadeSelecionada = Math.max(1, quantidadeSelecionada - 1);
    atualizarQuantidadeSelecionada();
  });

  card.querySelector("[data-aumentar-produto]")?.addEventListener("click", () => {
    quantidadeSelecionada += 1;
    atualizarQuantidadeSelecionada();
  });

  card.querySelector("[data-adicionar-carrinho]")?.addEventListener("click", () => {
    const nome = card.dataset.nome;
    if (!nome) return;

    const foto = card.querySelector("img")?.getAttribute("src");
    const existente = carrinho.get(nome);
    carrinho.set(nome, {
      quantidade: (existente?.quantidade || 0) + quantidadeSelecionada,
      foto: existente?.foto || foto,
    });
    atualizarCarrinho();
    quantidadeSelecionada = 1;
    atualizarQuantidadeSelecionada();
    const botaoAdicionar = card.querySelector("[data-adicionar-carrinho]");
    if (botaoAdicionar) {
      botaoAdicionar.textContent = "Adicionado ao carrinho";
      window.setTimeout(() => {
        botaoAdicionar.textContent = "Adicionar ao carrinho";
      }, 1400);
    }
  });
});

document.querySelectorAll("a[data-whatsapp-geral]").forEach((link) => {
  const mensagem = "Olá! Vi o site da Fia Bolos & Doces e gostaria de receber mais informações sobre os produtos.";
  link.href = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
});

if (enviarCarrinho) {
  enviarCarrinho.addEventListener("click", (evento) => {
    if (carrinho.size === 0) evento.preventDefault();
  });
}

atualizarCarrinho();
