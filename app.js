(function(){
  var ITEMS = window.__ITEMS__, FR = 24;
  var LABEL = {boy:"男寶寶",girl:"女寶寶"};
  var CATS = ["上衣","包屁衣","連身衣","套裝","外套"];
  var $ = function(id){return document.getElementById(id);};
  var st = {g:null, cat:"全部", sel:null, spin:false, auto:true, frame:0, drag:null, timer:null, swapT:null};
  var cache = {};

  function pad(n){return n<10?"0"+n:""+n;}
  function frameUrl(k,i){return "img/spin-"+k+"-"+pad(i+1)+".jpg";}
  function list(){return ITEMS.filter(function(i){return i.g===st.g;});}
  function cur(){var l=list();for(var i=0;i<l.length;i++)if(l[i].id===st.sel)return l[i];return l[0];}

  function preload(k){
    if(cache[k])return cache[k];
    var c = cache[k] = {done:0, ok:[]};
    for(var i=0;i<FR;i++){(function(i){
      var im = new Image();
      im.onload = im.onerror = function(){c.ok[i]=true;c.done++;updateLoading();};
      im.src = frameUrl(k,i);
    })(i);}
    return c;
  }
  function updateLoading(){
    var it=cur(); if(!st.g||!it)return;
    var l=$("loading");
    if(st.spin&&it.spin){var c=cache[it.spin];l.hidden=!!(c&&c.ok[st.frame]);}else l.hidden=true;
  }

  function buildFrames(it){
    var box=$("frames"); box.innerHTML="";
    if(!it.spin)return;
    for(var i=0;i<FR;i++){var im=document.createElement("img");im.src=frameUrl(it.spin,i);im.alt=i===0?(it.color+"，360° 旋轉"):"";im.draggable=false;im.decoding="async";box.appendChild(im);}
  }
  function showFrame(){
    var box=$("frames"); var kids=box.children;
    for(var i=0;i<kids.length;i++)kids[i].className=(i===st.frame)?"cur":"";
    updateLoading();
  }
  function applySpin(){
    var it=cur(), on=st.spin&&!!it.spin;
    $("frames").className="frames"+(on?" on":"");
    $("viewer").className="viewer"+(on?" spinning":"");
    $("hint").hidden=!on;
    $("spinBtn").hidden=!it.spin;
    $("spinBtn").textContent=st.spin?"回到正面":"360° 旋轉";
    $("spinBtn").className="chip accent"+(st.spin?" on":"");
    $("autoBtn").hidden=!on;
    $("autoBtn").textContent=st.auto?"暫停自動旋轉":"自動旋轉";
    clearInterval(st.timer);
    if(on&&st.auto){st.timer=setInterval(function(){if(st.drag&&st.drag.h)return;st.frame=(st.frame+1)%FR;showFrame();},110);}
    showFrame();
  }

  function renderDetail(){
    var it=cur(), d=$("detail");
    d.style.animation="none"; void d.offsetWidth; d.style.animation="";
    var b='<span class="badge">'+it.cat+'</span><span class="badge color">'+esc(it.color)+'</span>'+(it.featured?'<span class="badge feat">精選</span>':'')+(it.spin?'<span class="badge spin">360° 可旋轉</span>':'');
    d.innerHTML='<div class="badges">'+b+'</div>'+
      '<div class="dhead"><div class="dthumb"><img src="'+it.thumb+'" alt="商品照片：'+esc(it.name)+'"></div><div style="min-width:0;flex:1"><div class="dname">'+esc(it.name)+'</div><div class="dprice">'+esc(it.price)+'</div></div></div>'+
      '<div class="dnote">'+esc(it.note)+'</div><p class="dcopy">'+esc(it.copy)+'</p><p class="dfine">價格與款式以蝦皮商品頁為準。</p>'+
      '<a class="buy" href="'+it.href+'" target="_blank" rel="noopener noreferrer">去蝦皮購買 →</a>';
  }
  function renderCats(){
    var all=list(), h="";
    var names=["全部"].concat(CATS);
    names.forEach(function(c){
      var n=c==="全部"?all.length:all.filter(function(i){return i.cat===c;}).length;
      if(c!=="全部"&&!n)return;
      h+='<button type="button" class="chip'+(c===st.cat?" on":"")+'" data-cat="'+c+'">'+c+" "+n+'</button>';
    });
    $("cats").innerHTML=h;
  }
  function renderGrid(){
    var items=list().filter(function(i){return st.cat==="全部"||i.cat===st.cat;}), h="";
    items.forEach(function(it){
      h+='<button type="button" class="card'+(it.id===st.sel?" on":"")+'" data-id="'+it.id+'"><span class="th" style="display:block"><img loading="lazy" src="'+it.thumb+'" alt="'+esc(it.color)+'"></span>'+
        (it.featured?'<span class="tagA">精選</span>':'')+(it.spin?'<span class="tagB">360°</span>':'')+
        '<span class="t" style="display:block">'+esc(shortName(it))+'</span><span class="p" style="display:block">'+esc(it.price)+'</span></button>';
    });
    $("grid").innerHTML=h;
  }
  function shortName(it){return it.color.length>12?it.cat:it.color;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

  function setMain(it){
    var im=$("mainImg"); im.src=it.img; im.alt=LABEL[st.g]+"穿著"+it.color;
    buildFrames(it);
    st.frame=0;
  }
  function pick(id){
    if(id===st.sel)return;
    var f=$("fade"); f.className="fade dim"; st.spin=false;
    clearTimeout(st.swapT);
    st.swapT=setTimeout(function(){
      st.sel=id; var it=cur(); setMain(it); renderDetail(); renderGrid(); applySpin();
      requestAnimationFrame(function(){f.className="fade";});
    },180);
    // reflect selection immediately
    var cards=document.querySelectorAll(".card");
    for(var i=0;i<cards.length;i++)cards[i].className="card"+(cards[i].getAttribute("data-id")===id?" on":"");
  }
  function openShop(g){
    st.g=g; st.cat="全部"; st.sel=list()[0].id; st.spin=false; st.auto=true; st.frame=0;
    document.body.setAttribute("data-g",g); document.body.className="screen-shop";
    $("select").hidden=true; $("shop").hidden=false;
    $("roomName").textContent="・ "+LABEL[g]+"試穿間";
    document.title="棉花糖寶貝屋｜"+LABEL[g]+"試穿間";
    var it=cur(); setMain(it); renderDetail(); renderCats(); renderGrid(); applySpin();
    list().forEach(function(x){if(x.spin){setTimeout(function(){preload(x.spin);},1200);}});
    window.scrollTo(0,0);
  }
  function back(){
    clearInterval(st.timer); st.g=null; st.spin=false;
    document.body.setAttribute("data-g",""); document.body.className="screen-select";
    $("shop").hidden=true; $("select").hidden=false;
    document.title="棉花糖寶貝屋｜寶寶試穿間 — 先看寶寶穿起來的樣子，再去蝦皮購買";
    window.scrollTo(0,0);
  }

  document.querySelectorAll(".pick-card").forEach(function(b){b.addEventListener("click",function(){openShop(b.getAttribute("data-g"));});});
  $("back").addEventListener("click",back);
  $("grid").addEventListener("click",function(e){var c=e.target.closest(".card");if(c)pick(c.getAttribute("data-id"));});
  $("cats").addEventListener("click",function(e){var c=e.target.closest("[data-cat]");if(!c)return;st.cat=c.getAttribute("data-cat");renderCats();renderGrid();});
  $("spinBtn").addEventListener("click",function(){
    var it=cur(); if(!it.spin)return;
    st.spin=!st.spin; st.auto=true; st.frame=0;
    if(st.spin)preload(it.spin);
    applySpin();
  });
  $("autoBtn").addEventListener("click",function(){st.auto=!st.auto;applySpin();});

  var v=$("viewer");
  v.addEventListener("pointerdown",function(e){
    if(!st.spin)return;
    st.drag={x:e.clientX,y:e.clientY,f:st.frame,h:false,id:e.pointerId};
  });
  v.addEventListener("pointermove",function(e){
    var d=st.drag; if(!d||!st.spin)return;
    var dx=e.clientX-d.x, dy=e.clientY-d.y;
    if(!d.h){
      if(Math.abs(dx)<6&&Math.abs(dy)<6)return;
      if(Math.abs(dy)>Math.abs(dx)){st.drag=null;return;}
      d.h=true; st.auto=false; v.className="viewer spinning dragging";
      try{v.setPointerCapture(d.id);}catch(_){}
      $("autoBtn").textContent="自動旋轉";
    }
    var step=Math.round(dx/9);
    st.frame=(((d.f-step)%FR)+FR)%FR; showFrame();
  });
  function end(){ if(st.drag){st.drag=null; if(st.spin)v.className="viewer spinning"; applySpin();} }
  v.addEventListener("pointerup",end); v.addEventListener("pointercancel",end); v.addEventListener("pointerleave",function(){if(st.drag&&!st.drag.h)st.drag=null;});
  v.addEventListener("dragstart",function(e){e.preventDefault();});
  window.__shop = {state:st};
})();
