import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';

let youtubeApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === 'function') {
        previousCallback();
      }
      resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

export function extractYouTubeVideoId(url = '') {
  try {
    const parsed = new URL(String(url).trim());
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (host.endsWith('youtube.com')) {
      if (parsed.searchParams.get('v')) {
        videoId = parsed.searchParams.get('v');
      } else {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (['embed', 'shorts', 'live'].includes(parts[0])) {
          videoId = parts[1] || '';
        }
      }
    }

    return /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

function formatTime(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export default function CustomYouTubePlayer({
  videoId,
  title = 'Course Video',
  completionThreshold = 90,
  onProgress,
  onAutoComplete,
}) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const playerRef = useRef(null);
  const onProgressRef = useRef(onProgress);
  const onAutoCompleteRef = useRef(onAutoComplete);
  const hasTriggeredCompleteRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [embedError, setEmbedError] = useState('');

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    onAutoCompleteRef.current = onAutoComplete;
  }, [onAutoComplete]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!videoId || !mountRef.current) return undefined;

    let cancelled = false;
    let pollId = null;
    hasTriggeredCompleteRef.current = false;

    setIsReady(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setEmbedError('');

    const syncTimeAndCompletion = (player) => {
      const nextTime = Number(player?.getCurrentTime?.() || 0);
      const total = Number(player?.getDuration?.() || 0);
      setCurrentTime(nextTime);
      if (total > 0) {
        setDuration(total);
        const percent = Math.min(100, Math.round((nextTime / total) * 100));
        onProgressRef.current?.({ currentTime: nextTime, duration: total, percent });

        if (percent >= completionThreshold && !hasTriggeredCompleteRef.current) {
          hasTriggeredCompleteRef.current = true;
          onAutoCompleteRef.current?.();
        }
      }
    };

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !YT?.Player || !mountRef.current) return;

      mountRef.current.innerHTML = '';
      const targetEl = document.createElement('div');
      targetEl.className = 'h-full w-full';
      mountRef.current.appendChild(targetEl);

      playerRef.current = new YT.Player(targetEl, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          controls: 0,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady(event) {
            if (cancelled) return;
            const player = event.target;
            setIsReady(true);
            setDuration(player.getDuration() || 0);
            setVolume(player.getVolume?.() ?? 100);
            setIsMuted(Boolean(player.isMuted?.()));
            const iframe = player.getIframe?.();
            if (iframe) {
              iframe.setAttribute('title', title);
              iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            }
          },
          onStateChange(event) {
            if (cancelled) return;
            const playing = event.data === YT.PlayerState.PLAYING;
            setIsPlaying(playing);
            setDuration(event.target.getDuration() || 0);

            if (playing && !pollId) {
              pollId = setInterval(() => syncTimeAndCompletion(playerRef.current), 250);
            } else {
              if (pollId) {
                clearInterval(pollId);
                pollId = null;
              }
              syncTimeAndCompletion(event.target);

              if (
                event.data === YT.PlayerState.ENDED &&
                !hasTriggeredCompleteRef.current
              ) {
                hasTriggeredCompleteRef.current = true;
                const total = event.target.getDuration?.() || 0;
                onProgressRef.current?.({
                  currentTime: total,
                  duration: total,
                  percent: 100,
                });
                onAutoCompleteRef.current?.();
              }
            }
          },
          onError(event) {
            if (cancelled) return;
            if (event.data === 101 || event.data === 150) {
              setEmbedError('The video owner disabled playback inside external websites.');
            } else {
              setEmbedError('Unable to load this YouTube video.');
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (pollId) clearInterval(pollId);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors on already-destroyed player
      }
      playerRef.current = null;
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, [videoId, title, completionThreshold]);

  const togglePlay = () => {
    if (!playerRef.current || !isReady) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const handleSeek = (event) => {
    const next = Number(event.target.value);
    setCurrentTime(next);
    playerRef.current?.seekTo(next, true);
  };

  const handleSkip = (delta) => {
    if (!playerRef.current || !isReady) return;
    const target = Math.min(duration || 0, Math.max(0, currentTime + delta));
    setCurrentTime(target);
    playerRef.current.seekTo(target, true);
  };

  const toggleMute = () => {
    if (!playerRef.current || !isReady) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (event) => {
    const next = Number(event.target.value);
    setVolume(next);
    if (!playerRef.current || !isReady) return;
    playerRef.current.setVolume(next);
    if (next === 0) {
      playerRef.current.mute();
      setIsMuted(true);
    } else if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    }
  };

  const handleSpeedChange = (event) => {
    const rate = Number(event.target.value);
    setPlaybackRate(rate);
    playerRef.current?.setPlaybackRate?.(rate);
  };

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await wrapperRef.current.requestFullscreen?.();
    }
  };

  return (
    <div ref={wrapperRef} className="flex flex-col bg-black">
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <div ref={mountRef} className="h-full w-full" />

        {embedError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-sidebar/95 p-6 text-center text-white">
            <AlertCircle size={28} className="text-warning" aria-hidden="true" />
            <p className="text-sm font-medium">{embedError}</p>
          </div>
        )}
      </div>

      {/* Custom LMS Controls Bar */}
      <div className="space-y-2 border-t border-white/10 bg-[#0F172A] px-4 py-2.5 text-white">
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={1}
          value={Math.min(currentTime, duration || 100)}
          onChange={handleSeek}
          disabled={!isReady}
          aria-label="Seek video timeline"
          className="h-1.5 w-full cursor-pointer accent-[#4F46E5]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              disabled={!isReady}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white transition-colors hover:bg-[#4338CA] disabled:opacity-50"
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>

            <button
              type="button"
              onClick={() => handleSkip(-10)}
              disabled={!isReady}
              aria-label="Rewind 10 seconds"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              <RotateCcw size={13} />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={() => handleSkip(10)}
              disabled={!isReady}
              aria-label="Forward 10 seconds"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              <span>10s</span>
              <RotateCw size={13} />
            </button>

            <span className="ml-1 text-xs tabular-nums text-slate-300">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={toggleMute}
                disabled={!isReady}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
              >
                {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                disabled={!isReady}
                aria-label="Volume"
                className="h-1 w-16 cursor-pointer accent-[#4F46E5]"
              />
            </div>

            <select
              aria-label="Playback speed"
              value={playbackRate}
              onChange={handleSpeedChange}
              disabled={!isReady}
              className="h-8 rounded-lg border border-white/15 bg-white/10 px-2 text-xs font-medium text-white focus:outline-none"
            >
              {SPEED_OPTIONS.map((rate) => (
                <option key={rate} value={rate} className="bg-[#0F172A] text-white">
                  {rate}x
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}