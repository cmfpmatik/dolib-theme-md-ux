<?php
// set_allow_theme_js.php
// Active la constante ALLOW_THEME_JS pour que Dolibarr charge md-ux.js.
// Fichier inclus par style.css.php : il n'écrit en base que si la constante n'existe pas encore,
// et n'affiche rien (toute sortie se retrouverait dans la feuille de style).
// Pour désactiver le JS du thème, mettre ALLOW_THEME_JS à 0 dans Configuration > Divers.

if (!defined('ISLOADEDBYSTEELSHEET')) {
	die('Must be call by steelsheet');
}

require_once __DIR__.'/../../main.inc.php';

if (!isset($conf->global->ALLOW_THEME_JS)) {
	require_once DOL_DOCUMENT_ROOT.'/core/lib/admin.lib.php';

	$result = dolibarr_set_const($db, 'ALLOW_THEME_JS', '1', 'chaine', 1, 'Enable theme js', (int) $conf->entity);
	if ($result < 0) {
		dol_syslog('md-ux: ALLOW_THEME_JS non enregistree: '.$db->lasterror(), LOG_ERR);
	}
}
