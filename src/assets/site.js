const t=document.querySelector('.nav-toggle'),n=document.getElementById('nav');
if(t&&n)t.addEventListener('click',()=>{const o=n.classList.toggle('open');t.setAttribute('aria-expanded',o)});
document.querySelectorAll(".year").forEach(e=>e.textContent=new Date().getFullYear());
