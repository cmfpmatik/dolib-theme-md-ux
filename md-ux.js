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
