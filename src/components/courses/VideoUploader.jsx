import { useEffect, useId, useRef, useState } from 'react';
import { Film, Link2, Upload, X } from 'lucide-react';
import Button from '@/components/common/Button';
import CustomYouTubePlayer, {
  extractYouTubeVideoId,
} from '@/components/courses/CustomYouTubePlayer';

export default function VideoUploader({
  value = '',
  onChange,
  error = '',
  label = 'Lesson Video (YouTube or MP4 URL)',
}) {
  const urlInputId = useId();
  const fileInputRef = useRef(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [objectUrl, setObjectUrl] = useState('');

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setObjectUrl(previewUrl);
    setSelectedFileName(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
    onChange?.(previewUrl);
  };

  const handleClear = () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      setObjectUrl('');
    }
    setSelectedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange?.('');
  };

  const youtubeVideoId = value ? extractYouTubeVideoId(value) : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={urlInputId} className="block text-sm font-medium text-heading">
          {label}
        </label>
        <span className="text-[11px] font-medium text-text-muted">
          Paste YouTube link or direct MP4 URL
        </span>
      </div>

      {/* URL Input */}
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
          <Link2 size={16} aria-hidden="true" />
        </span>
        <input
          id={urlInputId}
          type="url"
          value={value}
          onChange={(e) => {
            setSelectedFileName('');
            onChange?.(e.target.value);
          }}
          placeholder="https://www.youtube.com/watch?v=... or https://example.com/lesson.mp4"
          aria-invalid={error ? 'true' : 'false'}
          className={[
            'h-[42px] w-full rounded-[10px] border bg-surface pl-10 pr-10 text-sm text-text-primary placeholder:text-text-muted',
            'focus:outline-none focus:ring-2',
            error
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border focus:border-primary focus:ring-primary/20',
          ].join(' ')}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear video"
            className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-[#F1F5F9] hover:text-heading"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {error && <p className="text-xs font-medium text-danger">{error}</p>}

      {/* Local Video Picker */}
      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-dashed border-border bg-background p-3.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/ogg"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload local video file"
        />

        <Button
          size="sm"
          variant="outline"
          leftIcon={<Upload size={14} />}
          onClick={() => fileInputRef.current?.click()}
        >
          Choose Local Video
        </Button>

        <span className="text-xs text-text-secondary">
          {selectedFileName || 'Or select an MP4/WebM file from your computer for local preview.'}
        </span>
      </div>

      {/* Live Video Preview */}
      {value && (
        <div className="overflow-hidden rounded-[12px] border border-border bg-sidebar">
          <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2 text-xs text-[#CBD5E1]">
            <Film size={14} aria-hidden="true" />
            <span className="truncate">{selectedFileName || value}</span>
          </div>
          {youtubeVideoId ? (
            <CustomYouTubePlayer
              videoId={youtubeVideoId}
              title="Lesson video preview"
            />
          ) : (
            <video
              src={value}
              controls
              controlsList="nodownload"
              preload="metadata"
              className="aspect-video w-full bg-black"
            />
          )}
        </div>
      )}
    </div>
  );
}