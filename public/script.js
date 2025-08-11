async function loadVideos() {
  let res = await fetch('/videos');
  let videos = await res.json();
  let container = document.getElementById('video-feed');
  container.innerHTML = '';
  videos.forEach(v => {
    let vid = document.createElement('video');
    vid.src = '/uploads/' + v.filename;
    vid.controls = true;
    container.appendChild(vid);
  });
}
loadVideos();
