// ==UserScript==
// @name         Nicer Moodle — ЯГМУ
// @namespace    local.nicermoodle
// @version      0.5.1
// @description  Оформление курса и личного кабинета Moodle ЯГМУ
// @match        https://edu.ysmu.ru/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';
  if (window.__nicerMoodleStarted) return;
  window.__nicerMoodleStarted = true;
  const bootStyle = document.createElement('style');
  bootStyle.textContent = 'html.nm-loading{background:#f3f8fe!important}html.nm-loading body{visibility:hidden!important}';
  function holdPaint(){if(document.documentElement){document.documentElement.append(bootStyle);document.documentElement.classList.add('nm-loading');}}
  function reveal(){document.documentElement?.classList.remove('nm-loading');bootStyle.remove();}
  holdPaint();
  // Fail open even if Moodle or this script fails during initialisation.
  const paintTimeout = setTimeout(reveal, 1500);
  function start(){
    try { initialise(); } catch(error) { console.error('Nicer Moodle:',error); }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(paintTimeout);reveal();}));
  }
  if(document.readyState === 'loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  function initialise(){
  const isCourse = (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/course/view.php';
  const isCourseArea = (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/course' || (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/').startsWith('/course/');
  const isSelectedModuleForm = (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/course/modedit.php' && (/^page-mod-(resource|label|url|page|folder|quiz|lesson)-mod$/.test(document.body.id) || ['resource','label','url','page','folder','quiz','lesson'].includes(new URLSearchParams(location.search).get('add')));
  const isDashboard = (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/my/' || (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/my/index.php' || (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/my/courses.php' || (document.body.dataset.screen === 'course' ? '/course/view.php' : '/my/') === '/';
  const hasMoodleHeader = !!document.querySelector('#page-header .usermenu');
  if (!isCourseArea && !isDashboard && !hasMoodleHeader) return;
  const style = document.createElement('style');
  style.id = 'nicer-moodle-styles';
  style.textContent = `
    body.nm-live{--nm-ink:#142d58;--nm-blue:#10558e;--nm-line:#d7e5f2;color:var(--nm-ink)}
    body.nm-live:not(.editing) #page-header{background:transparent!important;border-bottom:0}
    body.nm-live:not(.editing) #page-header h1{font-family:Georgia,serif;color:#142d58}
    body.nm-live:not(.editing) #page-header .h_top_wrapper,body.nm-live:not(.editing) #page-header .h_top{background:#f2f8ff!important;background-image:none!important}
    body.nm-live:not(.editing) #page-header .wrapper.ot-sticky{background:transparent!important;background-image:none!important}
    body.nm-live:not(.editing) #page-header .h_logo_title_text h4{font:17px/1.25 Georgia,serif!important;color:#142d58}
    body.nm-live:not(.editing) #page-header .h_logo_title_text h4 strong{font-weight:normal}
    body.nm-live:not(.editing) #page-header .dock_bg_wrapper,body.nm-live:not(.editing) #page-header #dock_bg{background:#fff!important;background-image:none!important}
    body.nm-live:not(.editing) #page-header .headermain{font:38px/1.2 Georgia,serif!important;color:#142d58!important}
    html:has(body.nm-live:not(.editing)){overflow-x:clip!important}
    body.nm-live:not(.editing){overflow-x:clip!important}
    body.nm-live:not(.editing) #region-main{background:#fff}
    body.nm-live:not(.editing) #region-main h3.sectionname{font-family:Georgia,serif;color:var(--nm-ink)}
    body.nm-live:not(.editing) .nm-live-jump{position:sticky;top:var(--nm-sticky-offset,0px);z-index:900;display:flex;align-items:center;gap:8px;padding:8px 12px;margin:0 0 24px;background:#eaf4ff;border-block:1px solid var(--nm-line);overflow:visible;font:15px Arial,sans-serif}
    .nm-live-jump a,.nm-live-jump select{color:#163e70;font:15px/1.35 Arial,sans-serif}.nm-live-jump a{display:inline-flex;align-items:center;gap:8px;padding:10px 8px;text-decoration:none;white-space:nowrap}.nm-live-jump a .fa{font-size:18px;color:#356f9d}.nm-live-jump a:hover{background:#d6eafa}.nm-live-jump .nm-live-links{display:flex;flex:1;justify-content:space-around;gap:3px;min-width:0}.nm-live-jump .nm-live-select{display:none;min-width:0;flex:1}.nm-live-jump select{width:100%;min-height:44px;border:1px solid #bdd4eb;border-radius:5px;background:white;padding:8px}
    body.nm-live:not(.editing) .nm-map-duplicate{display:none!important}
    body.nm-live:not(.editing) li.section:not(#section-0){padding:18px 0;border-top:1px solid var(--nm-line)}
    body.nm-live:not(.editing) .nm-empty-spacer{display:none!important}
    body.nm-dashboard:not(.editing) .nm-hidden-learning{display:none!important}
    .nm-learning-hide{float:right;margin-left:12px}
    .nm-dashboard-nav[hidden]{display:none!important}
    #nm-reading-header .nh-title:has(.nm-dash-visibility){display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
    body.nm-live:not(.editing) #mg-root .ab-topics-root>h2{text-align:center!important;font:400 30px/1.2 Georgia,serif!important;color:#142d58!important}
    body.nm-live:not(.editing) #mg-root .ab-topics-root+.ab-topics-root{border-top:1px solid #d7e1eb;padding-top:24px}
    body.nm-live:not(.editing) #mg-root .ab-topic-card{background:#f8fafc!important;border-color:#cdd7e3;color:#334761}
    body.nm-live:not(.editing) .nm-live-jump #moodle-today-schedule-widget{margin:0!important;text-align:left!important;flex:0 0 auto}
    body.nm-live:not(.editing) .nm-live-jump #btn-goto-today-topic{min-height:42px;padding:9px 14px!important;border:1px solid #84b2d6!important;border-radius:7px!important;background:#dceefe!important;color:#174e7e!important;box-shadow:none!important;font:600 15px Arial,sans-serif!important}
    .nm-live-jump #moodle-today-status-note:empty{display:none}
    .nm-live-jump[data-compact="true"] .nm-live-links{display:none}.nm-live-jump[data-compact="true"] .nm-live-select{display:block}
    body.nm-live.editing .section-actions .dropdown-menu,body.nm-live.editing .activity-actions .dropdown-menu,body.nm-live.editing .modal-content{border-color:#c8ddec;box-shadow:0 8px 24px rgba(20,55,87,.12)}
    body.nm-live.editing .section-actions .dropdown-item:hover,body.nm-live.editing .activity-actions .dropdown-item:hover{background:#eaf4ff;color:#174e7e}
    body.nm-live.editing .modal-header{background:#f2f8ff;border-color:#d7e5f2;color:#142d58}
    body.nm-live.editing .modal-header .btn-close{color:#245b85!important;opacity:1!important;text-shadow:none!important}
    body.nm-live.editing .section-actions button,body.nm-live.editing .activity-actions button{color:#245b85;border-color:#c8ddec}
    body.nm-live.editing [data-action="open-chooser"]{color:#195f91;border-color:#bad5e9;background:#f2f8ff}
    body.nm-live.editing .modal-footer{border-color:#d7e5f2;background:#f9fcff}
    body.nm-dashboard:not(.editing) .nm-dashboard-native-hidden,body.nm-dashboard:not(.editing) .nm-hidden-block{display:none!important}
    .nm-dashboard-area{font:15px/1.45 Arial,sans-serif;color:#142d58;max-width:1100px;margin:20px 0 30px;padding:26px;border:1px solid #d7e5f2;background:#fff}.nm-dashboard-title{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}.nm-dashboard-title h3{margin:0;font:28px Georgia,serif}.nm-dashboard-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
    .nm-dash-card{position:relative;display:flex;flex-direction:column;min-height:108px;border:1px solid #cddfea;background:#f8fbfe}.nm-dash-card>a{display:grid;grid-template-columns:26px minmax(0,1fr);grid-template-rows:min-content min-content;align-content:center;column-gap:10px;row-gap:4px;flex:1;padding:12px 14px;color:#163f68;text-decoration:none}.nm-dash-card>a:hover{text-decoration:underline}.nm-dash-card .nm-card-subject{color:#6487a7;font-size:11px;font-weight:bold;letter-spacing:.08em}.nm-dash-card .nm-card-name{font:17px/1.3 Georgia,serif;overflow-wrap:anywhere}.nm-dash-meta{padding:6px 14px;border-top:1px solid #dce9f2;color:#607994;font-size:13px}.nm-dash-meta a{float:right;color:#24638f;font-weight:bold}
    .nm-dash-button{border:1px solid #b7d0e2;border-radius:5px;padding:8px 11px;background:#fff;color:#245f8a;font:13px Arial,sans-serif;cursor:pointer}.nm-dash-button:hover{background:#eaf4fc}.nm-dash-hide{position:absolute;top:10px;right:10px}.nm-dash-card [hidden],.nm-dashboard-area [hidden]{display:none!important}.nm-dash-hidden-panel{border:1px solid #cfdfec;background:#f9fcff;padding:16px;margin:0 0 15px}.nm-dash-hidden-list{max-height:50vh;overflow:auto;overscroll-behavior:contain}.nm-dash-search{display:block;width:min(100%,420px);padding:10px;margin-bottom:12px;border:1px solid #bdd4eb;border-radius:5px;font:16px Arial,sans-serif}.nm-dash-hidden-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #e1ebf2;overflow-wrap:anywhere}.nm-dash-hidden-row span{min-width:0}.nm-block-control{float:right;margin:4px;position:relative;z-index:2}
    @media(hover:hover) and (pointer:fine){.nm-dash-card .nm-dash-hide{opacity:0}.nm-dash-card:hover .nm-dash-hide,.nm-dash-card:focus-within .nm-dash-hide{opacity:1}}
    @media(any-pointer:coarse){.nm-dash-card .nm-dash-hide{opacity:1}.nm-dash-card>a{padding-right:76px}}
    @media(max-width:1350px){.nm-live-jump .nm-live-links{display:none}.nm-live-jump .nm-live-select{display:block}}
    @media(max-width:900px){.nm-dashboard-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){.nm-live-jump{gap:8px}.nm-live-jump #btn-goto-today-topic{font-size:13px!important;padding-inline:8px!important}.nm-dashboard-area{padding:16px}.nm-dashboard-title{align-items:flex-start;flex-wrap:wrap}.nm-dashboard-grid{grid-template-columns:1fr}.nm-dash-button{min-height:44px}.nm-dash-hidden-row{align-items:flex-start;flex-direction:column}.nm-live-jump #moodle-today-status-note:not(:empty){max-width:145px}}
    @media(max-width:600px){body.nm-live:not(.editing) #page-header .header_logoimage_wrappper{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px}body.nm-live:not(.editing) #page-header .header_logoimage img{max-width:46px!important;max-height:50px!important;object-fit:contain}body.nm-live:not(.editing) #page-header .h_logo_title_text h4{font-size:11px!important;line-height:1.25!important}body.nm-live:not(.editing) #page-header .h_logo_title_text h4 strong:last-child{display:none}body.nm-live:not(.editing) #page-header .headermain{font-size:27px!important}}
    @media(max-width:360px){body.nm-live:not(.editing) .nm-live-jump:has(#moodle-today-schedule-widget){display:grid;grid-template-columns:minmax(0,1fr)}.nm-live-jump #moodle-today-schedule-widget,.nm-live-jump #btn-goto-today-topic{width:100%}}
    /* Reading mode: keep Moodle nodes and controls, but compose them like the approved prototype. */
    body.nm-live:not(.editing) #page-header .h_top_wrapper{max-width:1420px;margin-inline:auto;border-bottom:1px solid #d7e5f2}
    body.nm-live:not(.editing) #page-header .primary-navigation .nav-link{background-color:transparent!important;color:#245b85!important;border:1px solid transparent!important;border-radius:5px;padding:8px 11px!important}
    body.nm-live:not(.editing) #page-header .primary-navigation .nav-link:hover,body.nm-live:not(.editing) #page-header .primary-navigation .nav-link[aria-expanded="true"]{background-color:#dcecfb!important;border-color:#c7dff1!important}
    body.nm-live:not(.editing) #page-header .usermenu .toggle-display{background-color:#fff!important;color:#245b85!important;border:1px solid #c8ddec;border-radius:6px;overflow:hidden}
    body.nm-live:not(.editing) #page-header .usermenu .usertext{color:#245b85!important}
    body.nm-live:not(.editing) #page-header .usermenu .toggle-display:hover{background-color:#e7f3fd!important}
    body.nm-live:not(.editing) #page-header .usernav .button_editingswitch,body.nm-live:not(.editing) #page-header .usernav .button_crw,body.nm-live:not(.editing) #page-header .usernav .button_visually_impaired{background-color:#fff!important;color:#245b85!important;border:1px solid #c8ddec!important;border-radius:6px;box-shadow:none!important}
    body.nm-live:not(.editing) #page-header .usernav .button_editingswitch::before,body.nm-live:not(.editing) #page-header .usernav .button_crw::before{filter:brightness(0) saturate(100%) invert(32%) sepia(22%) saturate(1253%) hue-rotate(164deg) brightness(92%)}
    body.nm-live:not(.editing) #page-header .usernav .header_link:hover{background-color:#e2f1fc!important}
    body.nm-live:not(.editing) #page-header .dock_bg_wrapper{max-width:1420px;margin-inline:auto}
    body.nm-live:not(.editing) #page-content{max-width:1420px;margin-inline:auto}
    body.nm-live:not(.editing) #region-main .secondary-navigation .nav-link{background:transparent!important;color:#315e86!important;border-color:transparent!important;border-bottom:2px solid transparent!important}
    body.nm-live:not(.editing) #region-main .secondary-navigation .nav-link.active{color:#10558e!important;border-bottom-color:#10558e!important}
    body.nm-live:not(.editing) #region-main .secondary-navigation .nav-link:hover{background:#eaf4ff!important}
    body.nm-live:not(.editing) #region-main .secondary-navigation .dropdown-menu{background:#fff;border:1px solid #cddfea}
    body.nm-live:not(.editing) #region-main li.section:not(#section-0)>.section-item{border:0!important;background:transparent!important;box-shadow:none!important}
    body.nm-live:not(.editing) #region-main li.section .sectionname{font:30px/1.25 Georgia,serif!important;color:#142d58!important}
    body.nm-live:not(.editing) #region-main li.section .sectionname a{color:inherit;text-decoration:none}
    body.nm-live:not(.editing) #region-main li.section:not(.nm-materials) .activity-description{color:#5c708a;line-height:1.6}
    body.nm-live:not(.editing) #region-main li.section:not(.nm-materials) .activityname a{color:#17558b}
    body.nm-live:not(.editing) #region-main li.section:not(#section-0):not(.nm-materials) li.activity{border-bottom:1px solid #e4ecf4}
    body.nm-live:not(.editing) #region-main li.section:not(#section-0):not(.nm-materials) li.activity:last-child{border-bottom:0}
    body.nm-live:not(.editing) #region-main li.section:not(#section-0):not(.nm-materials) .activity-item{border:0!important;background:transparent!important;box-shadow:none!important}
    body.nm-live:not(.editing) #region-main li.section:not(#section-0):not(.nm-materials) .activityname a{font:17px/1.5 Arial,sans-serif!important}
    body.nm-live:not(.editing) #region-main .nm-sources .activity-altcontent{max-width:none;width:100%;margin-inline:0;text-align:left;font:16px/1.65 Arial,sans-serif;color:#3a4e69}
    body.nm-live:not(.editing) #region-main .nm-sources .activity-altcontent p:has(strong){font-size:18px;color:#24486f;margin-top:25px}
    body.nm-live:not(.editing) #region-main .nm-sources .activity-altcontent a{overflow-wrap:anywhere}
    body.nm-live:not(.editing) #region-main .nm-sources #rec_sources{margin-top:0!important}
    body.nm-live:not(.editing) #region-main .nm-sources .activity-item{padding-block:8px!important}
    body.nm-dashboard:not(.editing) #page-content{display:flex!important;flex-direction:row-reverse;flex-wrap:nowrap;align-items:flex-start;gap:28px}
    body.nm-dashboard:not(.editing) #region-main-box{min-width:0;flex:1 1 0;width:auto!important;max-width:none!important}
    body.nm-dashboard:not(.editing) #region-main>header{margin:0!important}
    body.nm-dashboard:not(.editing) #page-content>.blockcolumn{width:300px!important;flex:0 0 300px;max-width:300px;margin-top:0!important}
    body.nm-dashboard:not(.editing) #page-content>.blockcolumn:not(:has(.block)){display:none!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block{position:relative;border:1px solid #d7e5f2;background:#f9fcff;box-shadow:none;margin-bottom:16px!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block_myinfo{background:#fff!important;border:1px solid #d7e5f2!important;box-shadow:none!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block .card-title{font:22px/1.25 Georgia,serif;color:#142d58;padding-right:60px}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block .nm-block-control{position:absolute;right:12px;top:10px;width:auto!important;float:none;margin:0}
    body.nm-dashboard:not(.editing) .block_myinfo_user_picture_wrapper{float:none!important;width:auto!important;margin:0 0 12px!important}
    body.nm-dashboard:not(.editing) .block_myinfo_user_picture_img{width:54px!important;height:54px!important;object-fit:cover;border-radius:50%!important}
    body.nm-dashboard:not(.editing) .block_myinfo_wrapper{display:grid!important;grid-template-columns:54px minmax(0,1fr);align-items:center;column-gap:12px;row-gap:12px}
    body.nm-dashboard:not(.editing) .block_myinfo_user_picture_wrapper{grid-column:1;grid-row:1;margin:0!important;padding:0!important}
    body.nm-dashboard:not(.editing) .block_myinfo_user_fullname_wrapper{grid-column:2;grid-row:1;min-width:0;margin:0!important;padding:0!important;font:600 16px/1.35 Arial,sans-serif!important;white-space:normal!important;overflow-wrap:anywhere}
    body.nm-dashboard:not(.editing) .block_myinfo_user_fullname_wrapper::before{display:none!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_wrapper,body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper{grid-column:1 / -1}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter{display:flex!important;align-items:center;gap:8px;margin:0 0 8px!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter_value{background:#e2f1fc!important;color:#245f8a!important;border-radius:4px;min-width:26px;text-align:center}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter_label_wrapper{min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter_label{white-space:normal!important;line-height:1.4!important}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_profile_field_AcademGroup:has(.block_myinfo_profilefields_profilefield_value:empty){display:none}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper .btn{background:#fff!important;color:#245f8a!important;border:1px solid #b7d0e2!important;box-shadow:none}
    body.nm-dashboard:not(.editing) .block_myinfo_user_fullname_wrapper{position:static!important;float:none!important;width:auto!important;color:#173e60}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_wrapper,body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper{float:none!important;width:auto!important;margin:0!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block_myinfo>.card-body{padding:16px!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block_myinfo .card-title{font:600 13px/1.4 Arial,sans-serif!important;color:#60758b!important;margin:0!important;padding-right:48px}
    body.nm-dashboard:not(.editing) .block_myinfo .card-text{margin-top:14px!important}
    body.nm-dashboard:not(.editing) .block_myinfo_wrapper{grid-template-columns:44px minmax(0,1fr);row-gap:14px}
    body.nm-dashboard:not(.editing) .block_myinfo_wrapper::before,body.nm-dashboard:not(.editing) .block_myinfo_wrapper::after{display:none!important;content:none!important}
    body.nm-dashboard:not(.editing) .block_myinfo_user_picture_img{width:44px!important;height:44px!important}
    body.nm-dashboard:not(.editing) .block_myinfo_user_fullname_wrapper{font-size:15px!important;border:0!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_wrapper,body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper{padding:0!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter{padding:0!important;gap:9px;margin:0 0 8px!important;min-height:24px!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter_value{display:flex;align-items:center;justify-content:center;flex:0 0 24px;min-width:24px!important;min-height:24px;height:auto!important;padding:2px 5px!important;background:#eef3f8!important;color:#52728e!important;font:600 13px/18px Arial,sans-serif!important}
    body.nm-dashboard:not(.editing) .block_myinfo_counters_counter_label{font:14px/1.4 Arial,sans-serif!important;color:#426480!important}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_profilefield{font:13px/1.45 Arial,sans-serif!important;color:#718399;margin:0 0 10px!important;padding:0!important}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_profilefield_value{margin:4px 0 0!important;padding:0!important}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper a{font:13px/1.45 Arial,sans-serif!important}
    body.nm-dashboard:not(.editing) .block_myinfo_profilefields_wrapper .btn{padding:6px 10px!important;border-color:#d0deea!important;color:#426480!important}
    body.nm-dashboard:not(.editing) .nm-dashboard-area{padding:0!important;border:0!important;background:transparent!important;margin:0 0 24px!important}
    body.nm-dashboard:not(.editing) #block-region-side-pre .block_myinfo{padding:0!important;background:#f8fbfe!important;border-color:#cddfea!important;min-height:var(--nm-course-grid-height,0px)}
    @media(max-width:700px){body.nm-dashboard:not(.editing) #block-region-side-pre .block_myinfo{min-height:0!important}}
    body.nm-dashboard:not(.editing) .block_mylearninghistory{border:0!important;background:transparent!important;box-shadow:none!important}
    body.nm-dashboard:not(.editing) .block_mylearninghistory>.card-body{padding:0!important}
    body.nm-dashboard:not(.editing) .block_mylearninghistory>.card-body>.d-flex{display:none!important}
    body.nm-dashboard:not(.editing) .block_mylearninghistory .card-text.content{display:flex;flex-direction:column;margin-top:0!important}
    body.nm-dashboard:not(.editing) .block_mylearninghistory .card-text.content>.table-responsive:has(.nm-dashboard-area){order:-1;overflow:visible!important}
    body.nm-dashboard:not(.editing) .block_mylearninghistory .card-text.content>h2{font:28px/1.25 Georgia,serif;color:#142d58;margin:22px 0 15px}
    body.nm-dashboard:not(.editing) .nm-learning-table{display:block;width:100%;border:0!important}
    body.nm-dashboard:not(.editing) .nm-learning-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    body.nm-dashboard:not(.editing) .nm-learning-table tbody{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
    body.nm-dashboard:not(.editing) .nm-learning-table tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:start;border:1px solid #cddfea;background:#f8fbfe}
    body.nm-dashboard:not(.editing) .nm-learning-table tbody td{width:auto!important;text-align:left!important;border:0!important;background:transparent!important;padding:10px 14px;color:#607994;font:13px/1.4 Arial,sans-serif}
    body.nm-dashboard:not(.editing) .nm-learning-table tbody td:first-child{grid-column:1 / -1;padding:14px;min-height:78px;border-bottom:1px solid #dce9f2!important}
    body.nm-dashboard:not(.editing) .nm-learning-table .course_name_container{display:block;margin:0}
    body.nm-dashboard:not(.editing) .nm-learning-table .course_name_container>div{max-width:none;flex:none;padding:0}
    body.nm-dashboard:not(.editing) .nm-learning-table td:first-child a{color:#163f68;font:17px/1.3 Georgia,serif;overflow-wrap:anywhere}
    body.nm-dashboard:not(.editing) .nm-learning-table td:nth-child(2)::before{content:'Оценка: ';color:#607994}
    body.nm-dashboard:not(.editing) .nm-learning-table td:nth-child(3){text-align:right!important}
    body.nm-dashboard:not(.editing) .nm-learning-table .block_mylearninghistory_progressbar{display:inline-block;min-width:0;background:transparent;box-shadow:none}
    body.nm-dashboard:not(.editing) .nm-learning-table .block_mylearninghistory_progressbar .after{display:none}
    body.nm-dashboard:not(.editing) .nm-learning-table .lh-grade-current{display:inline;background:transparent!important;color:#245f8a!important;padding:0!important}
    body.nm-dashboard:not(.editing) .learninghistorylinks .btn{background:#fff!important;color:#245f8a!important;border:1px solid #b7d0e2!important;box-shadow:none}
    @media(max-width:900px){body.nm-dashboard:not(.editing) .nm-learning-table tbody{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){body.nm-dashboard:not(.editing) .nm-learning-table tbody{grid-template-columns:1fr}body.nm-dashboard:not(.editing) .nm-learning-table tbody td:first-child{min-height:0}}
    body.nm-dashboard:not(.editing) .nm-dashboard-area{max-width:none;margin:0 0 24px}
    body.nm-dashboard:not(.editing) .nm-dashboard-title h3{font:400 28px/1.25 Georgia,serif!important;color:#142d58!important;margin:0!important;padding:0!important}
    @media(hover:hover) and (pointer:fine){body.nm-dashboard:not(.editing) #block-region-side-pre .nm-block-control{opacity:0}body.nm-dashboard:not(.editing) #block-region-side-pre .block:hover .nm-block-control,body.nm-dashboard:not(.editing) #block-region-side-pre .block:focus-within .nm-block-control{opacity:1}}
    .nm-dashboard-nav{position:sticky;top:var(--nm-sticky-offset,0px);z-index:900;display:flex;flex-wrap:wrap;gap:4px;max-width:1360px;margin:0 auto 22px;padding:6px 12px;background:#eaf4ff;border-block:1px solid #d7e5f2;font:15px Arial,sans-serif}
    .nm-dashboard-nav a{display:inline-flex;align-items:center;gap:10px;min-height:46px;padding:8px 13px;color:#163e70;text-decoration:none}.nm-dashboard-nav a[hidden]{display:none!important}.nm-dashboard-nav a:hover{background:#dcecfb;text-decoration:none}.nm-dashboard-nav .fa{font-size:18px;color:#356f9d}
    .nm-card-symbol{grid-row:1 / span 2;width:26px;height:26px;display:grid;place-items:center;align-self:center;border:1px solid #c6dfef;background:#e9f4fc;color:#4384b2}.nm-card-symbol svg{width:17px;height:17px}
    @media(max-width:900px){body.nm-dashboard:not(.editing) #page-content{gap:18px}body.nm-dashboard:not(.editing) #page-content>.blockcolumn{width:250px!important;flex-basis:250px;max-width:250px}}
    @media(max-width:700px){body.nm-dashboard:not(.editing) #page-content{display:flex!important;flex-direction:column;gap:0}body.nm-dashboard:not(.editing) #region-main-box,body.nm-dashboard:not(.editing) #page-content>.blockcolumn{width:100%!important;max-width:none;flex:0 0 auto}body.nm-dashboard:not(.editing) #region-main-box{order:1!important}body.nm-dashboard:not(.editing) #page-content>.blockcolumn{order:2!important}.nm-dashboard-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;margin-inline:15px}.nm-dashboard-nav a{min-width:0;min-height:44px;padding:7px 9px;font-size:13px}}
    @media(max-width:600px){body.nm-live:not(.editing) #page-header .header_logoimage_wrappper{flex-wrap:nowrap!important;min-height:54px}body.nm-live:not(.editing) #page-header .h_logo_title{width:auto!important;min-width:0;flex:1 1 auto;margin:0!important}body.nm-live:not(.editing) #page-header .h_logo_title_text,body.nm-live:not(.editing) #page-header .h_logo_title_text h4{text-align:left!important;width:auto!important}body.nm-live:not(.editing) #page-header .usernav{flex-wrap:wrap!important;justify-content:center!important}body.nm-live:not(.editing) #page-header .usernav>.d-flex{flex:0 0 auto;flex-wrap:nowrap!important}body.nm-live:not(.editing) #page-header .usernav .navbar-nav{flex-direction:row!important;flex-wrap:nowrap!important;align-items:center;width:auto!important}body.nm-live:not(.editing) #page-header .usermenu .toggle-display{width:40px!important}body.nm-live:not(.editing) #page-header .usernav .usertext{display:none!important}}
  `;
  style.textContent += `body.nm-header-ready,body.nm-header-ready #body-inner{background:#f3f6fa!important;margin:0!important;padding:0!important}
html:has(body.nm-header-ready){background:#f3f6fa!important}
body.nm-header-ready #page-wrapper,body.nm-header-ready #page,body.nm-header-ready #page-content,body.nm-header-ready #region-main-box,body.nm-header-ready #region-main{background:transparent!important}
body.nm-header-ready{overflow-x:clip!important;overflow-y:visible!important}
body.nm-header-ready #page-header,body.nm-header-ready .drawer-toggles-left,body.nm-header-ready .drawer-toggles-right{display:none!important}
body.nm-header-ready .drawer-toggles{display:none!important;margin-top:0!important}
/* The empty native dock has no usable controls and may retain desktop geometry. */
body.nm-header-ready #dock:not(:has(.dockeditem)){display:none!important}
body.nm-dashboard:not(.editing) .nm-dashboard-nav{margin-bottom:16px!important}
body.nm-dashboard:not(.editing) #region-main>header:not(:has(a,button,input)),body.nm-dashboard:not(.editing) #region-main>.block-region:not(:has(.block)){display:none!important;margin:0!important;padding:0!important}
body.nm-dashboard:not(.editing) .block_mylearninghistory{padding:0!important}
#nm-reading-header .usermenu .action-menu-trigger{background:transparent!important}
body.nm-header-ready #nm-reading-header,body.nm-header-ready .nm-dashboard-nav,body.nm-header-ready #page-content{box-sizing:border-box;width:calc(100% - 48px)!important;max-width:1420px!important;margin-inline:auto!important}
/* Native dock is z=101; keep header controls above it and below Moodle dialogs. */
#nm-reading-header{display:block!important;position:relative!important;z-index:102;inset:auto!important;float:none!important;transform:none!important;color:#142d58;font:15px/1.4 Arial,sans-serif;background:transparent}
#nm-reading-header .nh-title{position:static!important;inset:auto!important;background:transparent}
body.nm-header-ready #page-wrapper>.container-fluid,body.nm-header-ready #page>.page-wrapper{padding-inline:0!important;background:transparent!important}
body.nm-header-ready #region-main>header:not(:has(a,button,input)),body.nm-header-ready #region-main>.block-region:not(:has(.block)){display:none!important;margin:0!important;padding:0!important}
body.nm-header-ready #page-content{margin-top:0!important}
body.nm-header-ready #region-main .secondary-navigation{margin:0 0 20px!important;padding-top:0!important}
body.nm-header-ready #region-main .secondary-navigation,body.nm-header-ready #region-main .secondary-navigation .moremenu,body.nm-header-ready #region-main .secondary-navigation .nav{background:transparent!important;background-image:none!important;box-shadow:none!important}
body.nm-header-ready #region-main .secondary-navigation .nav-link{background:transparent!important;color:#315d81!important;border-color:transparent!important;border-bottom:2px solid transparent!important}
body.nm-header-ready #region-main .secondary-navigation .nav-link.active{border-bottom-color:#356f9d!important}
#nm-reading-header .nh-navigation{min-width:320px}
#nm-reading-header .primary-navigation{width:auto!important;max-width:none!important;float:none!important}
#nm-reading-header .primary-navigation .moremenu{width:auto!important}
#nm-reading-header .primary-navigation .nav{display:flex!important;flex-direction:row!important;flex-wrap:nowrap;justify-content:flex-end}
#nm-reading-header .usermenu .userbutton,#nm-reading-header .usermenu .usertext,#nm-reading-header .usermenu .avatars,#nm-reading-header .usermenu .avatar{background:transparent!important;background-image:none!important;color:#315d81!important}
#nm-reading-header *{box-sizing:border-box}
#nm-reading-header .nh-top{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:14px 22px;background:#f3f8fe;border-bottom:1px solid #d7e5f2}
#nm-reading-header .nh-brand{display:flex;align-items:center;gap:12px;color:#173e60;font:600 14px/1.25 Arial,sans-serif;text-decoration:none}
#nm-reading-header .nh-brand img{width:44px;height:50px;object-fit:contain}
#nm-reading-header .nh-brand small{display:block;color:#69839b;font-size:12px;line-height:1.3;font-weight:400;margin-top:3px}
#nm-reading-header .nh-right{display:flex;flex-direction:row;align-items:center;gap:16px}
#nm-reading-header .nh-actions,#nm-reading-header .nh-messages{display:flex;align-items:center;gap:8px}
#nm-reading-header .primary-navigation .nav-link{background:transparent!important;color:#315d81!important;border:0!important;font:14px Arial,sans-serif!important;padding:6px 12px!important}
#nm-reading-header .primary-navigation .nav{gap:6px}
#nm-reading-header .primary-navigation .nav-link{border:1px solid #d1e1ee!important;border-radius:6px;background:#fff!important;height:36px!important;min-height:36px!important;display:flex;align-items:center;padding:7px 10px!important}
#nm-reading-header .primary-navigation .nav-link:hover,#nm-reading-header .primary-navigation .nav-link:focus-visible{background:#e7f2fc!important;border-color:#a9c8df!important}
/* Native moremenu reserves 50px while its links were shorter. */
#nm-reading-header .nh-navigation,#nm-reading-header .primary-navigation,#nm-reading-header .primary-navigation .moremenu{display:flex!important;align-items:center!important;height:auto!important;min-height:0!important}
#nm-reading-header .primary-navigation .nav{align-items:center!important;min-height:40px;margin:0!important}
#nm-reading-header .primary-navigation .nav-link{height:40px!important;min-height:40px!important}
#nm-reading-header .nh-tools>summary,#nm-reading-header .usermenu .toggle-display{height:40px!important;min-height:40px!important}
#nm-reading-header .nh-tools>summary{width:40px!important}
#nm-reading-header .nh-tools{position:relative}
#nm-reading-header .nh-tools summary{list-style:none;cursor:pointer}
#nm-reading-header .nh-tools summary::-webkit-details-marker{display:none}
#nm-reading-header .nh-tools>summary,#nm-reading-header .popover-region-toggle{display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0!important;border:1px solid #d1e1ee;border-radius:7px;background:#fff!important;color:#356f9d!important}
#nm-reading-header .popover-region-toggle .nav-link{padding:0!important}
#nm-reading-header .popover-region-toggle .icon{width:17px;height:17px;margin:0!important}
#nm-reading-header .nh-messages .popover-region-toggle{width:40px!important;height:40px!important}
#nm-reading-header .nh-messages .popover-region-toggle :is(.icon,.fa,svg,img){font-size:20px!important;width:20px!important;height:20px!important;line-height:20px!important;margin:0!important}
#nm-reading-header .nh-messages .popover-region-toggle>.nav-link{display:none!important}
#nm-reading-header .nh-messages .nh-control-icon{display:block!important;flex:0 0 20px;padding:0!important}
@media(max-width:700px){#nm-reading-header .nh-messages .popover-region-toggle{width:44px!important;height:44px!important}}
#nm-reading-header .nh-tools-menu{position:absolute;right:0;top:calc(100% + 10px);z-index:1100;width:260px;background:#fff;border:1px solid #cddfea;border-radius:8px;padding:8px;box-shadow:0 10px 30px #142d5817}
#nm-reading-header .nh-tool-row{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:6px 10px;color:#315d81;font-size:14px}
#nm-reading-header .nh-tool-row:hover{background:#eaf4ff}
#nm-reading-header .nh-tool-row .drawer-toggler{position:static!important;inset:auto!important;margin:0!important;width:36px;height:36px}
#nm-reading-header .nh-tool-row .drawer-toggler .btn{width:36px;height:36px;margin:0!important;padding:0!important;border:1px solid #c8ddec;border-radius:6px;background:#f3f8fe;color:#245f8a}
#nm-reading-header .langpanel .btn{padding:5px 8px;border:1px solid #c8ddec;color:#315d81;background:#fff;font:12px Arial,sans-serif;text-transform:uppercase}
#nm-reading-header .langpanel .btn.active{background:#dfeefa;font-weight:bold}
#nm-reading-header .nh-tool-row .header_link{flex:0 0 36px;width:36px;height:36px;margin:0!important;border-radius:6px}
#nm-reading-header .nh-tool-row .header_link{display:flex;align-items:center;justify-content:center;padding:0!important;background:#f3f8fe!important;color:#245f8a!important;border:1px solid #c8ddec!important;background-image:none!important}
#nm-reading-header .button_editingswitch::before,#nm-reading-header .button_crw::before{font-family:'Font Awesome 6 Free';font-weight:900;font-size:18px}
#nm-reading-header .button_editingswitch::before{content:'\\f204'}
#nm-reading-header .button_editingswitch:has(input:checked)::before{content:'\\f205'}
#nm-reading-header .button_editingswitch{position:relative}
#nm-reading-header .button_editingswitch>.stretched-link{position:absolute;inset:0;margin:0!important}
#nm-reading-header .button_editingswitch>.editmode-switch-form{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%);margin:0!important}
#nm-reading-header .button_crw::before{content:'\\f0ce'}
#nm-reading-header .nh-tool-row .drawer-toggler .icon-to-close,#nm-reading-header .nh-tool-row .drawer-toggler .dir-ltr-hide{display:none!important}
#nm-reading-header .nh-tool-row .drawer-toggler .icon-to-open:not(.dir-ltr-hide){display:inline-block!important}
@media(max-width:700px){#nm-reading-header .nh-tools-menu{right:auto;left:50%;transform:translateX(-50%);width:min(260px,calc(100vw - 32px))}}
#nm-reading-header .usermenu .toggle-display{display:flex!important;align-items:center;gap:8px;height:36px;background:transparent!important;border:0!important;color:#315d81!important;padding:0 5px!important;font:600 14px Arial,sans-serif!important}
#nm-reading-header .usermenu .userbutton{display:flex;align-items:center;gap:9px}
#nm-reading-header .usermenu .usertext{color:#315d81!important}
#nm-reading-header .usermenu .userpicture{width:30px!important;height:30px!important;border-radius:50%!important}
#nm-reading-header .usermenu .userbutton{display:flex!important;align-items:center!important;gap:12px!important;min-width:0}
#nm-reading-header .usermenu .usertext{display:block;min-width:0;white-space:nowrap;margin:0!important;padding:0!important}
#nm-reading-header .usermenu .avatars,#nm-reading-header .usermenu .avatar{display:flex!important;position:static!important;float:none!important;flex:0 0 34px;width:34px!important;height:34px!important;margin:0!important;padding:0!important;border-radius:50%!important;overflow:hidden}
#nm-reading-header .usermenu img.userpicture{display:block!important;position:static!important;float:none!important;width:34px!important;height:34px!important;object-fit:cover;border-radius:50%!important;margin:0!important;padding:0!important}
#nm-reading-header .nh-title{padding:20px 22px 14px;font:32px/1.2 Georgia,serif}
@media(max-width:700px){#nm-reading-header .nh-navigation{min-width:0!important}#nm-reading-header .primary-navigation .nav{flex-wrap:wrap!important;justify-content:flex-start}#nm-reading-header .usermenu .usertext{display:none!important}}
@media(min-width:701px) and (max-width:1250px){#nm-reading-header .nh-right{flex-direction:column;align-items:flex-end;gap:10px}#nm-reading-header .nh-brand{font-size:14px}}
body.nm-header-ready #region-main-box,body.nm-header-ready #region-main{padding-inline:0!important}
@media(max-width:700px){body.nm-header-ready #nm-reading-header,body.nm-header-ready .nm-dashboard-nav,body.nm-header-ready #page-content{width:calc(100% - 24px)!important}#nm-reading-header .nh-top{padding:14px 16px;flex-direction:column;align-items:stretch;gap:14px}#nm-reading-header .nh-right{flex-direction:column;align-items:stretch;gap:12px}#nm-reading-header .nh-navigation .primary-navigation{justify-content:space-between}#nm-reading-header .nh-actions{justify-content:space-between}#nm-reading-header .nh-account{min-width:0}#nm-reading-header .usermenu .usertext{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#nm-reading-header .nh-title{font-size:29px;padding:18px 16px 14px}}
`;
  style.textContent += `/* Shared cosmetics for /course/*; Moodle owns form, navigation and editor behavior. */
body.nm-course-area #region-main{color:#142d58;background:#fff}
body.nm-course-area #region-main h2{font-family:Georgia,serif;color:#142d58}
body.nm-course-area .secondary-navigation .nav-link{color:#315d81!important;background:transparent!important;border-color:transparent!important;border-bottom:2px solid transparent!important}
body.nm-course-area .secondary-navigation .nav-link.active{border-bottom-color:#356f9d!important;color:#174e7e!important}
body.nm-course-area .secondary-navigation .nav-link:hover{background:#eaf4ff!important}
body.nm-course-area .dropdown-menu{border:1px solid #cddfea;border-radius:7px;box-shadow:0 8px 24px #142d5817}
body.nm-course-area .dropdown-item:hover,body.nm-course-area .dropdown-item:focus{background:#eaf4ff;color:#174e7e}
body.nm-course-area .mform{max-width:1100px;margin:20px auto;font:15px/1.5 Arial,sans-serif}
body.nm-course-area .mform>fieldset{border:1px solid #d7e5f2;border-radius:7px;background:#fff;margin-bottom:18px;padding:18px 20px}
body.nm-course-area .mform legend{font:23px/1.3 Georgia,serif;color:#173e60}
body.nm-course-area .mform .col-form-label{color:#3c5673}
body.nm-course-area .mform .form-control,body.nm-course-area .mform .custom-select{border-color:#bfd3e3;border-radius:5px;color:#24486f;background-color:#fff}
body.nm-course-area .mform .form-control:focus,body.nm-course-area .mform .custom-select:focus{border-color:#6499c2;box-shadow:0 0 0 3px #dfeefa}
body.nm-course-area #region-main .btn-primary,body.nm-course-area .modal .btn-primary{background:#245f8a!important;border-color:#245f8a!important;color:#fff!important;border-radius:5px;box-shadow:none}
body.nm-course-area #region-main .btn-secondary,body.nm-course-area .modal .btn-secondary{background:#f3f8fe!important;border-color:#bfd3e3!important;color:#245f8a!important;border-radius:5px;box-shadow:none}
body.nm-course-area .mform .fdescription{color:#5c708a}
body.nm-course-area .mform .fitem{margin-bottom:14px}
body.nm-course-area .mform .filemanager,body.nm-course-area .mform .editor_atto{border-color:#cddfea;border-radius:5px}
body.nm-course-area .modal-header{background:#f2f8ff;color:#142d58;border-color:#d7e5f2}
body.nm-course-area .modal-header .btn-close{color:#245b85!important;opacity:1!important}
body.nm-course-area .modal-content{border-color:#cddfea;border-radius:8px}
body.nm-course-area #region-main .generaltable th{background:#eaf4ff;color:#24486f;border-color:#d7e5f2}
body.nm-course-area #region-main .generaltable td{border-color:#e2ebf3}
body.nm-course-area .coursebox{border:1px solid #cddfea;border-radius:7px;background:#f8fbfe;margin-bottom:14px;padding:18px}
body.nm-course-area .coursebox .coursename a{color:#17558b;font-family:Georgia,serif}
/* Keep native editing controls and drag targets; decorate only the Moodle shell. */
body.nm-course-area.editing #region-main .course-content>ul>li.section>.section-item{border:1px solid #d0e0ed!important;border-radius:8px;background:#fff!important;margin-bottom:18px;box-shadow:none!important;overflow:visible}
body.nm-course-area.editing #region-main .course-section-header{align-items:center!important;gap:12px;padding:14px 16px!important;background:#f1f7fe;border-bottom:1px solid #dce8f2;border-radius:8px 8px 0 0}
body.nm-course-area.editing #region-main .course-section-header .sectionname{font:24px/1.3 Georgia,serif!important;color:#173e60!important;min-width:0}
body.nm-course-area.editing #region-main .course-section-header .sectionname a{color:inherit}
body.nm-course-area.editing #region-main .course-section-header [data-for=sectiontoggler]{flex:0 0 32px;width:32px;height:32px;margin-right:12px!important;padding:0!important;display:grid;place-items:center;border:1px solid #bfd7e9;border-radius:6px;background:#fff;color:#356f9d}
body.nm-course-area.editing #region-main .course-section-header [data-for=sectiontoggler] .p-2{padding:0!important}
body.nm-course-area [data-for=sectiontoggler]:is(:focus,:active){box-shadow:none!important;outline:none!important}
body.nm-course-area [data-for=sectiontoggler]:focus-visible{outline:1px solid #86b4d8!important;outline-offset:2px}
body.nm-course-area.editing #region-main .section_action_menu .dropdown-toggle,body.nm-course-area.editing #region-main .activity-actions .dropdown-toggle{border:1px solid #c8ddec;border-radius:6px;background:#fff!important;color:#315d81!important;min-width:32px;min-height:32px}
body.nm-course-area.editing #region-main .activity-add .btn,body.nm-course-area.editing #region-main .section-modchooser .section-modchooser-link{border:1px solid #bfd3e3;border-radius:6px;background:#f3f8fe;color:#245f8a}
body.nm-course-area.editing #region-main .activityname{font-family:Arial,sans-serif;color:#24486f}
body.nm-header-ready #page-footer{background:#f3f8fe!important;background-image:none!important;border-top:1px solid #d7e5f2!important;color:#607994;font:14px/1.5 Arial,sans-serif}
body.nm-header-ready #page-footer a{color:#315d81}
body.nm-header-ready #page-footer .footer-content-wrapper{background:#f3f8fe!important;background-image:none!important;border-top:0!important}
body.nm-header-ready #page-footer .footer-content-wrapper a.btn{background:#fff!important;border:1px solid #bfd3e3!important;color:#245f8a!important;border-radius:5px}
body.nm-header-ready #page-footer .footerborder-wrapper{display:none!important}
body.nm-header-ready #page-footer #rm3kl{right:80px!important;max-width:calc(100% - 100px)}
body.nm-header-ready #page-footer .footer-content-wrapper a.btn:has(img){background:#245f8a!important;border-color:#245f8a!important}
body.nm-header-ready #page-footer .footer-content-wrapper a.btn-link{background:transparent!important;border:0!important;box-shadow:none!important}
body.nm-course-area.editing #region-main>header:has(button){margin:0 0 8px!important}
body.nm-course-area #region-main .secondary-navigation{padding-bottom:0!important}
@media(max-width:700px){body.nm-course-area.editing #region-main .course-section-header{flex-wrap:wrap;gap:8px;padding:12px!important}body.nm-course-area.editing #region-main .course-section-header .sectionname{font-size:21px!important}}
@media(max-width:700px){body.nm-course-area .mform>fieldset{padding:14px 12px}body.nm-course-area .mform{margin:14px 0}body.nm-course-area .mform legend{font-size:21px}}
`;
  style.textContent += `/* Only the seven selected Moodle module forms. Native collapse and editors remain in charge. */
body.nm-module-form .filemanager .fp-toolbar :is(.icon,img,svg),body.nm-module-form .filemanager .fp-toolbar .icon::before{filter:none!important;color:#245f8a!important;opacity:1!important}
body.nm-module-form .filemanager .fp-toolbar .icon{font-size:17px!important;line-height:1!important}
body.nm-module-form .filemanager .fp-viewbar :is(.icon,img,svg),body.nm-module-form .filemanager .fp-viewbar .icon::before{filter:none!important;color:#245f8a!important;opacity:1!important}
body.nm-module-form .filemanager .filemanager-container{border-color:#c8ddec!important;border-radius:0 0 6px 6px!important;background:#fff}
body.nm-module-form .mform .tox .tox-tbtn svg{width:18px!important;height:18px!important;fill:#315d81!important}
body.nm-module-form .mform .tox .tox-tbtn:disabled svg{fill:#8a9aaa!important}
body.nm-module-form .mform .helptooltip .icon,body.nm-module-form .mform .helptooltip .icon::before{color:#6f91ae!important;filter:none!important}
body.nm-module-form .mform>.fitem{margin-inline:0!important}
body.nm-module-form #region-main{color:#142d58;background:#fff}
body.nm-module-form #region-main h2{font:30px/1.25 Georgia,serif;color:#142d58;margin-bottom:16px;background-image:none!important;padding-left:0!important}
body.nm-module-form #page-content{display:flex!important;align-items:flex-start;gap:24px}
body.nm-module-form #region-main-box{flex:1 1 0;min-width:0;width:auto!important;max-width:none!important}
body.nm-module-form #page-content>.blockcolumn:not(:has(.block)){display:none!important}
body.nm-module-form .mform{display:block!important;width:100%!important;max-width:1120px!important;margin:14px auto!important;font:15px/1.5 Arial,sans-serif}
body.nm-module-form .mform>fieldset{padding:0!important;margin:0 0 14px!important;border:1px solid #ccdfed!important;border-radius:8px!important;background:#fff;min-width:0}
body.nm-module-form .mform>fieldset>.d-flex:first-of-type{margin:0!important;padding:10px 16px;background:#f1f7fe;border-radius:8px}
body.nm-module-form .mform>fieldset>.d-flex>.ftoggler{flex:1;min-width:0;gap:10px}
body.nm-module-form .mform>fieldset .ftoggler h3{font:21px/1.3 Georgia,serif!important;color:#173e60;margin:0!important;padding:0!important;min-width:0;white-space:normal}
body.nm-module-form .mform>fieldset .ftoggler .fheader{width:30px!important;height:30px!important;flex:0 0 30px;border:1px solid #bfd7e9!important;border-radius:6px!important;background:#fff!important;color:#356f9d!important;margin:0!important;padding:0!important;display:grid;place-items:center}
body.nm-module-form .mform>fieldset .ftoggler .fheader span.p-2{padding:0!important}
body.nm-module-form .mform>fieldset .ftoggler .fheader .icon{font-size:13px!important;margin:0!important}
body.nm-module-form .mform>fieldset .ftoggler .fheader :is(.expanded-icon,.collapsed-icon){width:16px;height:16px;line-height:16px;padding:0!important}
body.nm-module-form .mform>fieldset .ftoggler .fheader .icon{display:inline-block;width:14px;height:14px;line-height:14px;vertical-align:middle;font-size:13px!important;padding:0!important;margin:0!important}
body.nm-module-form .mform :is(.fheader,.collapsible-actions a):is(:focus,:active){box-shadow:none!important;outline:none!important}
body.nm-module-form .mform :is(.fheader,.collapsible-actions a):focus-visible{outline:1px solid #86b4d8!important;outline-offset:2px}
body.nm-module-form .mform>fieldset>.fcontainer{padding:14px 20px 2px!important;border-top:1px solid #dce8f2;min-width:0}
body.nm-module-form .mform .fitem{margin-bottom:12px!important}
body.nm-module-form .mform .col-form-label{color:#3c5673;font-size:14px;line-height:1.5}
body.nm-module-form .mform input.form-control,body.nm-module-form .mform textarea.form-control,body.nm-module-form .mform select,body.nm-module-form .mform .custom-select{border:1px solid #bcd1e2;border-radius:5px;color:#24486f;background-color:#fff;font-size:15px;max-width:100%}
body.nm-module-form .mform input.form-control:not([type=checkbox]):not([type=radio]),body.nm-module-form .mform select{min-height:40px}
body.nm-module-form .mform .form-control:focus,body.nm-module-form .mform select:focus{border-color:#6499c2;box-shadow:none!important;outline:1px solid #86b4d8;outline-offset:1px}
body.nm-module-form .mform input[type=checkbox],body.nm-module-form .mform input[type=radio]{accent-color:#245f8a}
body.nm-module-form .mform .btn-primary{background:#245f8a!important;border-color:#245f8a!important;color:#fff!important;border-radius:5px;box-shadow:none}
body.nm-module-form .mform .btn-secondary{background:#f4f9fe!important;border-color:#bfd3e3!important;color:#245f8a!important;border-radius:5px;box-shadow:none}
body.nm-module-form .mform .filemanager,body.nm-module-form .mform .filepicker{border-color:#c8ddec;border-radius:6px}
body.nm-module-form .mform .filemanager .fp-navbar{background:#f2f8fe;border-color:#d7e5f2}
body.nm-module-form .mform .filemanager .fm-empty-container{border-color:#b9d0e3;background:#f9fcff;border-radius:6px;color:#607994}
body.nm-module-form .mform .tox-tinymce{border:1px solid #c8ddec!important;border-radius:6px!important;box-shadow:none!important;min-height:320px}
body.nm-module-form .mform .filemanager .fp-toolbar .btn .icon,body.nm-module-form .mform .filemanager .fp-viewbar .btn .icon{color:#356f9d!important}
body.nm-module-form .mform .tox .tox-toolbar,body.nm-module-form .mform .tox .tox-toolbar__primary,body.nm-module-form .mform .tox .tox-menubar{background:#f4f9fe!important}
body.nm-module-form .mform .tox .tox-edit-area{border-top:1px solid #d7e5f2}
body.nm-module-form .mform .form-autocomplete-selection .badge{background:#e3f0fa!important;color:#245f8a!important;border:1px solid #c8ddec}
body.nm-module-form .mform .fdescription{color:#607994;font-size:13px}
body.nm-module-form .mform [id="fgroup_id_buttonar"]{padding:12px 0;margin-top:8px;border-top:1px solid #d7e5f2}
body.nm-module-form .mform [id="fgroup_id_buttonar"] .d-flex{gap:8px}
body.nm-module-form .mform .form-control[disabled],body.nm-module-form .mform select[disabled]{background:#f0f3f6;color:#77889b}
body.nm-module-form .mform .form-control.is-invalid,body.nm-module-form .mform .form-control[aria-invalid=true],body.nm-module-form .mform .has-danger .form-control{border-color:#c94242!important}
@media(max-width:700px){body.nm-module-form #page-content{flex-direction:column;gap:0}body.nm-module-form #region-main-box{width:100%!important}body.nm-module-form .mform{margin:12px 0!important}body.nm-module-form .mform>fieldset>.d-flex:first-of-type{padding:11px 12px}body.nm-module-form .mform>fieldset>.fcontainer{padding:14px 12px 2px!important}body.nm-module-form .mform>fieldset .ftoggler h3{font-size:19px!important}body.nm-module-form .mform [id="fgroup_id_buttonar"] input{max-width:100%;white-space:normal;min-height:44px}}
`;
  document.head.append(style);
  const escapeText = s => String(s || '').trim();
  let nav = null, widgetMarker = null, widget = null, widgetParent = null, hiddenMapTarget = null, navObserver = null;
  function fitCourseNav(){
    if(!nav||!nav.isConnected)return;
    nav.removeAttribute('data-compact');
    if(window.innerWidth<=1350)return;
    const links=nav.querySelector('.nm-live-links');
    if(links && (links.scrollWidth>links.clientWidth+1 || links.getBoundingClientRect().right>nav.getBoundingClientRect().right+1))nav.dataset.compact='true';
  }
  function stickyOffset() { const h=document.querySelector('#page-header .ot-sticky'); return h ? Math.ceil(h.getBoundingClientRect().height) : 0; }
  function updateStickyOffset(){document.documentElement.style.setProperty('--nm-sticky-offset',stickyOffset()+'px');}
  if(isCourseArea||isDashboard){updateStickyOffset();window.addEventListener('resize',updateStickyOffset,{passive:true});const header=document.querySelector('#page-header .ot-sticky');if(header && typeof ResizeObserver!=='undefined')new ResizeObserver(updateStickyOffset).observe(header);}
  function editing() { return document.body.classList.contains('editing') || !!document.querySelector('input[name="setmode"]:checked'); }
  function restoreWidget() { if (widgetMarker && widgetMarker.isConnected && widget) widgetMarker.replaceWith(widget); else if(widget && widgetParent && widgetParent.isConnected) widgetParent.append(widget); widgetMarker = null; widget = null; widgetParent = null; }
  function cleanCourse() {
    restoreWidget();
    if(navObserver){navObserver.disconnect();navObserver=null;}
    if (nav) nav.remove(); nav = null;
    document.querySelectorAll('.nm-map-duplicate').forEach(e => e.classList.remove('nm-map-duplicate'));
    document.querySelectorAll('.nm-sources').forEach(e=>e.classList.remove('nm-sources'));
    document.querySelectorAll('.nm-materials').forEach(e=>e.classList.remove('nm-materials'));
    document.querySelectorAll('.nm-empty-spacer').forEach(e=>e.classList.remove('nm-empty-spacer'));
    hiddenMapTarget = null;
  }
  function initCourse() {
    if (editing()) { cleanCourse(); return; }
    const main = document.querySelector('#region-main');
    const sections = [...document.querySelectorAll('li.section[id^="section-"]')].filter(s => s.id !== 'section-0' && s.querySelector('.sectionname'));
    if (!main || !sections.length) return;
    sections.forEach(section=>{if(section.querySelector('#rec_sources')&&!section.classList.contains('nm-sources'))section.classList.add('nm-sources');if(section.querySelector('#mg-root')&&!section.classList.contains('nm-materials'))section.classList.add('nm-materials');});
    sections.filter(s=>!s.classList.contains('nm-materials')).forEach(s=>s.querySelectorAll('.summary p,.activity-altcontent p').forEach(p=>{if(!p.classList.contains('nm-empty-spacer')&&!p.textContent.trim()&&!p.querySelector('img,video,iframe,svg,input,button,a'))p.classList.add('nm-empty-spacer');}));
    if (!nav || !nav.isConnected) {
      nav = document.createElement('nav'); nav.className = 'nm-live-jump'; nav.setAttribute('aria-label','Разделы курса');
      const links = document.createElement('div'); links.className = 'nm-live-links';
      const pickerWrap = document.createElement('div'); pickerWrap.className = 'nm-live-select';
      const picker = document.createElement('select'); picker.setAttribute('aria-label','Раздел курса');
      sections.forEach(section => {
        const title = escapeText(section.querySelector('.sectionname').textContent);
        if (!title) return;
        const patterns=[[/^Материалы курса/i,'Материалы','book'],[/^Список рекомендуемых источников/i,'Источники','file-text-o'],[/^Отработки/i,'Отработки','users'],[/^Промежуточная аттестация/i,'Промежуточная аттестация','graduation-cap'],[/^Организационный раздел/i,'Организационное','info-circle'],[/^Информация по образовательным программам/i,'Образовательная программа','file-text-o']];
        const match=patterns.find(p=>p[0].test(title));const short=match?match[1]:title;
        const link = document.createElement('a'); link.href = '#'+section.id;link.title=title;const icon=document.createElement('i');icon.className='fa fa-'+(match?match[2]:'bookmark');icon.setAttribute('aria-hidden','true');const label=document.createElement('span');label.textContent=short;link.append(icon,label);
        const option = document.createElement('option'); option.value = section.id; option.textContent = title;
        link.addEventListener('click', event => { event.preventDefault(); goTo(section); });
        links.append(link); picker.append(option);
      });
      picker.addEventListener('change', () => { const target = document.getElementById(picker.value); if (target) goTo(target); });
      pickerWrap.append(picker); nav.append(links,pickerWrap);
      const list = sections[0].closest('ul,ol'); if (!list || !list.parentNode) return;
      list.parentNode.insertBefore(nav,list);
      if(typeof ResizeObserver!=='undefined'){navObserver=new ResizeObserver(fitCourseNav);navObserver.observe(nav);}
      window.requestAnimationFrame(fitCourseNav);
    }
    const current = document.getElementById('moodle-today-schedule-widget');
    if (current && current.parentNode !== nav) {
      if (!widgetMarker) { widgetParent=current.parentNode; widgetMarker = document.createComment('nicer-moodle-current-topic'); current.before(widgetMarker); }
      widget = current; nav.prepend(current);
      window.requestAnimationFrame(fitCourseNav);
    }
    const map = document.getElementById('auto-course-map'), section0 = document.getElementById('section-0');
    if (map && section0 && !section0.contains(document.getElementById('moodle-today-schedule-widget'))) {
      const activities=[...section0.querySelectorAll('li.activity')];
      const other=activities.some(a=>!a.contains(map) && !(widgetParent && a.contains(widgetParent)));
      const target=other?(map.closest('li.activity')||map):section0;
      if(hiddenMapTarget!==target){if(hiddenMapTarget)hiddenMapTarget.classList.remove('nm-map-duplicate');hiddenMapTarget=target;}
      if(!target.classList.contains('nm-map-duplicate'))target.classList.add('nm-map-duplicate');
    }
  }
  function goTo(section) {
    const toggle = section.querySelector('.course-section-header [data-for="sectiontoggler"][aria-expanded="false"]'); if (toggle) toggle.click();
    const top = section.getBoundingClientRect().top + window.scrollY - stickyOffset() - (nav ? nav.getBoundingClientRect().height : 0) - 15;
    window.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  const key = 'nicer-moodle-dashboard-v1:' + (document.querySelector('a[href*="/user/profile.php?id="]')?.href.match(/[?&]id=(\d+)/)?.[1] || 'local');
  let state = {courses:[],blocks:[]}, hadState=false;
  try { const data=JSON.parse(localStorage.getItem(key)||'null'); if(data && Array.isArray(data.courses) && Array.isArray(data.blocks)){state=data;hadState=true;} } catch (_) {}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}};
  if(typeof state.learningHidden!=='boolean')state.learningHidden=true;
  const labels={'2779':['Pharmacology','Международный факультет · 3 курс'],'2281':['Фармакология','Фармация · СПО · 1 курс'],'2283':['Фармакология','Фармация · СПО (ОЗ) · 1 курс'],'933':['Фармакология','Лечебное дело · 3 курс'],'1087':['Фармакология','Медицинская биохимия · 4 курс'],'1569':['Фармакология','Педиатрия · 3 курс'],'1281':['Фармакология','Стоматология · 3 курс'],'1332':['Фармакология','Фармация · 3 курс'],'1333':['Фармакология','Фармация · 4 курс']};
  let dashboardRoot=null, dashboardTable=null, dashboardHeading=null, dashboardNav=null, profileMarker=null, movedProfile=null, profileParent=null, profileLabels=[], dashboardSizeObserver=null;
  function findTeachingTable() {
    const heading=[...document.querySelectorAll('h2,h3,h4')].find(e=>escapeText(e.textContent)==='Я преподаю');
    if (!heading) return null;
    let node=heading.nextElementSibling;
    while(node) {const table=node.matches('table')?node:node.querySelector('table');if(table)return table;if(node.matches('h1,h2,h3,h4'))break;node=node.nextElementSibling;}
    return null;
  }
  function dashboardBlocks() { return [...document.querySelectorAll('[id^="inst"]')].filter(e=>e.querySelector('h3,h2') && !e.querySelector('table')); }
  function cleanDashboard() {
    dashboardSizeObserver?.disconnect();dashboardSizeObserver=null;movedProfile?.style.removeProperty('--nm-course-grid-height');
    for(const [node,text,title] of profileLabels){node.textContent=text;if(title===null)node.removeAttribute('title');else node.setAttribute('title',title);}profileLabels=[];
    if(profileMarker && profileMarker.isConnected && movedProfile)profileMarker.replaceWith(movedProfile);
    else if(movedProfile && profileParent && profileParent.isConnected)profileParent.append(movedProfile);
    profileMarker=null;movedProfile=null;profileParent=null;
    if(dashboardNav)dashboardNav.remove();dashboardNav=null;
    if(dashboardRoot) dashboardRoot.remove(); dashboardRoot=null;
    document.querySelectorAll('.nm-dash-visibility').forEach(e=>e.remove());
    if(dashboardTable) dashboardTable.classList.remove('nm-dashboard-native-hidden'); dashboardTable=null;
    if(dashboardHeading) dashboardHeading.classList.remove('nm-dashboard-native-hidden'); dashboardHeading=null;
    document.querySelectorAll('.nm-hidden-block').forEach(e=>e.classList.remove('nm-hidden-block'));
    document.querySelectorAll('.nm-learning-table').forEach(e=>e.classList.remove('nm-learning-table'));
    document.querySelectorAll('.nm-hidden-learning').forEach(e=>e.classList.remove('nm-hidden-learning'));
    document.querySelectorAll('.nm-learning-hide').forEach(e=>e.remove());
    document.querySelectorAll('.nm-block-control').forEach(e=>e.remove());
  }
  function initDashboard() {
    if (editing()) { cleanDashboard(); return; }
    const table=findTeachingTable(); if(!table) return;
    if(dashboardRoot && dashboardRoot.isConnected && dashboardTable===table) return;
    cleanDashboard(); dashboardTable=table;
    const learningHeading=[...document.querySelectorAll('h2,h3,h4')].find(e=>escapeText(e.textContent)==='Я изучаю');
    const learningTable=learningHeading?.nextElementSibling?.querySelector('table');if(learningTable)learningTable.classList.add('nm-learning-table');
    const learningParts=[];
    if(learningHeading){learningParts.push(learningHeading);for(let node=learningHeading.nextElementSibling;node&&!node.matches('h1,h2,h3,h4')&&!node.contains(table);node=node.nextElementSibling)learningParts.push(node);}
    const rows=[...table.querySelectorAll('tbody tr')].map(row=>{const link=row.querySelector('a[href*="/course/view.php?id="]'); const id=link?.href.match(/[?&]id=(\d+)/)?.[1]; return id?{id,name:escapeText(link.textContent),href:link.href,participants:row.cells[1]?.querySelector('a')?.href,count:escapeText(row.cells[1]?.textContent)}:null;}).filter(Boolean);
    if(!rows.length)return;
    dashboardHeading=[...document.querySelectorAll('h2,h3,h4')].find(e=>escapeText(e.textContent)==='Я преподаю');
    const blocks=dashboardBlocks().filter(b=>!b.contains(table));
    const blockName=b=>escapeText(b.querySelector('h3,h2')?.textContent);
    const profile=blocks.find(b=>b.matches('.block_myinfo'));
    const side=document.querySelector('#block-region-side-pre');
    if(profile && side && !profile.contains(side)){
      profileParent=profile.parentNode;profileMarker=document.createComment('nicer-moodle-profile');profile.before(profileMarker);movedProfile=profile;side.prepend(profile);
    }
    for(const label of profile?.querySelectorAll('.block_myinfo_counters_notgraded .block_myinfo_counters_counter_label')||[]){const full=label.textContent;const short=full.replace(/\s*\(на\s+.*\)\s*$/u,'');if(short!==full){profileLabels.push([label,full,label.getAttribute('title')]);label.textContent=short;label.title=full;}}
    if(!hadState && key.endsWith(':demo-fixture')) {
      const selected=new Set(['2779','2281','2283','933','1087','1569','1281','1332','1333']);
      state.courses=rows.filter(r=>!selected.has(r.id)).map(r=>r.id);
      const hiddenNames=new Set(['Недавно посещенные курсы','Обзор курсов','Привязка к социальной сети','Надо проверить']);
      state.blocks=blocks.filter(b=>hiddenNames.has(blockName(b))).map(b=>b.id);
      hadState=true;save();
    }
    if(!state.defaultBlocks051){
      const defaults=new Set(['Пользователи на сайте','Предстоящие события']);
      blocks.filter(b=>defaults.has(blockName(b))).forEach(b=>{if(!state.blocks.includes(b.id))state.blocks.push(b.id);});
      state.defaultBlocks051=true;
    }
    save();
    dashboardRoot=document.createElement('section');dashboardRoot.className='nm-dashboard-area';
    const heading=document.createElement('div');heading.className='nm-dashboard-title';heading.style.justifyContent='flex-end';
    const show=document.createElement('button');show.className='nm-dash-button';show.type='button';show.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');panel.className='nm-dash-hidden-panel';panel.hidden=true;const grid=document.createElement('div');grid.className='nm-dashboard-grid';
    const pageTitle=document.querySelector('#nm-reading-header .nh-title');
    if(pageTitle){show.classList.add('nm-dash-visibility');pageTitle.append(show);dashboardRoot.append(panel,grid);}
    else{heading.append(show);dashboardRoot.append(heading,panel,grid);}
    dashboardRoot.setAttribute('aria-label','Курсы, которые я преподаю');
    table.before(dashboardRoot);table.classList.add('nm-dashboard-native-hidden');if(dashboardHeading)dashboardHeading.classList.add('nm-dashboard-native-hidden');
    const pageContent=document.getElementById('page-content');
    if(pageContent && pageContent.parentNode){
      dashboardNav=document.createElement('nav');dashboardNav.className='nm-dashboard-nav';dashboardNav.setAttribute('aria-label','Разделы кабинета');
      const learn=[...document.querySelectorAll('h2,h3,h4')].find(e=>escapeText(e.textContent)==='Я изучаю');
      [[learn,'Я изучаю','graduation-cap']].forEach(([target,text,icon])=>{
        if(!target)return;const a=document.createElement('a');a.href='#'+(target.id||'');if(target===profile)a.dataset.profileNav='true';if(target===learn)a.dataset.learningNav='true';const i=document.createElement('i');i.className='fa fa-'+icon;i.setAttribute('aria-hidden','true');a.append(i,document.createTextNode(text));
        a.addEventListener('click',event=>{event.preventDefault();if(!target.isConnected||target.closest('.nm-hidden-block'))return;const y=target.getBoundingClientRect().top+window.scrollY-stickyOffset()-dashboardNav.getBoundingClientRect().height-12;window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});dashboardNav.append(a);
      });pageContent.before(dashboardNav);
    }
    function render(){
      grid.replaceChildren();panel.replaceChildren();
      const hiddenRows=rows.filter(r=>state.courses.includes(r.id));const hiddenBlocks=blocks.filter(b=>state.blocks.includes(b.id));
      show.textContent='Показать скрытое ('+(hiddenRows.length+hiddenBlocks.length+(learningParts.length&&state.learningHidden?1:0))+')';
      rows.filter(r=>!state.courses.includes(r.id)).forEach(r=>{
        const card=document.createElement('article');card.className='nm-dash-card';const a=document.createElement('a');a.href=r.href;
        const symbol=document.createElement('span');symbol.className='nm-card-symbol';symbol.setAttribute('aria-hidden','true');symbol.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M9 7h7M9 10h7"/></svg>';
        const subject=document.createElement('span');subject.className='nm-card-subject';subject.textContent=labels[r.id]?.[0]||'Курс Moodle';
        const name=document.createElement('span');name.className='nm-card-name';
        const displayName=labels[r.id]?.[1]||r.name;
        let nameOffset=0;for(const match of displayName.matchAll(/\d+\s*курс(?![а-яё])/giu)){name.append(document.createTextNode(displayName.slice(nameOffset,match.index)));const year=document.createElement('span');year.style.whiteSpace='nowrap';year.textContent=match[0];name.append(year);nameOffset=match.index+match[0].length;}name.append(document.createTextNode(displayName.slice(nameOffset)));
        a.title=r.name;a.append(symbol,subject,name);
        const meta=document.createElement('div');meta.className='nm-dash-meta';meta.textContent='Записано на курс';if(r.participants){const p=document.createElement('a');p.href=r.participants;p.textContent=r.count;meta.append(p);}
        const hide=document.createElement('button');hide.type='button';hide.className='nm-dash-button nm-dash-hide';hide.textContent='Скрыть';hide.setAttribute('aria-label','Скрыть курс «'+r.name+'»');hide.addEventListener('click',()=>{state.courses.push(r.id);save();render();show.focus()});card.append(a,meta,hide);grid.append(card);
      });
      const hiddenItems=[...hiddenRows.map(r=>({name:r.name,restore:()=>{state.courses=state.courses.filter(x=>x!==r.id)}})),...hiddenBlocks.map(b=>({name:blockName(b),restore:()=>{state.blocks=state.blocks.filter(x=>x!==b.id)}}))];
      if(learningParts.length&&state.learningHidden)hiddenItems.unshift({name:'Я изучаю',restore:()=>{state.learningHidden=false;}});
      learningParts.forEach(e=>e.classList.toggle('nm-hidden-learning',state.learningHidden));
      if(learningHeading&&!learningHeading.querySelector('.nm-learning-hide')){const hide=document.createElement('button');hide.type='button';hide.className='nm-dash-button nm-learning-hide';hide.textContent='Скрыть';hide.setAttribute('aria-label','Скрыть раздел «Я изучаю»');hide.addEventListener('click',()=>{state.learningHidden=true;save();render();show.focus();});learningHeading.append(hide);}
      const learningLink=dashboardNav?.querySelector('[data-learning-nav]');if(learningLink)learningLink.hidden=state.learningHidden;
      if(!hiddenItems.length){const p=document.createElement('p');p.textContent='Скрытых элементов нет.';panel.append(p);}
      else {const search=document.createElement('input');search.type='search';search.className='nm-dash-search';search.placeholder='Поиск скрытого';search.setAttribute('aria-label','Поиск скрытого');const list=document.createElement('div');list.className='nm-dash-hidden-list';panel.append(search,list);hiddenItems.forEach(item=>{const row=document.createElement('div');row.className='nm-dash-hidden-row';const label=document.createElement('span');label.textContent=item.name;const button=document.createElement('button');button.type='button';button.className='nm-dash-button';button.textContent='Вернуть';button.setAttribute('aria-label','Вернуть «'+item.name+'»');button.addEventListener('click',()=>{item.restore();save();render();show.focus()});row.append(label,button);list.append(row)});search.addEventListener('input',()=>{const term=search.value.trim().toLocaleLowerCase();list.querySelectorAll('.nm-dash-hidden-row').forEach(row=>{row.hidden=!row.textContent.toLocaleLowerCase().includes(term)});});}
      blocks.forEach(b=>{b.classList.toggle('nm-hidden-block',state.blocks.includes(b.id));if(!b.querySelector('.nm-block-control')){const btn=document.createElement('button');btn.type='button';btn.className='nm-dash-button nm-block-control';btn.textContent='Скрыть';btn.setAttribute('aria-label','Скрыть блок «'+blockName(b)+'»');btn.addEventListener('click',()=>{if(!state.blocks.includes(b.id))state.blocks.push(b.id);save();render();show.focus()});b.prepend(btn);}});
      const profileLink=dashboardNav?.querySelector('[data-profile-nav]');if(profileLink && profile)profileLink.hidden=state.blocks.includes(profile.id);
      if(dashboardNav)dashboardNav.hidden=![...dashboardNav.querySelectorAll('a')].some(a=>!a.hidden);
    }
    show.addEventListener('click',()=>{panel.hidden=!panel.hidden;show.setAttribute('aria-expanded',String(!panel.hidden));});render();
    if(profile&&typeof ResizeObserver!=='undefined'){
      const alignProfile=()=>{if(!grid.isConnected||!profile.isConnected)return;const height=Math.ceil(grid.getBoundingClientRect().height)+'px';if(profile.style.getPropertyValue('--nm-course-grid-height')!==height)profile.style.setProperty('--nm-course-grid-height',height);};
      dashboardSizeObserver=new ResizeObserver(alignProfile);dashboardSizeObserver.observe(grid);requestAnimationFrame(alignProfile);
    }
  }
  // Move native controls with their Moodle handlers into one shell in every mode.
  let readingHeader=null, headerMoves=[];
  function decorateHeaderIcons(root){
    if(!root)return;
    for(const [selector,paths,label] of [
      ['.popover-region-notifications .popover-region-toggle',['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9','M10 21h4'],null],
      ['[data-region="popover-region-messages"] .popover-region-toggle',['M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z'],'Сообщения']
    ]){
      const toggle=root.querySelector(selector);if(!toggle||toggle.querySelector('.nh-control-icon'))continue;
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
      for(const [name,value] of Object.entries({'class':'nh-control-icon','viewBox':'0 0 24 24','fill':'none','stroke':'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))icon.setAttribute(name,value);
      for(const data of paths){const shape=document.createElementNS('http://www.w3.org/2000/svg','path');shape.setAttribute('d',data);icon.append(shape);}toggle.prepend(icon);
      if(label)toggle.setAttribute('aria-label',label);
    }
  }
  function restoreHeader(){
    for(const [node,marker] of headerMoves)if(marker.isConnected)marker.replaceWith(node);
    headerMoves=[];readingHeader?.remove();readingHeader=null;
    document.body.classList.remove('nm-header-ready');
  }
  function initHeader(){
    if(readingHeader?.isConnected)return;
    const original=document.getElementById('page-header');
    if(!original)return;
    const logo=original.querySelector('.header_logoimage img'), account=original.querySelector('.usermenu'), primary=original.querySelector('.primary-navigation');
    if(!account||!primary)return;
    const root=document.createElement('div');root.id='nm-reading-header';root.setAttribute('role','banner');
    root.innerHTML='<div class="nh-top"><a class="nh-brand" href="./"><span>Ярославский государственный<br>медицинский университет<small>Образовательный портал</small></span></a><div class="nh-right"><div class="nh-navigation"></div><div class="nh-actions"><div class="nh-messages"></div><details class="nh-tools"><summary aria-label="Инструменты" title="Инструменты"><i class="fa fa-sliders" aria-hidden="true"></i></summary><div class="nh-tools-menu"></div></details><div class="nh-account"></div></div></div></div><div class="nh-title"></div>';
    if(logo){const image=logo.cloneNode();image.alt='ЯГМУ';root.querySelector('.nh-brand').prepend(image);}
    root.querySelector('.nh-title').textContent=original.querySelector('h1')?.textContent.trim()||(isCourse?'Курс':'Мои курсы');
    root.querySelector('.nh-title').textContent=root.querySelector('.nh-title').textContent.replace(/(\S+)\s+(курс[а-я]*)/gi,'$1\u00a0$2');
    original.before(root);
    function move(node,target){if(!node)return;const marker=document.createComment('nm-header-original');node.before(marker);headerMoves.push([node,marker]);target.append(node);}
    move(primary,root.querySelector('.nh-navigation'));
    for(const node of original.querySelectorAll('.popover-region-notifications,[data-region="popover-region-messages"]'))move(node,root.querySelector('.nh-messages'));
    move(account,root.querySelector('.nh-account'));
    const menu=root.querySelector('.nh-tools-menu');
    for(const [selector,label] of [['.button_editingswitch','Режим редактирования'],['.button_crw','Витрина курсов'],['.button_visually_impaired','Доступность'],['.button_otsupport','Справка']]){
      const node=original.querySelector(selector);if(!node)continue;
      const row=document.createElement('div');row.className='nh-tool-row';
      const text=document.createElement('span');text.textContent=label;row.append(text);menu.append(row);move(node,row);
      node.setAttribute('aria-label',label);node.title=label;
    }
    for(const [selector,label] of [['.drawer-toggler-courseindex','Оглавление курса'],['.drawer-toggler-blocks','Боковые блоки'],['.drawer-toggler-breadcrumbs','Путь к странице']]){
      const node=document.querySelector(selector);if(!node)continue;
      const row=document.createElement('div');row.className='nh-tool-row';const text=document.createElement('span');text.textContent=label;row.append(text);menu.append(row);move(node,row);
    }
    const language=primary.querySelector('.langpanel');
    if(language){const row=document.createElement('div');row.className='nh-tool-row';const text=document.createElement('span');text.textContent='Язык';row.append(text);menu.append(row);move(language,row);}
    readingHeader=root;document.body.classList.add('nm-header-ready');
    decorateHeaderIcons(root);
    requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }

  document.body.classList.add('nm-live'); if(isDashboard)document.body.classList.add('nm-dashboard');if(isCourseArea)document.body.classList.add('nm-course-area');if(isSelectedModuleForm)document.body.classList.add('nm-module-form');
  let pending=false;
  function refresh(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;initHeader();if(isCourse)initCourse();if(isDashboard)initDashboard();});}
  const observer=new MutationObserver(refresh);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  refresh();
  }
})();
