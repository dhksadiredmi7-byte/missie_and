import React from 'react';
import { ArrowLeft, Heart } from 'lucide-react';
import { getPostById, TRAVEL_POSTS } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { GlassIconButton } from '../components/CommonUI';

export const JournalDetailScreen: React.FC<{ postId: string }> = ({ postId }) => {
  const { savedPostIds, toggleSavePost, goBack } = useStore();
  const post = getPostById(postId) ?? TRAVEL_POSTS[0];
  const isSaved = savedPostIds.includes(post.id);

  return (
    <div className="min-h-screen bg-mg-canvas pb-16">
      <div className="relative h-[320px] w-full sm:h-[380px]">
        <EditorialArtwork palette={post.palette} darkBottomScrim className="h-full w-full" />
        <div className="mx-auto max-w-3xl">
          <div className="absolute inset-x-0 top-0 mx-auto flex max-w-4xl items-center justify-between p-4 sm:p-6">
            <GlassIconButton onClick={goBack} ariaLabel="Go back">
              <ArrowLeft className="h-5 w-5" />
            </GlassIconButton>
            <GlassIconButton onClick={() => toggleSavePost(post.id)} ariaLabel="Save post">
              <Heart
                className="h-4 w-4"
                style={{
                  color: isSaved ? 'var(--mg-badge-alert)' : 'currentColor',
                  fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
                }}
              />
            </GlassIconButton>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-5 mx-auto max-w-3xl px-5">
          <p className="text-xs font-semibold tracking-wider text-[#FBF7F1] uppercase">
            {post.location}
          </p>
        </div>
      </div>

      <article className="mx-auto max-w-3xl space-y-5 px-5 pt-6">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {post.date} · {post.readTime}
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold text-mg-primary sm:text-4xl">
            {post.title}
          </h1>
        </div>

        <div className="space-y-4 text-base leading-relaxed text-mg-primary">
          {post.bodyParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="radius-card border border-mg bg-mg-surface p-5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            My Travel Notes
          </p>
          <ul className="mt-3 space-y-2 text-sm text-mg-primary">
            {post.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <span className="text-mg-accent">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
};
