'use client';

import { useState } from 'react';

// Click-to-play player for a video file hosted in /public/video.
//
// Shows a poster with the coral play button the site's other video slots use
// (see YouTubeEmbed.jsx), and only mounts the <video> on click, so the file —
// tens of megabytes — is never requested by visitors who don't press play.
const LocalVideo = ({ src, title, poster, posterAlt, className = '' }) => {
    const [started, setStarted] = useState(false);

    return (
        <div className={`w-full aspect-video overflow-hidden relative bg-black ${className}`}>
            {started ? (
                <video
                    src={src}
                    poster={poster}
                    title={title}
                    controls
                    autoPlay
                    playsInline
                    className="absolute inset-0 w-full h-full object-contain bg-black"
                >
                    Your browser does not support the video tag.
                </video>
            ) : (
                <button
                    type="button"
                    onClick={() => setStarted(true)}
                    aria-label={`Play video: ${title}`}
                    className="group absolute inset-0 w-full h-full focus:outline-none focus-visible:ring-4 focus-visible:ring-berry-500 focus-visible:ring-offset-0"
                >
                    <img
                        src={poster}
                        alt={posterAlt ?? ''}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                    <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-14 h-14 sm:w-20 sm:h-20 bg-berry-600 rounded-full flex items-center justify-center group-hover:bg-berry-700 transition-colors">
                            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </span>
                    </span>
                </button>
            )}
        </div>
    );
};

export default LocalVideo;
