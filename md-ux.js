/* 
 * md-ux.js
 * Script du thème md-ux : option B
 * Comportement : d'abord vérifier la présence de la classe `.twocolumns` (après DOM ready).
 * Si absente, utiliser une liste d'URLs en fallback. Affiche une alerte une seule fois.
 */
/* * md-ux.js
 * Script du thème md-ux : option B
 * Comportement : ajoute les raccourcis ET vérifie la présence de la classe `.twocolumns` (après DOM ready).
 */

(function() {
	'use strict';

	// =================================================================================
	// 1. LISTE DES RACCOURCIS (À MODIFIER)
	// =================================================================================
	// Indiquez le chemin depuis la racine de Dolibarr (ex: /compta/...) :
	// l'adresse de base est ajoutée automatiquement.
	const mainMenuToken = 'mainmenu';

	// Adresse de base de Dolibarr ('' à la racine, '/dolibarr' en sous-dossier),
	// déduite de l'adresse de ce script : <base>/theme/md-ux/md-ux.js
	const baseURL = (function() {
		const script = document.currentScript;
		const match = script && script.src
			? new URL(script.src).pathname.match(/^(.*)\/theme\/[^\/]+\/[^\/]+\.js$/)
			: null;
		if (match) return match[1];
		return (typeof DOL_URL_ROOT !== 'undefined') ? DOL_URL_ROOT : '';
	})();

	const quickLinksData = [
		{
			label: "Création de devis",
			url: "/comm/propal/card.php?action=create",
			visibleOn: "mainmenu"
			
		},
		{
			label: "Création de facture",
			url: "/compta/facture/card.php?action=create",
			visibleOn: "mainmenu"
		},
		{
			label: "Création d'une intervention",
			url: "/fichinter/card.php?action=create",
			visibleOn: "mainmenu"
		},
		{
			label: "Ouvrir une note de frais",
			url: "/expensereport/card.php?action=create",
			visibleOn: "mainmenu"
		}
	];

	// ID du conteneur HTML où seront insérés les liens.
	// Assurez-vous d'avoir bien placé <div id="quick-link-container"></div> dans votre header.
	const targetContainerId = "mdux-shortcuts"; 

	// =================================================================================
	// 2. LOGIQUE D'INJECTION DES LIENS
	// =================================================================================
	function injectQuickLinks(linksData, targetId) {
    const targetElement = document.getElementById(targetId);

    if (!targetElement) {
        if (window.console && console.warn) console.warn("Le conteneur de liens rapides '" + targetId + "' est manquant dans le HTML du thème.");
        return;
    }
    
    // Repris par le bouton Créer (lot 2)
    window.mduxQuickLinks = linksData.map(item => ({
      label: item.label,
      url: /^https?:\/\//i.test(item.url) ? item.url : baseURL + item.url
    }));

    const currentUrl = window.location.href.toLowerCase();

    // --- Création de la <div> enveloppante ---
    const wrapperDiv = document.createElement('div');
    // CORRECTION DE L'ERREUR : Passer chaque classe comme argument séparé
    wrapperDiv.classList.add('titre-link', 'block');

    linksData.forEach(item => {
      const visibility = item.visibleOn || 'all';
      const shouldDisplay = visibility === 'all' || (visibility === 'mainmenu' && currentUrl.includes(mainMenuToken.toLowerCase()));

      if (!shouldDisplay) {
        return;
      }

      // --- Correction de l'URL ---
      let finalUrl = item.url;
      // On ajoute baseURL, sauf si c'est déjà une adresse complète (http://...)
      if (!/^https?:\/\//i.test(finalUrl)) {
           finalUrl = baseURL + finalUrl;
      }

      const newLink = document.createElement('a');
      newLink.href = finalUrl; // Utilisation de l'URL corrigée
      newLink.textContent = item.label; // Le libellé cliquable
      newLink.title = "Accès rapide à " + item.label;
      newLink.classList.add('custom-nav-shortcut', 'butAction', 'butActionFav'); 

      // --- Assemblage ---
      wrapperDiv.appendChild(newLink);
    });

    if (wrapperDiv.children.length > 0) {
      targetElement.appendChild(wrapperDiv);
    }

    if (window.console && console.log) console.log(linksData.length + " liens de raccourcis injectés.");
    
   
}

	function moveTabsActionBelowShortcuts() {
		const tabsAction = document.querySelector('div.tabsAction');
		const shortcutContainer = document.getElementById(targetContainerId);

		if (!tabsAction || !shortcutContainer) {
			return;
		}

		//tabsAction.style.display = 'block';
		//tabsAction.style.margin = '10px 0 0';
		tabsAction.style.clear = 'both';
		//tabsAction.style.width = '100%';

		if (tabsAction.parentNode !== shortcutContainer) {
			shortcutContainer.appendChild(tabsAction);
		}
	}
undefined 

	// =================================================================================
	// 3. LOGIQUE EXISTANTE (avec appel à l'injection)
	// =================================================================================

	function hasTwoColumns() {
		if (window.jQuery) return !!window.jQuery('.twocolumns').length;
		return !!document.querySelector('.twocolumns');
	}

	function urlMatchesList() {
		try {
			var p = window.location.pathname || '';
			if (p.length > 1 && p.slice(-1) === '/') p = p.slice(0, -1);
			var candidates = [
				'/core/tools.php',
				'/hrm/index.php',
				'/compta/bank/list.php',
				'/admin/index.php'
			];
			for (var i = 0; i < candidates.length; i++) {
				// Utilisation de la méthode moderne .endsWith() ou .includes() pour plus de précision
				if (p.endsWith(candidates[i])) return true; 
			}
		} catch (e) {
			if (window.console && console.error) console.error('urlMatchesList error', e);
		}
		return false;
	}

	function doActionsWhenReady() { // Renommée pour être plus générique
		try {
      			// 1. RECHERCHE DE LA ZONE D'EN-TÊTE PRINCIPALE (ID LE PLUS FIABLE POUR LE HAUT)
            // On cible #id-top qui est le conteneur du haut de page.
            const haut = document.querySelector('#id-container'); 
            
            if (haut) {
                
                // 2. CRÉATION DE L'ENVELOPPE TAB BAR
                const dragDropAreaTabBar = document.createElement('div');
                dragDropAreaTabBar.id = 'mdux-shortcuts-bar';
                dragDropAreaTabBar.className = 'tabBar tabBarWithBottom';

                // 3. CRÉATION DU CONTENEUR DE RACCOURCIS
                const quickLinkContainer = document.createElement('div');
                quickLinkContainer.id = targetContainerId; 
                quickLinkContainer.classList.add('titre-link','block'); 

                dragDropAreaTabBar.appendChild(quickLinkContainer);
                
                // 4. INJECTION du nouveau conteneur AU DÉBUT de la zone d'en-tête (pour être en haut)
                // L'injection se fait en tant que premier enfant de header#id-top
                haut.prepend(dragDropAreaTabBar);
            // Appel de la nouvelle fonction pour INJECTER les liens RAPIDES
            injectQuickLinks(quickLinksData, targetContainerId);
            moveTabsActionBelowShortcuts();
              
              } else {
                 if (window.console && console.warn) console.warn("Le conteneur principal header#id-top n'a pas été trouvé. Injection impossible.");
            }
            
            // Logique de bascule de la barre latérale (Votre code existant)
			var shouldCollapse = false;

			if (hasTwoColumns() || urlMatchesList()) {
				shouldCollapse = true;
			}

			if (shouldCollapse) {
				if (!window._md_ux_alert_shown) {
					window._md_ux_alert_shown = true;
                    // Assurez-vous que jQuery est disponible pour cette ligne si vous l'utilisez
					if (window.jQuery) {
                        window.jQuery("body").toggleClass("sidebar-collapse")
                    } else {
                        // Fallback simple si jQuery n'est pas là
                        document.body.classList.toggle("sidebar-collapse");
                    }
				}
			}
		} catch (e) {
			if (window.console && console.error) console.error('doActionsWhenReady error', e);
		}
	}

	// Attendre le DOM ready (jQuery si disponible, sinon DOMContentLoaded)
	if (window.jQuery) {
		window.jQuery(function() { doActionsWhenReady(); });
	} else {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', doActionsWhenReady);
		} else {
			doActionsWhenReady();
		}
	}

})();
(function() {
	'use strict';

	// Retourne true si la page contient un élément avec la classe .twocolumns
	function hasTwoColumns() {
		if (window.jQuery) return !!window.jQuery('.twocolumns').length;
		return !!document.querySelector('.twocolumns');
	}

	// Retourne true si l'URL courante correspond à l'une des URLs spéciales
	function urlMatchesList() {
		try {
			var p = window.location.pathname || '';
			if (p.length > 1 && p.slice(-1) === '/') p = p.slice(0, -1);
			var candidates = [
				'/core/tools.php',
				//'/comm/action/index.php',
				//'/ecm/index.php',
				'/hrm/index.php',
				'/compta/bank/list.php',
				'/admin/index.php'
			];
			for (var i = 0; i < candidates.length; i++) {
				if (p.indexOf(candidates[i]) !== -1) return true;
			}
		} catch (e) {
			if (window.console && console.error) console.error('urlMatchesList error', e);
		}
		return false;
	}

	// Fonction exécutée une fois le DOM prêt
	function doAlertWhenReady() {
		try {
			var shouldAlert = false;
			// Option B : d'abord .twocolumns, sinon fallback sur URLs
			if (hasTwoColumns()) {
				shouldAlert = true;
			} else if (urlMatchesList()) {
				shouldAlert = true;
			}

			if (shouldAlert) {
				if (!window._md_ux_alert_shown) {
					window._md_ux_alert_shown = true;
					$("body").toggleClass("sidebar-collapse")
                    
				}
			}
		} catch (e) {
			if (window.console && console.error) console.error('doAlertWhenReady error', e);
		}
	}

	// Attendre le DOM ready (jQuery si disponible, sinon DOMContentLoaded)
	if (window.jQuery) {
		window.jQuery(function() { doAlertWhenReady(); });
	} else {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', doAlertWhenReady);
		} else {
			doAlertWhenReady();
		}
	}
	

})();

// =====================================================================================
// Lot 1 : barre du haut (fil d'Ariane, recherche, utilisateur) et menu mobile
// Mise en forme : md-ux-lot1.css
// =====================================================================================
(function() {
	'use strict';

	// Posée tout de suite, avant l'affichage, pour éviter un saut de mise en page
	document.documentElement.classList.add('mdux');

	function initTopBar() {
		const header = document.getElementById('id-top');
		if (!header || document.getElementById('mdux-topbar')) return;

		// Ancienne feuille de style encore en cache (1 h) : on garde l'ancien affichage
		if (!getComputedStyle(document.documentElement).getPropertyValue('--mdux-bar')) {
			document.documentElement.classList.remove('mdux');
			return;
		}

		const bar = document.createElement('div');
		bar.id = 'mdux-topbar';

		const burger = document.createElement('button');
		burger.id = 'mdux-burger';
		burger.type = 'button';
		burger.setAttribute('aria-label', 'Menu');
		burger.setAttribute('aria-expanded', 'false');
		burger.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M2 5h18M2 11h18M2 17h18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
		bar.appendChild(burger);

		// Le module Breadcrumb ajoute son fil d'Ariane plus tard : on l'attend
		function takeBreadcrumb() {
			const breadcrumb = document.querySelector('.breadCrumbHolder');
			if (breadcrumb) burger.after(breadcrumb);
			return !!breadcrumb;
		}
		if (!takeBreadcrumb()) {
			const observer = new MutationObserver(function() {
				if (takeBreadcrumb()) observer.disconnect();
			});
			observer.observe(document.body, { childList: true });
			window.addEventListener('load', function() {
				setTimeout(function() { observer.disconnect(); }, 3000);
			});
		}

		const search = document.getElementById('blockvmenusearch');
		if (search) bar.appendChild(search);

		const backdrop = document.createElement('div');
		backdrop.id = 'mdux-backdrop';

		header.after(bar, backdrop);

		function setMenu(open) {
			document.body.classList.toggle('mdux-menu-open', open);
			burger.setAttribute('aria-expanded', String(open));
		}

		burger.addEventListener('click', function() {
			setMenu(!document.body.classList.contains('mdux-menu-open'));
		});
		backdrop.addEventListener('click', function() { setMenu(false); });
		document.addEventListener('keydown', function(event) {
			if (event.key === 'Escape' && document.body.classList.contains('mdux-menu-open')) {
				setMenu(false);
				burger.focus();
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initTopBar);
	} else {
		initTopBar();
	}
})();

// =====================================================================================
// Lot 2 : bouton Créer et menu Plus sur les fiches
// Mise en forme : md-ux-lot2.css
// =====================================================================================
(function() {
	'use strict';

	const root = document.documentElement;
	root.classList.add('mdux2');

	// Actions mises en avant, de la plus à la moins importante ; les autres vont dans « Plus »
	const mainActions = [
		/[?&]action=(valid|validate|confirm_validate)\b/,
		/\/paiement(\/|\.php).*[?&]action=create\b/,
		/[?&]action=(presend|presend_mail)\b/,
		/[?&]action=(edit|modif|modify)\b/
	];
	const visibleCount = 3;

	function getButton(item) {
		const selector = '.butAction, .butActionDelete, .butActionRefused';
		if (item.matches(selector)) return item;
		const buttons = item.querySelectorAll(selector);
		return buttons.length === 1 ? buttons[0] : null;
	}

	function getRank(button) {
		const href = button.getAttribute('href') || '';
		const rank = mainActions.findIndex(function(pattern) { return pattern.test(href); });
		return rank < 0 ? mainActions.length : rank;
	}

	function initCreateButton() {
		const dropdown = document.getElementById('topmenu-quickadd-dropdown');
		const toggle = dropdown && dropdown.querySelector('a.dropdown-toggle');
		const list = dropdown && dropdown.querySelector('.dropdown-quickadd-list');
		if (!toggle || !list) return;

		const label = document.createElement('span');
		label.className = 'mdux-create-label';
		label.textContent = 'Créer';
		toggle.appendChild(label);

		// Raccourcis du thème absents du menu de Dolibarr (note de frais)
		const known = Array.from(list.querySelectorAll('a[href]')).map(function(a) { return a.pathname; });
		(window.mduxQuickLinks || []).forEach(function(link) {
			const a = document.createElement('a');
			a.href = link.url;
			if (known.includes(a.pathname)) return;
			a.className = 'dropdown-item quickadd-item';
			const icon = document.createElement('span');
			icon.className = 'fas fa-wallet';
			icon.style.width = '18px';
			const text = link.label.replace(/^(Ouvrir une |Création (de |d'une ))/, '');
			a.append(icon, ' ' + text.charAt(0).toUpperCase() + text.slice(1));
			list.appendChild(a);
		});
	}

	function initMoreMenu() {
		const actions = document.querySelector('#mdux-shortcuts > .tabsAction');
		if (!actions) return;

		const items = Array.from(actions.children)
			.map(function(item) { return { item: item, button: getButton(item) }; })
			.filter(function(entry) { return entry.button; });
		const usable = items.filter(function(entry) { return entry.button.classList.contains('butAction'); });

		// Lot 3 : une seule action forte par fiche, la plus importante
		if (usable.length) {
			usable.reduce(function(best, entry) {
				return getRank(entry.button) < getRank(best.button) ? entry : best;
			}).button.classList.add('mdux-main');
		}

		if (items.length <= visibleCount + 1) return;

		const visible = usable
			.slice()
			.sort(function(a, b) { return getRank(a.button) - getRank(b.button); })
			.slice(0, visibleCount);
		const others = items.filter(function(entry) { return !visible.includes(entry); });
		const isDelete = function(entry) { return entry.button.classList.contains('butActionDelete'); };

		const more = document.createElement('div');
		more.className = 'mdux-more';
		const toggle = document.createElement('button');
		toggle.type = 'button';
		toggle.className = 'mdux-more-toggle';
		toggle.setAttribute('aria-expanded', 'false');
		toggle.textContent = 'Plus ▾';
		const menu = document.createElement('div');
		menu.className = 'mdux-more-menu';
		others.filter(function(entry) { return !isDelete(entry); })
			.concat(others.filter(isDelete))
			.forEach(function(entry) { menu.appendChild(entry.item); });
		more.append(toggle, menu);

		actions.prepend.apply(actions, visible.map(function(entry) { return entry.item; }));
		actions.appendChild(more);

		function setOpen(open) {
			more.classList.toggle('open', open);
			toggle.setAttribute('aria-expanded', String(open));
			if (!open) return;
			// Garde le menu dans l'écran
			menu.style.right = '0px';
			const left = menu.getBoundingClientRect().left;
			if (left < 8) menu.style.right = (left - 8) + 'px';
		}

		toggle.addEventListener('click', function() { setOpen(!more.classList.contains('open')); });
		document.addEventListener('click', function(event) {
			if (!more.contains(event.target)) setOpen(false);
		});
		document.addEventListener('keydown', function(event) {
			if (event.key === 'Escape' && more.classList.contains('open')) {
				setOpen(false);
				toggle.focus();
			}
		});
	}

	function init() {
		// Ancienne feuille de style encore en cache : on garde l'affichage précédent
		if (!getComputedStyle(root).getPropertyValue('--mdux2')) {
			root.classList.remove('mdux2');
			return;
		}
		initCreateButton();
		initMoreMenu();
	}

	// Même mécanisme que plus haut : passe après l'ajout des raccourcis
	if (window.jQuery) {
		window.jQuery(init);
	} else if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();

// =====================================================================================
// Menu : compte, favoris, bouton Créer et recherche en tête du menu de gauche
// Mise en forme : fin de md-ux-lot3.css
// =====================================================================================
(function() {
	'use strict';

	const root = document.documentElement;

	function initMenuTools() {
		const left = document.getElementById('id-left');
		// Sans menu de gauche, ou avec l'ancienne feuille de style en cache : tout reste en haut
		if (!left || !document.getElementById('mdux-topbar') || document.getElementById('mdux-tools')) return;
		if (!getComputedStyle(root).getPropertyValue('--mdux-tools')) return;

		const user = document.getElementById('topmenu-login-dropdown');
		const bookmarks = document.getElementById('topmenu-bookmark-dropdown');
		const search = document.getElementById('blockvmenusearch');

		const tools = document.createElement('div');
		tools.id = 'mdux-tools';
		const row = document.createElement('div');
		row.className = 'mdux-tools-row';
		if (user) row.appendChild(user);
		if (bookmarks) row.appendChild(bookmarks);
		if (row.children.length) tools.appendChild(row);
		if (search) tools.appendChild(search);
		if (!tools.children.length) return;

		left.prepend(tools);
		root.classList.add('mdux-in-menu');

		// Bouton Créer : dans le menu sur ordinateur, dans la barre du haut sur tablette et mobile
		const create = document.getElementById('topmenu-quickadd-dropdown');
		if (create) {
			const home = create.parentNode;
			const desktop = window.matchMedia('(min-width: 1024px)');
			const placeCreate = function() {
				if (desktop.matches) row.after(create);
				else home.prepend(create);
			};
			if (!row.parentNode) tools.prepend(row);
			placeCreate();
			desktop.addEventListener('change', placeCreate);
		}

		// Ctrl+Maj+B ouvre les favoris : le menu doit alors être visible
		if (bookmarks) {
			document.addEventListener('keydown', function(event) {
				if (!event.ctrlKey || !event.shiftKey || event.key.toLowerCase() !== 'b') return;
				document.body.classList.remove('sidebar-collapse');
				const burger = document.getElementById('mdux-burger');
				if (burger && burger.offsetParent && !document.body.classList.contains('mdux-menu-open')) burger.click();
			}, true);
		}
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initMenuTools);
	} else {
		initMenuTools();
	}
})();

// =====================================================================================
// Mobile : recherche dans la barre du haut, menu en une seule liste dépliable
// Les sous-menus viennent de core/get_menudiv.php (menu téléphone de Dolibarr, selon
// les droits de l'utilisateur). S'il ne répond pas, chaque rubrique reste un lien.
// Mise en forme : fin de md-ux-lot3.css
// =====================================================================================
(function() {
	'use strict';

	const root = document.documentElement;
	const mobile = window.matchMedia('(max-width: 767px)');
	const cacheMinutes = 30;

	function el(tag, className, text) {
		const node = document.createElement(tag);
		if (className) node.className = className;
		if (text) node.textContent = text;
		return node;
	}

	// --- Recherche -------------------------------------------------------------------
	function initSearch(bar, tools) {
		const block = document.getElementById('blockvmenusearch');
		if (!block) return;
		const forms = Array.from(block.querySelectorAll('#divsearchforms2 form'))
			.filter(function(form) { return form.querySelector('[name="search_all"]'); });

		// Navigateur d'ordinateur réduit : pas de formulaires, on déplace la recherche habituelle
		if (!forms.length) {
			const place = function() {
				if (mobile.matches) bar.appendChild(block);
				else tools.appendChild(block);
			};
			place();
			mobile.addEventListener('change', place);
			return;
		}

		const form = el('form', '');
		form.id = 'mdux-search';
		form.setAttribute('role', 'search');
		const input = el('input', '');
		input.type = 'search';
		input.placeholder = 'Rechercher';
		input.autocomplete = 'off';
		input.setAttribute('aria-label', 'Rechercher');
		input.setAttribute('enterkeyhint', 'search');
		const panel = el('div', 'mdux-search-panel');
		panel.appendChild(el('div', 'mdux-search-title', 'Rechercher dans'));

		function send(target) {
			const field = target.querySelector('[name="search_all"]');
			field.value = input.value.trim();
			target.submit();
		}

		forms.forEach(function(target) {
			const button = el('button', 'mdux-search-type');
			button.type = 'button';
			const icon = target.querySelector('span[class*="fa-"]');
			if (icon) button.appendChild(icon.cloneNode(false));
			button.appendChild(el('span', '', target.querySelector('[name="search_all"]').placeholder));
			button.addEventListener('click', function() { send(target); });
			panel.appendChild(button);
		});

		form.append(input, panel);
		bar.appendChild(form);
		root.classList.add('mdux-mobile-search');

		const setOpen = function(open) { form.classList.toggle('open', open); };
		input.addEventListener('focus', function() { setOpen(true); });
		form.addEventListener('submit', function(event) {
			event.preventDefault();
			if (input.value.trim()) send(forms[0]);
		});
		document.addEventListener('click', function(event) {
			if (!form.contains(event.target)) setOpen(false);
		});
		document.addEventListener('keydown', function(event) {
			if (event.key !== 'Escape' || !form.classList.contains('open')) return;
			setOpen(false);
			input.blur();
		});
	}

	// --- Menu ------------------------------------------------------------------------
	function getGroups() {
		return Array.from(document.querySelectorAll('#tmenu_tooltip li:is(.tmenu, .tmenusel):not(.menuhider)'))
			.map(function(item) {
				const link = item.querySelector('a[href]');
				const label = item.querySelector('a.tmenulabel') || link;
				const image = item.querySelector('.topmenuimage');
				const icon = item.querySelector('.topmenuimage span, .mainmenu span');
				if (!link) return null;
				// Le thème change en CSS certains noms (::after) et les icônes (::before)
				const renamed = /^"(.+)"$/.exec(getComputedStyle(label, '::after').content);
				const glyph = image && /^"(.)"$/.exec(getComputedStyle(image, '::before').content);
				return {
					id: item.id.replace('mainmenutd_', ''),
					href: link.getAttribute('href'),
					label: renamed ? renamed[1] : item.textContent.trim(),
					title: item.textContent.trim(),
					glyph: glyph ? glyph[1] : '',
					icon: icon ? icon.className.replace(/\bfa-fw\b/, '') : '',
					current: item.classList.contains('tmenusel')
				};
			})
			.filter(Boolean);
	}

	function parseMenu(html) {
		const page = new DOMParser().parseFromString(html, 'text/html');
		return Array.from(page.querySelectorAll('li.lilevel0')).map(function(group) {
			const entries = [];
			group.querySelectorAll('li').forEach(function(item) {
				const match = /lilevel([1-9])/.exec(item.className);
				// Dolibarr 24 imbrique les sous-menus dans leur parent : ne garder que l'entrée elle-même
				const own = item.cloneNode(true);
				own.querySelectorAll('ul, li').forEach(function(node) { node.remove(); });
				const label = own.textContent.trim();
				if (!match || !label) return;
				const link = own.querySelector('a[href]');
				const href = link ? link.getAttribute('href') : '';
				const entry = { level: Number(match[1]), label: label, href: /^(\/|#)?$/.test(href) ? '' : href, children: [] };
				if (entry.level === 1 || !entries.length) entries.push(entry);
				else entries[entries.length - 1].children.push(entry);
			});
			const title = group.querySelector('a');
			return { title: title ? title.textContent.trim() : '', entries: entries };
		});
	}

	function loadMenu(base) {
		// Gardé par utilisateur, pour la durée de l'onglet
		const profile = document.querySelector('#topmenu-login-dropdown a[href*="/user/card.php?id="]');
		const user = profile && /[?&]id=(\d+)/.exec(profile.getAttribute('href'));
		const key = user ? 'mdux-menu-' + base + '-' + user[1] : '';
		try {
			const saved = key && JSON.parse(sessionStorage.getItem(key));
			if (saved && Date.now() - saved.time < cacheMinutes * 60000) return Promise.resolve(saved.menu);
		} catch (e) { /* stockage indisponible */ }

		return fetch(base + '/core/get_menudiv.php', { credentials: 'same-origin' })
			.then(function(response) {
				if (!response.ok) throw new Error('menu ' + response.status);
				return response.text();
			})
			.then(function(html) {
				const menu = parseMenu(html);
				if (!menu.length) throw new Error('menu vide');
				try {
					if (key) sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), menu: menu }));
				} catch (e) { /* stockage indisponible */ }
				return menu;
			});
	}

	function initMenu(left, tools, burger) {
		const groups = getGroups();
		if (!groups.length) return;

		const themeLink = document.querySelector('script[src*="/theme/"][src*="md-ux.js"]');
		const base = themeLink ? new URL(themeLink.src).pathname.replace(/\/theme\/.*$/, '') : '';
		const nav = el('nav', '');
		nav.id = 'mdux-mobile-menu';
		nav.setAttribute('aria-label', 'Menu principal');
		let request = null;

		function setOpen(group, open) {
			group.node.classList.toggle('open', open);
			group.button.setAttribute('aria-expanded', String(open));
		}

		function makeLink(entry, group) {
			if (!entry.href) return el('span', 'mdux-mm-link', entry.label);
			const link = el('a', 'mdux-mm-link', entry.label);
			// Sans la rubrique dans l'adresse, Dolibarr garderait la précédente
			const separator = entry.href.includes('?') ? '&' : '?';
			const local = entry.href.charAt(0) === '/' && entry.href.charAt(1) !== '/';
			link.href = local && !/[?&]mainmenu=/.test(entry.href)
				? entry.href.replace(/(#.*)?$/, separator + 'mainmenu=' + encodeURIComponent(group.id) + '$1')
				: entry.href;
			return link;
		}

		function fill(group, entries) {
			group.list.textContent = '';
			entries.forEach(function(entry) {
				const item = el('div', 'mdux-mm-entry');
				const row = el('div', 'mdux-mm-row');
				const text = makeLink(entry, group);
				row.appendChild(text);
				item.appendChild(row);
				if (entry.children.length) {
					const toggle = el('button', 'mdux-mm-toggle');
					toggle.type = 'button';
					toggle.setAttribute('aria-label', 'Sous-menu ' + entry.label);
					const sub = el('div', 'mdux-mm-sub');
					entry.children.forEach(function(child) {
						const link = makeLink(child, group);
						link.classList.add('mdux-mm-level' + Math.min(child.level, 4));
						sub.appendChild(link);
					});
					const flip = function(open) {
						item.classList.toggle('open', open);
						toggle.setAttribute('aria-expanded', String(open));
					};
					const click = function() { flip(!item.classList.contains('open')); };
					toggle.addEventListener('click', click);
					if (!entry.href) text.addEventListener('click', click);
					flip(entries.length === 1);
					row.appendChild(toggle);
					item.appendChild(sub);
				}
				group.list.appendChild(item);
			});
		}

		function load() {
			if (request) return request;
			request = loadMenu(base).then(function(menu) {
				groups.forEach(function(group, index) {
					// Même ordre que le menu principal ; sinon, même titre
					const found = menu.length === groups.length
						? menu[index]
						: menu.find(function(m) { return m.title === group.title; });
					group.loaded = true;
					if (found && found.entries.length) fill(group, found.entries);
					else group.empty = true;
				});
			});
			request.catch(function() {
				groups.forEach(function(group) { group.empty = true; setOpen(group, false); });
			});
			return request;
		}

		groups.forEach(function(group) {
			group.node = el('div', 'mdux-mm-group' + (group.current ? ' current' : ''));
			group.button = el('button', 'mdux-mm-main');
			group.button.type = 'button';
			const icon = el('span', (group.glyph ? 'fas' : group.icon) + ' mdux-mm-icon', group.glyph);
			icon.setAttribute('aria-hidden', 'true');
			group.button.append(icon, el('span', 'mdux-mm-label', group.label));
			group.list = el('div', 'mdux-mm-list');
			group.list.appendChild(el('div', 'mdux-mm-wait', 'Chargement…'));
			group.node.append(group.button, group.list);
			nav.appendChild(group.node);
			setOpen(group, false);

			group.button.addEventListener('click', function() {
				if (group.empty) {
					window.location.href = group.href;
					return;
				}
				const open = !group.node.classList.contains('open');
				groups.forEach(function(other) { setOpen(other, other === group && open); });
				if (!open) return;
				load().then(function() {
					if (group.empty) window.location.href = group.href;
					else group.node.scrollIntoView({ block: 'nearest' });
				}, function() { window.location.href = group.href; });
			});
		});

		tools.after(nav);
		root.classList.add('mdux-mobile-menu');

		const row = tools.querySelector('.mdux-tools-row');
		const close = el('button', '', '×');
		close.id = 'mdux-menu-close';
		close.type = 'button';
		close.setAttribute('aria-label', 'Fermer le menu');
		close.addEventListener('click', function() {
			burger.click();
			burger.focus();
		});
		(row || tools).appendChild(close);

		// Chargé à la première ouverture seulement, sur la rubrique en cours
		burger.addEventListener('click', function() {
			if (!mobile.matches || request) return;
			const current = groups.find(function(group) { return group.current; });
			if (current) setOpen(current, true);
			load().catch(function() {});
		});
	}

	function init() {
		const left = document.getElementById('id-left');
		const bar = document.getElementById('mdux-topbar');
		const tools = document.getElementById('mdux-tools');
		const burger = document.getElementById('mdux-burger');
		// Ancienne feuille de style en cache : on garde le menu précédent
		if (!left || !bar || !tools || !burger) return;
		if (!getComputedStyle(root).getPropertyValue('--mdux-mobile')) return;
		initSearch(bar, tools);
		initMenu(left, tools, burger);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
