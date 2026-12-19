(function () {
  'use strict';
  var api='https://script.google.com/macros/s/AKfycbwuechdPh6ppvy18n0EGmtKT7kgoUuewY4p_zBRJ8CdU2mGLgRKebbN7Av429ZHKvz3/exec?getCampanha=true';
  var cadastro='https://sites.google.com/view/zurche-cadastro/cadastro';
  var login='https://sites.google.com/view/zurche-login/entrar';
  var campanha=null,dialog=null,chave='',consulta=null,ultimaConsulta=0,timer=null;
  var botao=null,resumo=null,cabecalho=null,boasVindasAcionadas=false;
  function el(tag,texto,classe){var e=document.createElement(tag);if(texto)e.textContent=texto;if(classe)e.className=classe;return e;}
  function vigente(c){var a=c&&Date.parse(c.inicio),b=c&&Date.parse(c.fim),t=Date.now();return !!c&&c.ativa===true&&Number(c.versao)===1&&c.entrega==='PDF'&&Number.isFinite(a)&&Number.isFinite(b)&&a<=t&&t<=b;}
  function visto(){try{return sessionStorage.getItem(chave)==='visto';}catch(e){return false;}}
  function marcarVisto(){try{if(chave)sessionStorage.setItem(chave,'visto');}catch(e){}}
  function boasVindas(){if(boasVindasAcionadas)return;boasVindasAcionadas=true;if(typeof window.zurcheAbrirBoasVindas==='function')window.zurcheAbrirBoasVindas();}
  function ocultar(){
    if(botao){botao.hidden=true;botao.setAttribute('aria-expanded','false');}
    if(resumo)resumo.hidden=true;
    if(cabecalho)cabecalho.classList.remove('zc-camp-header-active');
    if(dialog&&dialog.open)dialog.close();
  }
  function abrirModal(){
    if(!vigente(campanha)){ocultar();return;}
    var antigas=['welcome-modal','how-it-works-modal'];
    antigas.forEach(function(id){var m=document.getElementById(id);if(m)m.classList.add('hidden');});
    if(dialog&&!dialog.open){dialog.showModal();botao.setAttribute('aria-expanded','true');}
  }
  function montar(){
    if(dialog)return;
    dialog=el('dialog','','zc-camp-dialog');dialog.id='zc-camp-modal';dialog.setAttribute('aria-labelledby','zc-camp-titulo');dialog.setAttribute('aria-describedby','zc-camp-apresentacao');
    var topo=el('div','','zc-camp-heading');topo.appendChild(el('small','CAMPANHA ZURCHE HORÁRIO ESCOLAR'));
    var titulo=el('h2','Seu primeiro horário escolar grátis em PDF');titulo.id='zc-camp-titulo';topo.appendChild(titulo);
    var fechar=el('button','×','zc-camp-close');fechar.type='button';fechar.setAttribute('aria-label','Fechar aviso da campanha');fechar.addEventListener('click',function(){dialog.close();});topo.appendChild(fechar);dialog.appendChild(topo);
    var corpo=el('div','','zc-camp-body');
    var mobile=el('aside','','zc-camp-mobile');mobile.setAttribute('role','note');mobile.textContent='Você pode se cadastrar pelo celular. Para preencher e visualizar as grades de horários, o sistema funciona melhor no computador, com uma tela maior.';
    var colunas=el('div','','zc-camp-content'),principal=el('div'),detalhes=el('div','','zc-camp-details');
    var apresentacao=el('p','Durante a campanha, a Versão 1 do horário de cada turno é gratuita e será entregue completa em PDF.','zc-camp-lead');apresentacao.id='zc-camp-apresentacao';principal.appendChild(apresentacao);
    var passos=el('ol','','zc-camp-steps');
    ['Cadastre sua escola gratuitamente.','Preencha as turmas, os componentes, os professores e as disponibilidades.','Conclua o preenchimento e solicite a primeira versão do horário.'].forEach(function(t){passos.appendChild(el('li',t));});principal.appendChild(passos);principal.appendChild(mobile);
    principal.appendChild(el('p','Após concluir e enviar os dados, entre em contato pelo WhatsApp ou e-mail com a mensagem:'));
    principal.appendChild(el('span','Versão 01 grátis','zc-camp-message'));
    detalhes.appendChild(el('p','A partir da Versão 2, aplica-se a contratação normal da licença anual. O prazo de um ano conta da geração da Versão 1.'));
    var prazo=el('p');prazo.id='zc-camp-prazo';detalhes.appendChild(prazo);
    var contatos=el('div','','zc-camp-contacts');
    [['WhatsApp','https://wa.me/5511912708066?text='+encodeURIComponent('Versão 01 grátis')],['E-mail','mailto:contato@zurche.com.br?subject='+encodeURIComponent('Versão 01 grátis')+'&body='+encodeURIComponent('Versão 01 grátis')]].forEach(function(d){var a=el('a',d[0]);a.href=d[1];if(d[0]==='WhatsApp'){a.target='_blank';a.rel='noopener noreferrer';}contatos.appendChild(a);});detalhes.appendChild(contatos);
    colunas.appendChild(principal);colunas.appendChild(detalhes);corpo.appendChild(colunas);dialog.appendChild(corpo);
    var acoes=el('div','','zc-camp-actions');
    var acessar=el('a','Já tenho conta','zc-camp-secondary');acessar.href=login;
    var cadastrar=el('a','Cadastrar minha escola','zc-camp-primary');cadastrar.href=cadastro;
    [acessar,cadastrar].forEach(function(a){a.addEventListener('click',function(e){if(!vigente(campanha)){e.preventDefault();ocultar();return;}marcarVisto();});acoes.appendChild(a);});dialog.appendChild(acoes);
    dialog.addEventListener('close',function(){marcarVisto();if(botao){botao.setAttribute('aria-expanded','false');if(!botao.hidden)botao.focus();}});
    dialog.addEventListener('click',function(e){if(e.target!==dialog)return;var r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
    document.body.appendChild(dialog);
  }
  function atualizar(c){
    campanha=vigente(c)?c:null;
    if(!campanha){ocultar();return false;}
    montar();
    chave='zurche-campanha-site-'+c.id+'-'+c.inicio+'-'+c.fim+'-v4';
    document.getElementById('zc-camp-prazo').textContent='Campanha válida para primeiros pedidos enviados até '+new Date(c.fim).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})+', no horário de Brasília.';
    botao.hidden=false;resumo.hidden=false;cabecalho.classList.add('zc-camp-header-active');
    if(!visto())abrirModal();
    return true;
  }
  function consultar(){
    if(consulta)return consulta;
    var ctrl=new AbortController(),limite=setTimeout(function(){ctrl.abort();},8000);
    ultimaConsulta=Date.now();
    consulta=fetch(api+'&_='+ultimaConsulta,{signal:ctrl.signal,cache:'no-store'})
      .then(function(r){if(!r.ok)throw new Error('Campanha indisponível');return r.json();})
      .then(function(c){var ativa=atualizar(c);if(!ativa)boasVindas();return ativa;})
      .catch(function(){campanha=null;ocultar();boasVindas();return false;})
      .finally(function(){clearTimeout(limite);consulta=null;if(botao)botao.disabled=false;});
    return consulta;
  }
  function iniciar(){
    botao=document.getElementById('zc-camp-header');resumo=document.getElementById('zc-camp-resumo');cabecalho=document.querySelector('.application-header');
    if(!botao||!resumo||!cabecalho){boasVindas();return;}
    botao.addEventListener('click',function(){
      if(!vigente(campanha)){ocultar();return;}
      if(Date.now()-ultimaConsulta>60000){botao.disabled=true;consultar().then(function(ativa){if(ativa)abrirModal();});}
      else abrirModal();
    });
    consultar();
    timer=setInterval(function(){if(campanha&&!vigente(campanha)){campanha=null;ocultar();}},15000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-ultimaConsulta>60000)consultar();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
