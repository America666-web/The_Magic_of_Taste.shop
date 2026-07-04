/* ================================================================
   script.js — Корзина, каталог, карусель, звёзды
   ================================================================ */

// ---------- БАЗА ТОВАРОВ ----------
const products = [
  { id:1, name:'Радужный кекс', category:'cakes', price:350, emoji:'🧁', desc:'Нежный ванильный бисквит с воздушным сливочным кремом и разноцветной посыпкой. Идеален для детского праздника.' },
  { id:2, name:'Фееричный торт', category:'cakes', price:890, emoji:'🎂', desc:'Трёхъярусный шоколадный торт с зеркальной карамельной глазурью и ягодами. Украсит любой стол.' },
  { id:3, name:'Лунный торт', category:'cakes', price:650, emoji:'🌙', desc:'Бисквит на миндальной муке с марципаном и серебристой пудрой. Вкус, который запомнится.' },
  { id:4, name:'Фисташковый торт', category:'cakes', price:780, emoji:'💚', desc:'Нежный фисташковый бисквит с малиновым конфитюром и кремом из белого шоколада.' },
  { id:5, name:'Звёздное печенье', category:'cookies', price:210, emoji:'⭐', desc:'Хрустящее песочное печенье с корицей и карамельной крошкой. 12 штук в наборе.' },
  { id:6, name:'Магическое печенье', category:'cookies', price:180, emoji:'🍪', desc:'Шоколадное печенье с трюфельной начинкой. Тает во рту. 10 штук в упаковке.' },
  { id:7, name:'Имбирные пряники', category:'cookies', price:250, emoji:'🍯', desc:'Мягкие пряники с имбирём и мёдом, покрытые глазурью. Ручная роспись. 8 штук.' },
  { id:8, name:'Единорожьи капкейки', category:'cupcakes', price:280, emoji:'🦄', desc:'Ванильные капкейки с цветной глазурью и вафельным рожком. 6 штук в коробке.' },
  { id:9, name:'Шоколадные капкейки', category:'cupcakes', price:260, emoji:'🍫', desc:'Насыщенный шоколадный вкус с кремом из тёмного шоколада. 6 штук.' },
  { id:10, name:'Звёздный чай', category:'drinks', price:180, emoji:'☕', desc:'Авторский чайный купаж с мёдом, облепихой и пряностями. Согревает и дарит настроение.' },
  { id:11, name:'Радужный лимонад', category:'drinks', price:150, emoji:'🍋', desc:'Освежающий лимонад с лаймом, лавандой и цветными слоями. 500 мл.' },
  { id:12, name:'Магический капучино', category:'drinks', price:220, emoji:'✨', desc:'Капучино с рисунком единорога и корицей. Готовится только из свежемолотого кофе.' }
];

// ---------- КОРЗИНА (LocalStorage) ----------
function getCart(){ try{ return JSON.parse(localStorage.getItem('magicCart')) || []; }catch(e){ return []; } }
function saveCart(cart){ localStorage.setItem('magicCart', JSON.stringify(cart)); }
function updateCartCount(){
  const cart = getCart();
  const total = cart.reduce((s,i) => s + i.qty, 0);
  document.querySelectorAll('#cart-count-header').forEach(el => el.textContent = total);
}

// Добавление в корзину
function addToCart(productId){
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if(existing){ existing.qty += 1; }
  else{ const prod = products.find(p => p.id === productId); if(prod) cart.push({ id:prod.id, name:prod.name, price:prod.price, emoji:prod.emoji, qty:1 }); }
  saveCart(cart);
  updateCartCount();
  showToast('Добавлено в корзину! ✨');
}

// Удаление из корзины
function removeFromCart(productId){
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  updateCartCount();
  renderCartPage();
}

// Изменение количества
function changeQty(productId, delta){
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if(item){ item.qty += delta; if(item.qty <= 0) cart = cart.filter(i => i.id !== productId); }
  saveCart(cart);
  updateCartCount();
  renderCartPage();
}

// Toast-уведомление
function showToast(msg){
  const toast = document.createElement('div');
  toast.textContent = msg;
  Object.assign(toast.style, {
    position:'fixed', bottom:'30px', left:'50%', transform:'translateX(-50%)',
    background:'#261d38', color:'#fff', padding:'14px 28px', borderRadius:'30px',
    zIndex:'9999', fontWeight:'600', boxShadow:'0 4px 24px rgba(0,0,0,.4)',
    border:'1px solid rgba(212,165,255,.2)', fontSize:'.95rem', transition:'opacity .3s'
  });
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2000);
}

// ---------- РЕНДЕР КАРТОЧЕК ----------
function createProductCard(product){
  const card = document.createElement('div');
  card.className = 'product-card';
  card.setAttribute('data-category', product.category);
  card.innerHTML = `
    <div class="product-card__img">${product.emoji}</div>
    <div class="product-card__body">
      <span class="product-card__category">${getCategoryName(product.category)}</span>
      <h3>${product.name}</h3>
      <p class="product-card__desc">${product.desc}</p>
      <div class="product-card__footer">
        <span class="product-card__price">${product.price} ₽</span>
        <button class="product-card__btn" data-id="${product.id}">В корзину</button>
      </div>
    </div>
  `;
  card.querySelector('.product-card__btn').addEventListener('click', (e) => {
    e.preventDefault();
    addToCart(product.id);
  });
  return card;
}

function getCategoryName(cat){
  const map = { cakes:'Торты', cookies:'Печенье', cupcakes:'Капкейки', drinks:'Напитки' };
  return map[cat] || cat;
}

// ---------- РЕНДЕР ГЛАВНОЙ (featured) ----------
function renderFeatured(){
  const grid = document.getElementById('featured-products');
  if(!grid) return;
  grid.innerHTML = '';
  const featured = products.filter(p => [1,2,5,8,10,12].includes(p.id));
  featured.forEach(p => grid.appendChild(createProductCard(p)));
}

// ---------- РЕНДЕР КАТАЛОГА ----------
function renderCatalog(filter = 'all'){
  const grid = document.getElementById('catalog-grid');
  if(!grid) return;
  grid.innerHTML = '';
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  filtered.forEach(p => grid.appendChild(createProductCard(p)));
}

// ---------- РЕНДЕР КОРЗИНЫ (страница) ----------
function renderCartPage(){
  const container = document.getElementById('cart-container');
  if(!container) return;
  const cart = getCart();
  if(cart.length === 0){
    container.innerHTML = `
      <div class="cart-empty-state">
        <span class="cart-empty-state__icon">🛒</span>
        <h2>Корзина пуста</h2>
        <p>Вы ещё не добавили ни одного десерта. Пора это исправить!</p>
        <a href="catalog.html" class="btn btn--primary">Перейти в каталог <span class="btn__arrow">→</span></a>
      </div>`;
    return;
  }
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  let html = '<table class="cart-table"><thead><tr><th>Товар</th><th>Цена</th><th>Кол-во</th><th>Сумма</th><th></th></tr></thead><tbody>';
  cart.forEach(item => {
    html += `<tr>
      <td>${item.emoji} ${item.name}</td>
      <td>${item.price} ₽</td>
      <td><div class="cart-qty"><button data-action="minus" data-id="${item.id}">−</button><span>${item.qty}</span><button data-action="plus" data-id="${item.id}">+</button></div></td>
      <td><strong>${item.price * item.qty} ₽</strong></td>
      <td><button class="cart-item-remove" data-id="${item.id}" title="Удалить">✕</button></td>
    </tr>`;
  });
  html += `</tbody></table>
    <div class="cart-summary">
      <span class="cart-summary__total">Итого: ${total} ₽</span>
      <button class="cart-summary__btn" id="checkout-btn">Оформить заказ</button>
    </div>`;
  container.innerHTML = html;

  // Обработчики
  container.querySelectorAll('[data-action="minus"]').forEach(btn => {
    btn.addEventListener('click', () => changeQty(Number(btn.dataset.id), -1));
  });
  container.querySelectorAll('[data-action="plus"]').forEach(btn => {
    btn.addEventListener('click', () => changeQty(Number(btn.dataset.id), 1));
  });
  container.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.id)));
  });
  const checkoutBtn = document.getElementById('checkout-btn');
  if(checkoutBtn){
    checkoutBtn.addEventListener('click', () => {
      alert('Спасибо за заказ! Наш менеджер свяжется с вами в ближайшее время. ✨');
      localStorage.removeItem('magicCart');
      updateCartCount();
      renderCartPage();
    });
  }
}

// ---------- КАРУСЕЛЬ ОТЗЫВОВ ----------
function initCarousel(){
  const track = document.getElementById('reviews-track');
  const dotsContainer = document.getElementById('reviews-dots');
  if(!track || !dotsContainer) return;
  const cards = track.querySelectorAll('.review-card');
  let current = 0;
  const total = cards.length;

  // Создаём точки
  dotsContainer.innerHTML = '';
  for(let i = 0; i < total; i++){
    const dot = document.createElement('span');
    dot.className = 'carousel__dot' + (i === 0 ? ' carousel__dot--active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  }

  function goTo(index){
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('.carousel__dot').forEach((d,i) => {
      d.classList.toggle('carousel__dot--active', i === current);
    });
  }

  document.querySelector('.carousel__btn--prev')?.addEventListener('click', () => {
    goTo((current - 1 + total) % total);
  });
  document.querySelector('.carousel__btn--next')?.addEventListener('click', () => {
    goTo((current + 1) % total);
  });

  // Автопрокрутка
  setInterval(() => goTo((current + 1) % total), 5000);
}

// ---------- ФИЛЬТРЫ КАТАЛОГА ----------
function initFilters(){
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');
      renderCatalog(btn.dataset.filter);
    });
  });
}

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderFeatured();
  renderCatalog();
  renderCartPage();
  initCarousel();
  initFilters();

  // Глобально вешаем обработчики на кнопки "В корзину" (для динамически созданных)
  document.addEventListener('click', (e) => {
    if(e.target.classList.contains('product-card__btn')){
      const id = Number(e.target.dataset.id);
      if(id) addToCart(id);
    }
  });
});