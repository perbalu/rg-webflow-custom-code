/**
 * RG native Webflow video posters.
 *
 * Requires Embedly Player.js (window.playerjs) from the site Head code.
 * Runs through Webflow's ready queue after its native video embeds initialize.
 * Each .video_content_media-wrapper owns its iframe, poster and play button.
 * A click hides the authored poster, focuses the iframe and queues playback
 * until the existing player reports ready. Native controls remain responsible
 * for subsequent playback; this module does not replace the video embed.
 */

window.Webflow = window.Webflow || [];
window.Webflow.push(function () {
  // Connect each custom poster to its own native Webflow Video.
  document.querySelectorAll('.video_content_media-wrapper').forEach(function (wrapper) {
    const iframe = wrapper.querySelector('.video_content_player iframe.embedly-embed');
    const poster = wrapper.querySelector('.video_content_poster');
    const button = wrapper.querySelector('.video_content_play-button');

    if (!iframe || !poster || !button) return;

    const player = window.playerjs ? new window.playerjs.Player(iframe) : null;
    let ready = false;
    let playRequested = false;

    if (player) {
      // Start a queued request if the visitor clicked before the player was ready.
      player.on('ready', function () {
        ready = true;
        if (playRequested) player.play();
      });
    }

    poster.addEventListener('click', function () {
      // Reveal the native controls and move keyboard focus out of the hidden poster.
      poster.style.display = 'none';
      iframe.focus();

      playRequested = true;
      if (ready) player.play();
    });
  });
});
