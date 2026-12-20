(function () {
  'use strict';

  // PC / 모바일 구분값 (원본 스크립트가 붙이던 data-bp)
  function setBp() {
    var mobile = window.matchMedia('(max-width: 767px)').matches || /Mobi|Android|iPhone/i.test(navigator.userAgent);
    document.documentElement.setAttribute('data-bp', mobile ? 'mobile' : 'pc');
  }
  setBp();
  window.addEventListener('resize', setBp);

  // "클릭시 문의전화 연결" 버튼: 원본과 같은 번호로 연결
  document.querySelectorAll('.fr-custom-button[data-href^="tel:"]').forEach(function (el) {
    el.style.cursor = 'pointer';
    el.addEventListener('click', function () { window.location.href = el.getAttribute('data-href'); });
  });

  // 투자사례 슬라이드 (좌우 화살표 / 점)
  document.querySelectorAll('.carousel').forEach(function (car) {
    var items = Array.prototype.slice.call(car.querySelectorAll('.carousel-inner > .item'));
    if (items.length < 2) return;
    var dots = Array.prototype.slice.call(car.querySelectorAll('.carousel-indicators > li'));
    var idx = Math.max(0, items.findIndex(function (it) { return it.classList.contains('active'); }));
    function go(n) {
      idx = (n + items.length) % items.length;
      items.forEach(function (it, i) { it.classList.toggle('active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }
    car.querySelectorAll('.carousel-control').forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        go(idx + (c.classList.contains('left') ? -1 : 1));
      });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    var iv = parseInt(car.getAttribute('data-interval') || '0', 10);
    if (iv > 0) setInterval(function () { go(idx + 1); }, iv);
  });

  // 맨 위로 버튼
  var top = document.getElementById('goto-top');
  if (top) {
    top.style.cursor = 'pointer';
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // 원본에서 숨겨진 문의 폼의 버튼: 외부 전송 없음
  document.querySelectorAll('.userEL18453317 .form-submit-wrap, .userEL14111442 .form-submit-wrap').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
  });
  document.querySelectorAll('.userEL18453317 .view-privacy').forEach(function (el) {
    el.addEventListener('click', function () {
      var t = el.parentNode.querySelector('textarea');
      if (t) t.style.display = t.style.display === 'none' ? 'block' : 'none';
    });
  });

  // 이름·지역·연락처 입력란 제출
  document.querySelectorAll('form.lead-db-form').forEach(function (form) {
    var msg = form.querySelector('.lead-db-msg');
    var view = form.querySelector('.lead-db-view');
    if (view) view.addEventListener('click', function () { form.querySelector('.lead-db-privacy').classList.toggle('open'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements['name'].value.trim();
      var region = form.elements['region'].value.trim();
      var phone = form.elements['phone'].value.trim();
      var agree = form.elements['privacy'].checked;
      if (!name || !region || !phone) { msg.textContent = '이름, 지역, 연락처를 모두 입력해 주세요.'; return; }
      if (!agree) { msg.textContent = '개인정보 수집 및 이용에 동의해 주세요.'; return; }
      var endpoint = (window.LEAD_SHEET_ENDPOINT || '').trim();
      if (!endpoint) {
        // 구글시트가 연결되기 전에는 아무 곳에도 보내거나 저장하지 않습니다.
        msg.textContent = '신청 저장 기능이 아직 연결되지 않았습니다.';
        return;
      }
      var data = new FormData();
      data.append('submittedAt', new Date().toISOString());
      data.append('source', form.getAttribute('data-source') || '');
      data.append('name', name);
      data.append('region', region);
      data.append('phone', phone);
      data.append('privacyAgreed', 'Y');
      msg.textContent = '신청 중입니다...';
      fetch(endpoint, { method: 'POST', body: data, mode: 'no-cors' })
        .then(function () { msg.textContent = '신청이 접수되었습니다.'; form.reset(); })
        .catch(function () { msg.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.'; });
    });
  });
})();
