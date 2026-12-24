const reels = [{ id: 'r1', src: '/reels/match-01.mp4', title: 'Match 01 handcam' }];

export function ReelsPage() {
  return (
    <>
      <h1>Reels</h1>
      {reels.map((reel) => (
        <figure key={reel.id} className="card">
          <video src={reel.src} controls playsInline preload="metadata" aria-label={reel.title} />
          <figcaption>{reel.title}</figcaption>
        </figure>
      ))}
    </>
  );
}