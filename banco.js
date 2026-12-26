// Login, Firestore, arquivos em partes e acessos
{
const CFG={apiKey:'AIzaSyDifNUTt0-s7Znh6NbH2MLUBWQAuhF9D4c',authDomain:'curso-nutri-192b9.firebaseapp.com',projectId:'curso-nutri-192b9',messagingSenderId:'479821832352',appId:'1:479821832352:web:2e332344387b922e6329c5'};
const DONO='oabuhls4kKez5QXqdV9eevWRdjw1',PARTE=900000,I=i=>document.getElementById(i);
firebase.initializeApp(CFG);const auth=firebase.auth(),db=firebase.firestore(),B=firebase.firestore.Blob;auth.languageCode='pt-BR';
const av=t=>{I('aviso').hidden=!t;I('aviso').textContent=t||''},am=t=>I('am').textContent=t;
// Arquivos: o plano grátis não tem Storage, então cada um é dividido em registros de até 0,9 MB
async function gravar(id,blob,name,kind){const b=new Uint8Array(await blob.arrayBuffer()),n=Math.max(1,Math.ceil(b.length/PARTE)),d=db.doc('arquivos/'+id);
for(let i=0;i<n;i++)await d.collection('partes').doc(String(i).padStart(3,'0')).set({b:B.fromUint8Array(b.slice(i*PARTE,(i+1)*PARTE))});
await d.set({name:String(name).slice(0,150),type:blob.type||'application/octet-stream',size:b.length,n,kind})}
async function ler(id){const d=db.doc('arquivos/'+id),m=await d.get();if(!m.exists)throw Error('Arquivo não encontrado.');const q=await d.collection('partes').orderBy(firebase.firestore.FieldPath.documentId()).get(),p=q.docs.map(x=>x.data().b.toUint8Array()),t=p.reduce((a,x)=>a+x.length,0);if(q.size!==m.data().n||t!==m.data().size)throw Error('Arquivo incompleto no banco.');return{blob:new Blob(p,{type:m.data().type}),...m.data()}}
async function apagar(id){const d=db.doc('arquivos/'+id),q=await d.collection('partes').get();for(const x of q.docs)await x.ref.delete();await d.delete()}
const as={upload:async f=>{const id='a'+Date.now()+Math.random().toString(36).slice(2,6);try{await gravar(id,f,f.name,'anexo')}catch(e){apagar(id).catch(()=>{});throw e}return{id}},delete:apagar};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-f]');if(!b)return;const t=b.textContent;b.disabled=true;b.textContent='Baixando…';try{const f=await ler(b.dataset.f),a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);b.textContent=t}catch(x){b.textContent='Não foi possível baixar'}b.disabled=false});
async function fotos(){for(const i of document.querySelectorAll('#tela img[data-img]')){const id='img-'+i.dataset.img;try{i.src=URL.createObjectURL((await ler(id)).blob);i.removeAttribute('data-img')}catch{i.alt='Imagem indisponível'}}}
// Conteúdo
async function abrir(u){const dono=u.uid===DONO;let papel=dono?'dono':null;av('Carregando os dados…');I('entrar').hidden=true;I('barra').hidden=false;I('quem').textContent=u.email;try{localStorage.setItem('painel-email',u.email)}catch{}I('badm').hidden=!dono;
try{if(!dono){const a=await db.doc('acesso/'+u.uid).get();if(a.exists)papel=a.data().papel}
if(!papel)return av('Esta conta ainda não tem acesso. Peça a liberação ao responsável pelo painel.');
const c=await db.doc('conteudo/painel').get();if(!c.exists){if(dono)I('adm').hidden=false;if(dono)lista();return av(dono?'O banco está vazio. Importe um pacote em Administrar.':'O painel ainda não tem dados.')}
const d=JSON.parse(c.data().dados);I('tela').innerHTML=c.data().html;const FB={db,as,pode:papel!=='leitor',dono,token:()=>u.getIdToken(),off:OFF};iniciar(d,FB);av('');
// Atalho para o portal do hospital: só o endereço fica no banco, nunca a senha
db.doc('conteudo/portal').get().then(p=>{const x=p.exists&&p.data();if(!x||!/^https:\/\//.test(x.url))return;const a=I('portal');a.href=x.url;a.textContent=x.nome+' ↗';a.title='Abre o portal do hospital em outra aba';a.hidden=false}).catch(()=>{});
const h=document.createElement('div');h.className='band';h.innerHTML='<div class="in"><h2>Arquivos originais</h2><p class="mut">Como recebidos do hospital. Trazem o nome completo do paciente.</p><div id="orig"></div></div>';I('laud').append(h);
const o=await db.collection('arquivos').where('kind','==','original').get();o.docs.forEach(x=>{const l=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');l.className='lin';s.textContent=x.data().name+' ('+(x.data().size/1048576).toLocaleString('pt-BR',{maximumFractionDigits:2})+' MB)';b.className='ghost';b.dataset.f=x.id;b.textContent='Baixar';l.append(s,b);I('orig').append(l)});
let ok=0;const f=()=>{if(!ok&&I('laud').classList.contains('on')){ok=1;fotos()}};new MutationObserver(f).observe(I('laud'),{attributes:true});f();if(dono)lista()}
catch(e){av(e.code==='permission-denied'?'O banco recusou o acesso. As regras de segurança ainda não foram publicadas ou esta conta não está liberada.':'Não foi possível carregar: '+e.message)}}
const OFF=[];const limpar=()=>{OFF.splice(0).forEach(f=>f());I('tela').innerHTML='';I('adm').hidden=true;I('barra').hidden=true;I('portal').hidden=true;document.body.classList.remove('pronto')};
auth.onAuthStateChanged(u=>{limpar();if(u)abrir(u);else{av('');I('entrar').hidden=false;let m='';try{m=localStorage.getItem('painel-email')||''}catch{}if(m&&!I('em').value)I('em').value=m;I(I('em').value?'pw':'em').focus()}});
I('entrar').onsubmit=async e=>{e.preventDefault();av('Entrando…');try{await auth.signInWithEmailAndPassword(I('em').value.trim(),I('pw').value);I('pw').value=''}catch(x){av(x.code==='auth/too-many-requests'?'Muitas tentativas. Aguarde alguns minutos.':x.code==='auth/network-request-failed'?'Sem conexão com a internet.':'E-mail ou senha incorretos.')}};
I('esq').onclick=async()=>{const m=I('em').value.trim();if(!m)return av('Digite seu e-mail primeiro.');try{await auth.sendPasswordResetEmail(m)}catch{}av('Se este e-mail tiver conta, chegará uma mensagem para criar a senha. Veja também o spam.')};
I('sair').onclick=()=>auth.signOut().then(()=>location.reload());I('badm').onclick=()=>I('adm').hidden=!I('adm').hidden;
// Acessos (só o dono)
async function lista(){const q=await db.collection('acesso').get();I('lista').replaceChildren(...q.docs.map(x=>{const l=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');l.className='lin';s.textContent=x.data().email+': '+(x.data().papel==='editor'?'ver, anexar e responder':'só ver');b.className='ghost';b.textContent='Remover acesso';b.onclick=async()=>{if(b.textContent!=='Confirmar')return b.textContent='Confirmar';await x.ref.delete();lista()};l.append(s,b);return l}))}
I('conv').onsubmit=async e=>{e.preventDefault();const m=I('ce').value.trim().toLowerCase();am('Criando o acesso…');let s;try{s=firebase.initializeApp(CFG,'conv'+Date.now());await s.auth().setPersistence('none');const r=crypto.getRandomValues(new Uint8Array(24)),c=await s.auth().createUserWithEmailAndPassword(m,btoa(String.fromCharCode(...r)));await db.doc('acesso/'+c.user.uid).set({email:m,papel:I('cp2').value});await auth.sendPasswordResetEmail(m);am('Acesso criado. '+m+' vai receber um e-mail para criar a senha.');I('conv').reset();lista()}catch(x){am(x.code==='auth/email-already-in-use'?'Este e-mail já tem conta. Copie o UID dele no console do Firebase ou apague a conta e tente de novo.':'Não foi possível: '+x.message)}finally{if(s)s.delete()}};
// Importação de pacote de atualização
async function salvar(p){await db.doc('conteudo/painel').set({html:p.html,dados:JSON.stringify(p.dados),em:new Date().toISOString()});for(const k in p.respostas||{}){const d=db.doc('answers/'+k);if(!(await d.get()).exists)await d.set(p.respostas[k])}}
const limparTela=()=>{OFF.splice(0).forEach(f=>f());abrir(auth.currentUser)};
I('pac').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(!p.html||!p.dados)throw Error('formato inesperado');await salvar(p);am('Pacote importado.');limparTela()}catch(x){am('Não foi possível importar: '+x.message)}};
// Endereço do servidor de IA (só o dono altera)
I('fia').onsubmit=async e=>{e.preventDefault();const u=I('uia').value.trim().replace(/\/$/,'');if(u&&!/^https:\/\/[\w-]+\.[\w-]+\.workers\.dev$/.test(u))return am('O endereço deve ser como https://nome.conta.workers.dev');try{if(u)await db.doc('conteudo/ia').set({url:u});else await db.doc('conteudo/ia').delete();am(u?'IA ligada para todos com acesso.':'IA desligada.');limparTela()}catch(x){am('Não foi possível salvar: '+x.message)}};
}
