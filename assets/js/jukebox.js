(function () {
  /**
   * Decoupled audio engine so playback logic can later move into a persistent
   * site-wide player bar without rewriting the jukebox UI bindings.
   */
  function JukeboxEngine(audioEl, tracks) {
    this.audio = audioEl;
    this.tracks = Array.isArray(tracks) ? tracks : [];
    this.currentIndex = 0;
    this.isPlaying = false;
    this.shuffle = false;
    this.loop = false;
    this.volume = 0.85;
    this.muted = false;
    this.listeners = [];

    if (this.audio) {
      this.audio.volume = this.volume;
      this.bindAudioEvents();
    }
  }

  JukeboxEngine.prototype.onChange = function (fn) {
    this.listeners.push(fn);
  };

  JukeboxEngine.prototype.emit = function (reason) {
    for (var i = 0; i < this.listeners.length; i++) {
      this.listeners[i](this, reason);
    }
  };

  JukeboxEngine.prototype.currentTrack = function () {
    return this.tracks[this.currentIndex] || null;
  };

  JukeboxEngine.prototype.bindAudioEvents = function () {
    var self = this;

    this.audio.addEventListener("play", function () {
      self.isPlaying = true;
      self.emit("state");
    });

    this.audio.addEventListener("pause", function () {
      self.isPlaying = false;
      self.emit("state");
    });

    this.audio.addEventListener("timeupdate", function () {
      self.emit("time");
    });

    this.audio.addEventListener("loadedmetadata", function () {
      self.emit("time");
    });

    this.audio.addEventListener("ended", function () {
      if (self.loop) {
        self.audio.currentTime = 0;
        self.play();
      } else {
        self.next(true);
      }
    });

    this.audio.addEventListener("error", function () {
      self.isPlaying = false;
      self.emit("error");
    });
  };

  JukeboxEngine.prototype.loadTrack = function (index, autoplay) {
    if (!this.tracks.length) return;
    var safeIndex = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentIndex = safeIndex;
    var track = this.currentTrack();

    this.audio.pause();
    this.isPlaying = false;

    if (track && track.audio) {
      this.audio.src = track.audio;
      this.audio.load();
      this.emit("track");
      if (autoplay) {
        this.play();
      }
    } else {
      this.audio.removeAttribute("src");
      this.audio.load();
      this.emit("track");
    }
  };

  JukeboxEngine.prototype.play = function () {
    var track = this.currentTrack();
    if (!track || !track.audio) {
      this.isPlaying = false;
      this.emit("state");
      return;
    }
    var promise = this.audio.play();
    if (promise && typeof promise.catch === "function") {
      var self = this;
      promise.catch(function () {
        self.isPlaying = false;
        self.emit("state");
      });
    }
  };

  JukeboxEngine.prototype.pause = function () {
    this.audio.pause();
  };

  JukeboxEngine.prototype.togglePlay = function () {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  };

  JukeboxEngine.prototype.next = function (autoplay) {
    if (!this.tracks.length) return;
    var shouldPlay = typeof autoplay === "boolean" ? autoplay : this.isPlaying;
    var nextIdx;

    if (this.shuffle && this.tracks.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * this.tracks.length);
      } while (nextIdx === this.currentIndex);
    } else {
      nextIdx = (this.currentIndex + 1) % this.tracks.length;
    }

    this.loadTrack(nextIdx, shouldPlay);
  };

  JukeboxEngine.prototype.prev = function () {
    if (!this.tracks.length) return;
    if (this.audio.currentTime > 3) {
      this.audio.currentTime = 0;
      this.emit("time");
      return;
    }
    this.loadTrack(this.currentIndex - 1, this.isPlaying);
  };

  JukeboxEngine.prototype.seekRatio = function (ratio) {
    if (!this.audio.duration || isNaN(this.audio.duration)) return;
    this.audio.currentTime = Math.max(0, Math.min(1, ratio)) * this.audio.duration;
    this.emit("time");
  };

  JukeboxEngine.prototype.setVolume = function (val) {
    var v = Math.max(0, Math.min(1, Number(val)));
    this.volume = v;
    this.audio.volume = v;
    if (v > 0 && this.muted) {
      this.muted = false;
      this.audio.muted = false;
    }
    this.emit("volume");
  };

  JukeboxEngine.prototype.toggleMute = function () {
    this.muted = !this.muted;
    this.audio.muted = this.muted;
    this.emit("volume");
  };

  JukeboxEngine.prototype.toggleShuffle = function () {
    this.shuffle = !this.shuffle;
    this.emit("modes");
  };

  JukeboxEngine.prototype.toggleLoop = function () {
    this.loop = !this.loop;
    this.emit("modes");
  };

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds) || !isFinite(seconds)) return "0:00";
    var total = Math.floor(seconds);
    var mins = Math.floor(total / 60);
    var secs = total % 60;
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function initJukeboxUI() {
    var root = document.getElementById("jukebox");
    var dataEl = document.getElementById("jukebox-tracks");
    var audioEl = document.getElementById("jb-audio");
    if (!root || !dataEl || !audioEl) return;

    var tracks = [];
    try {
      tracks = JSON.parse(dataEl.textContent || "[]");
    } catch (e) {
      return;
    }
    if (!tracks.length) return;

    var engine = new JukeboxEngine(audioEl, tracks);
    window.PortfolioJukebox = engine;

    var els = {
      status: document.getElementById("jb-status"),
      artBox: root.querySelector(".jukebox-art"),
      cover: document.getElementById("jb-cover"),
      vinyl: document.getElementById("jb-vinyl"),
      vinylCode: document.getElementById("jb-vinyl-code"),
      meta: document.getElementById("jb-meta"),
      title: document.getElementById("jb-title"),
      summary: document.getElementById("jb-summary"),
      tags: document.getElementById("jb-tags"),
      curTime: document.getElementById("jb-current-time"),
      duration: document.getElementById("jb-duration"),
      seek: document.getElementById("jb-seek"),
      prev: document.getElementById("jb-prev"),
      play: document.getElementById("jb-play"),
      next: document.getElementById("jb-next"),
      shuffle: document.getElementById("jb-shuffle"),
      loop: document.getElementById("jb-loop"),
      mute: document.getElementById("jb-mute"),
      volume: document.getElementById("jb-volume"),
      notice: document.getElementById("jb-notice"),
      notes: document.getElementById("jb-notes"),
      loungeToggle: document.getElementById("jb-lounge-toggle"),
      loungeExit: document.getElementById("jb-lounge-exit"),
      slots: root.querySelectorAll(".jb-slot")
    };

    var loungeHost = root.closest("#site-root") || document.body;

    function setLoungeMode(enabled, moveFocus) {
      var active = Boolean(enabled);
      loungeHost.classList.toggle("lounge-mode", active);
      if (els.loungeToggle) {
        els.loungeToggle.setAttribute("aria-pressed", String(active));
      }
      if (moveFocus) {
        if (active && els.loungeExit) {
          els.loungeExit.focus();
        } else if (!active && els.loungeToggle) {
          els.loungeToggle.focus();
        }
      }
    }

    window.PortfolioJukeboxExitLounge = function () {
      setLoungeMode(false, false);
    };

    function renderTrackDetails() {
      var track = engine.currentTrack();
      if (!track) return;

      var metaParts = [track.slot];
      if (track.year) metaParts.push(String(track.year));
      if (track.album) metaParts.push(track.album);
      els.meta.textContent = metaParts.join(" \u00b7 ");
      els.vinylCode.textContent = track.slot || "";
      els.title.textContent = track.title || "Untitled Track";

      if (track.summary) {
        els.summary.textContent = track.summary;
        els.summary.hidden = false;
      } else {
        els.summary.textContent = "";
        els.summary.hidden = true;
      }

      els.tags.innerHTML = "";
      if (Array.isArray(track.tags) && track.tags.length) {
        els.tags.hidden = false;
        track.tags.forEach(function (t) {
          var li = document.createElement("li");
          li.className = "tag";
          li.textContent = t;
          els.tags.appendChild(li);
        });
      } else {
        els.tags.hidden = true;
      }

      if (track.image) {
        els.cover.src = track.image;
        els.cover.alt = track.title || "Track cover art";
        els.cover.hidden = false;
        els.vinyl.hidden = true;
        els.artBox.classList.add("has-cover");
      } else {
        els.cover.removeAttribute("src");
        els.cover.hidden = true;
        els.vinyl.hidden = false;
        els.artBox.classList.remove("has-cover");
      }

      els.notes.textContent =
        (track.notes && track.notes.trim()) ||
        "No liner notes added for this track yet.";

      var hasAudio = Boolean(track.audio);
      els.play.disabled = !hasAudio;
      els.play.setAttribute("aria-disabled", String(!hasAudio));
      els.seek.disabled = !hasAudio;
      els.seek.value = 0;
      els.curTime.textContent = "0:00";
      els.duration.textContent = track.duration || "0:00";

      if (!hasAudio) {
        els.notice.textContent =
          "Audio coming soon — add an `audio:` path in _data/tracks.yml to enable playback.";
        els.notice.hidden = false;
      } else {
        els.notice.hidden = true;
      }

      for (var i = 0; i < els.slots.length; i++) {
        var btn = els.slots[i];
        var isActive = Number(btn.getAttribute("data-index")) === engine.currentIndex;
        btn.classList.toggle("jb-slot--active", isActive);
        btn.setAttribute("aria-current", isActive ? "true" : "false");
      }
    }

    function renderPlaybackState(reason) {
      var track = engine.currentTrack();
      var hasAudio = Boolean(track && track.audio);

      root.classList.toggle("is-playing", engine.isPlaying);
      els.play.textContent = engine.isPlaying ? "Pause" : "Play";

      if (!hasAudio) {
        els.status.textContent = "NO AUDIO";
      } else if (reason === "error") {
        els.status.textContent = "UNAVAILABLE";
        els.notice.textContent = "Could not load audio file (" + track.audio + ").";
        els.notice.hidden = false;
      } else if (engine.isPlaying) {
        els.status.textContent = "PLAYING " + track.slot;
      } else if (engine.audio.currentTime > 0) {
        els.status.textContent = "PAUSED";
      } else {
        els.status.textContent = "READY";
      }
    }

    function renderTime() {
      var track = engine.currentTrack();
      var dur = engine.audio.duration;
      var cur = engine.audio.currentTime;

      els.curTime.textContent = formatTime(cur);
      if (dur && !isNaN(dur) && isFinite(dur)) {
        els.duration.textContent = formatTime(dur);
        els.seek.value = Math.round((cur / dur) * 1000);
      } else {
        els.duration.textContent = (track && track.duration) || "0:00";
        els.seek.value = 0;
      }
    }

    function renderModes() {
      els.shuffle.setAttribute("aria-pressed", String(engine.shuffle));
      els.loop.setAttribute("aria-pressed", String(engine.loop));
    }

    function renderVolume() {
      var isMuted = engine.muted || engine.volume === 0;
      els.mute.setAttribute("aria-pressed", String(isMuted));
      els.mute.textContent = isMuted ? "Muted" : "Vol";
      els.volume.value = engine.volume;
    }

    engine.onChange(function (_, reason) {
      if (reason === "track") {
        renderTrackDetails();
        renderPlaybackState(reason);
      } else if (reason === "time") {
        renderTime();
      } else if (reason === "modes") {
        renderModes();
      } else if (reason === "volume") {
        renderVolume();
      } else {
        renderPlaybackState(reason);
      }
    });

    function selectTrack(index, autoplay, updateHash) {
      engine.loadTrack(index, autoplay);
      var track = engine.currentTrack();
      if (updateHash && track && track.id && history.replaceState) {
        history.replaceState(null, "", "#" + track.id);
      }
    }

    for (var i = 0; i < els.slots.length; i++) {
      els.slots[i].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-index"));
        selectTrack(idx, true, true);
      });
    }

    els.play.addEventListener("click", function () {
      engine.togglePlay();
    });

    els.prev.addEventListener("click", function () {
      engine.prev();
      var track = engine.currentTrack();
      if (track && track.id && history.replaceState) {
        history.replaceState(null, "", "#" + track.id);
      }
    });

    els.next.addEventListener("click", function () {
      engine.next();
      var track = engine.currentTrack();
      if (track && track.id && history.replaceState) {
        history.replaceState(null, "", "#" + track.id);
      }
    });

    els.shuffle.addEventListener("click", function () {
      engine.toggleShuffle();
    });

    els.loop.addEventListener("click", function () {
      engine.toggleLoop();
    });

    els.seek.addEventListener("input", function () {
      engine.seekRatio(Number(this.value) / 1000);
    });

    els.mute.addEventListener("click", function () {
      engine.toggleMute();
    });

    els.volume.addEventListener("input", function () {
      engine.setVolume(this.value);
    });

    if (els.loungeToggle) {
      els.loungeToggle.addEventListener("click", function () {
        var isActive = loungeHost.classList.contains("lounge-mode");
        setLoungeMode(!isActive, true);
      });
    }

    if (els.loungeExit) {
      els.loungeExit.addEventListener("click", function () {
        setLoungeMode(false, true);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && loungeHost.classList.contains("lounge-mode")) {
        setLoungeMode(false, true);
      }
    });

    function syncFromHash() {
      var hashId = (window.location.hash || "").replace(/^#/, "");
      if (!hashId) return false;
      for (var j = 0; j < tracks.length; j++) {
        if (tracks[j].id === hashId) {
          selectTrack(j, false, false);
          return true;
        }
      }
      return false;
    }

    window.addEventListener("hashchange", syncFromHash);

    renderModes();
    renderVolume();
    if (!syncFromHash()) {
      selectTrack(0, false, false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initJukeboxUI);
  } else {
    initJukeboxUI();
  }
})();
