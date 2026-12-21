/* Viver Bem Sempre — contador gratuito de visitas e cliques no checkout.
   Serviço: Abacus (https://abacus.jasoncameron.dev) — grátis, sem conta, sem cookie.
   Conta 1 visita por sessão/dia e cada clique nos links da Kiwify.
   Para o João não se contar nos testes: abrir viverbemsempre.online/?naocontar=1
   (fica salvo no aparelho; para voltar a contar: /?contar=1). */
(function () {
  "use strict";
  var NS = "viverbemsempre-132efe7758";
  var API = "https://abacus.jasoncameron.dev/hit/" + NS + "/";

  try {
    var params = new URLSearchParams(location.search);
    if (params.get("naocontar") === "1") localStorage.setItem("vbs-naocontar", "1");
    if (params.get("contar") === "1") localStorage.removeItem("vbs-naocontar");
    if (localStorage.getItem("vbs-naocontar") === "1") return;
  } catch (e) { /* segue contando */ }

  // Só conta no domínio oficial (não conta em teste local/preview).
  if (!/(^|\.)viverbemsempre\.online$/.test(location.hostname)) return;

  function hojeFortaleza() {
    // YYYY-MM-DD no fuso America/Fortaleza
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  }

  function hit(key) {
    try {
      fetch(API + key, { mode: "cors", cache: "no-store", keepalive: true }).catch(function () {});
    } catch (e) { /* contador nunca pode quebrar a página */ }
  }

  var dia = hojeFortaleza();

  // Visita: 1 por sessão por dia (recarregar a página não infla).
  try {
    var sk = "vbs-visita-" + dia;
    if (!sessionStorage.getItem(sk)) {
      sessionStorage.setItem(sk, "1");
      hit("visitas-" + dia);
      var ref = document.referrer || "";
      var origem = /facebook\.|fb\.com|fbclid/.test(ref + location.search) ? "facebook"
        : /instagram\./.test(ref) ? "instagram"
        : ref ? "outro" : "direto";
      hit("origem-" + origem + "-total");
    }
  } catch (e) {
    hit("visitas-" + dia);
  }

  // Cliques no checkout (Kiwify), por produto e total do dia.
  var PRODUTOS = {
    "zY2Voxq": "kit",
    "xF3nLPB": "comer-bem",
    "euDtDSE": "disposicao",
    "h2PIQRV": "vida-saudavel"
  };
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="pay.kiwify.com.br/"]') : null;
    if (!a) return;
    var m = a.href.match(/pay\.kiwify\.com\.br\/([A-Za-z0-9]+)/);
    var produto = (m && PRODUTOS[m[1]]) || "outro";
    // Por produto e por dia: é o que alimenta hoje/ontem/7/30 de cada botão.
    hit("checkout-" + produto + "-" + hojeFortaleza());
  }, true);
})();
