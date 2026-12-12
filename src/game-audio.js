/*
  Arcade Audio with Open Web Arcade volume & mute bridge.
*/
var aa;
(function () {
	var masterVol = 0.78;
	var muted = false;

	try {
		var raw = String(window.name || '');
		var m = raw.match(/owa:v=([0-9.]+)(?::([01]))?/);
		if (m) {
			var v = parseFloat(m[1]);
			if (isFinite(v)) masterVol = Math.max(0, Math.min(1, v));
			if (m[2] === '1') muted = true;
		}
	} catch (_) {}

	function ArcadeAudio() {
		this.sounds = {};
	}

	ArcadeAudio.prototype.add = function (key, count, settings) {
		this.sounds[key] = [];
		settings.forEach(function (elem, index) {
			this.sounds[key].push({
				tick: 0,
				count: count,
				pool: []
			});
			for (var i = 0; i < count; i++) {
				var audio = new Audio();
				audio.preload = 'none';
				audio.src = jsfxr(elem);
				this.sounds[key][index].pool.push(audio);
			}
		}, this);
	};

	ArcadeAudio.prototype.sync = function () {
		var gain = muted ? 0 : Math.max(0, Math.min(1, masterVol));
		for (var k in this.sounds) {
			var list = this.sounds[k];
			for (var i = 0; i < list.length; i++) {
				var pool = list[i].pool;
				for (var j = 0; j < pool.length; j++) {
					pool[j].muted = gain <= 0.005;
					pool[j].volume = gain;
				}
			}
		}
		if (window.CP_UI && window.CP_UI.syncHud) window.CP_UI.syncHud();
	};

	ArcadeAudio.prototype.setVolume = function (vol, isMuted) {
		if (typeof vol === 'number' && isFinite(vol)) {
			masterVol = Math.max(0, Math.min(1, vol));
		}
		if (typeof isMuted === 'boolean') muted = isMuted;
		this.sync();
	};

	ArcadeAudio.prototype.toggleMute = function () {
		muted = !muted;
		if (!muted && masterVol <= 0.01) masterVol = 0.78;
		this.sync();
		return !muted;
	};

	ArcadeAudio.prototype.isActive = function () {
		return !muted && masterVol > 0.005;
	};

	ArcadeAudio.prototype.play = function (key) {
		var gain = muted ? 0 : Math.max(0, Math.min(1, masterVol));
		if (gain <= 0.005) return;
		var sound = this.sounds[key];
		if (!sound || !sound.length) return;
		var soundData = sound.length > 1 ? sound[Math.floor(Math.random() * sound.length)] : sound[0];
		var el = soundData.pool[soundData.tick];
		el.muted = false;
		el.volume = gain;
		try {
			el.currentTime = 0;
			var p = el.play();
			if (p && typeof p.catch === 'function') p.catch(function () {});
		} catch (_) {}
		soundData.tick < soundData.count - 1 ? soundData.tick++ : soundData.tick = 0;
	};

	aa = new ArcadeAudio();

	aa.add('check', 1, [
		[2, , 0.1747, , 0.1291, 0.6731, 0.2, -0.2999, , , , , , 0.4368, 0.1862, , 0.28, , 1, , , 0.1596, , 0.5]
	]);
	aa.add('move', 5, [
		[3, , 0.0316, , 0.1483, 0.5871, , -0.6609, , , , , , , , , , , 1, , , 0.0227, , 0.25]
	]);
	aa.add('capture', 5, [
		[0, , 0.3065, , 0.2516, 0.36, , 0.1584, , , , , , 0.1149, , , , , 1, , , 0.2188, , 0.25]
	]);
	aa.add('checkmate', 1, [
		[1, , 0.2402, , 0.3917, 0.2242, , 0.1535, , , , , , , , 0.5609, , , 1, , , , , 0.5]
	]);
	aa.add('victory', 1, [
		[0, , 0.22, , 0.35, 0.48, , 0.28, , , , , , 0.1, , 0.45, , , 1, , , , , 0.45]
	]);

	window.addEventListener('message', function (ev) {
		var d = ev && ev.data;
		if (!d || typeof d !== 'object') return;
		if (d.owa === 'volume') {
			aa.setVolume(typeof d.volume === 'number' ? d.volume : masterVol, Boolean(d.muted));
		}
	});
})();
