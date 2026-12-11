/* =====================================================================
   CONFIG — DADOS DO CASAMENTO (edite só aqui quando a ficha chegar)
   Tudo que está "a confirmar" é placeholder: o casal ainda não respondeu.
   Campos vazios ("") escondem o botão correspondente ou mostram "em breve".
   ===================================================================== */
var CONFIG = {
  dataTexto: "Data a confirmar",      // ex.: "15 de maio de 2027"
  dataISO: "",                        // ex.: "2027-05-15" → mostra "Adicionar ao calendário" (atualize também assets/evento.ics)
  cidade: "Cidade a confirmar",       // ex.: "Ponta Grossa · PR"

  cerimonia: {
    horario: "Horário a confirmar",   // ex.: "16h"
    local: "Local a confirmar",       // ex.: "Igreja ..."
    endereco: "Endereço a confirmar",
    mapa: ""                          // link do Google Maps; vazio = "Mapa em breve"
  },
  recepcao: {
    horario: "Horário a confirmar",
    local: "Local a confirmar",
    endereco: "Endereço a confirmar",
    mapa: ""
  },
  // Fotos do mosaico da capa (miniaturas ~400 px; geradas por tools/gerar_imagens.py).
  // Troque/adicione caminhos aqui; cada coluna usa uma parte da lista, repetindo se faltar foto.
  // Vazio ([]) = mantém a lista estática do index.html.
  mosaico: [
    "assets/img/mosaico-capa.webp",
    "assets/img/mosaico-retrato-andressa.webp",
    "assets/img/mosaico-retrato-alaf.webp",
    "assets/img/mosaico-juntos.webp",
    "assets/img/mosaico-escalada.webp",
    "assets/img/mosaico-vestido.webp",
    "assets/img/mosaico-box.webp",
    "assets/img/mosaico-jantar.webp",
    "assets/img/mosaico-sorriso.webp",
    "assets/img/mosaico-fe.webp",
    "assets/img/mosaico-andressa-extra.webp"
  ],

  traje: "A confirmar",
  orientacoes: "A confirmar",

  prazoConfirmacao: "data a confirmar", // ex.: "15 de abril de 2027"
  formulario: {
    embedUrl: "",   // URL de incorporação do Google Forms (…/viewform?embedded=true); vazio = prévia estática
    link: ""        // link direto do formulário (botão "Abrir formulário")
  },

  pix: {
    recebedor: "Nome do recebedor a confirmar",
    codigo: "PIX-COPIA-E-COLA-AQUI",  // Pix Copia e Cola enviado pelo banco do casal
    qrImagem: "",                     // ex.: "assets/img/pix-qr.png" (arquivo original do banco)
    // Até 5 presentes simbólicos. VALORES DE EXEMPLO — trocar pela lista do casal (ficha, pág. 5).
    // Se cada presente tiver QR próprio, informe codigo/qrImagem no item.
    presentes: [
      { nome: "Café da manhã na lua de mel", valor: "R$ 80" },
      { nome: "Jantar a dois", valor: "R$ 150" },
      { nome: "Treino em dupla na viagem", valor: "R$ 200" },
      { nome: "Primeira compra da casa", valor: "R$ 300" },
      { nome: "Passeio da lua de mel", valor: "R$ 500" }
    ]
  }
};

/* ===================================================================== */
(function () {
  "use strict";
  var doc = document;
  // Animações sempre ligadas (pedido do Leonardo): ignora o "Reduzir movimento" do aparelho.
  var reduzido = false;

  function pegar(caminho) {
    return caminho.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, CONFIG);
  }

  /* ---- 0. Mosaico da capa: monta as colunas, duplica a sequência (loop sem emenda) e pausa fora da tela ---- */
  (function () {
    var mosaico = doc.querySelector(".mosaico");
    if (!mosaico) return;
    var fotos = CONFIG.mosaico || [];
    var COLUNAS = 5, QUADROS = 5, DESLOCAMENTOS = [0, 4, 8, 1, 5];
    var FORMAS = ["r", "q", "a", "r", "q"]; // retrato 3:4, quadrado, alto 2:3
    if (fotos.length) {
      mosaico.innerHTML = "";
      for (var c = 0; c < COLUNAS; c++) {
        var col = doc.createElement("div");
        col.className = "mosaico__coluna";
        for (var rep = 0; rep < (reduzido ? 1 : 2); rep++) {
          for (var i = 0; i < QUADROS; i++) {
            var q = doc.createElement("span");
            q.className = "quadro quadro--" + FORMAS[(i + c) % FORMAS.length];
            var img = doc.createElement("img");
            img.src = fotos[(DESLOCAMENTOS[c] + i) % fotos.length];
            img.alt = ""; img.decoding = "async";
            if (c >= 3 || rep) img.loading = "lazy";
            q.appendChild(img); col.appendChild(q);
          }
        }
        mosaico.appendChild(col);
      }
    } else if (!reduzido) {
      // lista estática: só duplica cada coluna
      mosaico.querySelectorAll(".mosaico__coluna").forEach(function (col) {
        Array.prototype.slice.call(col.children).forEach(function (q) {
          var copia = q.cloneNode(true);
          copia.querySelector("img").loading = "lazy";
          col.appendChild(copia);
        });
      });
    }
    if (reduzido) return;
    mosaico.classList.add("mosaico--anima");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        mosaico.classList.toggle("mosaico--pausa", !es[es.length - 1].isIntersecting);
      }).observe(doc.getElementById("inicio"));
    }
  })();

  /* ---- 1. Preenche os textos a partir do CONFIG ---- */
  doc.querySelectorAll("[data-campo]").forEach(function (el) {
    var v = pegar(el.getAttribute("data-campo"));
    if (typeof v === "string" && v) el.textContent = v;
  });
  doc.querySelectorAll("[data-campo-valor]").forEach(function (el) {
    var v = pegar(el.getAttribute("data-campo-valor"));
    if (typeof v === "string" && v) el.value = v;
  });

  /* ---- 2. Mapas e calendário ---- */
  ["cerimonia", "recepcao"].forEach(function (k) {
    var link = doc.querySelector('[data-mapa="' + k + '"]');
    var aviso = doc.querySelector('[data-mapa-embreve="' + k + '"]');
    if (CONFIG[k] && CONFIG[k].mapa) {
      link.href = CONFIG[k].mapa; link.hidden = false; if (aviso) aviso.hidden = true;
    }
  });
  if (CONFIG.dataISO) {
    doc.getElementById("botao-calendario").hidden = false;
    doc.getElementById("calendario-embreve").hidden = true;
  }

  /* ---- 3. Formulário de presença ---- */
  var botaoForm = doc.getElementById("botao-abrir-formulario");
  if (CONFIG.formulario.link) {
    botaoForm.href = CONFIG.formulario.link;
    botaoForm.removeAttribute("aria-disabled");
    doc.getElementById("nota-formulario").hidden = true;
  } else {
    botaoForm.addEventListener("click", function (e) { e.preventDefault(); });
  }
  if (CONFIG.formulario.embedUrl) {
    var iframe = doc.createElement("iframe");
    iframe.src = CONFIG.formulario.embedUrl;
    iframe.title = "Formulário de confirmação de presença";
    iframe.loading = "lazy";
    var caixa = doc.getElementById("formulario");
    caixa.innerHTML = "";
    caixa.appendChild(iframe);
  }

  /* ---- 4. Dois relatos (aria-pressed, foto fixa, foco preservado) ---- */
  var abas = doc.querySelectorAll(".aba");
  function mostrarRelato(id) {
    abas.forEach(function (b) {
      var ativo = b.getAttribute("data-relato") === id;
      b.setAttribute("aria-pressed", ativo ? "true" : "false");
      doc.getElementById(b.getAttribute("data-relato")).hidden = !ativo;
    });
    // Se houver áudio em um relato, pausa o anterior
    doc.querySelectorAll(".relato audio").forEach(function (a) {
      if (!a.closest("#" + id)) a.pause();
    });
  }
  abas.forEach(function (b) {
    b.addEventListener("click", function () { mostrarRelato(b.getAttribute("data-relato")); });
  });
  if (abas.length) mostrarRelato("relato-alaf");

  /* ---- 5. Presentes / Pix ---- */
  var botaoPix = doc.getElementById("botao-pix");
  var painel = doc.getElementById("painel-pix");
  var campoCodigo = doc.getElementById("pix-codigo");
  var valorTxt = doc.getElementById("pix-valor");
  var status = doc.getElementById("pix-status");
  var qr = doc.getElementById("pix-qr");
  var textoLivre = valorTxt.textContent;

  function montarQR(src) {
    if (!src) return;
    qr.innerHTML = "";
    var img = doc.createElement("img");
    img.src = src; img.alt = "QR Code Pix para presentear Alaf e Andressa"; img.width = 220; img.height = 220;
    qr.appendChild(img); qr.classList.add("tem-qr");
  }
  montarQR(CONFIG.pix.qrImagem);

  function abrirPainel(abrir) {
    painel.hidden = !abrir;
    botaoPix.setAttribute("aria-expanded", abrir ? "true" : "false");
  }
  abrirPainel(false);
  botaoPix.addEventListener("click", function () {
    var abrir = painel.hidden;
    abrirPainel(abrir);
    if (abrir) {
      valorTxt.textContent = textoLivre;
      doc.querySelectorAll(".simbolico").forEach(function (s) { s.setAttribute("aria-pressed", "false"); });
      campoCodigo.value = CONFIG.pix.codigo; montarQR(CONFIG.pix.qrImagem);
    }
  });

  var lista = doc.getElementById("lista-simbolicos");
  var presentes = (CONFIG.pix.presentes || []).slice(0, 5);
  if (!presentes.length) doc.getElementById("simbolicos").hidden = true;
  presentes.forEach(function (p) {
    var li = doc.createElement("li");
    var b = doc.createElement("button");
    b.type = "button"; b.className = "simbolico"; b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-controls", "painel-pix");
    b.innerHTML = "<span></span><strong></strong>";
    b.firstChild.textContent = p.nome; b.lastChild.textContent = p.valor;
    b.addEventListener("click", function () {
      doc.querySelectorAll(".simbolico").forEach(function (s) { s.setAttribute("aria-pressed", s === b ? "true" : "false"); });
      abrirPainel(true);
      campoCodigo.value = p.codigo || CONFIG.pix.codigo;
      if (p.qrImagem) montarQR(p.qrImagem);
      valorTxt.textContent = p.codigo
        ? p.nome + " · " + p.valor + "."
        : p.nome + " · valor sugerido " + p.valor + ". Digite o valor no app do seu banco.";
      status.textContent = "";
    });
    li.appendChild(b); lista.appendChild(li);
  });

  var timerStatus;
  function avisar(msg) {
    status.textContent = msg;
    clearTimeout(timerStatus);
    timerStatus = setTimeout(function () { status.textContent = ""; }, 4000);
  }
  function copiaManual() {
    campoCodigo.focus(); campoCodigo.select();
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    avisar(ok ? "Código Pix copiado" : "Selecione o código acima e copie manualmente");
  }
  doc.getElementById("botao-copiar").addEventListener("click", function () {
    var txt = campoCodigo.value;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(function () { avisar("Código Pix copiado"); }, copiaManual);
    } else {
      copiaManual();
    }
  });
  campoCodigo.addEventListener("focus", function () { campoCodigo.select(); });

  /* ---- 6. Revelação na rolagem ---- */
  var itens = doc.querySelectorAll(".revelar");
  if (reduzido || !("IntersectionObserver" in window)) {
    itens.forEach(function (el) { el.classList.add("visivel"); });
    return;
  }
  var obs = new IntersectionObserver(function (entradas) {
    // escalona em 80 ms apenas os cartões que ficaram visíveis juntos
    var visiveis = entradas.filter(function (e) { return e.isIntersecting; });
    visiveis.forEach(function (e, i) {
      var el = e.target;
      var escalonar = el.classList.contains("galeria__item") || el.parentElement.classList.contains("pedido__passos");
      el.style.transitionDelay = escalonar ? (i * 80) + "ms" : "0ms";
      el.classList.add("visivel");
      obs.unobserve(el);
    });
  }, { threshold: 0.2 });
  itens.forEach(function (el) { obs.observe(el); });
})();
