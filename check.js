
(()=>{
  const $=id=>document.getElementById(id);
  const KEY='kpm_pos_data_v1';
  const seedProducts=[
    {id:'p1',name:'Kopi Hitam',price:10000,category:'Kopi',emoji:'☕',active:true},
    {id:'p2',name:'Kopi Susu',price:15000,category:'Kopi',emoji:'🥛',active:true},
    {id:'p3',name:'Kopi Susu Gula Aren',price:18000,category:'Kopi',emoji:'🧋',active:true},
    {id:'p4',name:'Americano',price:14000,category:'Kopi',emoji:'☕',active:true},
    {id:'p5',name:'Cappuccino',price:18000,category:'Kopi',emoji:'☕',active:true},
    {id:'p6',name:'Latte',price:18000,category:'Kopi',emoji:'🥤',active:true},
    {id:'p7',name:'Teh Manis',price:6000,category:'Non Kopi',emoji:'🍵',active:true},
    {id:'p8',name:'Es Cokelat',price:14000,category:'Non Kopi',emoji:'🍫',active:true},
    {id:'p9',name:'Matcha Latte',price:18000,category:'Non Kopi',emoji:'🍵',active:true},
    {id:'p10',name:'Air Mineral',price:5000,category:'Non Kopi',emoji:'💧',active:true},
    {id:'p11',name:'Roti Bakar',price:12000,category:'Makanan',emoji:'🍞',active:true},
    {id:'p12',name:'Kentang Goreng',price:15000,category:'Makanan',emoji:'🍟',active:true}
  ];
  const fresh=()=>({products:seedProducts,transactions:[],ingredients:[],stockMovements:[],storeName:'Kedai Pesona Muda',receiptNote:'Terima kasih sudah berkunjung!'});
  let db;
  try{db=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){db=fresh()}
  if(!Array.isArray(db.products))db.products=seedProducts; if(!Array.isArray(db.transactions))db.transactions=[]; if(!Array.isArray(db.ingredients))db.ingredients=[]; if(!Array.isArray(db.stockMovements))db.stockMovements=[]; db.products.forEach(p=>{if(!Array.isArray(p.recipe))p.recipe=[]}); db.storeName ||= 'Kedai Pesona Muda'; db.receiptNote ??= 'Terima kasih sudah berkunjung!'; db.cashSession ??= null; if(!Array.isArray(db.cashSessions))db.cashSessions=[]; if(!Array.isArray(db.cashMovements))db.cashMovements=[];
  let cart={}; let category='Semua'; let search=''; let paymentMethod='Tunai'; let toastTimer; let recipeEditLines=[];
  const money=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
  const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const dateText=d=>new Date(d).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
  const timeText=d=>new Date(d).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
  const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
  const USER_KEY='kpm_users_v1'; let users=null,activeUser=null,authMode='login',pendingCashOut=null;
  const hashPin=async(pin)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('KPM-USER-PIN-v1:'+pin)))).map(x=>x.toString(16).padStart(2,'0')).join('');
  const getUsers=()=>{try{return JSON.parse(localStorage.getItem(USER_KEY))}catch(e){return null}};
  const saveUsers=()=>localStorage.setItem(USER_KEY,JSON.stringify(users));
  const isOwner=()=>activeUser?.role==='owner';
  function requireOwner(msg='Fitur ini hanya bisa digunakan pemilik.'){if(!isOwner()){toast(msg);return false}return true}
  function openAuth(setup=false){authMode=setup?'setup':'login';$('authTitle').textContent=setup?'Buat akun awal':'Login Kedai Pesona Muda';$('authDescription').textContent=setup?'Buat PIN pemilik dan PIN karyawan. Simpan PIN dengan aman.':'Masukkan PIN pribadi untuk melanjutkan.';$('authSetupFields').style.display=setup?'block':'none';$('authLoginFields').style.display=setup?'none':'block';$('authSubmit').textContent=setup?'Simpan akun':'Masuk';$('authLogout').style.display=activeUser?'inline-flex':'none';$('authPin').value='';showModal('authModal')}
  function setUser(user){activeUser=user;document.body.dataset.role=user.role;$('userBtn').textContent=user.role==='owner'?'👑':'👤';$('userBtn').title=user.name+' • Keluar akun';applyAccess();renderAll()}
  function applyAccess(){const owner=isOwner();document.querySelectorAll('.nav-btn').forEach(b=>{const page=b.dataset.page;b.style.display=(!owner&&['menu','stock'].includes(page))?'none':''});if(!owner){document.querySelectorAll('[data-page="cashier"]').forEach(b=>b.style.display='');document.body.classList.add('employee-mode')}else{document.body.classList.remove('employee-mode')} $('settingsBtn').style.display=owner?'':'none';}
  function logActivity(type,details=''){db.activityLog=Array.isArray(db.activityLog)?db.activityLog:[];db.activityLog.push({id:'act_'+Date.now()+'_'+Math.random().toString(16).slice(2,5),type,details,userId:activeUser?.id||'',userName:activeUser?.name||'Tidak diketahui',role:activeUser?.role||'',createdAt:new Date().toISOString()});if(db.activityLog.length>1000)db.activityLog=db.activityLog.slice(-1000)}
  function renderUserManagement(){if(!$('userManagement'))return;$('userManagement').innerHTML=`<div class="list-item"><div><b>Pemilik</b><div class="list-meta">Akses penuh</div></div><span class="pill">Admin</span></div><div class="list-item"><div><b>${esc(users?.employee?.name||'Karyawan 1')}</b><div class="list-meta">Akses kasir</div></div><span class="pill">Karyawan</span></div>`}

  const sum=()=>Object.entries(cart).reduce((a,[id,q])=>a+(db.products.find(p=>p.id===id)?.price||0)*q,0);
  const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
  function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
  function updateHeader(){ $('brandName').textContent=db.storeName; $('todayText').textContent=new Date().toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'}); $('orderDate').textContent=dateText(new Date()); }
  function renderStats(){const list=db.transactions.filter(t=>t.dateKey===todayKey());$('todaySales').textContent=money(list.reduce((a,t)=>a+t.total,0));$('todayCount').textContent=list.length;$('todayItems').textContent=list.reduce((a,t)=>a+t.items.reduce((x,i)=>x+i.qty,0),0)}
  function renderCategories(){const cats=['Semua',...new Set(db.products.map(p=>p.category))];$('categoryRow').innerHTML=cats.map(c=>`<button class="cat-btn ${category===c?'active':''}" data-category="${esc(c)}">${esc(c)}</button>`).join('')}
  function renderMenu(){renderCategories();const list=db.products.filter(p=>p.active&&(category==='Semua'||p.category===category)&&p.name.toLowerCase().includes(search.toLowerCase()));$('menuGrid').innerHTML=list.length?list.map(p=>{const candidateCart={...cart,[p.id]:(cart[p.id]||0)+1};const available=validateCartStock(candidateCart);const blocked=!available.ok;return `<button class="product" data-add="${p.id}" ${blocked?'disabled':''}><div><div class="emoji">${esc(p.emoji||'☕')}</div><div class="name">${esc(p.name)}</div></div><div class="bottom"><span class="price">${money(p.price)}</span><span class="add-dot">${blocked?'!':'+'}</span></div></button>`}).join(''):'<div class="empty-state" style="grid-column:1/-1">Menu tidak ditemukan.</div>'}
  function renderCart(){const entries=Object.entries(cart).filter(([id,q])=>q>0&&db.products.some(p=>p.id===id));const total=sum();$('cartCount').textContent=count()+' item';$('subtotalText').textContent=money(total);$('totalText').textContent=money(total);$('checkoutTotal').textContent=money(total)+' →';$('checkoutBtn').disabled=!entries.length;
    if(!entries.length){$('cartList').innerHTML='<div class="empty"><div class="big">🧾</div>Belum ada pesanan.<br>Pilih menu untuk memulai.</div>';return}
    $('cartList').innerHTML='<div class="cart-list">'+entries.map(([id,q])=>{const p=db.products.find(x=>x.id===id);return `<div class="cart-row"><div><div class="cart-name">${esc(p.name)}</div><div class="cart-unit">${money(p.price)} / item</div><div class="cart-line-price">${money(p.price*q)}</div></div><div class="qty-control"><button data-qty="${id}" data-change="-1">−</button><span class="qty">${q}</span><button data-qty="${id}" data-change="1">+</button></div></div>`}).join('')+'</div>';
  }
  function renderHistory(){const list=[...db.transactions].filter(t=>isOwner()||t.userId===activeUser?.id).reverse();$('historyCount').textContent=list.length+' transaksi';$('historyList').innerHTML=list.length?list.map(t=>`<div class="list-item"><div><div class="list-title">${esc(t.invoice)}</div><div class="list-meta">${dateText(t.createdAt)} • ${timeText(t.createdAt)} • ${esc(t.method)} • ${t.items.length} menu</div></div><div><div class="list-amount">${money(t.total)}</div><div class="list-actions"><button class="small-btn" data-receipt="${t.id}">Cetak struk</button></div></div></div>`).join(''):'<div class="empty-state"><b>Belum ada transaksi</b>Transaksi yang selesai akan muncul di sini.</div>'}
  function renderAdmin(){const list=[...db.products].sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name));$('adminMenuList').innerHTML=list.length?list.map(p=>`<div class="menu-admin-row"><div class="em">${esc(p.emoji||'☕')}</div><div><strong>${esc(p.name)}</strong><small>${esc(p.category)} • ${money(p.price)} • ${p.active?'Tersedia':'Tidak tersedia'} • ${p.recipe?.length||0} bahan resep</small></div><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end"><button class="small-btn" data-recipe="${p.id}">Resep</button><button class="small-btn" data-edit="${p.id}">Edit</button><button class="small-btn" data-toggle="${p.id}">${p.active?'Nonaktif':'Aktifkan'}</button></div></div>`).join(''):'<div class="empty-state">Belum ada menu.</div>'}
  function ingredientStatus(i){if(Number(i.stock)<=0)return 'out';if(Number(i.stock)<=Number(i.minStock||0))return 'low';return 'ok'}
  function formatQty(n){return Number(n||0).toLocaleString('id-ID',{maximumFractionDigits:3})}
  function renderStock(){
    const ingredients=db.ingredients||[],low=ingredients.filter(i=>ingredientStatus(i)==='low').length,out=ingredients.filter(i=>ingredientStatus(i)==='out').length;
    $('ingredientCount').textContent=ingredients.length;$('lowStockCount').textContent=low;$('outStockCount').textContent=out;
    $('ingredientList').innerHTML=ingredients.length?ingredients.map(i=>{const st=ingredientStatus(i);return `<article class="ingredient-card"><div class="ingredient-card-head"><div class="ingredient-card-name">${esc(i.name)}</div><span class="stock-status ${st==='ok'?'':st}">${st==='out'?'Habis':st==='low'?'Menipis':'Aman'}</span></div><div class="ingredient-card-stock">${formatQty(i.stock)} <span class="ingredient-card-unit">${esc(i.unit)}</span></div><div class="ingredient-card-min">Batas minimum: <b>${formatQty(i.minStock)} ${esc(i.unit)}</b></div><div class="ingredient-card-actions"><button class="small-btn" data-stock-add="${i.id}">＋ Tambah stok</button><button class="small-btn" data-ingredient-edit="${i.id}">Edit</button></div></article>`}).join(''):'<div class="stock-empty">Belum ada bahan baku. Tekan “Tambah bahan” untuk memasukkan bahan pertama.</div>';
    const moves=[...(db.stockMovements||[])].slice(-30).reverse();
    $('stockMovements').innerHTML=moves.length?moves.map(m=>{const plus=Number(m.change)>=0;return `<div class="movement-row"><div><div class="movement-title">${esc(m.materialName||'Bahan')}</div><div class="movement-meta">${esc(m.label||m.type||'Pergerakan stok')} • ${dateText(m.createdAt)} ${timeText(m.createdAt)}${m.note?' • '+esc(m.note):''}</div></div><div class="movement-qty ${plus?'plus':'minus'}">${plus?'+':'−'}${formatQty(Math.abs(Number(m.change)||0))} ${esc(m.unit||'')}</div></div>`}).join(''):'<div class="stock-empty">Belum ada pergerakan stok.</div>';
    const missing=db.products.filter(p=>p.active&&(!Array.isArray(p.recipe)||!p.recipe.length));
    const configured=db.products.filter(p=>p.active&&Array.isArray(p.recipe)&&p.recipe.length).length;
    $('recipeStatusNotice').innerHTML=`<b>Resep menu:</b> ${configured} menu sudah memakai stok bahan; ${missing.length} menu belum memiliki resep.${missing.length?' Menu yang belum diatur: '+missing.map(p=>esc(p.name)).join(', ')+'.':''} Atur resep sesuai takaran sebenarnya melalui tombol “Atur resep menu”.`;
    $('cashierStockNotice').style.display=missing.length?'block':'none';
    $('cashierStockNotice').innerHTML=`<b>Pengaturan stok belum lengkap.</b> ${missing.length} menu belum memiliki resep bahan, jadi stoknya belum terpotong otomatis. Buka menu Stok untuk mengatur resep.`;
  }
  function renderReport(){const acts=[...(db.activityLog||[])].reverse().slice(0,30);if($('activityList'))$('activityList').innerHTML=acts.length?acts.map(a=>`<div class="list-item"><div><div class="list-title">${esc(a.type)} • ${esc(a.userName)}</div><div class="list-meta">${dateText(a.createdAt)} • ${timeText(a.createdAt)} • ${esc(a.details||'')}</div></div></div>`).join(''):'<div class="empty-state">Belum ada aktivitas.</div>';const list=db.transactions,day=list.filter(t=>t.dateKey===todayKey()),sumToday=day.reduce((a,t)=>a+t.total,0),all=list.reduce((a,t)=>a+t.total,0),items=day.reduce((a,t)=>a+t.items.reduce((x,i)=>x+i.qty,0),0);$('reportToday').textContent=money(sumToday);$('reportTodayCount').textContent=day.length+' transaksi';$('reportAll').textContent=money(all);$('reportAllCount').textContent=list.length+' transaksi';$('reportItems').textContent=items;$('reportAverage').textContent=money(list.length?Math.round(all/list.length):0);const recent=[...list].reverse().slice(0,5);$('recentSales').innerHTML=recent.length?recent.map(t=>`<div class="list-item"><div><div class="list-title">${esc(t.invoice)}</div><div class="list-meta">${dateText(t.createdAt)} • ${timeText(t.createdAt)}</div></div><div class="list-amount">${money(t.total)}</div></div>`).join(''):'<div class="empty-state">Belum ada penjualan.</div>';const shifts=[...(db.cashSessions||[])].slice().reverse().slice(0,20);$('cashSessionHistory').innerHTML=shifts.length?shifts.map(x=>`<div class="list-item"><div><div class="list-title">Tutup kas • ${dateText(x.openedAt)}</div><div class="list-meta">${timeText(x.openedAt)}–${timeText(x.closedAt)} • ${x.transactionCount||0} transaksi • Buka: ${esc(x.openedBy||'-')} • Tutup: ${esc(x.closedBy||'-')}</div></div><div><div class="list-amount">${money(x.closingAmount)}</div><div class="list-meta" style="text-align:right;color:${Number(x.difference)===0?'#1b753c':'#a33b32'}">Selisih ${money(x.difference)}</div></div></div>`).join(''):'<div class="empty-state">Belum ada riwayat tutup kas.</div>'}
  function currentShiftTransactions(){return db.cashSession?db.transactions.filter(t=>t.cashSessionId===db.cashSession.id):[]}
  function shiftTotals(){const txs=currentShiftTransactions(),cashSales=txs.filter(t=>t.method==='Tunai').reduce((a,t)=>a+Number(t.total||0),0),nonCash=txs.filter(t=>t.method!=='Tunai').reduce((a,t)=>a+Number(t.total||0),0),cashOut=(db.cashMovements||[]).filter(m=>m.cashSessionId===db.cashSession?.id&&m.type==='out').reduce((a,m)=>a+Number(m.amount||0),0);return {txs,cashSales,nonCash,cashOut,expected:Number(db.cashSession?.openingAmount||0)+cashSales-cashOut}}
  function saveApprovedCashOut(){if(!pendingCashOut||!db.cashSession)return;const {amount,note}=pendingCashOut;const t=shiftTotals();if(amount>t.expected){toast('Saldo kas tidak mencukupi.');pendingCashOut=null;return}db.cashMovements.push({id:'out_'+Date.now(),cashSessionId:db.cashSession.id,type:'out',amount,note,createdAt:new Date().toISOString(),requestedBy:activeUser?.name||'',approvedBy:isOwner()?activeUser?.name:'Pemilik',approvedByRole:'owner'});logActivity('Uang keluar disetujui',money(amount)+' • '+note);save();pendingCashOut=null;hideModal('approvalModal');renderAll();toast('Uang keluar berhasil dicatat.') }
  function renderCash(){const active=!!db.cashSession;$('cashGate').style.display=active?'none':'block';$('cashOpenSummary').style.display=active?'block':'none';$('cashierWorkArea').style.display=active?'block':'none';if(!active){$('cashGate').innerHTML=`<div style="font-size:30px;margin-bottom:8px">🔐</div><h3>Kas belum dibuka</h3><p>Masukkan uang tunai awal di laci kasir untuk mulai menerima transaksi hari ini.</p><form id="cashOpenForm"><div class="field"><label>Modal kas awal (Rp)</label><input id="cashOpeningAmount" type="number" inputmode="numeric" min="0" required placeholder="Contoh: 200000"></div><button class="btn btn-primary" style="width:100%;margin-top:13px" type="submit">Buka kas dan mulai jualan</button></form>`;return}const t=shiftTotals(),start=new Date(db.cashSession.openedAt);$('cashOpenSummary').innerHTML=`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b>Kas sedang dibuka</b><div class="list-meta">Mulai ${dateText(start)} • ${timeText(start)}</div></div><span class="pill">Aktif</span></div><div class="cash-grid"><div class="cash-metric"><span>Modal awal</span><strong>${money(db.cashSession.openingAmount)}</strong></div><div class="cash-metric"><span>Penjualan tunai</span><strong>${money(t.cashSales)}</strong></div><div class="cash-metric"><span>Non-tunai</span><strong>${money(t.nonCash)}</strong></div><div class="cash-metric"><span>Uang keluar</span><strong>${money(t.cashOut)}</strong></div><div class="cash-metric"><span>Seharusnya di laci</span><strong>${money(t.expected)}</strong></div><div class="cash-metric"><span>Jumlah transaksi</span><strong>${t.txs.length}</strong></div></div><div class="cash-actions"><button class="btn btn-secondary" id="cashOutBtn" type="button">− Uang keluar</button><button class="btn btn-danger" id="cashCloseBtn" type="button">Tutup kas</button></div>`}
  function openCashClose(){const t=shiftTotals();$('cashCloseSummary').innerHTML=`Modal awal: <b>${money(db.cashSession.openingAmount)}</b><br>Penjualan tunai: <b>${money(t.cashSales)}</b><br>Uang keluar: <b>${money(t.cashOut)}</b><br><hr>Uang seharusnya di laci: <b>${money(t.expected)}</b><br><small>QRIS dan transfer tidak dihitung sebagai uang tunai laci.</small>`;$('cashCounted').value='';showModal('cashCloseModal')}
  function renderAll(){updateHeader();renderCash();renderStats();renderMenu();renderCart();renderHistory();renderAdmin();renderStock();renderReport()}
  function recipeAvailability(product,qty){
    const recipe=Array.isArray(product?.recipe)?product.recipe:[];if(!recipe.length)return {tracked:false,ok:true};
    for(const line of recipe){const ing=db.ingredients.find(x=>x.id===line.ingredientId);if(!ing)return {tracked:true,ok:false,message:`Bahan resep ${product.name} tidak ditemukan. Periksa resep.`};const needed=Number(line.qty||0)*qty;if(!Number.isFinite(needed)||needed<=0)return {tracked:true,ok:false,message:`Takaran resep ${product.name} belum valid.`};if(Number(ing.stock)<needed)return {tracked:true,ok:false,message:`Stok ${ing.name} tidak cukup. Tersedia ${formatQty(ing.stock)} ${ing.unit}, perlu ${formatQty(needed)} ${ing.unit}.`}}
    return {tracked:true,ok:true};
  }
  function validateCartStock(nextCart){
    const required={};for(const [id,qty] of Object.entries(nextCart)){const product=db.products.find(p=>p.id===id);if(!product)continue;for(const line of (product.recipe||[])){required[line.ingredientId]=(required[line.ingredientId]||0)+Number(line.qty||0)*qty}}
    for(const [ingredientId,needed] of Object.entries(required)){const ing=db.ingredients.find(x=>x.id===ingredientId);if(!ing)return {ok:false,message:'Ada bahan resep yang tidak ditemukan. Periksa resep.'};if(!Number.isFinite(needed)||needed<=0)return {ok:false,message:'Takaran resep belum valid.'};if(Number(ing.stock)<needed)return {ok:false,message:`Stok ${ing.name} tidak cukup. Tersedia ${formatQty(ing.stock)} ${ing.unit}, perlu ${formatQty(needed)} ${ing.unit}.`}}
    return {ok:true}
  }
  function add(id){if(!db.cashSession){toast('Buka kas terlebih dahulu sebelum transaksi.');return}const next={...cart,[id]:(cart[id]||0)+1};const check=validateCartStock(next);if(!check.ok){toast(check.message||'Stok bahan tidak mencukupi.');return}cart=next;renderMenu();renderCart()}
  function changeQty(id,delta){const next={...cart,[id]:(cart[id]||0)+delta};if(next[id]<=0)delete next[id];const check=validateCartStock(next);if(!check.ok){toast(check.message||'Stok bahan tidak mencukupi.');return}cart=next;renderMenu();renderCart()}
  function showModal(id){$(id).classList.add('show')}
  function hideModal(id){$(id).classList.remove('show')}
  function openPayment(){if(!db.cashSession){toast('Buka kas terlebih dahulu sebelum transaksi.');return}if(!count())return;paymentMethod='Tunai';document.querySelectorAll('.method').forEach(b=>b.classList.toggle('active',b.dataset.method===paymentMethod));$('paymentTotal').textContent=money(sum());$('cashField').classList.remove('hidden');$('cashReceived').value='';$('changeText').textContent=money(0);$('changeLabel').textContent='Kembalian';showModal('paymentModal');setTimeout(()=>$('cashReceived').focus(),150)}
  function updateChange(){const total=sum(),received=Number($('cashReceived').value||0);$('changeLabel').textContent=received<total?'Kurang bayar':'Kembalian';$('changeText').textContent=money(Math.max(0,received-total));}
  function complete(){
    if(!db.cashSession){toast('Buka kas terlebih dahulu sebelum transaksi.');hideModal('paymentModal');return}
    const total=sum();let received=paymentMethod==='Tunai'?Number($('cashReceived').value||0):total;
    if(paymentMethod==='Tunai'&&received<total){toast('Uang diterima masih kurang.');return}
    const items=Object.entries(cart).map(([id,qty])=>{const p=db.products.find(x=>x.id===id);return p?{id:p.id,name:p.name,price:p.price,qty,subtotal:p.price*qty}:null}).filter(Boolean);if(!items.length)return;
    const required={};
    for(const item of items){const product=db.products.find(p=>p.id===item.id);for(const line of (product?.recipe||[])){const key=line.ingredientId;required[key]=(required[key]||0)+Number(line.qty||0)*item.qty}}
    for(const [ingredientId,qty] of Object.entries(required)){const ingredient=db.ingredients.find(i=>i.id===ingredientId);if(!ingredient){toast('Ada bahan resep yang tidak ditemukan. Periksa resep sebelum transaksi.');return}if(Number(ingredient.stock)<qty){toast(`Stok ${ingredient.name} tidak cukup. Sisa ${formatQty(ingredient.stock)} ${ingredient.unit}, perlu ${formatQty(qty)} ${ingredient.unit}.`);return}}
    const now=new Date();
    const tx={id:'tx_'+now.getTime()+'_'+Math.random().toString(16).slice(2,6),invoice:'KPM-'+now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0')+'-'+String(db.transactions.length+1).padStart(3,'0'),createdAt:now.toISOString(),dateKey:todayKey(),items,total,method:paymentMethod,received,change:Math.max(0,received-total),cashSessionId:db.cashSession.id,inventoryUsage:[],userId:activeUser?.id||'',userName:activeUser?.name||'Tidak diketahui'};
    for(const [ingredientId,qty] of Object.entries(required)){
      const ingredient=db.ingredients.find(i=>i.id===ingredientId);ingredient.stock=Number(ingredient.stock)-qty;
      tx.inventoryUsage.push({ingredientId,name:ingredient.name,unit:ingredient.unit,qty});
      recordStockMove(ingredient,-qty,'sale','Terpakai untuk penjualan',tx.invoice);
    }
    db.transactions.push(tx);logActivity('Transaksi',tx.invoice+' • '+money(tx.total));save();cart={};hideModal('paymentModal');renderAll();showReceipt(tx);toast('Transaksi berhasil disimpan. Stok bahan sudah diperbarui.');
  }
  function showReceipt(tx){const win=window.open('','_blank','width=420,height=700');if(!win){toast('Izinkan pop-up untuk mencetak struk.');return}const lines=tx.items.map(i=>`<div class="line"><span>${esc(i.name)} × ${i.qty}<small>${money(i.price)} / item</small></span><b>${money(i.subtotal)}</b></div>`).join('');win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Struk ${esc(tx.invoice)}</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111;width:280px;margin:18px auto;font-size:12px}.center{text-align:center}.title{font-size:17px;font-weight:bold;margin:0 0 4px}.muted{color:#555;font-size:10px}.dash{border-top:1px dashed #777;margin:12px 0}.line{display:flex;justify-content:space-between;gap:8px;margin:8px 0}.line small{display:block;color:#555;margin-top:3px}.total{display:flex;justify-content:space-between;font-weight:bold;font-size:14px;margin-top:12px}.thanks{margin-top:18px;text-align:center;font-size:11px}@media print{body{margin:0 auto}}
    /* Tema Coffee Shop Premium - Kedai Pesona Muda */
    :root{--green:#493126;--green2:#694735;--mint:#f0e4d6;--cream:#f4eee7;--paper:#fffaf4;--ink:#30231d;--muted:#8b786b;--line:#e9dbce;--gold:#b7864f;--danger:#a94f43;--shadow:0 12px 30px rgba(73,49,38,.09);--radius:18px}
    html{background:var(--cream);color:var(--ink)}
    .topbar{background:linear-gradient(115deg,#38231b,#634332);box-shadow:0 5px 20px rgba(56,35,27,.18)}
    .logo{background:#e8cfad;color:#493126;border:1px solid rgba(255,255,255,.22)}
    .brand p{color:#e1cbb3}
    .date-pill,.icon-btn{border-color:rgba(244,225,204,.28)}
    .eyebrow{color:#a87845}
    .panel,.stat,.report-card{background:var(--paper);border-color:var(--line)}
    .search{background:#fbf5ee;border-color:#e7d8c9}
    .cat-btn{background:#fffaf4;border-color:#e8d9ca;color:#786457}
    .cat-btn.active,.btn-primary{background:#493126;border-color:#493126;color:#fffaf4}
    .cat-btn.active:hover,.btn-primary:hover{background:#694735}
    .product{background:#fffdf9;border-color:#eadfd4}
    .product:hover{border-color:#c7a887;background:#fff9f1}
    .price,.cart-line-price{color:#80583c}
    .add-dot,.count,.nav-btn.active{background:#f0e4d6;color:#593b2b}
    .btn-secondary{background:#f0e4d6;color:#593b2b}
    .btn-ghost{background:#f4ece3;color:#79685c}
    .bottom-nav{background:rgba(255,250,244,.97);border-color:#e8d9ca}
    .nav-btn.active{color:#493126}
    .field input:focus,.field select:focus,.search:focus{border-color:#b58b67;box-shadow:0 0 0 3px rgba(181,139,103,.13)}
    .notice{background:#f7eee4;border-color:#ead9c7;color:#765b47}
    .small-btn{color:#684832;border-color:#e6d6c7;background:#fffaf4}
    .modal{background:#fffaf4}
    @media(max-width:720px){.main{padding:18px 13px 24px}.topbar{padding:14px 15px}.menu-panel,.cart-panel{padding:13px}}

    /* Tema Hijau Tua - Kedai Pesona Muda */
    :root{--green:#063b1d;--green2:#0b542b;--mint:#e5efe7;--cream:#f3f6f1;--paper:#fffefa;--ink:#17271d;--muted:#718075;--line:#dce6dc;--gold:#c7a45b;--danger:#b64e43;--shadow:0 12px 30px rgba(6,59,29,.10);--radius:18px}
    html{background:var(--cream);color:var(--ink)}
    .topbar{background:linear-gradient(115deg,#032d16,#075126);box-shadow:0 5px 20px rgba(3,45,22,.20)}
    .logo{width:48px;height:48px;border-radius:13px;background:#063b1d;color:#fff;border:1px solid rgba(255,255,255,.24);overflow:hidden;padding:2px}
    .logo img{display:block;width:100%;height:100%;object-fit:cover;border-radius:10px}
    .brand p{color:#c8ddce}
    .date-pill,.icon-btn{border-color:rgba(225,242,229,.28)}
    .eyebrow{color:#9a854b}
    .panel,.stat,.report-card{background:var(--paper);border-color:var(--line)}
    .search{background:#f8fbf7;border-color:#dce6dc}
    .cat-btn{background:#fffefa;border-color:#dce6dc;color:#526458}
    .cat-btn.active,.btn-primary{background:#063b1d;border-color:#063b1d;color:#fffefa}
    .cat-btn.active:hover,.btn-primary:hover{background:#0b542b}
    .product{background:#fffefa;border-color:#dce6dc}
    .product:hover{border-color:#9bb9a2;background:#f7fbf7}
    .price,.cart-line-price{color:#0b542b}
    .add-dot,.count,.nav-btn.active{background:#e5efe7;color:#063b1d}
    .btn-secondary{background:#e5efe7;color:#063b1d}
    .btn-ghost{background:#eef3ed;color:#53675a}
    .bottom-nav{background:rgba(255,254,250,.97);border-color:#dce6dc}
    .nav-btn.active{color:#063b1d}
    .field input:focus,.field select:focus,.search:focus{border-color:#76a184;box-shadow:0 0 0 3px rgba(11,84,43,.12)}
    .notice{background:#edf5ed;border-color:#d5e5d6;color:#45624d}
    .small-btn{color:#0b542b;border-color:#dce6dc;background:#fffefa}
    .modal{background:#fffefa}
    .payment-summary{background:#edf5ed}
    .toast{background:#063b1d}
  </style></head><body><div class="center"><p class="title">${esc(db.storeName)}</p><div class="muted">STRUK PEMBELIAN</div></div><div class="dash"></div><div>No: ${esc(tx.invoice)}</div><div>${dateText(tx.createdAt)} • ${timeText(tx.createdAt)}</div><div class="dash"></div>${lines}<div class="dash"></div><div class="total"><span>TOTAL</span><span>${money(tx.total)}</span></div><div class="line"><span>Metode</span><b>${esc(tx.method)}</b></div>${tx.method==='Tunai'?`<div class="line"><span>Uang diterima</span><b>${money(tx.received)}</b></div><div class="line"><span>Kembalian</span><b>${money(tx.change)}</b></div>`:''}<div class="dash"></div><div class="thanks">${esc(db.receiptNote||'Terima kasih!')}<br>Semoga harimu menyenangkan ☕</div></body></html>`);win.document.close();setTimeout(()=>{try{win.focus();win.print()}catch(e){}},500)}
  function openProduct(id){const p=db.products.find(x=>x.id===id);$('productModalTitle').textContent=p?'Edit menu':'Tambah menu';$('productId').value=p?.id||'';$('productName').value=p?.name||'';$('productPrice').value=p?.price??'';$('productCategory').value=p?.category||'Kopi';$('productEmoji').value=p?.emoji||'☕';$('productActive').value=String(p?.active??true);showModal('productModal')}
  function recordStockMove(ingredient,change,type,label,note=''){
    db.stockMovements.push({id:'sm_'+Date.now()+'_'+Math.random().toString(16).slice(2,6),ingredientId:ingredient.id,materialName:ingredient.name,unit:ingredient.unit,change,type,label,note,createdAt:new Date().toISOString()});
    if(db.stockMovements.length>500)db.stockMovements=db.stockMovements.slice(-500);
  }
  function openIngredient(id){const ing=db.ingredients.find(x=>x.id===id);$('ingredientModalTitle').textContent=ing?'Edit bahan':'Tambah bahan';$('ingredientId').value=ing?.id||'';$('ingredientName').value=ing?.name||'';$('ingredientUnit').value=ing?.unit||'';$('ingredientInitial').value=ing?Number(ing.stock):'';$('ingredientMinimum').value=ing?Number(ing.minStock||0):'';$('ingredientInitial').disabled=!!ing;showModal('ingredientModal')}
  function openAddStock(id){$('addStockIngredient').innerHTML=db.ingredients.map(i=>`<option value="${i.id}">${esc(i.name)} (${esc(i.unit)})</option>`).join('');if(id)$('addStockIngredient').value=id;$('addStockAmount').value='';$('addStockNote').value='';showModal('addStockModal')}
  function addRecipeLine(line={ingredientId:'',qty:''}){
    const wrap=$('recipeLines');const row=document.createElement('div');row.className='recipe-line';
    const options=db.ingredients.map(i=>`<option value="${esc(i.id)}" ${i.id===line.ingredientId?'selected':''}>${esc(i.name)} (${esc(i.unit)})</option>`).join('');
    row.innerHTML=`<select class="recipe-material" required><option value="">Pilih bahan</option>${options}</select><input class="recipe-qty" type="number" min="0.001" step="0.001" required placeholder="Jumlah" value="${line.qty!==''?esc(line.qty):''}"><button type="button" title="Hapus bahan">×</button>`;
    row.querySelector('button').addEventListener('click',()=>row.remove());wrap.appendChild(row);
  }
  function openRecipe(productId){
    if(!db.ingredients.length){toast('Tambahkan bahan baku terlebih dahulu.');return}
    $('recipeProduct').innerHTML=db.products.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    $('recipeProduct').value=productId||db.products[0]?.id||'';loadRecipeLines();showModal('recipeModal');
  }
  function loadRecipeLines(){const p=db.products.find(x=>x.id===$('recipeProduct').value);$('recipeLines').innerHTML='';(p?.recipe||[]).forEach(line=>addRecipeLine(line));}
  function saveRecipe(e){
    e.preventDefault();const p=db.products.find(x=>x.id===$('recipeProduct').value);if(!p)return;
    const lines=[...$('recipeLines').querySelectorAll('.recipe-line')].map(row=>({ingredientId:row.querySelector('.recipe-material').value,qty:Number(row.querySelector('.recipe-qty').value)}));
    if(lines.some(x=>!x.ingredientId||!Number.isFinite(x.qty)||x.qty<=0)){toast('Lengkapi bahan dan takaran resep dengan benar.');return}
    if(new Set(lines.map(x=>x.ingredientId)).size!==lines.length){toast('Bahan yang sama tidak perlu dimasukkan dua kali. Gabungkan takarannya.');return}
    p.recipe=lines;save();hideModal('recipeModal');renderAll();toast(lines.length?'Resep menu berhasil disimpan.':'Resep dikosongkan; stok tidak dipotong untuk menu ini.');
  }
  function saveIngredient(e){
    e.preventDefault();const id=$('ingredientId').value;const name=$('ingredientName').value.trim(),unit=$('ingredientUnit').value.trim();const minStock=Number($('ingredientMinimum').value);
    if(!name||!unit||!Number.isFinite(minStock)||minStock<0){toast('Nama, satuan, dan batas minimum harus diisi dengan benar.');return}
    if(id){const ing=db.ingredients.find(x=>x.id===id);if(ing){ing.name=name;ing.unit=unit;ing.minStock=minStock}}
    else{const stock=Number($('ingredientInitial').value);if(!Number.isFinite(stock)||stock<0){toast('Stok awal tidak boleh negatif.');return}const ing={id:'ing_'+Date.now()+'_'+Math.random().toString(16).slice(2,6),name,unit,stock,minStock};db.ingredients.push(ing);if(stock>0)recordStockMove(ing,stock,'initial','Stok awal','Pencatatan stok pertama')}
    save();hideModal('ingredientModal');renderAll();toast('Data bahan berhasil disimpan.');
  }
  function saveStock(e){
    e.preventDefault();const ing=db.ingredients.find(x=>x.id===$('addStockIngredient').value);const amount=Number($('addStockAmount').value);if(!ing||!Number.isFinite(amount)||amount<=0){toast('Pilih bahan dan masukkan jumlah stok yang benar.');return}
    ing.stock=Number(ing.stock)+amount;recordStockMove(ing,amount,'in','Stok masuk',$('addStockNote').value.trim());save();hideModal('addStockModal');renderAll();toast('Stok berhasil ditambahkan.');
  }

  function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function downloadBackup(data, label='backup'){
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
    a.download=label+'-kedai-pesona-muda-'+todayKey()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function exportData(){downloadBackup(db,'backup');toast('File backup berhasil dibuat.')}
  function validBackup(data){
    if(!data||typeof data!=='object'||Array.isArray(data))return false;
    if(!Array.isArray(data.products)||!Array.isArray(data.transactions))return false;
    if(typeof data.storeName!=='string'||typeof data.receiptNote!=='string')return false;
    const productsOK=data.products.every(p=>p&&typeof p==='object'&&typeof p.id==='string'&&typeof p.name==='string'&&Number.isFinite(Number(p.price)));
    const transactionsOK=data.transactions.every(t=>t&&typeof t==='object'&&typeof t.id==='string'&&typeof t.invoice==='string'&&Number.isFinite(Number(t.total))&&Array.isArray(t.items)&&t.items.every(i=>i&&typeof i.name==='string'&&Number.isFinite(Number(i.qty))));
    const ingredientsOK=data.ingredients===undefined||(Array.isArray(data.ingredients)&&data.ingredients.every(i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&typeof i.unit==='string'&&Number.isFinite(Number(i.stock))&&Number(i.stock)>=0));
    const movementsOK=data.stockMovements===undefined||(Array.isArray(data.stockMovements)&&data.stockMovements.every(m=>m&&typeof m==='object'&&Number.isFinite(Number(m.change))));
    return productsOK&&transactionsOK&&ingredientsOK&&movementsOK;
  }
  async function restoreData(file){
    try{
      const parsed=JSON.parse(await file.text());
      if(!validBackup(parsed)){toast('File backup tidak valid atau formatnya tidak cocok.');return}
      const summary=`Menu: ${parsed.products.length}\nBahan: ${(parsed.ingredients||[]).length}\nTransaksi: ${parsed.transactions.length}\nNama kedai: ${parsed.storeName}`;
      if(!confirm('Data dalam aplikasi akan diganti dengan data dari file backup.\n\n'+summary+'\n\nSebelum melanjutkan, aplikasi akan mengunduh backup kondisi saat ini. Lanjutkan?'))return;
      downloadBackup(db,'backup-sebelum-restore');
      const restored={products:parsed.products.map(p=>({...p,recipe:Array.isArray(p.recipe)?p.recipe:[]})),transactions:parsed.transactions,ingredients:Array.isArray(parsed.ingredients)?parsed.ingredients:[],stockMovements:Array.isArray(parsed.stockMovements)?parsed.stockMovements:[],cashSession:parsed.cashSession||null,cashSessions:Array.isArray(parsed.cashSessions)?parsed.cashSessions:[],cashMovements:Array.isArray(parsed.cashMovements)?parsed.cashMovements:[],activityLog:Array.isArray(parsed.activityLog)?parsed.activityLog:[],storeName:parsed.storeName,receiptNote:parsed.receiptNote};
      localStorage.setItem(KEY,JSON.stringify(restored));db=restored;cart={};renderAll();toast('Data berhasil dipulihkan.');
    }catch(e){toast('Gagal membaca file backup. Data aplikasi tidak diubah.');}
  }


  $('cashGate').addEventListener('submit',e=>{if(e.target.id!=='cashOpenForm')return;e.preventDefault();const amount=Number($('cashOpeningAmount').value);if(!Number.isFinite(amount)||amount<0){toast('Masukkan modal kas awal yang benar.');return}const now=new Date();db.cashSession={id:'cash_'+now.getTime(),openedAt:now.toISOString(),openingAmount:Math.round(amount),openedBy:activeUser?.name||'',openedById:activeUser?.id||''};logActivity('Buka kas',money(amount));save();renderAll();toast('Kas berhasil dibuka. Selamat berjualan!')});
  $('cashOpenSummary').addEventListener('click',e=>{if(e.target.closest('#cashOutBtn')){ $('cashOutAmount').value='';$('cashOutNote').value='';showModal('cashOutModal')}if(e.target.closest('#cashCloseBtn'))openCashClose()});
  $('cashOutForm').addEventListener('submit',e=>{e.preventDefault();if(!db.cashSession)return;const amount=Math.round(Number($('cashOutAmount').value));const note=$('cashOutNote').value.trim();if(!Number.isFinite(amount)||amount<=0||!note){toast('Isi jumlah dan keperluan uang keluar.');return}const t=shiftTotals();if(amount>t.expected){toast('Uang keluar melebihi saldo kas yang tersedia.');return}pendingCashOut={amount,note};hideModal('cashOutModal');if(isOwner()){saveApprovedCashOut();}else{$('approvalPin').value='';showModal('approvalModal')}});
  $('cashCloseForm').addEventListener('submit',e=>{e.preventDefault();if(!db.cashSession)return;const counted=Math.round(Number($('cashCounted').value));if(!Number.isFinite(counted)||counted<0){toast('Masukkan jumlah uang fisik yang benar.');return}const totals=shiftTotals(),closedAt=new Date().toISOString();const report={...db.cashSession,closedAt,closingAmount:counted,expectedAmount:totals.expected,difference:counted-totals.expected,cashSales:totals.cashSales,nonCashSales:totals.nonCash,cashOut:totals.cashOut,transactionCount:totals.txs.length,closedBy:activeUser?.name||'',closedById:activeUser?.id||''};logActivity('Tutup kas','Selisih '+money(report.difference));db.cashSessions.push(report);db.cashSession=null;cart={};save();hideModal('cashCloseModal');renderAll();toast('Kas berhasil ditutup. Selisih: '+money(report.difference))});
  document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>{if(!isOwner()&&b.dataset.page!=='cashier'){toast('Menu ini hanya tersedia untuk pemilik.');return}document.querySelectorAll('.nav-btn').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+b.dataset.page));window.scrollTo({top:0,behavior:'smooth'})}));
  $('categoryRow').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;renderMenu()});
  $('menuGrid').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
  $('cartList').addEventListener('click',e=>{const b=e.target.closest('[data-qty]');if(b)changeQty(b.dataset.qty,Number(b.dataset.change))});
  $('searchMenu').addEventListener('input',e=>{search=e.target.value;renderMenu()});
  $('clearCartBtn').addEventListener('click',()=>{cart={};renderCart()});$('checkoutBtn').addEventListener('click',openPayment);$('cashReceived').addEventListener('input',updateChange);$('completePayment').addEventListener('click',complete);
  document.querySelectorAll('.method').forEach(b=>b.addEventListener('click',()=>{paymentMethod=b.dataset.method;document.querySelectorAll('.method').forEach(x=>x.classList.toggle('active',x===b));$('cashField').classList.toggle('hidden',paymentMethod!=='Tunai');$('changeLabel').textContent=paymentMethod==='Tunai'?'Kembalian':'Dibayar';$('changeText').textContent=money(paymentMethod==='Tunai'?0:sum())}));
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hideModal(b.dataset.close)));document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m&&m.id!=='authModal')hideModal(m.id)}));
  $('addProductBtn').addEventListener('click',()=>{if(requireOwner())openProduct()});$('productForm').addEventListener('submit',e=>{e.preventDefault();if(!requireOwner())return;const id=$('productId').value||'p_'+Date.now(),p={id,name:$('productName').value.trim(),price:Math.max(0,Number($('productPrice').value)),category:$('productCategory').value,emoji:$('productEmoji').value.trim()||'☕',active:$('productActive').value==='true'};if(!p.name){toast('Nama menu wajib diisi.');return}const idx=db.products.findIndex(x=>x.id===id);if(idx>=0){p.recipe=Array.isArray(db.products[idx].recipe)?db.products[idx].recipe:[];db.products[idx]=p}else{p.recipe=[];db.products.push(p)}save();hideModal('productModal');renderAll();toast('Menu berhasil disimpan.')});
  $('adminMenuList').addEventListener('click',e=>{if(!requireOwner())return;const edit=e.target.closest('[data-edit]'),tog=e.target.closest('[data-toggle]'),recipe=e.target.closest('[data-recipe]');if(edit)openProduct(edit.dataset.edit);if(recipe)openRecipe(recipe.dataset.recipe);if(tog){const p=db.products.find(x=>x.id===tog.dataset.toggle);if(p){p.active=!p.active;save();renderAll();toast(p.active?'Menu diaktifkan.':'Menu dinonaktifkan.')}}});
  $('addIngredientBtn').addEventListener('click',()=>{if(requireOwner())openIngredient()});$('ingredientForm').addEventListener('submit',e=>{if(!requireOwner())e.preventDefault();else saveIngredient(e)});$('addStockForm').addEventListener('submit',e=>{if(!requireOwner())e.preventDefault();else saveStock(e)});$('addRecipeLineBtn').addEventListener('click',()=>addRecipeLine());$('recipeForm').addEventListener('submit',e=>{if(!requireOwner())e.preventDefault();else saveRecipe(e)});$('recipeProduct').addEventListener('change',loadRecipeLines);$('manageRecipesBtn').addEventListener('click',()=>{if(requireOwner())openRecipe()});$('ingredientList').addEventListener('click',e=>{if(!requireOwner())return;const add=e.target.closest('[data-stock-add]'),edit=e.target.closest('[data-ingredient-edit]');if(add)openAddStock(add.dataset.stockAdd);if(edit)openIngredient(edit.dataset.ingredientEdit)});
  $('historyList').addEventListener('click',e=>{const b=e.target.closest('[data-receipt]');if(b){const t=db.transactions.find(x=>x.id===b.dataset.receipt);if(t)showReceipt(t)}});
  $('exportBtn').addEventListener('click',()=>{if(requireOwner())exportData()});$('restoreBtn').addEventListener('click',()=>{if(requireOwner())$('restoreFile').click()});$('restoreFile').addEventListener('change',e=>{if(!requireOwner()){e.target.value='';return}const file=e.target.files?.[0];if(file)restoreData(file);e.target.value=''});$('settingsBtn').addEventListener('click',()=>{if(!requireOwner())return;renderUserManagement();$('storeNameInput').value=db.storeName;$('receiptNote').value=db.receiptNote;showModal('settingsModal')});$('openResetDataBtn').addEventListener('click',()=>{if(requireOwner())openResetData()});$('resetPinForm').addEventListener('submit',submitResetPin);$('saveSettings').addEventListener('click',()=>{if(!requireOwner())return;db.storeName=$('storeNameInput').value.trim()||'Kedai Pesona Muda';db.receiptNote=$('receiptNote').value.trim();save();hideModal('settingsModal');renderAll();toast('Pengaturan disimpan.')});
  // PIN reset data: hash disimpan lokal; PIN asli tidak disimpan.
  const RESET_PIN_KEY='kpm_reset_pin_hash_v1';
  let resetPinMode='verify';
  async function hashResetPin(pin){
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('KPM-RESET-DATA-v1:'+pin));
    return Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  function openResetData(){
    const hasPin=!!localStorage.getItem(RESET_PIN_KEY);
    resetPinMode=hasPin?'verify':'setup';
    $('resetPinTitle').textContent=hasPin?'Masukkan PIN reset':'Buat PIN reset';
    $('resetPinDescription').textContent=hasPin?'Masukkan PIN 4–6 angka untuk melanjutkan reset semua data.':'Buat PIN 4–6 angka. PIN ini akan diminta setiap kali reset semua data dilakukan.';
    $('resetPinLabel').textContent=hasPin?'PIN saat ini':'Buat PIN baru';
    $('resetPinInput').value='';$('resetPinConfirm').value='';
    $('resetPinConfirmWrap').style.display=hasPin?'none':'block';
    $('resetPinSubmit').textContent=hasPin?'Verifikasi PIN':'Simpan PIN';
    hideModal('settingsModal');showModal('resetPinModal');
    setTimeout(()=>$('resetPinInput').focus(),120);
  }
  async function submitResetPin(e){
    e.preventDefault();
    const pin=$('resetPinInput').value;
    if(!/^\d{4,6}$/.test(pin)){toast('PIN harus terdiri dari 4–6 angka.');return}
    try{
      if(resetPinMode==='setup'){
        if(pin!==$('resetPinConfirm').value){toast('Konfirmasi PIN tidak sama.');return}
        localStorage.setItem(RESET_PIN_KEY,await hashResetPin(pin));
        hideModal('resetPinModal');
        toast('PIN reset berhasil dibuat. Buka Pengaturan lalu tekan Reset semua data lagi.');
        return;
      }
      const saved=localStorage.getItem(RESET_PIN_KEY);
      if(!saved||await hashResetPin(pin)!==saved){toast('PIN salah. Data tetap aman.');$('resetPinInput').value='';$('resetPinInput').focus();return}
      hideModal('resetPinModal');
      if(!confirm('PERINGATAN: Semua data operasional akan direset.\n\nTransaksi, riwayat stok, bahan baku, resep, dan menu buatan akan dihapus. Menu akan kembali ke menu bawaan. Nama kedai, logo, dan catatan struk tetap dipertahankan.\n\nPastikan backup terbaru sudah disimpan. Lanjutkan?'))return;
      db.products=seedProducts.map(p=>({...p,recipe:[]}));
      db.transactions=[];db.ingredients=[];db.stockMovements=[];db.cashSession=null;db.cashSessions=[];db.cashMovements=[];db.activityLog=[];
      cart={};category='Semua';search='';
      save();renderAll();
      toast('Semua data operasional berhasil direset. Pengaturan kedai tetap tersimpan.');
      showModal('settingsModal');
    }catch(err){toast('Reset gagal diproses. Data tidak diubah.')}
  }

  $('openResetDataBtn').addEventListener('click',()=>{if(requireOwner())openResetData()});$('resetPinForm').addEventListener('submit',submitResetPin);

  $('userBtn').addEventListener('click',()=>openAuth(false));
  $('authLogout').addEventListener('click',()=>{activeUser=null;hideModal('authModal');cart={};openAuth(false)});
  $('authForm').addEventListener('submit',async e=>{e.preventDefault();try{if(authMode==='setup'){const op=$('ownerPinNew').value,oc=$('ownerPinConfirm').value,ep=$('employeePinNew').value,ec=$('employeePinConfirm').value,en=$('employeeNameNew').value.trim()||'Karyawan 1';if(!/^\d{4,6}$/.test(op)||!/^\d{4,6}$/.test(ep)){toast('PIN harus 4–6 angka.');return}if(op!==oc||ep!==ec){toast('Konfirmasi PIN tidak sama.');return}if(op===ep){toast('PIN pemilik dan karyawan harus berbeda.');return}users={owner:{id:'owner',name:'Pemilik',role:'owner',pinHash:await hashPin(op)},employee:{id:'employee',name:en,role:'employee',pinHash:await hashPin(ep)}};saveUsers();setUser(users.owner);hideModal('authModal');logActivity('Setup akun','Akun pemilik dan karyawan dibuat');save();toast('Akun berhasil dibuat.')}else{const pin=$('authPin').value;if(!/^\d{4,6}$/.test(pin)){toast('Masukkan PIN 4–6 angka.');return}let found=null;for(const u of [users?.owner,users?.employee])if(u&&await hashPin(pin)===u.pinHash)found=u;if(!found){toast('PIN salah.');$('authPin').value='';return}setUser(found);hideModal('authModal');logActivity('Login','Masuk aplikasi');save();toast('Selamat datang, '+found.name+'.')}}catch(err){toast('Gagal memproses akun.')}});
  $('approvalForm').addEventListener('submit',async e=>{e.preventDefault();const pin=$('approvalPin').value;const owner=users?.owner;if(!owner||await hashPin(pin)!==owner.pinHash){toast('PIN pemilik salah. Uang keluar belum dicatat.');$('approvalPin').value='';return}saveApprovedCashOut()});
  $('pinChangeBtn')?.addEventListener('click',()=>{});
  $('changeUserPinBtn').addEventListener('click',()=>{if(!requireOwner())return;$('pinNew').value='';$('pinConfirm').value='';showModal('pinChangeModal')});
  $('pinChangeForm').addEventListener('submit',async e=>{e.preventDefault();if(!requireOwner())return;const role=$('pinUserSelect').value,pin=$('pinNew').value;if(!/^\d{4,6}$/.test(pin)||pin!==$('pinConfirm').value){toast('PIN harus 4–6 angka dan konfirmasi harus sama.');return}if(role==='employee'&&pin===String(users.owner.pinHash)){toast('Gunakan PIN berbeda.');return}users[role].pinHash=await hashPin(pin);saveUsers();hideModal('pinChangeModal');toast('PIN berhasil diubah.')});
  $('activityLogBtn').addEventListener('click',()=>{if(!requireOwner())return;hideModal('settingsModal');document.querySelector('[data-page="report"]').click();$('activityList')?.scrollIntoView({behavior:'smooth',block:'start'})});
  // Satu sesi login aktif per perangkat. Saat pertama kali, pemilik membuat kedua PIN.
  users=getUsers();if(!users?.owner?.pinHash||!users?.employee?.pinHash){openAuth(true)}else{openAuth(false)}
  renderAll();
  if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
