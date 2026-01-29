$(document).ready(function() {
    // Toggle do menu dropdown (desktop)
    $('#profile-menu-btn').click(function(e) {
        e.stopPropagation();
        $('#profile-dropdown').toggleClass('active');
        $(this).find('.fa-chevron-down').toggleClass('rotated');
    });

    // Toggle do menu dropdown (mobile)
    $('#profile-menu-btn-mobile').click(function(e) {
        e.stopPropagation();
        $('#profile-dropdown-mobile').toggleClass('active');
        $(this).find('.fa-chevron-down').toggleClass('rotated');
    });

    // Fechar dropdown ao clicar fora
    $(document).click(function(e) {
        if (!$(e.target).closest('.profile-menu').length) {
            $('#profile-dropdown').removeClass('active');
            $('#profile-dropdown-mobile').removeClass('active');
            $('#profile-menu-btn').find('.fa-chevron-down').removeClass('rotated');
            $('#profile-menu-btn-mobile').find('.fa-chevron-down').removeClass('rotated');
        }
    });

    // Prevenir fechamento ao clicar dentro do dropdown
    $('#profile-dropdown').click(function(e) {
        e.stopPropagation();
    });
});
