(function () {
	var SAVE_KEY = 'chesspursuit_owa_v2';

	function loadBest() {
		try {
			var raw = localStorage.getItem(SAVE_KEY);
			if (!raw) return 0;
			var p = JSON.parse(raw);
			return Number(p.bestScore) || 0;
		} catch (_) {
			return 0;
		}
	}

	function saveBest(val) {
		try {
			localStorage.setItem(SAVE_KEY, JSON.stringify({ bestScore: val }));
		} catch (_) {}
	}

	var bestScore = loadBest();
	var lastSubmitted = 0;
	var modalOpen = false;

	function submitScore(score, meta, finalFlag) {
		var val = Math.max(0, Math.round(score || 0));
		if (val > bestScore) {
			bestScore = val;
			saveBest(bestScore);
		}
		if (val <= 0) return;
		if (!finalFlag && val <= lastSubmitted) return;
		lastSubmitted = Math.max(lastSubmitted, val);
		try {
			if (window.OWA && typeof window.OWA.score === 'function') {
				window.OWA.score(val, { final: Boolean(finalFlag), meta: meta || {} });
			}
		} catch (_) {}
	}

	function fitBoard() {
		var frame = document.getElementById('cp-board-frame');
		var root = document.getElementById('root');
		if (!frame || !root) return;
		var isNarrow = window.innerWidth <= 820;
		var availW = isNarrow ? window.innerWidth - 20 : window.innerWidth - 356;
		var availH = isNarrow ? window.innerHeight - 190 : window.innerHeight - 36;
		var scale = Math.max(0.45, Math.min(availW / 400, availH / 500, 1.75));
		frame.style.width = Math.round(400 * scale) + 'px';
		frame.style.height = Math.round(500 * scale) + 'px';
		root.style.transform = 'scale(' + scale + ')';
	}

	function syncHud() {
		var api = window.CP_API;
		var stats = api ? api.getStats() : { score: 0, pct: 0, kills: 0, cp: 1, cpTotal: 1, checks: 0, paused: false, intro: true, won: false };
		if (stats.score > bestScore) {
			bestScore = stats.score;
			saveBest(bestScore);
		}
		var elScore = document.getElementById('cp-score');
		var elBest = document.getElementById('cp-best');
		var elKills = document.getElementById('cp-kills');
		var elCp = document.getElementById('cp-cp');
		var elPct = document.getElementById('cp-pct');
		var elFill = document.getElementById('cp-prog-fill');
		var elPause = document.getElementById('cp-btn-pause');
		var elMute = document.getElementById('cp-btn-mute');

		if (elScore) elScore.textContent = stats.score.toLocaleString();
		if (elBest) elBest.textContent = bestScore.toLocaleString();
		if (elKills) elKills.textContent = String(stats.kills);
		if (elCp) elCp.textContent = stats.cp + '/' + stats.cpTotal;
		if (elPct) elPct.textContent = stats.pct + '%';
		if (elFill) elFill.style.width = Math.min(100, stats.pct) + '%';
		if (elPause) elPause.textContent = stats.paused ? 'Resume' : 'Pause';
		if (elMute && typeof aa !== 'undefined' && aa.isActive) {
			var on = aa.isActive();
			elMute.textContent = on ? 'SFX ON' : 'MUTED';
			elMute.classList.toggle('is-muted', !on);
		}
	}

	function openModal() {
		modalOpen = true;
		var m = document.getElementById('cp-modal-backdrop');
		if (m) m.hidden = false;
	}

	function closeModal() {
		modalOpen = false;
		var m = document.getElementById('cp-modal-backdrop');
		if (m) m.hidden = true;
	}

	function mount() {
		fitBoard();
		window.addEventListener('resize', fitBoard);

		document.getElementById('cp-btn-pause')?.addEventListener('click', function () {
			window.CP_API?.togglePause();
			syncHud();
		});
		document.getElementById('cp-btn-mute')?.addEventListener('click', function () {
			if (typeof aa !== 'undefined' && aa.toggleMute) aa.toggleMute();
			syncHud();
		});
		document.getElementById('cp-btn-guide')?.addEventListener('click', openModal);
		document.getElementById('cp-btn-restart')?.addEventListener('click', function () {
			lastSubmitted = 0;
			window.CP_API?.restartFromStart();
			syncHud();
		});
		document.getElementById('cp-modal-close')?.addEventListener('click', closeModal);
		document.getElementById('cp-modal-ok')?.addEventListener('click', closeModal);
		document.getElementById('cp-modal-backdrop')?.addEventListener('click', function (e) {
			if (e.target && e.target.id === 'cp-modal-backdrop') closeModal();
		});

		window.addEventListener('keydown', function (e) {
			if (e.repeat) return;
			if (e.code === 'KeyM') {
				if (typeof aa !== 'undefined' && aa.toggleMute) aa.toggleMute();
				syncHud();
			} else if (e.code === 'KeyH') {
				if (modalOpen) closeModal();
				else openModal();
			} else if (e.code === 'Escape' && modalOpen) {
				closeModal();
			} else if (e.code === 'KeyP' && !modalOpen) {
				window.CP_API?.togglePause();
				syncHud();
			}
		});

		setInterval(syncHud, 200);
		syncHud();
	}

	window.CP_UI = {
		fitBoard: fitBoard,
		syncHud: syncHud,
		submitScore: submitScore,
		isModalOpen: function () { return modalOpen; },
		openModal: openModal,
		closeModal: closeModal,
		resetSubmitGuard: function () { lastSubmitted = 0; }
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	} else {
		mount();
	}
})();
