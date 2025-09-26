import { SelectThemeOptions } from "./themeOptions";
//
  export const loadLoginTheme: SelectThemeOptions = {
        idCss           : ['css-login'],
        idJs            : ['js-login'],
        styleBody       : '',
        addClassbody    : ['kt_body','header-fixed',
                            'header-mobile-fixed',
                            'subheader-enabled',
                            'subheader-fixed',
                            'aside-enabled','aside-fixed',
                            'aside-minimize-hoverable',
                            'page-loading'],
        loadLinkCss     : [
                              'assets/css/pages/login/classic/login-1.css?v=7.0.3'

                        ],
        loadLinkjs      : ['']

  };
// '/assets/dist/css/style.css',
//'/assets/dist/css/bootstrap.min.css', 
  export const loadDashboardPowerBITheme: SelectThemeOptions = {

        idCss           : ['css-dashboard'],
        idJs            : ['js-dashboard'],
        styleBody       : '',
        addClassbody    : [''],
        loadLinkCss     : ['https://cdn.jsdelivr.net/npm/bootstrap@4.3.1/dist/css/bootstrap.min.css'],
        loadLinkjs      : [
                              'https://code.jquery.com/jquery-3.3.1.slim.min.js',
                              'https://cdn.jsdelivr.net/npm/popper.js@1.14.7/dist/umd/popper.min.js',
                              'https://cdn.jsdelivr.net/npm/bootstrap@4.3.1/dist/js/bootstrap.min.js'
                        ]
  };
