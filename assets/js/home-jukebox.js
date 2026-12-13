(function () {
  var root = document.getElementById("home-jukebox");
  var dataEl = document.getElementById("home-jukebox-tracks");
  var audio = document.getElementById("home-jb-audio");
  if (!root || !dataEl || !audio) return;

  var tracks = [];
  try {
    tracks = JSON.parse(dataEl.textContent || "[]");
  } catch (e) {
    return;
  }
  if (!Array.isArray(tracks) || !tracks.length) return;

  var els = {
    cover: document.getElementById("home-jb-cover"),
    vinyl: document.getElementById("home-jb-vinyl"),
    vinylCode: document.getElementById("home-jb-vinyl-code"),
    meta: document.getElementById("home-jb-meta"),
    title: document.getElementById("home-jb-title"),
    current: document.getElementById("home-jb-current"),
    duration: document.getElementById("home-jb-duration"),
    seek: document.getElementById("home-jb-seek"),
    prev: document.getElementById("home-jb-prev"),
    play: document.getElementById("home-jb-play"),
    next: document.getElementById("home-jb-next"),
    notice: document.getElementById("home-jb-notice"),
    rows: root.querySelectorAll(".home-track-row")
  };

  var currentIndex = 0;
  var isPlaying = false;
  var isSeeking = false;

  function formatTime(secs) {
    if (!isFinite(secs) || secs < 0) return "0:00";
    var whole = Math.floor(secs);
    var m = Math.floor(whole / 60);
    var s = whole % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function currentTrack() {
    return tracks[currentIndex] || null;
  }

  function updateUI() {
    var track = currentTrack();
    if (!track) return;

    var hasAudio = Boolean(track.audio);

    root.classList.toggle("is-playing", isPlaying && hasAudio);

    if (els.vinylCode) els.vinylCode.textContent = track.slot || "A1";
    if (track.image && els.cover && els.vinyl) {
      els.cover.src = track.image;
      els.cover.alt = track.title || "";
      els.cover.hidden = false;
      els.vinyl.hidden = true;
    } else if (els.cover && els.vinyl) {
      els.cover.hidden = true;
      els.vinyl.hidden = false;
    }

    var metaParts = [track.slot || "A1"];
    if (track.year) metaParts.push(String(track.year));
    if (track.album) metaParts.push(track.album);
    if (els.meta) els.meta.textContent = metaParts.join(" · ");
    if (els.title) els.title.textContent = track.title || "Untitled Track";

    if (els.play) {
      els.play.textContent = isPlaying ? "Pause" : "Play";
      els.play.disabled = !hasAudio;
    }
    if (els.seek) {
      els.seek.disabled = !hasAudio;
    }

    if (els.notice) {
      if (!hasAudio) {
        els.notice.textContent = "Audio coming soon — add an audio file in _data/tracks.yml to enable playback.";
        els.notice.hidden = false;
      } else {
        els.notice.hidden = true;
      }
    }

    for (var i = 0; i < els.rows.length; i++) {
      var active = i === currentIndex;
      els.rows[i].classList.toggle("home-track-row--active", active);
      els.rows[i].setAttribute("aria-current", active ? "true" : "false");
    }

    updateTime();
  }

  function updateTime() {
    var track = currentTrack();
    var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    var cur = isFinite(audio.currentTime) && audio.currentTime > 0 ? audio.currentTime : 0;

    if (els.current) els.current.textContent = formatTime(cur);
    if (els.duration) {
      els.duration.textContent = dur > 0 ? formatTime(dur) : (track && track.duration ? track.duration : "0:00");
    }
    if (els.seek && !isSeeking) {
      els.seek.value = dur > 0 ? String(Math.round((cur / dur) * 1000)) : "0";
    }
  }

  function playCurrent() {
    var track = currentTrack();
    if (!track || !track.audio) {
      isPlaying = false;
      updateUI();
      return;
    }
    var p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () {
        isPlaying = false;
        updateUI();
      });
    }
  }

  function loadTrack(index, autoplay) {
    currentIndex = ((index % tracks.length) + tracks.length) % tracks.length;
    var track = currentTrack();

    audio.pause();
    isPlaying = false;

    if (track && track.audio) {
      audio.src = track.audio;
      audio.load();
      updateUI();
      if (autoplay) playCurrent();
    } else {
      audio.removeAttribute("src");
      audio.load();
      updateUI();
    }
  }

  audio.addEventListener("play", function () {
    isPlaying = true;
    updateUI();
  });

  audio.addEventListener("pause", function () {
    isPlaying = false;
    updateUI();
  });

  audio.addEventListener("timeupdate", updateTime);
  audio.addEventListener("loadedmetadata", updateTime);

  audio.addEventListener("ended", function () {
    loadTrack(currentIndex + 1, true);
  });

  if (els.play) {
    els.play.addEventListener("click", function () {
      if (isPlaying) {
        audio.pause();
      } else {
        playCurrent();
      }
    });
  }

  if (els.prev) {
    els.prev.addEventListener("click", function () {
      loadTrack(currentIndex - 1, isPlaying);
    });
  }

  if (els.next) {
    els.next.addEventListener("click", function () {
      loadTrack(currentIndex + 1, isPlaying);
    });
  }

  if (els.seek) {
    els.seek.addEventListener("input", function () {
      isSeeking = true;
      var dur = isFinite(audio.duration) ? audio.duration : 0;
      if (dur > 0 && els.current) {
        els.current.textContent = formatTime((Number(els.seek.value) / 1000) * dur);
      }
    });
    els.seek.addEventListener("change", function () {
      var dur = isFinite(audio.duration) ? audio.duration : 0;
      if (dur > 0) {
        audio.currentTime = (Number(els.seek.value) / 1000) * dur;
      }
      isSeeking = false;
      updateTime();
    });
  }

  for (var i = 0; i < els.rows.length; i++) {
    (function (idx) {
      els.rows[idx].addEventListener("click", function () {
        if (idx === currentIndex && isPlaying) {
          audio.pause();
        } else {
          loadTrack(idx, true);
        }
      });
    })(i);
  }

  loadTrack(0, false);
})();
