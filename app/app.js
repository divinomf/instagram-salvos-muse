"use strict";
/* Instagram + Salvos — começa vazio, guarda no navegador.
   Regras: vídeo enviado = favorito (quem opera pelo chat marca ♥ ao
   catalogar); deduplicação pelo código do post/reel no link;
   nada é publicado sem aprovação. */
const CHAVE = "instagram-salvos-muse-v1";
let estado = carregar();
let aba = "salvos";
const filtros = { busca:"", favoritos:false, categoria:"", sub:"", tema:"", autor:"",
  colecao:"", tipo:"", periodo:"Todos", ordem:"Recentes", aberto:"" };
let detalhesAbertos = new Set(), expandidos = new Set(), paginaArte = {};
let statusFiltro = "Todos", mostrarFormSalvo = false, mostrarFormConteudo = false;
let confirmarExcluir = "", acompanhando = "";

function carregar(){
  try{ const s = JSON.parse(localStorage.getItem(CHAVE));
    if(s && Array.isArray(s.salvos) && Array.isArray(s.conteudos)) return s; }catch(e){}
  return { config:{ seu_arroba:"[seu @]", seus_temas:[] }, salvos:[], conteudos:[] };
}
function salvar(){ localStorage.setItem(CHAVE, JSON.stringify(estado)); }
const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const semAcento = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const rotuloCurto = s => String(s).replace(/^inversão de /i,"").replace(/ e /g,"/");
function codigoDoLink(link){
  const m = String(link).match(/instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : String(link).trim().toLowerCase();
}
/* Adicionar salvo sem duplicar. Retorna "novo" | "ja-existia" | "ja-favorito". */
function adicionarSalvo(dados, favoritar){
  const id = codigoDoLink(dados.link);
  const existente = estado.salvos.find(s => s.id === id);
  if(existente){
    if(favoritar && !existente.favorito){ existente.favorito = true; salvar(); return "ja-existia"; }
    return existente.favorito ? "ja-favorito" : "ja-existia";
  }
  estado.salvos.unshift(Object.assign({ id, titulo:"", resumo:"", autor:"", autor_nome:"",
    autor_foto:"", capa:"", categoria:"", subcategoria:"", temas:[], palavras_chave:[],
    colecao:"", tipo:"Reel", data_publicacao:null, favorito:!!favoritar }, dados, { id }));
  salvar(); return "novo";
}
window.adicionarSalvo = adicionarSalvo; /* o Muse usa isto ao catalogar vídeo enviado */

/* ---------- Salvos: filtros ---------- */
function passaBusca(s){
  const palavras = semAcento(filtros.busca).split(/\s+/).filter(Boolean);
  if(!palavras.length) return true;
  const texto = semAcento([s.titulo,s.resumo,s.categoria,s.subcategoria,s.autor,
    s.autor_nome,(s.palavras_chave||[]).join(" "),(s.temas||[]).join(" ")].join(" "));
  return palavras.every(p => texto.includes(p));
}
function passaPeriodo(s){
  if(filtros.periodo === "Todos") return true;
  if(!s.data_publicacao) return false;
  const dias = (Date.now() - new Date(s.data_publicacao+"T12:00:00")) / 864e5;
  return { "30 dias": dias<=30, "3 meses": dias<=91, "6 meses": dias<=182,
    "1 ano": dias<=365, "+1 ano": dias>365 }[filtros.periodo];
}
function filtrar(ignorar){
  return estado.salvos.filter(s =>
    passaBusca(s) &&
    (!filtros.favoritos || s.favorito) &&
    (ignorar==="categoria" || !filtros.categoria || s.categoria===filtros.categoria) &&
    (ignorar==="sub" || !filtros.sub || s.subcategoria===filtros.sub) &&
    (ignorar==="tema" || !filtros.tema || (s.temas||[]).includes(filtros.tema)) &&
    (ignorar==="autor" || !filtros.autor || s.autor===filtros.autor) &&
    (ignorar==="colecao" || !filtros.colecao ||
      (filtros.colecao==="Sem coleção" ? !s.colecao : s.colecao===filtros.colecao)) &&
    (ignorar==="tipo" || !filtros.tipo || s.tipo===filtros.tipo) &&
    (ignorar==="periodo" || passaPeriodo(s)));
}
function contadores(dim, valoresDe){
  const mapa = new Map();
  for(const s of filtrar(dim)) for(const v of valoresDe(s)) if(v) mapa.set(v,(mapa.get(v)||0)+1);
  return [...mapa.entries()].sort((a,b)=> b[1]-a[1] || a[0].localeCompare(b[0],"pt-BR"));
}
function chips(dim, lista, atual, acao){
  return `<div class="chips">` + lista.map(([v,n]) =>
    `<button type="button" class="chip ${atual===v?"ativo":""}" title="${esc(v)}"
      onclick="${acao}('${esc(v).replace(/'/g,"\\'")}')">${esc(rotuloCurto(v))} <b>${n}</b></button>`
  ).join("") + `</div>`;
}
window.alternarFiltro = (campo, valor) => {
  filtros[campo] = filtros[campo]===valor ? "" : valor;
  if(campo==="categoria") filtros.sub = "";
  render();
};
window.definirPeriodo = v => { filtros.periodo = v; render(); };
window.definirOrdem = v => { filtros.ordem = v; render(); };
window.abrirToggle = nome => { filtros.aberto = filtros.aberto===nome ? "" : nome; render(); };
window.limparFiltros = () => { Object.assign(filtros,{busca:"",favoritos:false,categoria:"",
  sub:"",tema:"",autor:"",colecao:"",tipo:"",periodo:"Todos"}); render(); };

function painelAberto(){
  const a = filtros.aberto; if(!a) return "";
  let corpo = "";
  if(a==="Categoria") corpo = chips("categoria", contadores("categoria",s=>[s.categoria]), filtros.categoria, "alternarFiltro.bind(null,'categoria')");
  else if(a==="Sub") corpo = chips("sub", contadores("sub",s=>[s.subcategoria]), filtros.sub, "alternarFiltro.bind(null,'sub')");
  else if(a==="Temas") corpo = chips("tema", contadores("tema",s=>s.temas||[]), filtros.tema, "alternarFiltro.bind(null,'tema')");
  else if(a==="Autor") corpo = chips("autor", contadores("autor",s=>[s.autor]), filtros.autor, "alternarFiltro.bind(null,'autor')");
  else if(a==="Mais"){
    const linha = (rotulo, conteudo) => `<div class="linha-mais"><div class="rotulo-mais">${rotulo}</div>${conteudo}</div>`;
    const colecoes = contadores("colecao", s=>[s.colecao||"Sem coleção"]);
    corpo = linha("Coleção", chips("colecao", colecoes, filtros.colecao, "alternarFiltro.bind(null,'colecao')"))
      + linha("Tipo", chips("tipo", contadores("tipo",s=>[s.tipo]), filtros.tipo, "alternarFiltro.bind(null,'tipo')"))
      + linha("Data", `<div class="chips">` + ["Todos","30 dias","3 meses","6 meses","1 ano","+1 ano"].map(p =>
          `<button type="button" class="chip ${filtros.periodo===p?"ativo":""}"
            onclick="definirPeriodo('${p}')">${p}</button>`).join("") + `</div>`)
      + linha("Ordenar", `<div class="chips">` + ["Recentes","Mês/ano","Autor","Categoria"].map(o =>
          `<button type="button" class="chip ${filtros.ordem===o?"ordenar-ativo":""}"
            onclick="definirOrdem('${o}')">${o}</button>`).join("") + `</div>`)
      + `<div class="rodape-mais">${estado.salvos.length} salvos catalogados pelo conteúdo.
          Toque na capa abre o vídeo direto no Instagram; a data nos detalhes é a de publicação.</div>`;
  }
  return `<div class="painel">${corpo || '<span style="color:var(--dim);font-size:12px">Nada aqui ainda.</span>'}</div>`;
}
function ordenar(lista){
  const data = s => s.data_publicacao ? new Date(s.data_publicacao) : new Date(0);
  const copia = [...lista];
  if(filtros.ordem==="Recentes") copia.sort((a,b)=>data(b)-data(a));
  else if(filtros.ordem==="Autor") copia.sort((a,b)=>(a.autor||"").localeCompare(b.autor||"","pt-BR")||data(b)-data(a));
  else if(filtros.ordem==="Categoria") copia.sort((a,b)=>(a.categoria||"").localeCompare(b.categoria||"","pt-BR")||data(b)-data(a));
  else copia.sort((a,b)=>data(b)-data(a));
  return copia;
}
function grupos(lista){
  if(filtros.ordem==="Recentes") return [[null, lista]];
  const chave = s => filtros.ordem==="Autor" ? (s.autor||"Sem autor")
    : filtros.ordem==="Categoria" ? (s.categoria||"Sem categoria")
    : s.data_publicacao ? new Date(s.data_publicacao+"T12:00:00")
        .toLocaleDateString("pt-BR",{month:"long",year:"numeric"}).replace(/^./,c=>c.toUpperCase())
      : "Sem data";
  const mapa = new Map();
  for(const s of lista){ const k = chave(s); if(!mapa.has(k)) mapa.set(k,[]); mapa.get(k).push(s); }
  return [...mapa.entries()];
}
function dataBonita(iso){
  return iso ? new Date(iso+"T12:00:00").toLocaleDateString("pt-BR",
    {day:"numeric",month:"short",year:"numeric"}) : "sem data";
}
function cardSalvo(s){
  const inicial = (s.autor||s.titulo||"?").replace("@","").charAt(0).toUpperCase();
  const foto = s.autor_foto ? `<img class="fotinha" src="${esc(s.autor_foto)}" alt="">`
    : `<span class="fotinha-fallback">${esc(inicial)}</span>`;
  const capa = s.capa ? `<img class="fundo" loading="lazy" src="${esc(s.capa)}" alt="">`
    : `<span class="inicial-gigante">${esc(inicial)}</span>`;
  const aberto = detalhesAbertos.has(s.id);
  return `<article class="card">
    <a class="capa" href="${esc(s.link)}" target="_blank" rel="noopener">${capa}<span class="veu"></span>
      <span class="capa-topo">${foto}<span class="capa-titulo" title="${esc(s.titulo)}">${esc(s.titulo||s.link)}</span></span>
      <span class="play">▶</span>
      <span class="capa-base"><span class="capa-cat">${esc(s.categoria)}</span>
      ${s.subcategoria?`<br><span class="capa-sub">${esc(s.subcategoria)}</span>`:""}</span></a>
    <div class="acoes">
      <button type="button" class="acao coracao ${s.favorito?"fav":""}" aria-label="Favoritar"
        onclick="alternarFavorito('${esc(s.id)}')">${s.favorito?"♥":"♡"}</button>
      <button type="button" class="acao" id="copiar-${esc(s.id)}"
        onclick="copiarLink('${esc(s.id)}','${esc(s.link)}')">Copiar</button>
      <a class="acao abrir" style="display:flex;align-items:center;justify-content:center;text-decoration:none"
        href="${esc(s.link)}" target="_blank" rel="noopener">Abrir</a>
      <button type="button" class="acao" onclick="alternarDetalhes('${esc(s.id)}')">${aberto?"Menos":"Detalhes"}</button>
    </div>
    ${aberto?`<div class="detalhes">
      <div class="cat">${esc(s.categoria)}${s.subcategoria?" › "+esc(s.subcategoria):""}</div>
      ${s.resumo?`<div>${esc(s.resumo)}</div>`:""}
      <div>${esc(s.autor)} · ${dataBonita(s.data_publicacao)} · ${esc(s.tipo)}${s.colecao?" · coleção "+esc(s.colecao):""}</div>
      ${s.autor_nome?`<div>Quem postou: ${esc(s.autor_nome)} (${esc(s.autor)})</div>`:""}
      ${(s.temas||[]).length?`<div>Temas: ${esc(s.temas.join(" · "))}</div>`:""}
      ${(s.palavras_chave||[]).length?`<div>Palavras-chave: ${esc(s.palavras_chave.join(" · "))}</div>`:""}
    </div>`:""}
  </article>`;
}
window.alternarFavorito = id => { const s = estado.salvos.find(x=>x.id===id);
  if(s){ s.favorito = !s.favorito; salvar(); render(); } };
window.alternarDetalhes = id => { detalhesAbertos.has(id)?detalhesAbertos.delete(id):detalhesAbertos.add(id); render(); };
window.copiarLink = async (id, link) => {
  const botao = document.getElementById("copiar-"+id);
  try{ await navigator.clipboard.writeText(link);
    botao.textContent="Copiou ✓"; botao.classList.add("ok");
  }catch(e){ botao.textContent="Não copiou"; botao.classList.add("erro"); }
  setTimeout(render, 2500);
};
function formSalvo(){
  if(!mostrarFormSalvo) return "";
  return `<form class="formulario" onsubmit="return enviarSalvo(event)">
    <input name="link" required placeholder="Link do reel/post do Instagram">
    <div class="linha"><input name="titulo" placeholder="Título curto">
      <input name="autor" placeholder="@autor"></div>
    <div class="linha"><input name="categoria" placeholder="Categoria">
      <input name="subcategoria" placeholder="Subcategoria">
      <input name="temas" placeholder="Temas, separados por vírgula"></div>
    <div class="linha"><input name="capa" placeholder="URL da capa real (opcional)">
      <select name="tipo"><option>Reel</option><option>Post</option><option>Carrossel</option></select></div>
    <div class="linha"><button class="botao-teal" type="submit">Catalogar</button>
      <button class="botao-contorno" type="button" onclick="mostrarFormSalvo=false;render()">Cancelar</button></div>
    <span id="aviso-salvo" style="font-size:12px;color:var(--dourado)"></span></form>`;
}
window.enviarSalvo = ev => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  d.temas = d.temas ? d.temas.split(",").map(t=>t.trim()).filter(Boolean) : [];
  const r = adicionarSalvo(d, false);
  if(r==="novo"){ mostrarFormSalvo=false; render(); }
  else document.getElementById("aviso-salvo").textContent =
    r==="ja-favorito" ? "Esse já estava catalogado e favoritado ♥" : "Esse link já estava catalogado.";
  return false;
};
function telaSalvos(){
  const lista = ordenar(filtrar());
  const favs = filtrar().filter(s=>s.favorito).length;
  const toggles = ["Categoria","Sub","Temas","Autor","Mais"].map(nome => {
    const ativo = {Categoria:filtros.categoria,Sub:filtros.sub,Temas:filtros.tema,
      Autor:filtros.autor,Mais:filtros.colecao||filtros.tipo||
      (filtros.periodo!=="Todos"?"x":"")||(filtros.ordem!=="Recentes"?"x":"")}[nome];
    return `<button type="button" class="toggle ${filtros.aberto===nome?"aberto":""} ${ativo?"com-filtro":""}"
      onclick="abrirToggle('${nome}')">${nome}${ativo?" ●":""} ${filtros.aberto===nome?"▴":"▾"}</button>`;
  }).join("");
  const ativos = [["categoria",filtros.categoria],["sub",filtros.sub],["tema",filtros.tema],
    ["autor",filtros.autor],["colecao",filtros.colecao],["tipo",filtros.tipo],
    ["periodo",filtros.periodo!=="Todos"?filtros.periodo:""]].filter(([,v])=>v);
  const temFiltro = ativos.length || filtros.busca || filtros.favoritos;
  const grade = lista.length ? grupos(lista).map(([nome,itens]) =>
    `${nome?`<h2 class="grupo-titulo">${esc(nome)} <b>${itens.length}</b></h2>`:""}
     <div class="grade">${itens.map(cardSalvo).join("")}</div>`).join("")
    : estado.salvos.length
      ? `<div class="vazio">Nenhum salvo catalogado bate com esses filtros juntos.<br><br>
         <button type="button" class="botao-dourado" onclick="limparFiltros()">Limpar filtros</button></div>`
      : `<div class="vazio">Nenhum salvo catalogado ainda.<br>
         Mande um vídeo para o Muse — ele entra favoritado ♥ — ou adicione o primeiro link.<br><br>
         <button type="button" class="botao-teal" onclick="mostrarFormSalvo=true;render()">+ Salvo</button></div>`;
  return `<div class="linha-busca">
      <input class="busca" type="search" placeholder="Buscar: tema, palavra, @autor…"
        value="${esc(filtros.busca)}" oninput="filtros.busca=this.value;render(true)">
      <button type="button" class="pilula ${filtros.favoritos?"ativa":""}"
        onclick="filtros.favoritos=!filtros.favoritos;render()">♥ Favoritos ${favs}</button>
      <button type="button" class="pilula" onclick="mostrarFormSalvo=!mostrarFormSalvo;render()">+ Salvo</button>
    </div>
    ${formSalvo()}
    <div class="toggles">${toggles}</div>
    ${painelAberto()}
    <div class="linha-contador"><span class="contador"><b>${lista.length}</b>
      <span>${lista.length===1?"item":"itens"} de ${estado.salvos.length}</span></span>
      ${ativos.map(([campo,v])=>`<button type="button" class="chipzinho"
        onclick="alternarFiltro('${campo}','${esc(v).replace(/'/g,"\\'")}')">${esc(v)} ✕</button>`).join("")}
      ${temFiltro?`<button type="button" class="limpar" onclick="limparFiltros()">Limpar filtros</button>`:""}
    </div>
    ${grade}`;
}

/* ---------- Instagram (Planejamento) ---------- */
const STATUS = [ ["aguardando_aprovacao","Aguardando aprovação","#c9a45c"],
  ["aprovado","Aprovado","#2a9d8f"], ["agendado","Agendado","#8fb0cc"],
  ["em_producao","Em produção","#d29a5b"], ["ideia","Ideia","#b3a992"],
  ["publicado","Publicado","#6f7d6a"] ];
const nomeStatus = id => (STATUS.find(s=>s[0]===id)||[])[1] || id;
const corStatus = id => (STATUS.find(s=>s[0]===id)||[])[2] || "#b3a992";
const ativos = () => estado.conteudos.filter(c=>!c.arquivado);
const aguardando = () => ativos().filter(c=>c.status==="aguardando_aprovacao");
function notaAprovacao(c){
  return { aguardando_aprovacao:"Esperando a sua aprovação. Não publica sem você aprovar.",
    aprovado: c.data_hora ? "Aprovado por você." : "Aprovado por você. Falta só escolher a data.",
    ideia:"Ideia guardada.", em_producao:"Em produção.",
    agendado:"Agendado depois da sua aprovação.", publicado:"Publicado." }[c.status] || "";
}
function acaoPrimaria(c){
  const mapa = { ideia:["Começar produção","em_producao"],
    em_producao:["Enviar p/ aprovação","aguardando_aprovacao"],
    aguardando_aprovacao:["Aprovar","aprovado"] };
  if(c.arquivado) return `<button type="button" class="botao-teal"
    onclick="mudarConteudo('${c.id}','arquivado',false)">Trazer de volta</button>`;
  const a = mapa[c.status]; if(!a) return "";
  return `<button type="button" class="botao-teal"
    onclick="mudarConteudo('${c.id}','status','${a[1]}')">${a[0]}</button>`;
}
window.mudarConteudo = (id,campo,valor) => { const c = estado.conteudos.find(x=>x.id===id);
  if(c){ c[campo]=valor; salvar(); render(); } };
window.excluirConteudo = id => {
  if(confirmarExcluir!==id){ confirmarExcluir=id; render(); return; }
  estado.conteudos = estado.conteudos.filter(c=>c.id!==id);
  confirmarExcluir=""; acompanhando=""; salvar(); render();
};
window.alternarExpandido = id => { expandidos.has(id)?expandidos.delete(id):expandidos.add(id); render(); };
window.mudarPagina = (id,delta) => { const c = estado.conteudos.find(x=>x.id===id);
  const total = (c.arte||[]).length;
  paginaArte[id] = Math.min(total-1, Math.max(0,(paginaArte[id]||0)+delta)); render(); };
window.irPagina = (id,i) => { paginaArte[id]=i; render(); };
window.salvarLegenda = id => { const c = estado.conteudos.find(x=>x.id===id);
  c.legenda = document.getElementById("legenda-"+id).value; salvar(); render(); };
function arteHtml(c){
  const arte = c.arte||[];
  if(!arte.length) return `<div class="sem-arte">Arte ainda não anexada
    <span style="color:var(--dim);font-weight:600;font-size:13px">Peça ao Muse para anexar página por página.</span></div>`;
  const i = Math.min(paginaArte[c.id]||0, arte.length-1);
  const ehVideo = /\.(mp4|mov|webm)(\?|$)/i.test(arte[i]);
  return `<div class="arte">${ehVideo
      ? `<video src="${esc(arte[i])}" controls playsinline></video>`
      : `<img src="${esc(arte[i])}" alt="Página ${i+1} da arte">`}
    ${arte.length>1?`<button type="button" class="seta anterior" onclick="mudarPagina('${c.id}',-1)">‹</button>
      <button type="button" class="seta proxima" onclick="mudarPagina('${c.id}',1)">›</button>
      <span class="pagina">Página ${i+1} de ${arte.length}</span>`:""}</div>
    ${arte.length>1?`<div class="miniaturas">${arte.map((u,j)=>
      `<img src="${esc(u)}" class="${j===i?"atual":""}" onclick="irPagina('${c.id}',${j})" alt="">`).join("")}</div>`:""}`;
}
function expandidoHtml(c){
  return `${arteHtml(c)}
    <p style="font-size:14px;font-weight:800;margin:14px 0 6px">Legenda completa</p>
    ${c.legenda?`<div class="legenda-caixa">${esc(c.legenda)}</div>`
      :`<div class="sem-legenda">Sem legenda ainda.</div>`}
    <textarea id="legenda-${c.id}" rows="4" style="width:100%;margin-top:8px"
      placeholder="Escrever/editar a legenda">${esc(c.legenda)}</textarea>
    <button type="button" class="botao-contorno" style="margin-top:6px"
      onclick="salvarLegenda('${c.id}')">Salvar legenda</button>
    ${c.observacoes?`<p style="font-size:14px;color:var(--dim)">${esc(c.observacoes)}</p>`:""}
    <div class="rodape-acoes">
      ${c.status!=="em_producao"&&!c.arquivado?`<button type="button" class="botao-contorno"
        onclick="mudarConteudo('${c.id}','status','em_producao')">Voltar p/ produção</button>`:""}
      ${c.status==="aprovado"?`<button type="button" class="botao-contorno"
        onclick="agendar('${c.id}')">Agendar / escolher data</button>`:""}
      ${c.status==="agendado"?`<button type="button" class="botao-contorno"
        onclick="mudarConteudo('${c.id}','status','publicado')">Marcar publicado</button>`:""}
      <button type="button" class="botao-contorno"
        onclick="mudarConteudo('${c.id}','arquivado',${!c.arquivado})">${c.arquivado?"Desarquivar":"Arquivar"}</button>
      <button type="button" class="excluir" onclick="excluirConteudo('${c.id}')">
        ${confirmarExcluir===c.id?"Confirmar exclusão":"Excluir"}</button>
    </div>`;
}
window.agendar = id => { const c = estado.conteudos.find(x=>x.id===id);
  const quando = prompt("Data e hora (AAAA-MM-DDTHH:MM)", c.data_hora||"");
  if(quando){ c.data_hora=quando; c.status="agendado"; salvar(); render(); } };
function cardConteudo(c, largo){
  const arte = c.arte||[];
  const mini = arte.length ? `<img src="${esc(arte[0])}" alt="">`
    : `<span>${c.tipo==="reel"?"▶":"▦"}</span>`;
  const data = !c.data_hora ? `<span class="plan-data">sem data marcada</span>`
    : new Date(c.data_hora) < new Date()
      ? `<span class="plan-data passou">data passou · ${esc(c.data_hora.replace("T"," "))}</span>`
      : `<span class="plan-data">vai ao ar em ${esc(c.data_hora.replace("T"," às "))}</span>`;
  const aberto = expandidos.has(c.id);
  return `<article class="card-plan ${c.status==="aguardando_aprovacao"&&!c.arquivado?"aguardando":""}
      ${c.status==="publicado"?"publicado":""} ${largo?"largo":""}">
    <div class="plan-topo">
      <button type="button" class="miniatura" onclick="acompanhando='${c.id}';render()">${mini}
        ${arte.length>1?`<span class="selo-pag">${arte.length} pág.</span>`:""}</button>
      <div style="min-width:0">
        <div class="plan-titulo">${esc(c.titulo)}</div>
        <div class="selos"><span class="selo tipo">${esc(c.tipo)}</span>
          <span class="selo" style="background:${corStatus(c.status)}">${nomeStatus(c.status)}</span>
          ${c.arquivado?`<span class="selo arquivado">Arquivado</span>`:""}</div>
        ${data} <span class="plan-data">· ${arte.length?arte.length+" páginas de arte":"arte não anexada"}</span>
        <div class="nota-aprovacao ${c.status==="aguardando_aprovacao"?"dourada":""}">${notaAprovacao(c)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${acaoPrimaria(c)}
          <button type="button" class="botao-dourado" onclick="acompanhando='${c.id}';render()">Acompanhar</button>
        </div>
      </div>
    </div>
    ${c.legenda?`<div class="legenda-previa">${esc(c.legenda)}</div>`
      :`<div class="sem-legenda">Sem legenda ainda.</div>`}
    <button type="button" class="expandir" onclick="alternarExpandido('${c.id}')">
      ${aberto?"Recolher legenda e arte ▴":"Expandir legenda e arte ▾"}</button>
    ${aberto?expandidoHtml(c):""}
  </article>`;
}
function formConteudo(){
  if(!mostrarFormConteudo) return "";
  return `<form class="formulario" onsubmit="return enviarConteudo(event)">
    <input name="titulo" required placeholder="Título do conteúdo">
    <div class="linha"><select name="tipo"><option>post</option><option>carrossel</option>
      <option>reel</option><option>story</option></select>
      <input name="data_hora" type="datetime-local"></div>
    <textarea name="legenda" rows="3" placeholder="Legenda"></textarea>
    <textarea name="arte" rows="2" placeholder="URLs da arte, uma por linha (página por página)"></textarea>
    <div class="linha"><button class="botao-teal" type="submit">Guardar como ideia</button>
      <button class="botao-contorno" type="button"
        onclick="mostrarFormConteudo=false;render()">Cancelar</button></div></form>`;
}
window.enviarConteudo = ev => { ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  estado.conteudos.unshift({ id:"c"+Date.now(), titulo:d.titulo, tipo:d.tipo,
    status:"ideia", legenda:d.legenda||"", arte:(d.arte||"").split("\n").map(s=>s.trim()).filter(Boolean),
    data_hora:d.data_hora||null, observacoes:"", arquivado:false });
  mostrarFormConteudo=false; salvar(); render(); return false; };
function telaInstagram(){
  const ag = aguardando().length;
  const aprovadosSemData = ativos().filter(c=>c.status==="aprovado"&&!c.data_hora).length;
  const pilulas = [["Todos",ativos().length],...STATUS.map(([id,nome])=>
      [nome,ativos().filter(c=>c.status===id).length]),
    ["Arquivados",estado.conteudos.filter(c=>c.arquivado).length]]
    .map(([nome,n]) => { const cor = nome==="Todos" ? "var(--teal)"
        : nome==="Arquivados" ? "var(--superficie2)"
        : corStatus((STATUS.find(s=>s[1]===nome)||[])[0]);
      return `<button type="button" class="status-pilula ${statusFiltro===nome?"ativa":""}"
        style="${statusFiltro===nome?`background:${cor}`:""}"
        onclick="statusFiltro=statusFiltro==='${nome}'?'Todos':'${nome}';render()">${nome} (${n})</button>`;
    }).join("");
  let gruposHtml = "";
  if(statusFiltro==="Arquivados"){
    const lista = estado.conteudos.filter(c=>c.arquivado);
    gruposHtml = lista.length ? `<div class="grade-plan">${lista.map((c,i)=>
      cardConteudo(c, lista.length%2===1&&i===lista.length-1)).join("")}</div>`
      : `<div class="vazio">Nenhum conteúdo arquivado.</div>`;
  } else if(statusFiltro!=="Todos"){
    const id = (STATUS.find(s=>s[1]===statusFiltro)||[])[0];
    const lista = ativos().filter(c=>c.status===id);
    gruposHtml = lista.length ? `<div class="grade-plan">${lista.map((c,i)=>
      cardConteudo(c, lista.length%2===1&&i===lista.length-1)).join("")}</div>`
      : `<div class="vazio">Nada em “${esc(statusFiltro)}” por enquanto.</div>`;
  } else if(!ativos().length){
    gruposHtml = `<div class="sem-arte" style="color:var(--dourado)">Nenhum conteúdo planejado ainda.
      <button type="button" class="botao-teal" onclick="mostrarFormConteudo=true;render()">+ Novo conteúdo</button></div>`;
  } else {
    const agora = new Date();
    const defs = [
      ["Aguardando sua aprovação","nada aqui publica sem você aprovar",
        ativos().filter(c=>c.status==="aguardando_aprovacao")],
      ["Próximos no calendário","", ativos().filter(c=>c.data_hora&&new Date(c.data_hora)>=agora
        &&c.status!=="aguardando_aprovacao"&&c.status!=="publicado")],
      ["Sem data marcada","ideias, produção e aprovados esperando você escolher o dia",
        ativos().filter(c=>!c.data_hora&&c.status!=="aguardando_aprovacao"&&c.status!=="publicado")],
      ["Data já passou","", ativos().filter(c=>c.data_hora&&new Date(c.data_hora)<agora
        &&c.status!=="publicado"&&c.status!=="aguardando_aprovacao")],
      ["Publicados","", ativos().filter(c=>c.status==="publicado")] ];
    gruposHtml = defs.filter(([, ,lista])=>lista.length).map(([nome,dica,lista]) =>
      `<h2 class="grupo-plan">${nome} <span>(${lista.length})${dica?" · "+dica:""}</span></h2>
       <div class="grade-plan">${lista.map((c,i)=>
         cardConteudo(c, lista.length%2===1&&i===lista.length-1)).join("")}</div>`).join("");
  }
  return `<div class="cabecalho"><div>
      <h1>Instagram <span class="arroba">${esc(estado.config.seu_arroba)}</span></h1>
      <p class="subtitulo">Resumo de cada conteúdo, com imagem pequena. Toque em
        “Expandir legenda e arte” para ver página por página; o que não gostou,
        arquiva ou exclui de vez.</p></div>
    <div class="botoes-topo">
      <button type="button" class="botao-dourado"
        onclick="statusFiltro='Aguardando aprovação';render()">Acompanhar (${ag} p/ aprovar)</button>
      <button type="button" class="botao-teal"
        onclick="mostrarFormConteudo=!mostrarFormConteudo;render()">+ Novo conteúdo</button>
    </div></div>
    ${formConteudo()}
    <div class="caixa-regra ${ag?"aguardando":""}">
      <strong>Nada é publicado sem a sua aprovação.</strong>
      ${ag?`<strong class="dourado"> ${ag} conteúdo${ag>1?"s aguardam":" aguarda"} você aprovar.</strong>`:""}
      <p>Ideia → produção → aprovação → aprovado → agendado → publicado.
      ${aprovadosSemData?`Você já aprovou ${aprovadosSemData} sem data — falta só escolher o dia.`:""}</p>
    </div>
    <div class="status-pilulas">${pilulas}</div>
    ${gruposHtml}`;
}
function modalHtml(){
  const c = estado.conteudos.find(x=>x.id===acompanhando);
  if(!c) return "";
  return `<div class="modal-fundo" onclick="if(event.target===this){acompanhando='';render()}">
    <div class="modal-folha"><div class="modal-cabecalho"><div>
      <div class="selos"><span class="selo tipo">${esc(c.tipo)}</span>
        <span class="selo" style="background:${corStatus(c.status)}">${nomeStatus(c.status)}</span></div>
      <div class="plan-data">${esc(estado.config.seu_arroba)} · ${c.data_hora?esc(c.data_hora.replace("T"," às ")):"sem data"}</div>
      <div style="font-family:Archivo,sans-serif;font-size:20px;font-weight:800">${esc(c.titulo)}</div>
      <div class="nota-aprovacao ${c.status==="aguardando_aprovacao"?"dourada":""}">${notaAprovacao(c)}</div>
      ${acaoPrimaria(c)}</div>
      <button type="button" class="fechar" onclick="acompanhando='';render()">×</button></div>
    ${expandidoHtml(c)}
    <div class="rodape-acoes"><button type="button" class="botao-contorno"
      onclick="acompanhando='';render()">Fechar</button></div>
    </div></div>`;
}
/* ---------- Render ---------- */
function render(manterFocoBusca){
  const badge = document.getElementById("badge-aprovar");
  const ag = aguardando().length;
  badge.hidden = !ag; badge.textContent = ag;
  document.getElementById("aba-instagram").classList.toggle("ativa", aba==="instagram");
  document.getElementById("aba-salvos").classList.toggle("ativa", aba==="salvos");
  document.getElementById("tela-instagram").hidden = aba!=="instagram";
  document.getElementById("tela-salvos").hidden = aba!=="salvos";
  document.getElementById("tela-instagram").innerHTML = telaInstagram();
  document.getElementById("tela-salvos").innerHTML = telaSalvos();
  document.getElementById("modal").innerHTML = modalHtml();
  if(manterFocoBusca){ const b = document.querySelector(".busca");
    if(b){ b.focus(); b.setSelectionRange(b.value.length,b.value.length); } }
}
document.getElementById("aba-instagram").onclick = () => { aba="instagram"; render(); };
document.getElementById("aba-salvos").onclick = () => { aba="salvos"; render(); };
render();
