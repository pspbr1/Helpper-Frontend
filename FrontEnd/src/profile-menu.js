$(document).ready(function () {
  $('.profile-menu').each(function () {
    const $menu = $(this);
    const $btn = $menu.find('.profile-btn').first();
    const $dropdown = $menu.find('.profile-dropdown').first();

    if (!$btn.length || !$dropdown.length) return;

    $btn.on('click', function (e) {
      e.stopPropagation();
      // Navega direto para o perfil do usuário
      window.location.href = '/pages/perfil.html';
    });
  });

  $(document).on('click', function () {
    $('.profile-dropdown').removeClass('active');
  });

  $(document).on('click', '.profile-dropdown', function (e) {
    e.stopPropagation();
  });
});
