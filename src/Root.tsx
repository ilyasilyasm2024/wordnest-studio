import React from 'react';
import { Composition, staticFile } from 'remotion';
import { TrailerThumb, type TrailerThumbProps } from './TrailerThumb';
import { Episode, EpisodeProps } from './Episode';
import { Dialogue } from './Dialogue';
import { DialogueThumb, DialogueThumbProps } from './DialogueThumb';
import { Explainer } from './Explainer';
import { REEL_FRAMES, ReelTrailer } from './ReelTrailer';
import { Pin, PinProps } from './Pin';
import { ShortThumb, ShortThumbProps } from './ShortThumb';
import { Thumbnail, ThumbnailProps } from './Thumbnail';
import { EPISODES } from './episodes';
import { Timeline } from './types';

/** Vertical episode, or the app explainer when the script says "format": "landscape" (1920×1080) or "portrait" (1080×1920). */
const Video: React.FC<EpisodeProps> = (props) =>
  props.timeline?.format === 'dialogue' ? <Dialogue timeline={props.timeline} /> : props.timeline?.format ? <Explainer timeline={props.timeline} /> : <Episode {...props} />;

export const RemotionRoot: React.FC = () => (
  <>
    {/* YouTube thumbnail and vertical cover of an episode: npm run youtube */}
    <Composition id="thumb" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ id: 'a1-01-fr-en' } as ThumbnailProps} />
    <Composition id="trailer-thumb" component={TrailerThumb} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ lang: 'fr' } as TrailerThumbProps} />
    <Composition id="cover" component={Thumbnail} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ id: 'a1-01-fr-en', vertical: true } as ThumbnailProps} />
    {/* Thumbnail and cover of the marketing shorts (notif-…, ai-…): npm run short-thumbs */}
    <Composition id="short-thumb" component={ShortThumb} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ id: 'notif-01-bus-fr' } as ShortThumbProps} />
    <Composition id="short-cover" component={ShortThumb} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ id: 'notif-01-bus-fr', vertical: true } as ShortThumbProps} />
    {/* YouTube thumbnail of a long dialogue video (dlg-…) */}
    <Composition id="dlg-thumb" component={DialogueThumb} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ id: 'dlg-01-presentation-fr-en' } as DialogueThumbProps} />
    {/* App trailer as a reel: birds on the left, the app in a phone on the right */}
    <Composition id="reel-trailer-fr" component={ReelTrailer} width={1080} height={1920} fps={30} durationInFrames={REEL_FRAMES} />
    {/* The same trailer for YouTube (16:9): phone in the middle, Nesty left, Wordy right */}
    <Composition id="yt-trailer-fr" component={ReelTrailer} width={1920} height={1080} fps={30} durationInFrames={REEL_FRAMES} defaultProps={{ layout: 'wide' as const }} />
    {/* Pinterest pin of an episode's words */}
    <Composition id="pin" component={Pin} width={1000} height={1500} fps={30} durationInFrames={1} defaultProps={{ id: 'a1-08-fr-en' } as PinProps} />
    <Composition id="post" component={Pin} width={1080} height={1350} fps={30} durationInFrames={1} defaultProps={{ id: 'a1-08-fr-en', ig: true } as PinProps} />
    {EPISODES.map((id) => (
      <Composition
        key={id}
        id={id}
        component={Video}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={30}
        defaultProps={{ id } as EpisodeProps}
        calculateMetadata={async ({ props }) => {
          const res = await fetch(staticFile(`audio/${props.id}/timeline.json`));
          const timeline = (await res.json()) as Timeline;
          const landscape = timeline.format === 'landscape' || timeline.format === 'dialogue';
          return { durationInFrames: timeline.frames, fps: timeline.fps, width: landscape ? 1920 : 1080, height: landscape ? 1080 : 1920, props: { ...props, timeline } };
        }}
      />
    ))}
  </>
);
