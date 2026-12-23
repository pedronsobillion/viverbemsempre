/* Viver Bem Sempre — contador profissional v2 (grátis, Abacus, sem cookie).
   Mantém as chaves antigas (histórico preservado) e acrescenta, por dia
   (America/Fortaleza):
   - canal: anúncio (fbclid/utm de campanha) x Facebook x Instagram x direto x outro
   - dispositivo: celular x computador · novo x voltou
   - funil: rolou até a metade · viu a oferta do Kit
   - checkout: cliques por produto (antigo), pessoas únicas (1/sessão),
     botão que gerou o clique e faixa de horário
   Não identifica ninguém: sem nome, sem IP guardado aqui, sem cookie.
   Testes do João: abrir /?naocontar=1 uma vez por aparelho (/?contar=1 desfaz). */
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

  if (!/(^|\.)viverbemsempre\.online$/.test(location.hostname)) return;

  function hojeFortaleza() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  }
  function horaFortaleza() {
    return parseInt(new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Fortaleza", hour: "2-digit", hour12: false
    }).format(new Date()), 10) % 24;
  }
  function hit(key) {
    try {
      fetch(API + key, { mode: "cors", cache: "no-store", keepalive: true }).catch(function () {});
    } catch (e) { /* contador nunca pode quebrar a página */ }
  }
  function umaVezNaSessao(chave) {
    try {
      if (sessionStorage.getItem(chave)) return false;
      sessionStorage.setItem(chave, "1");
      return true;
    } catch (e) { return true; }
  }

  var dia = hojeFortaleza();
  var ref = document.referrer || "";
  var qs = location.search || "";
  var ehAnuncio = /fbclid=|utm_medium=(cpc|ppc|paid|paidsocial)|utm_source=(meta|facebook|instagram).*utm_campaign=/i.test(qs);
  var canal = ehAnuncio ? "anuncio"
    : /instagram\./i.test(ref) ? "instagram"
    : /facebook\.|fb\.com/i.test(ref) ? "facebook"
    : ref ? "outro" : "direto";
  // Origem antiga (total desde o início), para não perder a série.
  var origemAntiga = canal === "anuncio" ? "facebook" : canal;

  if (umaVezNaSessao("vbs-visita-" + dia)) {
    hit("visitas-" + dia);
    hit("origem-" + origemAntiga + "-total");
    hit("canal-" + canal + "-" + dia);
    var celular = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || "") ||
      (window.matchMedia && matchMedia("(pointer:coarse)").matches && screen.width < 900);
    hit("dispositivo-" + (celular ? "celular" : "computador") + "-" + dia);
    try {
      var voltou = localStorage.getItem("vbs-ja-visitou") === "1";
      localStorage.setItem("vbs-ja-visitou", "1");
      hit("retorno-" + (voltou ? "voltou" : "novo") + "-" + dia);
    } catch (e) { /* sem localStorage, sem essa métrica */ }
  }

  // Funil: rolou até a metade da página (1x por sessão/dia).
  function checarRolagem() {
    var doc = document.documentElement;
    var total = Math.max(doc.scrollHeight - window.innerHeight, 1);
    if (window.scrollY / total >= 0.5 && umaVezNaSessao("vbs-rolou-" + dia)) {
      hit("funil-rolou-metade-" + hojeFortaleza());
      window.removeEventListener("scroll", checarRolagem);
    }
  }
  window.addEventListener("scroll", checarRolagem, { passive: true });

  // Funil: viu a oferta do Kit (seção .kit na tela, 1x por sessão/dia).
  function marcarViuKit() {
    if (umaVezNaSessao("vbs-viu-kit-" + dia)) hit("funil-viu-kit-" + hojeFortaleza());
  }
  try {
    var kit = document.querySelector(".kit");
    if (kit && "IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) { marcarViuKit(); obs.disconnect(); }
        });
      }, { threshold: 0.25 });
      obs.observe(kit);
    }
  } catch (e) { /* página sem seção kit: sem essa métrica */ }

  var PRODUTOS = {
    "zY2Voxq": "kit",
    "xF3nLPB": "comer-bem",
    "euDtDSE": "disposicao",
    "h2PIQRV": "vida-saudavel"
  };
  function posicaoDoBotao(a) {
    if (!a.closest) return "outro";
    if (a.closest(".sticky")) return "barra-fixa";
    if (a.closest(".kit")) return "kit";
    if (a.closest(".cards")) return "cards";
    if (a.closest(".comer-bem")) return "oferta-solo";
    return "topo";
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="pay.kiwify.com.br/"]') : null;
    if (!a) return;
    var hoje = hojeFortaleza();
    var m = a.href.match(/pay\.kiwify\.com\.br\/([A-Za-z0-9]+)/);
    var produto = (m && PRODUTOS[m[1]]) || "outro";
    hit("checkout-" + produto + "-" + hoje);                       // série antiga
    hit("posicao-" + posicaoDoBotao(a) + "-" + hoje);             // qual botão
    var h = horaFortaleza();
    hit("hora-checkout-" + (h < 6 ? "madrugada" : h < 12 ? "manha" : h < 18 ? "tarde" : "noite") + "-" + hoje);
    if (umaVezNaSessao("vbs-checkout-unico-" + hoje)) {
      hit("checkout-unico-" + hoje);                              // pessoas, não cliques
    }
    if (umaVezNaSessao("vbs-checkout-unico-" + produto + "-" + hoje)) {
      hit("checkout-unico-" + produto + "-" + hoje);
    }
  }, true);
})();
