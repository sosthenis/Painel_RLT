// Login, Firestore, arquivos em partes e acessos
{
const CFG={apiKey:'AIzaSyDifNUTt0-s7Znh6NbH2MLUBWQAuhF9D4c',authDomain:'curso-nutri-192b9.firebaseapp.com',projectId:'curso-nutri-192b9',messagingSenderId:'479821832352',appId:'1:479821832352:web:2e332344387b922e6329c5'};
const DONO='oabuhls4kKez5QXqdV9eevWRdjw1',PARTE=900000,I=i=>document.getElementById(i);
firebase.initializeApp(CFG);const auth=firebase.auth(),db=firebase.firestore(),B=firebase.firestore.Blob;auth.languageCode='pt-BR';
const av=t=>{I('aviso').hidden=!t;I('aviso').textContent=t||''},am=t=>I('am').textContent=t;
// Arquivos: o plano grátis não tem Storage, então cada um é dividido em registros de até 0,9 MB
const lim=(p,s)=>{let t;return Promise.race([p,new Promise((_,j)=>t=setTimeout(()=>j(Error('A internet está lenta ou caiu. Tente de novo com sinal melhor.')),s*1000))]).finally(()=>clearTimeout(t))};
async function gravar(id,blob,name,kind,prog){const b=new Uint8Array(await blob.arrayBuffer()),n=Math.max(1,Math.ceil(b.length/PARTE)),d=db.doc('arquivos/'+id);
for(let i=0;i<n;i++){await lim(d.collection('partes').doc(String(i).padStart(3,'0')).set({b:B.fromUint8Array(b.slice(i*PARTE,(i+1)*PARTE))}),90);if(prog)prog(i+1,n)}
await lim(d.set({name:String(name).slice(0,150),type:blob.type||'application/octet-stream',size:b.length,n,kind}),45)}
async function ler(id){const d=db.doc('arquivos/'+id),m=await d.get();if(!m.exists)throw Error('Arquivo não encontrado.');const q=await d.collection('partes').orderBy(firebase.firestore.FieldPath.documentId()).get(),p=q.docs.map(x=>x.data().b.toUint8Array()),t=p.reduce((a,x)=>a+x.length,0);if(q.size!==m.data().n||t!==m.data().size)throw Error('Arquivo incompleto no banco.');return{blob:new Blob(p,{type:m.data().type}),...m.data()}}
async function apagar(id){const d=db.doc('arquivos/'+id),q=await d.collection('partes').get();for(const x of q.docs)await x.ref.delete();await d.delete()}
const as={ler,upload:async(f,prog)=>{const id='a'+Date.now()+Math.random().toString(36).slice(2,6);try{await gravar(id,f,f.name,'anexo',prog)}catch(e){apagar(id).catch(()=>{});throw e}return{id}},delete:apagar};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-f]');if(!b)return;const t=b.textContent;b.disabled=true;b.textContent='Baixando…';try{const f=await ler(b.dataset.f),a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);b.textContent=t}catch(x){b.textContent='Não foi possível baixar'}b.disabled=false});
async function fotos(){for(const i of document.querySelectorAll('#tela img[data-img]')){const id='img-'+i.dataset.img;try{i.src=URL.createObjectURL((await ler(id)).blob);i.removeAttribute('data-img')}catch{i.alt='Imagem indisponível'}}}
// Conteúdo
async function abrir(u){const dono=u.uid===DONO;let papel=dono?'dono':null;av('Carregando os dados…');I('entrar').hidden=true;I('barra').hidden=false;I('quem').textContent=u.email;try{localStorage.setItem('painel-email',u.email)}catch{}I('badm').hidden=!dono;
try{if(!dono){const a=await db.doc('acesso/'+u.uid).get();if(a.exists)papel=a.data().papel}
if(!papel)return av('Esta conta ainda não tem acesso. Peça a liberação ao responsável pelo painel.');
const c=await db.doc('conteudo/painel').get();if(!c.exists){if(dono)I('adm').hidden=false;if(dono)lista();return av(dono?'O banco está vazio. Importe um pacote em Administrar.':'O painel ainda não tem dados.')}
const d=JSON.parse(c.data().dados);I('tela').innerHTML=c.data().html;const FB={db,as,lim,pode:papel!=='leitor',dono,token:()=>u.getIdToken(),off:OFF};iniciar(d,FB);av('');
// Atalho para o portal do hospital: só o endereço fica no banco, nunca a senha
db.doc('conteudo/portal').get().then(p=>{const x=p.exists&&p.data();if(!x||!/^https:\/\//.test(x.url))return;const a=I('portal');a.href=x.url;a.textContent=x.nome+' ↗';a.title='Abre o portal do hospital em outra aba';a.hidden=false}).catch(()=>{});
const h=document.createElement('div');h.className='band';h.innerHTML='<div class="in"><h2>Arquivos originais</h2><p class="mut">Como recebidos do hospital. Trazem o nome completo do paciente.</p><div id="orig"></div></div>';I('laud').append(h);
const o=await db.collection('arquivos').where('kind','==','original').get();o.docs.forEach(x=>{const l=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');l.className='lin';s.textContent=x.data().name+' ('+(x.data().size/1048576).toLocaleString('pt-BR',{maximumFractionDigits:2})+' MB)';b.className='ghost';b.dataset.f=x.id;b.textContent='Baixar';l.append(s,b);I('orig').append(l)});
let ok=0;const f=()=>{if(!ok&&I('laud').classList.contains('on')){ok=1;fotos()}};new MutationObserver(f).observe(I('laud'),{attributes:true});f();if(dono)lista()}
catch(e){av(e.code==='permission-denied'?'O banco recusou o acesso. As regras de segurança ainda não foram publicadas ou esta conta não está liberada.':'Não foi possível carregar: '+e.message)}}
const OFF=[];const limpar=()=>{OFF.splice(0).forEach(f=>f());I('tela').innerHTML='';I('adm').hidden=true;I('barra').hidden=true;I('portal').hidden=true;document.body.classList.remove('pronto','inserindo','noanexo')};
auth.onAuthStateChanged(u=>{limpar();if(u)abrir(u);else{av('');I('entrar').hidden=false;let m='';try{m=localStorage.getItem('painel-email')||''}catch{}if(m&&!I('em').value)I('em').value=m;I(I('em').value?'pw':'em').focus()}});
I('entrar').onsubmit=async e=>{e.preventDefault();av('Entrando…');try{await auth.signInWithEmailAndPassword(I('em').value.trim(),I('pw').value);I('pw').value=''}catch(x){av(x.code==='auth/too-many-requests'?'Muitas tentativas. Aguarde alguns minutos.':x.code==='auth/network-request-failed'?'Sem conexão com a internet.':'E-mail ou senha incorretos.')}};
I('esq').onclick=async()=>{const m=I('em').value.trim();if(!m)return av('Digite seu e-mail primeiro.');try{await auth.sendPasswordResetEmail(m)}catch{}av('Se este e-mail tiver conta, chegará uma mensagem para criar a senha. Veja também o spam.')};
I('sair').onclick=()=>auth.signOut().then(()=>location.reload());I('badm').onclick=()=>I('adm').hidden=!I('adm').hidden;
// Acessos (só o dono)
async function lista(){const q=await db.collection('acesso').get();I('lista').replaceChildren(...q.docs.filter(x=>x.data().email).map(x=>{const l=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');l.className='lin';s.textContent=x.data().email+': '+(x.data().papel==='editor'?'ver, anexar e responder':'só ver');b.className='ghost';b.textContent='Remover acesso';b.onclick=async()=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';await x.ref.delete();lista()};l.append(s,b);return l}))}
I('conv').onsubmit=async e=>{e.preventDefault();const m=I('ce').value.trim().toLowerCase();am('Criando o acesso…');let s;try{s=firebase.initializeApp(CFG,'conv'+Date.now());await s.auth().setPersistence('none');const r=crypto.getRandomValues(new Uint8Array(24)),c=await s.auth().createUserWithEmailAndPassword(m,btoa(String.fromCharCode(...r)));await db.doc('acesso/'+c.user.uid).set({email:m,papel:I('cp2').value});await auth.sendPasswordResetEmail(m);am('Acesso criado. '+m+' vai receber um e-mail para criar a senha.');I('conv').reset();lista()}catch(x){am(x.code==='auth/email-already-in-use'?'Este e-mail já tem conta. Copie o UID dele no console do Firebase ou apague a conta e tente de novo.':'Não foi possível: '+x.message)}finally{if(s)s.delete()}};
// Importação de pacote de atualização
async function salvar(p){await db.doc('conteudo/painel').set({html:p.html,dados:JSON.stringify(p.dados),em:new Date().toISOString()});for(const k in p.respostas||{}){const d=db.doc('answers/'+k);if(!(await d.get()).exists)await d.set(p.respostas[k])}}
// Atualização parcial: muda só os trechos do pacote e guarda antes a versão anterior em conteudo/anterior-(data)
function aplicar(D,html,A,resp){const um=(a,f,n)=>{const i=a.findIndex(f);if(i<0)throw Error('não achei "'+n+'"');return i};
for(const x of A.dias||[]){const i=D.DAYS.findIndex(d=>d.d===x.d);i<0?D.DAYS.push(x):D.DAYS[i]=x}D.DAYS.sort((a,b)=>a.d<b.d?-1:1);
for(const k in A.fatos||{}){const d=D.DAYS[um(D.DAYS,x=>x.d===k,k)];A.fatos[k].forEach(t=>d.fato.includes(t)||d.fato.push(t))}
if(A.rx2)D.RX2=A.rx2;
for(const k in A.inv||{}){const n=A.inv[k].t||k;Object.assign(D.INV[um(D.INV,x=>x.t===k||x.t===n,k)],A.inv[k])}
for(const x of A.invnovo||[])if(!D.INV.some(y=>y.t===x.t))D.INV.push(x);D.INV.sort((a,b)=>b.u-a.u);
for(const k in A.qs||{})if(D.QS[k]&&!resp.includes('q'+k))D.QS[k][2]=A.qs[k];
for(const x of A.qnovas||[])if(!D.QS.some(y=>y[2]===x[2]))D.QS.push(x);
for(const x of A.fontes||[])if(!D.SRC.some(y=>y[1]===x[1]))D.SRC.push(x);
const t=document.createElement('template');for(const[a,b]of A.html||[]){if(html.includes(b))continue;if(html.split(a).length!==2)throw Error('não achei "'+a.slice(0,40)+'"');html=html.replace(a,()=>b)}t.innerHTML=html;const G=t.content,ul=(u,z)=>u.replaceChildren(...z.map(x=>{const l=document.createElement('li');l.textContent=x;return l}));
if(A.urg){G.querySelector('.urg b').textContent=A.urg.titulo;ul(G.querySelector('.urg ul'),A.urg.itens)}
for(const k in A.listas||{}){const h=[...G.querySelectorAll('#resumo h2')];ul(h[um(h,x=>x.textContent===k,k)].parentNode.querySelector('ul'),A.listas[k])}
return{html:t.innerHTML,D}}
async function atualizar(A){const d=db.doc('conteudo/painel'),v=(await d.get()).data(),r=(await db.collection('answers').get()).docs.map(x=>x.id),n=aplicar(JSON.parse(v.dados),v.html,A,r),em=new Date().toISOString();await lim(db.doc('conteudo/anterior-'+String(v.em).replace(/\W/g,'').slice(0,13)).set(v),45);await lim(d.set({html:n.html,dados:JSON.stringify(n.D),em}),45)}
const limparTela=()=>{OFF.splice(0).forEach(f=>f());abrir(auth.currentUser)};
I('pac').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(p.relato||p.avaliacoes||p.atualiza){if(p.relato&&!Array.isArray(p.relato.secoes)||p.avaliacoes&&(!Array.isArray(p.avaliacoes.itens)||!p.avaliacoes.geral))throw Error('formato inesperado');const ok=[],em=new Date().toISOString();am('Importando…');if(p.relato){const o={dados:JSON.stringify(p.relato),em};if(p.arquivo)o.arquivo=B.fromUint8Array(Uint8Array.from(atob(p.arquivo),c=>c.charCodeAt(0)));if(p.arquivo2)o.arquivo2=B.fromUint8Array(Uint8Array.from(atob(p.arquivo2),c=>c.charCodeAt(0)));await lim(db.doc('acesso/relato').set(o),45);ok.push('Relato particular importado. Só a sua conta vê.')}if(p.avaliacoes){await lim(db.doc('conteudo/avaliacoes').set({dados:JSON.stringify(p.avaliacoes),em}),45);ok.push('Opinião da IA importada: '+p.avaliacoes.itens.length+' laudos.')}if(p.atualiza){await atualizar(p.atualiza);ok.push('Painel atualizado até '+p.atualiza.em.slice(8,10)+'/'+p.atualiza.em.slice(5,7)+'.')}am(ok.join(' '));return limparTela()}if(!p.html||!p.dados)throw Error('formato inesperado');await salvar(p);am('Pacote importado.');limparTela()}catch(x){am('Não foi possível importar: '+x.message)}};
// Endereço do servidor de IA (só o dono altera)
I('fia').onsubmit=async e=>{e.preventDefault();const u=I('uia').value.trim().replace(/\/$/,'');if(u&&!/^https:\/\/[\w-]+\.[\w-]+\.workers\.dev$/.test(u))return am('O endereço deve ser como https://nome.conta.workers.dev');try{if(u)await db.doc('conteudo/ia').set({url:u});else await db.doc('conteudo/ia').delete();am(u?'IA ligada para todos com acesso.':'IA desligada.');limparTela()}catch(x){am('Não foi possível salvar: '+x.message)}};
}
